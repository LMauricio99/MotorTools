import * as THREE from 'three';
import { createHousing } from './carcasa.js';
import { crankRadius, rodLength } from '../animaciones/mecanismo.js';

export function createEngine() {
  const light = metal(0x9ca8b5);
  const dark = metal(0x40536b);
  const steel = metal(0x697c96);
  const brass = metal(0xb49152);
  const piston = new THREE.Group();
  const rod = new THREE.Group();
  const crank = new THREE.Group();

  add(piston, new THREE.LatheGeometry([
    [0, -0.32], [0.53, -0.32], [0.59, -0.26], [0.59, 0.32],
    [0.60, 0.55], [0.56, 0.59], [0, 0.59]
  ].map(([x, y]) => new THREE.Vector2(x, y)), 72), light);
  for (const y of [0.27, 0.37, 0.47]) {
    cylinder(piston, 0.607, 0.038, dark, 0, y, 0);
  }
  axle(piston, 0.105, 1.22, brass, 0, 0, 0);

  const beam = new THREE.Shape();
  beam.moveTo(-0.22, 0.22);
  beam.lineTo(0.22, 0.22);
  beam.lineTo(0.13, rodLength - 0.10);
  beam.lineTo(-0.13, rodLength - 0.10);
  beam.closePath();
  add(rod, new THREE.ExtrudeGeometry(beam, {
    depth: 0.18, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 3
  }), steel, 0, 0, -0.09);
  ring(rod, 0.36, 0.17, 0.25, steel, 0);
  ring(rod, 0.23, 0.105, 0.22, steel, rodLength);
  ring(rod, 0.255, 0.17, 0.266, brass, 0);

  for (const z of [-0.42, 0.42]) {
    axle(crank, 0.81, 0.25, dark, 0, -0.13, z);
    axle(crank, 0.34, 0.32, steel, 0, crankRadius, z);
    axle(crank, 0.25, 0.45, light, 0, 0, z * 2);
    axle(crank, 0.16, 0.24, steel, 0, 0, z * 2.65);
  }
  axle(crank, 0.17, 0.89, light, 0, crankRadius, 0);

  return { piston, rod, crank, ...createHousing() };
}

function metal(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.48, roughness: 0.32 });
}

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material.clone());
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radius, length, material, x, y, z) {
  return add(parent, new THREE.CylinderGeometry(radius, radius, length, 64), material, x, y, z);
}

function axle(parent, radius, length, material, x, y, z) {
  cylinder(parent, radius, length, material, x, y, z).rotation.x = Math.PI / 2;
}

function ring(parent, outer, inner, depth, material, y) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  add(parent, new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 48, bevelEnabled: false
  }), material, 0, y, -depth / 2);
}
