import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { artwork, type Artwork, type Decoration } from "./art";

type Point = [number, number, number];
type Paint = string | THREE.MeshBasicMaterial;
const ink = "#20253a",
  charcoal = "#37435c",
  cream = "#fff1d7",
  oak = "#d58b54";

function furnish(dark: boolean, season: Decoration, date: number) {
  const scene = new THREE.Scene();
  const targets = new Map<string, { center: Point; width: number; height: number }>();
  function action(id: string, center: Point, width: number, height: number) {
    targets.set(id, { center, width, height });
  }

  const paints = new Map<string, THREE.MeshLambertMaterial>();
  function place(shape: THREE.BufferGeometry, xyz: Point, color: Paint) {
    if (typeof color === "string" && !paints.has(color)) paints.set(color, new THREE.MeshLambertMaterial({ color }));
    const mesh = new THREE.Mesh(shape, typeof color === "string" ? paints.get(color)! : color);
    mesh.position.set(...xyz);
    mesh.castShadow = mesh.receiveShadow = typeof color === "string";
    scene.add(mesh);
    return mesh;
  }
  function box(at: Point, size: Point, color: Paint, radius = 0) {
    return place(radius ? new RoundedBoxGeometry(...size, 2, radius) : new THREE.BoxGeometry(...size), at, color);
  }
  function cylinder(at: Point, radius: number, height: number, color: Paint, bottom = radius) {
    return place(new THREE.CylinderGeometry(radius, bottom, height, 24), at, color);
  }
  function oval(at: Point, size: Point, color: Paint) {
    const mesh = place(new THREE.SphereGeometry(1, 16, 12), at, color);
    mesh.scale.set(...size);
    return mesh;
  }
  function picture(kind: Artwork, at: Point, width: number, height: number, yaw = 0) {
    const map = new THREE.CanvasTexture(artwork(kind, dark, season, date));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const panel = place(
      new THREE.PlaneGeometry(width, height),
      at,
      new THREE.MeshBasicMaterial({ map, transparent: true }),
    );
    panel.rotation.y = yaw;
    return panel;
  }
  function glow(color: string, at: Point, power: number, distance: number) {
    const light = new THREE.PointLight(color, power, distance, 1.6);
    light.position.set(...at);
    scene.add(light);
  }
  const neon = new THREE.MeshBasicMaterial({ color: dark ? "#68e7ff" : "#558abb" });
  const gold = new THREE.MeshBasicMaterial({ color: "#ffdd8c" });
  const wood = dark ? "#b37153" : oak;
  const wall = dark ? "#354069" : "#b6d7de";
  scene.add(new THREE.HemisphereLight(dark ? "#c5d3ff" : "#fff8ee", dark ? "#947dac" : "#e4c9c0", dark ? 1.48 : 2.1));
  const sun = new THREE.DirectionalLight(dark ? "#b7cfff" : "#ffedd3", dark ? 1.85 : 2.25);
  sun.position.set(4, 9, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 24 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  // Cutaway shell, planked floor and a window overlooking the city.
  box([0, -0.23, 0], [8.6, 0.46, 6.35], dark ? "#1c2347" : "#64838f", 0.16);
  for (let i = 0; i < 12; i++)
    box([0, 0, -2.86 + i * 0.52], [8.51, 0.1, 0.514], [wood, "#bf7950", "#c88458"][i % 3], 0.025);
  box([0, 2.68, -3.04], [8.6, 5.52, 0.25], wall, 0.07);
  box([-4.17, 2.68, 0], [0.25, 5.52, 6.29], dark ? "#424c76" : "#94becb", 0.07);
  box([0, 0.19, -2.88], [8.4, 0.3, 0.12], charcoal);
  box([-4, 0.19, 0], [0.12, 0.3, 6.05], charcoal);
  box([0, 5.45, -3.04], [8.58, 0.09, 0.27], cream, 0.03);
  box([-4.17, 5.45, 0.06], [0.27, 0.09, 6.15], cream, 0.03);
  box([-4, 3.48, 0.23], [0.2, 3.06, 4.23], ink, 0.06);
  picture("window", [-3.887, 3.48, 0.23], 4, 2.83, Math.PI / 2);
  for (const z of [-0.47, 0.93]) box([-3.84, 3.48, z], [0.1, 2.91, 0.072], ink);
  box([-3.84, 4.11, 0.23], [0.1, 0.065, 4.08], ink);
  box([-3.84, 1.96, 0.23], [0.5, 0.13, 4.5], oak, 0.035);
  glow(dark ? "#ff7196" : "#ffe8bc", [-3.4, 3.3, 0.2], dark ? 4 : 2, 4.5);
  box([0.35, 0.08, 1.14], [5.5, 0.07, 3.26], dark ? "#7062a6" : "#f1b75f", 0.035);
  box([0.35, 0.121, 1.14], [5.23, 0.02, 2.99], dark ? "#444873" : "#f9db99");
  for (const x of [-1.97, 2.67]) box([x, 0.136, 1.14], [0.05, 0.012, 2.9], cream);

  function plant(x: number, y: number, z: number, s: number) {
    cylinder([x, y + 0.25 * s, z], 0.36 * s, 0.5 * s, cream, 0.27 * s);
    cylinder([x, y + 0.5 * s, z], 0.31 * s, 0.03, "#4f332c");
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        spread = 0.11 + i * 0.035;
      const leaf = oval(
        [x + Math.sin(a) * spread * s, y + (1.08 - i * 0.047) * s, z + Math.cos(a) * spread * s],
        [0.13 * s, 0.46 * s, 0.09 * s],
        ["#13ab82", "#72c562", "#078573"][i % 3],
      );
      leaf.rotation.set(0.19 + i * 0.106, a, 0, "YXZ");
    }
  }

  // Wall shelf, neon monogram and tear-off calendar.
  box([-2.44, 4.02, -2.58], [2.83, 0.13, 0.61], wood, 0.04);
  for (let i = 0; i < 6; i++) {
    const h = 0.55 + (i % 3) * 0.11;
    box(
      [-3.61 + i * 0.185, 4.08 + h / 2, -2.58],
      [0.174, h, 0.37],
      ["#f69548", "#468bba", cream, "#426a92", "#59b9ac", "#d95c47"][i],
      0.018,
    );
  }
  plant(-1.64, 4.09, -2.56, 0.71);
  picture("logo", [0.25, 4.77, -2.87], 1.62, 0.74);
  if (dark) glow("#4eceff", [0.26, 4.73, -2.52], 1.9, 2.1);
  box([2.96, 4.45, -2.83], [1.2, 1.36, 0.1], cream, 0.055);
  picture("calendar", [2.96, 4.44, -2.77], 1.15, 1.3);
  for (const dx of [-0.33, 0.33]) box([2.96 + dx, 5.1, -2.74], [0.08, 0.24, 0.08], ink, 0.04);
  action("calendar", [2.96, 4.45, -2.75], 1.1, 1.13);
  box([1.75, 4.48, -2.82], [0.9, 0.94, 0.11], oak, 0.03);
  picture("art", [1.75, 4.48, -2.75], 0.77, 0.81);

  // Desk, drawers and backlighting.
  box([0.35, 1.82, -1.42], [7, 0.2, 2.58], oak, 0.075);
  box([0.35, 1.7, -1.42], [6.83, 0.07, 2.45], "#864a34");
  box([0.35, 1.96, -2.66], [6.72, 0.07, 0.07], neon);
  for (const x of [-2.47, 3.17]) {
    box([x, 0.88, -1.44], [1.12, 1.67, 2.16], charcoal, 0.055);
    for (let j = 0; j < 3; j++) {
      box([x, 0.37 + j * 0.52, -0.34], [1.04, 0.48, 0.09], dark ? "#586480" : "#e8dccc", 0.025);
      box([x, 0.47 + j * 0.52, -0.27], [0.45, 0.05, 0.07], ink, 0.02);
    }
  }
  box([0.27, 1.94, -0.87], [3.06, 0.045, 1.29], ink, 0.02);
  box([0.06, 2, -2.02], [1.22, 0.12, 0.6], ink, 0.05);
  box([0.06, 2.45, -2.09], [0.27, 0.95, 0.16], charcoal);
  box([0.06, 3.24, -2], [3.04, 1.76, 0.18], ink, 0.09);
  picture("monitor", [0.06, 3.25, -1.9], 2.9, 1.55);
  box([0.06, 2.42, -1.9], [0.23, 0.025, 0.015], neon);
  action("monitor", [0.06, 3.24, -1.88], 2.6, 1.48);
  glow("#429bff", [0.05, 3.1, -2.36], dark ? 4.5 : 0.85, 3.5);

  function keyboard(x: number, y: number, z: number, scale: number) {
    box([x, y, z], [1.67 * scale, 0.075, 0.6 * scale], charcoal, 0.035);
    picture("keyboard", [x, y + 0.04, z], 1.61 * scale, 0.55 * scale).rotation.x = -Math.PI / 2;
  }
  keyboard(0.1, 2, -0.76, 1);
  oval([1.39, 2.05, -0.75], [0.16, 0.12, 0.28], cream);
  box([-2.12, 1.983, -1.04], [1.64, 0.11, 1.16], "#aab9d2", 0.055);
  keyboard(-2.12, 2.055, -1.2, 0.86);
  box([-2.12, 2.048, -0.68], [0.59, 0.02, 0.31], "#8597b7");
  box([-2.12, 2.57, -1.6], [1.66, 1.13, 0.08], charcoal, 0.04).rotation.x = -0.13;
  picture("laptop", [-2.12, 2.57, -1.55], 1.55, 1).rotation.x = -0.13;
  action("laptop", [-2.12, 2.43, -1.3], 1.63, 1.28);

  // Angled task light, hi-fi speaker, phone stand and espresso cup.
  cylinder([3.33, 2, -2.19], 0.4, 0.13, ink);
  box([3.33, 2.6, -2.19], [0.09, 1.28, 0.1], ink).rotation.z = 0.17;
  box([3.04, 3.36, -2.19], [0.1, 0.81, 0.11], ink).rotation.z = -0.94;
  oval([3.22, 3.14, -2.19], [0.13, 0.13, 0.13], oak);
  cylinder([2.71, 3.52, -2.17], 0.23, 0.49, "#ff9e32", 0.47).rotation.z = -0.33;
  cylinder([2.64, 3.29, -2.17], 0.445, 0.03, gold).rotation.z = -0.33;
  glow("#ffac51", [2.55, 3.12, -2.08], dark ? 5.5 : 1.8, 3.6);
  action("lamp", [2.74, 3.49, -2.12], 0.95, 0.79);
  box([1.99, 2.4, -1.72], [0.68, 0.95, 0.64], ink, 0.095);
  for (const [y, r] of [
    [2.2, 0.235],
    [2.66, 0.116],
  ]) {
    cylinder([1.99, y, -1.398], r, 0.07, neon).rotation.x = Math.PI / 2;
    cylinder([1.99, y, -1.35], r * 0.84, 0.055, charcoal).rotation.x = Math.PI / 2;
    oval([1.99, y, -1.32], [r * 0.43, r * 0.43, 0.07], ink);
  }
  action("speaker", [1.96, 2.45, -1.36], 0.69, 0.88);
  box([3, 2, -0.63], [0.78, 0.13, 0.55], ink, 0.05);
  box([3, 2.51, -0.69], [0.59, 1.07, 0.105], ink, 0.06).rotation.x = -0.23;
  picture("phone", [3, 2.52, -0.627], 0.5, 0.95).rotation.x = -0.23;
  box([3, 2.96, -0.72], [0.2, 0.045, 0.03], ink);
  action("phone", [3.07, 2.49, -0.63], 0.65, 1.04);
  cylinder([-1.03, 2.19, -0.47], 0.227, 0.45, "#f58a43", 0.19);
  cylinder([-1.03, 2.42, -0.47], 0.19, 0.017, "#462421");
  place(new THREE.TorusGeometry(0.13, 0.04, 8, 24), [-1.27, 2.21, -0.47], "#f58a43");
  action("cup", [-1.07, 2.22, -0.46], 0.62, 0.65);

  // Swivel chair and low sideboard.
  cylinder([0.61, 0.59, 1.36], 0.105, 0.89, ink);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    box([0.61 + 0.44 * Math.sin(a), 0.29, 1.36 + 0.44 * Math.cos(a)], [0.105, 0.105, 0.9], ink, 0.035).rotation.y = a;
    oval([0.61 + 0.85 * Math.sin(a), 0.208, 1.36 + 0.85 * Math.cos(a)], [0.125, 0.125, 0.125], charcoal);
  }
  box([0.61, 1.14, 1.33], [1.58, 0.36, 1.47], ink, 0.16);
  box([0.61, 1.28, 1.33], [1.52, 0.21, 1.41], "#566281", 0.1);
  for (const x of [-0.24, 1.46]) {
    box([x, 1.36, 1.47], [0.09, 0.62, 0.12], ink);
    box([x, 1.69, 1.39], [0.19, 0.125, 0.85], charcoal, 0.06);
  }
  box([0.61, 2.04, 2.02], [1.57, 1.77, 0.26], charcoal, 0.125).rotation.x = 0.12;
  box([0.61, 2.04, 2.13], [1.38, 1.54, 0.22], ink, 0.1).rotation.x = 0.12;
  for (let j = 0; j < 6; j++) box([0.61, 1.77 + j * 0.14, 2.226 + j * 0.016], [1.14, 0.038, 0.038], "#464f6d", 0.017);
  box([0.61, 2.98, 2.13], [1.05, 0.43, 0.33], charcoal, 0.15);

  box([-3.26, 0.62, 1.26], [1.44, 1.14, 3.14], wood, 0.07);
  for (let j = 0; j < 3; j++) {
    box([-2.53, 0.64, 0.26 + j], [0.055, 0.99, 0.91], "#925039", 0.026);
    oval([-2.46, 0.8, 0.26 + j], [0.065, 0.065, 0.065], cream);
  }
  box([-3.24, 1.21, 1.3], [1.54, 0.12, 3.2], oak, 0.045);
  for (const [j, color] of ["#32a1a2", cream, "#e06339"].entries()) {
    box([-3.21, 1.35 + j * 0.14, 1.98], [0.99, 0.135, 1.29], color, 0.03);
  }
  picture("book", [-3.21, 1.706, 1.98], 0.94, 1.21).rotation.x = -Math.PI / 2;
  action("book", [-3.21, 1.63, 1.98], 1.26, 0.82);
  if (season === "christmas") {
    cylinder([-3.23, 1.51, 0.48], 0.24, 0.48, cream, 0.2);
    for (let i = 0; i < 3; i++) {
      cylinder([-3.23, 2 + i * 0.45, 0.48], 0.03, 1.04, ["#04785b", "#139466", "#28b277"][i], 0.73 - i * 0.13);
      for (let j = 0; j < 8; j++) {
        const a = j * 0.785 + i,
          r = 0.63 - i * 0.118;
        oval(
          [-3.23 + Math.cos(a) * r, 1.64 + i * 0.45, 0.48 + Math.sin(a) * r],
          [0.075, 0.075, 0.075],
          j % 2 ? "#fa394a" : gold,
        );
      }
    }
    oval([-3.23, 3.47, 0.48], [0.15, 0.15, 0.15], gold);
  } else if (season === "birthday") {
    cylinder([-3.22, 1.32, 0.49], 0.66, 0.1, cream);
    cylinder([-3.22, 1.66, 0.49], 0.59, 0.6, "#ea7699");
    cylinder([-3.22, 1.94, 0.49], 0.61, 0.16, cream);
    for (const x of [-3.52, -3.22, -2.92]) {
      cylinder([x, 2.24, 0.49], 0.044, 0.45, "#fb6977");
      oval([x, 2.54, 0.49], [0.074, 0.136, 0.074], gold);
    }
  } else {
    plant(-3.22, 1.28, 0.48, 1.28);
    if (["lunar-new-year", "womens-day", "valentine"].includes(season)) {
      for (let i = 0; i < 8; i++) {
        const x = -3.22 + Math.cos(i * 2.4) * 0.43,
          z = 0.48 + Math.sin(i * 2.4) * 0.42;
        for (let j = 0; j < 5; j++) {
          oval(
            [x + Math.sin(j * 1.257) * 0.112, 2.79 - i * 0.055 + Math.cos(j * 1.257) * 0.113, z],
            [0.097, 0.097, 0.07],
            season === "lunar-new-year" ? "#ffcc28" : "#ff739c",
          );
        }
      }
    }
  }
  plant(3.39, 0.06, 1.87, 1.27);
  return { scene, targets };
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (object instanceof THREE.DirectionalLight) object.shadow.dispose();
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
}

export function createRoom(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const height = 9.96,
    width = height * 1.26;
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 80);
  camera.position.set(8, 10.6, 14);
  camera.lookAt(0, 2.6, 0);
  camera.updateMatrixWorld();
  let model: ReturnType<typeof furnish> | undefined;
  let lastKey = "";
  return {
    draw(dark: boolean, season: Decoration, date: number) {
      const key = [dark, season, date].join();
      if (!model || key !== lastKey) {
        if (model) disposeScene(model.scene);
        model = furnish(dark, season, date);
        lastKey = key;
      }
      const ratio = Math.min(window.devicePixelRatio, 2);
      renderer.setSize(canvas.clientWidth * ratio, canvas.clientHeight * ratio, false);
      renderer.render(model.scene, camera);
      const points = new Map<string, { x: number; y: number; width: number; height: number }>();
      model.targets.forEach((target, id) => {
        const p = new THREE.Vector3(...target.center).project(camera);
        points.set(id, { x: (1 + p.x) / 2, y: (1 - p.y) / 2, width: target.width / width, height: target.height / height });
      });
      return points;
    },
    dispose() {
      if (model) disposeScene(model.scene);
      renderer.dispose();
    },
  };
}
