import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { portraitPath } from "@/data/assets";
import { artwork, type Artwork, type Decoration } from "./art";
import { orbitView } from "./orbit-view";
import { walkView } from "./walk-view";
import type { Condition } from "./weather";

type Point = [number, number, number];
type Paint = string | THREE.MeshBasicMaterial | THREE.MeshLambertMaterial;
const ink = "#20253a",
  charcoal = "#37435c",
  cream = "#fff1d7",
  oak = "#d58b54";

function furnish(dark: boolean, season: Decoration, date: number, weather?: Condition) {
  const scene = new THREE.Scene();
  const targets = new Map<string, { center: Point; width: number; height: number }>();
  function action(id: string, center: Point, width: number, height: number) {
    targets.set(id, { center, width, height });
  }

  const paints = new Map<string, THREE.MeshPhongMaterial>();
  const screens = new Map<Artwork, THREE.CanvasTexture>();
  const leaves: THREE.Mesh[] = [];
  let parent: THREE.Group | THREE.Scene = scene;
  function place(shape: THREE.BufferGeometry, xyz: Point, color: Paint) {
    if (typeof color === "string" && !paints.has(color))
      paints.set(color, new THREE.MeshPhongMaterial({ color, shininess: 14, specular: "#15161d" }));
    const mesh = new THREE.Mesh(shape, typeof color === "string" ? paints.get(color)! : color);
    mesh.position.set(...xyz);
    mesh.castShadow = mesh.receiveShadow = typeof color === "string";
    parent.add(mesh);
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
    let map = screens.get(kind);
    if (!map) {
      map = new THREE.CanvasTexture(artwork(kind, dark, season, date));
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 2;
      screens.set(kind, map);
    }
    const panel = place(
      new THREE.PlaneGeometry(width, height),
      at,
      kind === "wood"
        ? new THREE.MeshLambertMaterial({ map })
        : new THREE.MeshBasicMaterial({ map, transparent: kind === "logo" || kind === "apple" }),
    );
    panel.rotation.y = yaw;
    return panel;
  }
  function glow(color: string, at: Point, power: number, distance: number) {
    const light = new THREE.PointLight(color, power, distance, 1.6);
    light.position.set(...at);
    scene.add(light);
  }
  const haze = document.createElement("canvas");
  haze.width = haze.height = 96;
  const brush = haze.getContext("2d")!;
  const fade = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.4, "#ffffff68");
  fade.addColorStop(1, "#ffffff00");
  brush.fillStyle = fade;
  brush.fillRect(0, 0, 96, 96);
  const soft = new THREE.CanvasTexture(haze);
  function halo(at: Point, w: number, h: number, color: string, opacity: number) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: soft,
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    sprite.position.set(...at);
    sprite.scale.set(w, h, 1);
    scene.add(sprite);
    return sprite;
  }
  function shade(at: Point, w: number, h: number) {
    const shade = place(
      new THREE.PlaneGeometry(w, h),
      at,
      new THREE.MeshBasicMaterial({ map: soft, transparent: true, color: "#140921", opacity: 0.66, depthWrite: false }),
    );
    shade.rotation.x = -Math.PI / 2;
  }
  const neon = new THREE.MeshBasicMaterial({ color: dark ? "#68e7ff" : "#558abb" });
  const gold = new THREE.MeshBasicMaterial({ color: "#ffdd8c" });
  const wood = dark ? "#b37153" : oak;
  const wall = dark ? "#353361" : "#b6d7de";
  scene.add(new THREE.HemisphereLight(dark ? "#b4caff" : "#fff8ee", dark ? "#947dac" : "#e4c9c0", dark ? 1.21 : 1.96));
  const sun = new THREE.DirectionalLight(dark ? "#b7cfff" : "#ffedd3", dark ? 1.37 : 2.05);
  sun.position.set(4, 9, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 24 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 3;
  scene.add(sun);

  // Cutaway shell, planked floor and a window overlooking the city.
  box([0, -0.23, 0], [8.6, 0.46, 6.35], dark ? "#1c2347" : "#64838f", 0.16);
  for (let i = 0; i < 12; i++)
    box([0, 0, -2.86 + i * 0.52], [8.51, 0.1, 0.514], [wood, "#bf7950", "#c88458"][i % 3], 0.025);
  box([0, 2.68, -3.04], [8.6, 5.52, 0.25], wall, 0.07);
  box([-4.17, 2.68, 0], [0.25, 5.52, 6.29], dark ? "#424c76" : "#94becb", 0.07);
  // The cutaway becomes a complete room only behind the first-person camera.
  const interior = new THREE.Group();
  parent = interior;
  box([0, 5.61, 0], [8.8, .2, 6.6], dark ? "#282454" : "#f2f1eb");
  box([0, 2.72, 3.28], [8.8, 5.6, .24], wall);
  box([4.35, 2.72, 0], [.24, 5.6, 6.6], wall);
  box([0, 5.36, -2.88], [8.5, .035, .07], neon);
  box([0, 5.49, .55], [3.6, .08, .45], gold);
  for (let i = 0; i < 19; i++) {
    box([4.19, 2.72, -2.78 + i * .32], [.09, 5.5, .12], dark ? "#524570" : oak);
  }
  for (let i = 0; i < 3; i++) {
    const z = -1.4 + i * 1.65;
    box([4.08, 3.66, z], [.16, 1.6, 1.31], ink, .035);
    picture((["logo", "art", "window"] as const)[i], [3.99, 3.66, z], 1.22, i ? 1.5 : .57, -Math.PI / 2);
  }
  scene.add(interior);
  parent = scene;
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
  halo([-3.67, 3.5, 0.22], 4.4, 4, dark ? "#a35eff" : "#ffe2ac", 0.24);
  box([0.35, 0.08, 1.14], [5.5, 0.07, 3.26], dark ? "#7062a6" : "#f1b75f", 0.035);
  box([0.35, 0.121, 1.14], [5.23, 0.02, 2.99], dark ? "#444873" : "#f9db99");
  for (const x of [-1.97, 2.67]) box([x, 0.136, 1.14], [0.05, 0.012, 2.9], cream);
  shade([0.61, 0.15, 1.36], 3.8, 2.9);
  shade([0.26, 0.065, -1.33], 7.3, 2.66);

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
      leaves.push(leaf);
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
  box([-2.49, 3.55, -2.79], [1.69, 0.58, 0.19], ink, 0.08);
  picture("clock", [-2.49, 3.55, -2.686], 1.55, 0.46);
  box([-2.43, 3.95, -2.5], [2.54, 0.034, 0.12], gold);
  if (dark) {
    glow("#ff9552", [-2.48, 3.84, -2.38], 1.25, 2);
    halo([0.28, 4.73, -2.72], 2.95, 1.9, "#2dd3ff", 0.36);
    halo([-2.46, 3.91, -2.42], 2.25, 0.5, "#ff9d50", 0.42);
  }
  picture("logo", [0.25, 4.77, -2.87], 1.62, 0.74);
  if (dark) glow("#4eceff", [0.26, 4.73, -2.52], 1.9, 2.1);
  box([2.96, 4.45, -2.83], [1.2, 1.36, 0.1], cream, 0.055);
  picture("calendar", [2.96, 4.44, -2.77], 1.15, 1.3);
  for (const dx of [-0.33, 0.33]) box([2.96 + dx, 5.1, -2.74], [0.08, 0.24, 0.08], ink, 0.04);
  action("calendar", [2.96, 4.45, -2.75], 1.1, 1.13);
  box([1.71, 4.74, -2.82], [1.08, 1.08, 0.11], oak, 0.035);
  box([1.71, 4.74, -2.765], [0.99, 0.99, 0.02], gold);
  // Keep the seasonal print visible until the portrait is ready.
  const framePanel = picture("art", [1.71, 4.74, -2.75], 0.95, 0.95);
  const portrait = new Image();
  portrait.onload = () => {
    const map = new THREE.Texture(portrait);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 2;
    map.needsUpdate = true;
    framePanel.material.map = map;
  };
  if (season !== "default") portrait.onerror = () => {
    portrait.onerror = null;
    portrait.src = portraitPath("default");
  };
  portrait.src = portraitPath(season);

  // Desk, drawers and backlighting.
  box([0.35, 1.82, -1.42], [7, 0.2, 2.58], oak, 0.075);
  const desktop = picture("wood", [0.35, 1.922, -1.42], 6.88, 2.46);
  desktop.rotation.x = -Math.PI / 2;
  desktop.receiveShadow = true;
  shade([0.06, 1.929, -2], 3.5, 1.36);
  shade([-2.12, 1.929, -1.02], 2.2, 1.71);
  box([0.35, 1.724, -0.206], [6.8, 0.04, 0.072], neon);
  if (dark) {
    glow("#6c55ff", [0.3, 1.45, -0.67], 3.9, 3.45);
    halo([0.33, 1.63, -0.17], 4.8, 0.51, "#9681ff", 0.32);
  }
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
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 2.89, -2.14),
    new THREE.Vector3(0.38, 2.15, -2.29),
    new THREE.Vector3(1.1, 1.98, -2.53),
    new THREE.Vector3(1.8, 1.91, -2.83),
  ]);
  place(new THREE.TubeGeometry(cable, 18, 0.029, 6, false), [0, 0, 0], ink);

  box([0.1, 2, -0.76], [1.67, 0.075, 0.6], charcoal, 0.035);
  picture("keyboard", [0.1, 2.04, -0.76], 1.61, 0.55).rotation.x = -Math.PI / 2;
  oval([1.39, 2.05, -0.75], [0.16, 0.12, 0.28], cream);

  // MacBook with a recessed keyboard, trackpad and aluminium lid.
  const silver = "#d5d7de";
  box([-2.12, 1.967, -1.04], [1.7, 0.08, 1.16], silver, 0.04);
  picture("keycaps", [-2.12, 2.01, -1.25], 1.46, 0.49).rotation.x = -Math.PI / 2;
  box([-2.12, 2.008, -0.74], [0.74, 0.01, 0.39], "#aab0ba", 0.005);
  box([-2.12, 2.014, -0.74], [0.72, 0.008, 0.37], "#cacdd5");
  box([-2.12, 2.55, -1.64], [1.7, 1.13, 0.06], silver, 0.03).rotation.x = -0.13;
  box([-2.12, 2.55, -1.61], [1.68, 1.11, 0.012], "#090a0d").rotation.x = -0.13;
  picture("laptop", [-2.12, 2.55, -1.6], 1.6, 1.01).rotation.x = -0.13;
  picture("apple", [-2.12, 2.55, -1.675], 0.33, 0.33).rotation.set(-0.13, Math.PI, 0);
  action("laptop", [-2.12, 2.43, -1.3], 1.63, 1.28);

  // Angled task light, hi-fi speaker, phone stand and espresso cup.
  cylinder([3.33, 2, -2.19], 0.4, 0.13, ink);
  box([3.33, 2.6, -2.19], [0.09, 1.28, 0.1], ink).rotation.z = 0.17;
  box([3.04, 3.36, -2.19], [0.1, 0.81, 0.11], ink).rotation.z = -0.94;
  oval([3.22, 3.14, -2.19], [0.13, 0.13, 0.13], oak);
  cylinder([2.71, 3.52, -2.17], 0.23, 0.49, "#ff9e32", 0.47).rotation.z = -0.33;
  cylinder([2.64, 3.29, -2.17], 0.445, 0.03, gold).rotation.z = -0.33;
  glow("#ffac51", [2.55, 3.12, -2.08], dark ? 5.5 : 1.8, 3.6);
  halo([2.49, 3.19, -2.01], 2.1, 1.6, "#ff9933", dark ? 0.78 : 0.38);
  halo([2.6, 3.25, -2.1], 1.04, 0.47, "#ffe8a3", 0.85);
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
  box([3.32, 2, -0.63], [0.78, 0.13, 0.55], ink, 0.05);
  box([3.32, 2.51, -0.69], [0.56, 1.02, 0.105], "#92939d", 0.06).rotation.x = -0.23;
  box([3.32, 2.52, -0.64], [0.54, 0.99, 0.02], "#070709", 0.01).rotation.x = -0.23;
  picture("phone", [3.32, 2.52, -0.627], 0.5, 0.95).rotation.x = -0.23;
  box([3.32, 2.94, -0.72], [0.17, 0.044, 0.03], "#070709", 0.015).rotation.x = -0.23;
  action("phone", [3.34, 2.51, -0.63], 0.65, 1.04);
  cylinder([-1.03, 2.19, -0.47], 0.227, 0.45, "#f58a43", 0.19);
  cylinder([-1.03, 2.42, -0.47], 0.19, 0.017, "#462421");
  place(new THREE.TorusGeometry(0.13, 0.04, 8, 24), [-1.27, 2.21, -0.47], "#f58a43");
  action("cup", [-1.07, 2.22, -0.46], 0.62, 0.65);
  const steam = Array.from({ length: 8 }, () => halo([-1.03, 2.48, -0.47], 0.2, 0.4, "#fff5e2", 0.26));

  // Swivel chair and low sideboard.
  cylinder([0.61, 0.59, 1.36], 0.105, 0.89, ink);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    box([0.61 + 0.44 * Math.sin(a), 0.29, 1.36 + 0.44 * Math.cos(a)], [0.105, 0.105, 0.9], ink, 0.035).rotation.y = a;
    oval([0.61 + 0.85 * Math.sin(a), 0.208, 1.36 + 0.85 * Math.cos(a)], [0.125, 0.125, 0.125], charcoal);
  }
  const seat = new THREE.Group();
  parent = seat;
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
  const pivot = new THREE.Group();
  pivot.position.set(0.61, 0, 1.36);
  seat.position.copy(pivot.position).negate();
  pivot.add(seat);
  scene.add(pivot);
  parent = scene;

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
  // The Mac Studio sits on a low oak stand beside the desk.
  shade([3.19, 0.064, 1.56], 2.1, 2.2);
  for (const x of [2.55, 3.83]) {
    for (const z of [0.92, 2.2]) box([x, 0.77, z], [0.1, 1.42, 0.1], charcoal, 0.02);
  }
  for (const y of [0.32, 1.47]) box([3.19, y, 1.56], [1.56, 0.13, 1.56], oak, 0.05);
  cylinder([3.19, 1.57, 1.56], 0.57, 0.07, "#30333b");
  box([3.19, 1.875, 1.56], [1.38, 0.55, 1.38], silver, 0.115);
  picture("apple", [3.19, 2.153, 1.61], 0.37, 0.37).rotation.x = -Math.PI / 2;
  for (const x of [2.81, 2.97]) box([x, 1.86, 2.25], [0.1, 0.043, 0.02], ink, 0.01);
  box([3.42, 1.86, 2.25], [0.23, 0.025, 0.02], ink);
  oval([3.67, 1.86, 2.25], [0.021, 0.021, 0.016], gold);

  // The kitten jumps between the Mac Studio and the desk.
  const kitten = new THREE.Group();
  const catCenter: Point = [0, 0, 0];
  action("cat", catCenter, 1.04, .68);
  let pettedAt = -Infinity;
  function pet() {
    pettedAt = performance.now();
  }
  parent = kitten;
  const fur = "#ff9d42";
  oval([.09, .18, -.02], [.41, .21, .265], fur);
  const head = new THREE.Group();
  kitten.add(head);
  parent = head;
  oval([-.2, .21, .08], [.254, .207, .223], fur);
  for (const side of [-1, 1]) {
    const x = -.2 + side * .139;
    cylinder([x, .397, .073], .014, .212, fur, .103).rotation.z = -.24 * side;
    oval([-.2 + side * .087, .211, .284], [.043, .014, .014], ink);
    oval([-.2 + side * .038, .159, .291], [.058, .043, .024], cream);
  }
  oval([-.2, .177, .32], [.023, .014, .013], "#853d34");
  parent = kitten;
  for (const x of [-.339, -.061]) oval([x, .078, .237], [.098, .064, .112], cream);
  for (let i = 0; i < 3; i++) {
    oval([.11 + .09 * i, .35 - .022 * i, -.008], [.028, .041, .125], "#bc5628");
  }
  const tail = new THREE.CatmullRomCurve3([
    new THREE.Vector3(.38, .18, 0), new THREE.Vector3(.46, .12, .17),
    new THREE.Vector3(.32, .081, .27), new THREE.Vector3(.084, .082, .281),
  ]);
  place(new THREE.TubeGeometry(tail, 12, .057, 8, false), [0, 0, 0], fur);
  oval([.064, .08, .28], [.075, .057, .057], cream);
  kitten.rotation.y = .32;
  scene.add(kitten);
  parent = scene;
  // Bake stationary parts into one draw call per rigid assembly.
  const solid = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: "#15161d" });
  for (const group of [scene, seat, kitten, head, interior]) {
    const pieces: THREE.BufferGeometry[] = [];
    for (const mesh of [...group.children]) {
      if (!(mesh instanceof THREE.Mesh) || !mesh.material.isMeshPhongMaterial || leaves.includes(mesh)) continue;
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      geometry.applyMatrix4(mesh.matrix);
      const colors = new Float32Array(geometry.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3) mesh.material.color.toArray(colors, i);
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      pieces.push(geometry);
      group.remove(mesh);
    }
    const assembly = new THREE.Mesh(mergeGeometries(pieces), solid);
    assembly.castShadow = group === scene || group === seat;
    assembly.receiveShadow = true;
    group.add(assembly);
  }
  let frame = -1,
    minute = -1;
  function animate(t: number, chair: number, key?: string) {
    const age = Math.min(1, (performance.now() - pettedAt) / 1800);
    const purr = t === 0 || age === 1 ? 0 : Math.sin(Math.PI * age);
    head.position.y = .15 * purr;
    head.rotation.z = .23 * purr * Math.sin(4 * Math.PI * age);
    const jump = THREE.MathUtils.smoothstep(Math.abs(t % 26 - 13), 6, 6.85);
    kitten.position.set(2.43 + .76 * jump, 1.93 + .22 * jump + 3 * jump * (1 - jump), -.52 + 1.72 * jump);
    const moved = catCenter[0] !== kitten.position.x;
    kitten.position.toArray(catCenter);
    catCenter[1] += .26;
    kitten.scale.y = 1 + .044 * Math.sin(t * 3) + .4 * jump * (1 - jump);
    pivot.rotation.y = chair;
    leaves.forEach((leaf, i) => (leaf.rotation.x = 0.19 + (i % 9) * 0.106 + 0.055 * Math.sin(t * 1.5 + i * 0.78)));
    neon.color.setHSL(0.54 + 0.12 * Math.sin(t * 0.86), 0.96, dark ? 0.7 : 0.52);
    steam.forEach((p, i) => {
      const u = (t * 0.5 + i / steam.length) % 1;
      p.position.set(
        -1.03 + 0.118 * Math.sin(u * 8 + t * 1.8) * u,
        2.44 + u * 0.97,
        -0.46 + 0.045 * Math.cos(t * 3 + u * 6),
      );
      p.scale.set(0.104 + u * 0.27, 0.27 + 0.21 * u, 1);
      p.material.opacity = 0.36 * (1 - u);
    });
    const next = Math.floor(t * 8),
      now = Math.floor(Date.now() / 60000);
    if (frame === next && minute === now) return moved;
    for (const kind of ["monitor", "window", "keyboard", "laptop", "clock", "phone"] as const) {
      if (kind === "clock" || kind === "phone" ? minute === now : frame === next && minute === now) continue;
      const map = screens.get(kind)!;
      artwork(kind, dark, season, date, t, map.image, key, weather);
      map.needsUpdate = true;
    }
    frame = next;
    minute = now;
    return moved;
  }
  function setWeather(condition?: Condition) {
    weather = condition;
    frame = -1;
  }
  return { scene, targets, animate, interior, portrait, pet, setWeather };
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (object instanceof THREE.DirectionalLight) object.shadow.dispose();
    if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
}

export function createRoom(viewport: HTMLElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const view = orbitView(canvas);
  let model: ReturnType<typeof furnish> | undefined;
  let lastKey = "";
  let weather: Condition | undefined;
  return {
    ...view.controls,
    pet: () => model?.pet(),
    reveal(reduced: boolean) {
      viewport.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
    },
    setWeather(condition?: Condition) {
      if (weather === condition) return;
      weather = condition;
      model?.setWeather(weather);
      // Wake the active camera even when reduced motion has stopped its render loop.
      canvas.dispatchEvent(new Event("weatherchange"));
    },
    show(root: HTMLElement, dark: boolean, season: Decoration, date: number, reduced: boolean,
         walk: HTMLElement | null, sitting: boolean) {
      const key = [dark, season, date].join();
      if (!model || key !== lastKey) {
        if (model) disposeScene(model.scene);
        model = furnish(dark, season, date, weather);
        renderer.shadowMap.needsUpdate = true;
        lastKey = key;
      }
      // Both cameras use the same canvas, scene and WebGL context.
      model.interior.visible = Boolean(walk);
      if (walk) return walkView(walk, renderer, model, reduced, sitting);
      viewport.append(canvas);
      return view.start(root, renderer, model, reduced);
    },
    dispose() {
      if (model) disposeScene(model.scene);
      renderer.dispose();
      canvas.remove();
    },
  };
}
