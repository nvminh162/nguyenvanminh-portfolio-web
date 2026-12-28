import {
  BufferGeometry, Line, LineBasicMaterial, MathUtils, Mesh, MeshBasicMaterial, OrthographicCamera,
  RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, TextureLoader, Vector3, WebGLRenderer,
} from "three";

const { degToRad, clamp } = MathUtils;
const latitude = 16, longitude = 108;

function location(lat: number, lon: number) {
  return new Vector3().setFromSphericalCoords(1, degToRad(90 - lat), degToRad(90 + lon));
}

const vertexShader = `
  varying vec2 coords;
  varying vec3 facing;
  void main() {
    coords = uv;
    facing = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

const fragmentShader = `
  varying vec2 coords;
  varying vec3 facing;
  uniform sampler2D land, lights, clouds;
  uniform float drift, sunZ;
  void main() {
    vec3 normal = normalize(facing);
    vec3 sun = normalize(vec3(-.96, .43, sunZ));
    float light = dot(normal, sun);
    float day = smoothstep(-.20, .29, light);
    float halo = pow(1. - clamp(normal.z, 0., 1.), 2.6);

    vec3 surface = texture2D(land, coords).rgb;
    vec3 night = texture2D(lights, coords).rgb;
    float cloud = texture2D(clouds, coords - vec2(drift, 0.)).r;
    float ocean = smoothstep(.035, .13, surface.b - surface.g);
    vec3 water = vec3(.025, .23, .52) + surface.g * vec3(.4, 1., 1.35);
    water += .35 * pow(max(0., reflect(-sun, normal).z), 18.);
    vec3 terrain = mix(surface * vec3(1.13, 1.25, 1.1), water, ocean);
    vec3 daylight = mix(terrain, vec3(1.), cloud * .88) * (.56 + .51 * max(0., light));

    vec3 cities = vec3(1., .63, .24) * smoothstep(.1, .62, night.r) * 1.55;
    vec3 twilight = night * vec3(.38, .56, .80) + vec3(.01, .045, .12);
    twilight += cities * (1. - .58 * cloud) + cloud * vec3(.08, .12, .19);
    vec3 color = mix(twilight, daylight, day);
    color += halo * mix(vec3(.10, .38, .84), vec3(.25, .60, .95), day);
    gl_FragColor = vec4(color, 1.);
  }`;

export async function createGlobe(canvas: HTMLCanvasElement, marker: HTMLElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const loader = new TextureLoader();
  const maps = await Promise.all(["day", "night", "clouds"].map(name =>
    loader.loadAsync(`/assets/earth/${name}.webp`)));
  const [land, lights, clouds] = maps;
  clouds.wrapS = RepeatWrapping;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.21, 1.21, 1.21, -1.21, 0.1, 8);
  camera.position.z = 4;

  const sunZ = { value: 0 }, drift = { value: 0 };
  const world = new Mesh(new SphereGeometry(1, 96, 64), new ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: { land: { value: land }, lights: { value: lights }, clouds: { value: clouds }, drift, sunZ },
  }));
  scene.add(world);

  const home = location(latitude, longitude);
  const pin = new Vector3();
  const dot = new SphereGeometry(.013, 12, 8);
  const glow = new MeshBasicMaterial({ color: 0xf2ffff });
  const destinations = [[51.5, -.1], [35.7, 139.7], [-33.9, 151.2], [-33.9, 18.4], [37.8, -122.4], [25.2, 55.3]];
  const routes = destinations.map(([lat, lon], index) => {
    const start = location(lat, lon);
    const axis = start.clone().cross(home).normalize();
    const angle = start.angleTo(home);
    function along(point: Vector3, t: number) {
      // Curve the routes sideways so they stay distinct when looking straight at Vietnam.
      const lift = Math.sin(t * Math.PI) * Math.min(1, angle);
      point.copy(start).applyAxisAngle(axis, t * angle).addScaledVector(axis, .19 * lift);
      point.setLength(1.008 + .135 * lift);
      return point;
    }
    const path = Array.from({ length: 65 }, (_, i) => along(new Vector3(), i / 64));
    const line = new Line(new BufferGeometry().setFromPoints(path), new LineBasicMaterial({
      color: index % 2 ? 0x65edff : 0xffcb70, transparent: true, opacity: .86,
    }));
    const pulse = new Mesh(dot, glow);
    const origin = new Mesh(dot, glow);
    origin.position.copy(path[0]);
    world.add(line, pulse, origin);
    return { pulse, along };
  });

  let phase = 0, elapsed = 0, auto = true;
  let pitch = degToRad(latitude), yaw = -degToRad(90 + longitude);
  let draw = () => {};
  function reset() {
    pitch = degToRad(latitude);
    yaw = -degToRad(90 + longitude);
    phase = 0;
    auto = true;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    draw();
  }

  function show(dark: boolean, reduced: boolean) {
    sunZ.value = dark ? -.21 : .82;
    let frame = 0, last = performance.now();
    draw = () => {
      drift.value = elapsed * .00062;
      world.rotation.set(pitch, yaw + .57 * Math.sin(phase), 0);
      routes.forEach(({ pulse, along }, i) => along(pulse.position, (i * .37 + elapsed * .22) % 1));
      pin.copy(home).applyQuaternion(world.quaternion);
      marker.hidden = pin.z < 0;
      pin.project(camera);
      marker.style.transform = `translate(${pin.x * canvas.clientWidth / 2}px, ${-pin.y * canvas.clientHeight / 2}px)`;
      renderer.render(scene, camera);
    };

    function tick(now: number) {
      const delta = now - last;
      if (delta >= 32) {
        const dt = Math.min(delta, 100) / 1000;
        if (auto) phase += dt * .065;
        elapsed += dt;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        draw();
        if (!reduced) frame = requestAnimationFrame(tick);
      }
    }
    const resize = new ResizeObserver(() => {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      update();
    });
    resize.observe(canvas);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", update);
      resize.disconnect();
      draw = () => {};
    };
  }

  return {
    show, reset,
    rotate(dx: number, dy: number) {
      auto = false;
      yaw += dx;
      pitch = clamp(pitch + dy, -Math.PI / 2, Math.PI / 2);
      draw();
    },
    zoom(delta: number) {
      camera.zoom = clamp(camera.zoom + delta, .72, 2.2);
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() {
      maps.forEach(map => map.dispose());
      scene.traverse(object => {
        if (object instanceof Mesh || object instanceof Line) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
