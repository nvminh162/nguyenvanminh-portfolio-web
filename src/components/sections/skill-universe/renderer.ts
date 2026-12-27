import {
  Color, DoubleSide, Mesh, MeshBasicMaterial, OrthographicCamera, RingGeometry,
  Scene, ShaderMaterial, SphereGeometry, WebGLRenderer,
} from "three";
import { planets } from "./planets";

// Surface noise follows the sphere, while the light always faces the central star.
const vertexShader = `
  varying vec3 surface, facing;
  void main() {
    surface = normal;
    facing = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

const fragmentShader = `
  varying vec3 surface, facing;
  uniform vec3 tint;
  uniform vec2 light;
  uniform float seed;

  float hash(vec2 p) {
    vec3 q = fract(p.xyx * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
  }
  void main() {
    vec3 n = normalize(facing);
    vec2 uv = surface.xy * 4. + seed;
    float storm = noise(uv) + .48*noise(uv*3.) + .22*noise(uv*9.) + .1*noise(uv*22.);
    float clouds = mod(seed, 2.) < .5
      ? smoothstep(.8, 1.4, storm)
      : noise(vec2(surface.y*32. + storm*3., seed));
    vec3 albedo = mix(tint * (.28 + storm*.6), vec3(1.), clouds * .58);
    float day = max(0., dot(n, normalize(vec3(light, .55))));
    float rim = pow(1. - max(n.z, 0.), 2.);
    vec3 color = albedo * (.045 + 1.22 * day) + rim * (tint + .14) * (.42 + day);
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }`;

export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 1000);
  camera.position.z = 500;
  const sphere = new SphereGeometry(1, 48, 32);
  const rings = [
    new RingGeometry(1.22, 1.31, 96),
    new RingGeometry(1.33, 1.59, 96),
    new RingGeometry(1.63, 1.69, 96),
  ];
  const worlds = planets.map((planet, index) => {
    const material = new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: {
        tint: { value: new Color(planet.color) },
        light: { value: [0, 1] },
        seed: { value: index },
      },
    });
    const world = new Mesh(sphere, material);
    world.rotation.z = index * 0.47;
    if (planet.id === "react" || planet.id === "postgresql") {
      rings.forEach((ring, i) => {
        const belt = new Mesh(ring, new MeshBasicMaterial({
          color: planet.color, side: DoubleSide, transparent: true, opacity: i === 1 ? 0.68 : 0.4,
        }));
        belt.rotation.set(1.26, 0, -world.rotation.z - 0.32, "ZXY");
        world.add(belt);
      });
    }
    scene.add(world);
    return world;
  });

  return {
    resize(width: number, height: number) {
      if (camera.right === width / 2 && camera.top === height / 2) return;
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
    },
    place(index: number, x: number, y: number, radius: number, selected: boolean) {
      const world = worlds[index];
      world.visible = radius > 0;
      world.position.set(x, -y, 0);
      world.scale.setScalar(radius);
      const distance = Math.hypot(x, y) || 1;
      const light = world.material.uniforms.light.value;
      light[0] = selected ? -0.8 : -x / distance;
      light[1] = selected ? 0.6 : y / distance;
    },
    draw() {
      renderer.render(scene, camera);
    },
    dispose() {
      sphere.dispose();
      rings.forEach(ring => ring.dispose());
      scene.traverse(object => {
        if (object instanceof Mesh) object.material.dispose();
      });
      renderer.dispose();
    },
  };
}
