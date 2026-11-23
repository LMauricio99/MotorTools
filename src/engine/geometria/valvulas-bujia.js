import * as THREE from 'three';

export function addHeadComponents(head) {
  const intake = createValve(0x409d93, 0.182);
  const exhaust = createValve(0xc4664d, 0.155);
  intake.position.set(-0.33, 0.251, 0.035);
  exhaust.position.set(0.33, 0.251, 0.035);
  intake.rotation.z = 0.24;
  exhaust.rotation.z = -0.24;

  const sparkPlug = new THREE.Group();
  sparkPlug.position.z = 0.035;
  const steel = material(0x8191a1);
  const thread = material(0x43536a);
  const ceramic = material(0xe8e9dd, 0);
  const electrode = material(0xc5a56d);

  addRound(sparkPlug, thread, 0.072, 0.082, 0.34, 0.49);
  for (let y = 0.35; y <= 0.64; y += 0.036) {
    addRound(sparkPlug, steel, 0.083, 0.087, 0.013, y);
  }
  addRound(sparkPlug, steel, 0.12, 0.12, 0.11, 0.69, 6);
  addRound(sparkPlug, ceramic, 0.056, 0.085, 0.35, 0.9);
  for (const y of [0.90, 0.96, 1.02]) {
    addRound(sparkPlug, ceramic, 0.072, 0.072, 0.019, y);
  }
  addRound(sparkPlug, steel, 0.033, 0.035, 0.08, 1.10);
  addRound(sparkPlug, ceramic, 0.045, 0.026, 0.054, 0.322);
  addRound(sparkPlug, electrode, 0.015, 0.015, 0.035, 0.28);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.082, 0.026), electrode);
  ground.position.set(0.059, 0.28, 0);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.023, 0.026), electrode);
  tip.position.set(0.037, 0.239, 0);
  sparkPlug.add(ground, tip);

  head.add(intake, exhaust, sparkPlug);
  return { intake, exhaust, sparkPlug };
}

function createValve(color, radius) {
  const valve = new THREE.Group();
  const steel = material(color);
  addRound(valve, steel, radius * 0.82, radius, 0.05, 0);
  addRound(valve, steel, 0.042, radius * 0.82, 0.11, 0.072);
  addRound(valve, steel, 0.043, 0.043, 0.54, 0.385);
  addRound(valve, steel, 0.067, 0.067, 0.045, 0.662);
  return valve;
}

function material(color, metalness = 0.42) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.38 });
}

function addRound(group, surface, top, bottom, height, y, segments = 32) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), surface);
  mesh.position.y = y;
  group.add(mesh);
}
