import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function buildIsland(scene: THREE.Scene) {
  const block = new RoundedBoxGeometry(1, 1, 1, 1, .08);
  const pine = new THREE.ConeGeometry(1, 1, 7);
  const materials = new Map<string, THREE.MeshLambertMaterial>();
  const ink = "#203655", stone = "#d6e4f0", aqua = "#64fff3", gold = "#ffcf66", red = "#ef5551";

  function box(color: string, x: number, y: number, z: number, w: number, h: number, d: number,
               parent: THREE.Object3D = scene, shape: THREE.BufferGeometry = block) {
    let material = materials.get(color);
    if (!material) {
      const lit = color === gold || color === aqua;
      material = new THREE.MeshLambertMaterial({ color, emissive: lit ? color : 0, emissiveIntensity: .45 });
      materials.set(color, material);
    }
    const mesh = new THREE.Mesh(shape, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  box(ink, 0, -.72, 0, 10.7, .7, 7.9);
  box(aqua, 0, -.45, 0, 10.97, .09, 8.17);
  box("#447a91", 0, -.25, 0, 11.1, .35, 8.3);
  box("#50b991", 0, -.08, 0, 11, .16, 8.2);
  for (let i = -2; i <= 2; i++) {
    for (let j = -3; j <= 3; j++) {
      box((i + j) % 2 ? "#a1afbb" : "#bbcad4", i * .86, .016, j * .86, .84, .045, .84);
    }
  }
  for (const side of [-1, 1]) {
    for (const z of [-3.32, 3.32]) {
      box(ink, side * 1.95, .43, z, .09, .86, .09);
      box(gold, side * 1.95, .95, z, .24, .32, .24);
      box(ink, side * 1.95, 1.15, z, .3, .08, .3);
    }
    for (const z of [-3.2, -.42, .55, 3.15]) {
      const x = side * (Math.abs(z) > 1 ? 4.82 : 4.52);
      box("#794740", x, .23, z, .2, .46, .2);
      box("#106460", x, .85, z, .55, 1.25, .55, scene, pine);
      box("#28a47d", x, 1.3, z, .41, 1.12, .41, scene, pine);
    }
    box("#166d67", side * 3.2, .18, 0, 1.75, .36, .65);
    for (let i = 0; i < 5; i++) box(i % 2 ? red : gold, side * (2.52 + i * .33), .37, .07, .17, .18, .17);
    for (const z of [-2, 2]) {
      box(stone, side * 3.39, .09, z, 2.37, .17, 2.25);
      box(aqua, side * 1.72, .05, z, .64, .04, .64).rotation.y = Math.PI / 4;
    }
  }

  // Projects studio with a rooftop antenna and a glowing code sign.
  box("#427bdb", -3.4, .97, -2, 2, 1.63, 1.65);
  box(ink, -3.4, 1, -1.16, 1.86, 1.2, .1);
  for (const side of [-1, 1]) {
    for (const part of [-1, 1]) {
      box(aqua, -3.4 + side * .42, 1 + part * .11, -1.08, .37, .085, .09).rotation.z = -side * part * .65;
    }
  }
  box(stone, -3.4, 1, -1.08, .085, .67, .1).rotation.z = -.28;
  box(stone, -3.4, 1.8, -2, 2.2, .16, 1.88);
  box(ink, -3.4, 1.9, -2, 1.86, .09, 1.47);
  box(stone, -4, 2.21, -2.4, .06, .64, .06);
  box(red, -4, 2.55, -2.4, .14, .14, .14);

  // Skills library with a pitched roof and two shelves.
  box("#c97a46", 3.4, .86, -2, 1.95, 1.42, 1.6);
  box(ink, 3.4, .86, -1.18, 1.78, 1.3, .1);
  for (const side of [-1, 1]) {
    box(red, 3.4 + side * .55, 1.81, -2, 1.32, .18, 1.96).rotation.z = -side * .48;
    box(stone, 3.4 + side * .98, .93, -1.11, .15, 1.52, .2);
  }
  for (const y of [.32, .92]) {
    box(stone, 3.4, y, -1.07, 1.78, .08, .22);
    for (let i = 0; i < 8; i++) {
      box([gold, red, "#508aec", aqua][i % 4], 2.68 + i * .2, y + .26, -1.09, .16, i % 2 ? .44 : .36, .16);
    }
  }

  // Office tower and annex.
  for (const [x, floors] of [[-3.8, 4], [-2.95, 2]]) {
    box(ink, x, .17 + floors * .29, 2, .93, floors * .58, 1.6);
    for (let i = 0; i < floors; i++) {
      box("#6087ab", x, .72 + i * .58, 2, 1, .09, 1.7);
      for (const dx of [-.19, .19]) box(i % 2 ? gold : aqua, x + dx, .46 + i * .58, 2.81, .25, .28, .06);
    }
    box(stone, x, .2 + floors * .58, 2, 1.05, .11, 1.75);
    box("#597797", x, .34 + floors * .58, 2, .57, .23, .83);
  }

  // Post box with a raised flag and a sealed envelope.
  box(ink, 3.36, .6, 2, .26, .96, .26);
  box(red, 3.36, 1.32, 2, 1.52, 1.18, 1.25);
  box("#ff8871", 3.36, 1.92, 2, 1.66, .18, 1.4);
  box(ink, 3.36, 1.67, 2.64, 1.04, .12, .08);
  box(stone, 3.36, 1.2, 2.65, .9, .55, .08);
  for (const side of [-1, 1]) box(red, 3.36 + side * .2, 1.3, 2.7, .5, .055, .05).rotation.z = side * .6;
  box(ink, 4.15, 1.88, 2, .08, 1.16, .1);
  box(gold, 4.35, 2.35, 2, .45, .29, .1);
  box(ink, 0, .3, -2.72, .1, .6, .1);
  box(gold, 0, .14, -2.72, .78, .18, .78);

  const player = new THREE.Group();
  scene.add(player);
  const feet = [-1, 1].map(side => {
    box(aqua, side * .14, .8, .28, .08, .15, .05, player);
    box("#ff9940", side * .32, .43, 0, .14, .31, .24, player);
    return box(ink, side * .15, .16, 0, .21, .22, .33, player);
  });
  box("#ff9940", 0, .42, 0, .49, .41, .35, player);
  box("#fff3d1", 0, .81, 0, .72, .54, .49, player);
  box(ink, 0, .81, .22, .63, .37, .1, player);
  box(ink, 0, 1.2, 0, .04, .24, .04, player);
  box(gold, 0, 1.33, 0, .14, .14, .14, player);

  return {
    player, feet,
    dispose() {
      block.dispose();
      pine.dispose();
      materials.forEach(material => material.dispose());
    },
  };
}
