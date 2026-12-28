import * as THREE from "three";
import { buildIsland } from "./island";

export type Place = {
  label: string;
  href?: string;
  action: string;
  x: number;
  z: number;
  left: string;
  top: string;
};

export const places: Place[] = [
  { label: "Projects", href: "#projects", action: "Explore projects", x: -1.72, z: -2, left: "21%", top: "9%" },
  { label: "Skills", href: "#skills", action: "Browse skills", x: 1.72, z: -2, left: "79%", top: "9%" },
  { label: "Experience", href: "#resume", action: "Read my resume", x: -1.72, z: 2, left: "21%", top: "83%" },
  { label: "Contact", href: "#contact", action: "Get in touch", x: 1.72, z: 2, left: "79%", top: "83%" },
  { label: "Minh", action: "Hi, I’m Minh! Visit the studio on the left to see what I’ve built.", x: 0, z: -1.8, left: "50%", top: "9%" },
];

export function createWorld(canvas: HTMLCanvasElement, visit: (place?: Place) => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const camera = new THREE.OrthographicCamera(-6, 6, 4.5, -4.5, .1, 50);
  camera.position.set(0, 12, 12);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight("#ffead6", 2.3);
  sun.position.set(-5, 9, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .025;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  scene.add(new THREE.HemisphereLight("#ddf3ff", "#9eb3ff", 1.85), sun);
  const island = buildIsland(scene);
  const { player, feet } = island;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = new THREE.Vector3();
  const delta = new THREE.Vector3();
  let frame = 0;
  let last = 0;

  function render(time: number) {
    frame = 0;
    delta.subVectors(target, player.position);
    const step = Math.min(.24, (time - last) * .006);
    last = time;
    if (delta.length() <= step || reduced.matches) {
      player.position.copy(target);
      player.rotation.y = 0;
      feet[0].position.z = feet[1].position.z = 0;
      visit(places.find(place => Math.hypot(place.x - target.x, place.z - target.z) < .78));
    } else {
      player.position.add(delta.setLength(step));
      player.rotation.y = Math.atan2(delta.x, delta.z);
      feet[0].position.z = Math.sin(time / 55) * .14;
      feet[1].position.z = -feet[0].position.z;
      frame = requestAnimationFrame(render);
    }
    renderer.render(scene, camera);
  }

  function walkTo(x: number, z: number) {
    target.set(THREE.MathUtils.clamp(x, -1.72, 1.72), 0, THREE.MathUtils.clamp(z, -2, 2));
    if (!frame) {
      visit();
      last = performance.now();
      frame = requestAnimationFrame(render);
    }
  }

  function tap(event: MouseEvent) {
    // Orthographic view at 45 degrees with a fixed 4:3 viewport.
    const x = 12 * (event.offsetX / canvas.clientWidth - .5);
    const z = 9 * Math.SQRT2 * (event.offsetY / canvas.clientHeight - .5);
    if (Math.abs(x) > 2.1) walkTo(Math.sign(x) * 1.72, z < -.6 ? -2 : 2);
    else walkTo(x, z);
  }

  function move(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    const x = ["arrowright", "d"].includes(key) ? 1 : ["arrowleft", "a"].includes(key) ? -1 : 0;
    const z = ["arrowdown", "s"].includes(key) ? 1 : ["arrowup", "w"].includes(key) ? -1 : 0;
    if (!x && !z) return;
    event.preventDefault();
    walkTo(target.x + x * .86, target.z + z);
  }

  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.render(scene, camera);
  });
  resize.observe(canvas);
  canvas.addEventListener("click", tap);
  window.addEventListener("keydown", move);

  return {
    walkTo,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", move);
      canvas.removeEventListener("click", tap);
      resize.disconnect();
      island.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
