import * as THREE from 'three';
import { addHeadComponents } from './valvulas-bujia.js';
import { createPortSections } from './conductos.js';
import { crankRadius, rodLength } from '../animaciones/mecanismo.js';

const deckHeight = rodLength + crankRadius + 0.64;

export function createHousing() {
  const cylinder = new THREE.Group();
  const head = new THREE.Group();
  const cast = new THREE.MeshStandardMaterial({
    color: 0x647789, metalness: 0.36, roughness: 0.54
  });
  const cut = new THREE.MeshStandardMaterial({
    color: 0xc99b66, metalness: 0.2, roughness: 0.63, side: THREE.DoubleSide
  });

  addSection(cylinder, [
    [0.63, 1.12], [0.84, 1.12], [0.84, deckHeight], [0.63, deckHeight]
  ], cast, cut);

  const cylinderFins = new THREE.Group();
  cylinderFins.userData.airCooling = true;
  cylinder.add(cylinderFins);
  for (let y = 1.28; y < deckHeight - 0.12; y += 0.26) {
    addSection(cylinderFins, [
      [0.84, y], [1.15, y], [1.18, y + 0.035],
      [1.15, y + 0.085], [0.84, y + 0.085]
    ], cast, cut);
  }

  head.position.y = deckHeight;
  const { upper, lower, intakePort, exhaustPort } = createPortSections();
  addSection(head, [
    [0.63, 0], [1.14, 0], [1.18, 0.09], [1.10, 0.56],
    [0.9, 0.71], [0, 0.71], [0, 0.31], [0.28, 0.30],
    [0.47, 0.22], [0.63, 0.08]
  ], cast, cut, [
    [[0, 0.71], [0.9, 0.71], [1.10, 0.56], ...upper.slice().reverse(), [0, 0.31]],
    [[0.63, 0], [1.14, 0], [1.18, 0.09], ...lower.slice().reverse(), [0.63, 0.08]]
  ]);
  const headFins = new THREE.Group();
  headFins.userData.airCooling = true;
  head.add(headFins);
  for (const y of [0.15, 0.51]) {
    addSection(headFins, [
      [1.06, y], [1.27, y], [1.29, y + 0.035],
      [1.26, y + 0.075], [1.06, y + 0.075]
    ], cast, cut);
  }

  head.add(intakePort, exhaustPort);
  return { cylinder, head, intakePort, exhaustPort, ...addHeadComponents(head) };
}

function addSection(group, profile, material, cutMaterial, faces = [profile]) {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const shell = new THREE.LatheGeometry([...points, points[0]], 48, Math.PI / 2, Math.PI);
  group.add(new THREE.Mesh(shell, material.clone()));

  // Close the two exposed radial faces of the cut.
  for (const sign of [-1, 1]) {
    for (const face of faces) {
      const outline = new THREE.Shape(face.map(([x, y]) => new THREE.Vector2(sign * x, y)));
      group.add(new THREE.Mesh(new THREE.ShapeGeometry(outline), cutMaterial.clone()));
    }
  }
}
