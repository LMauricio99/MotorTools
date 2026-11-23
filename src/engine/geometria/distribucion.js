import * as THREE from 'three';
import { cycleDegrees, fourStroke } from '../animaciones/ciclo.js';

const springSeat = 0.31;
const springHeight = 0.30;
const rockerReach = 0.69;

export function createValvetrain(head, intake, exhaust) {
  const camshaft = new THREE.Group();
  const rockers = new THREE.Group();
  const springs = new THREE.Group();
  const shaftMetal = new THREE.MeshStandardMaterial({ color: 0x778eac, metalness: 0.55, roughness: 0.38 });
  const armMetal = new THREE.MeshStandardMaterial({ color: 0xc79751, metalness: 0.45, roughness: 0.43 });
  const springMetal = new THREE.MeshStandardMaterial({ color: 0x939fc5, metalness: 0.6, roughness: 0.35 });
  const valveTip = new THREE.Vector3(0, 0.686, 0).applyEuler(intake.rotation).add(intake.position);

  const pivotY = valveTip.y + 0.047;
  camshaft.position.set(0, pivotY + 0.20, -0.31);
  axle(camshaft, 0.075, 1.43, shaftMetal);
  axle(camshaft, 0.139, 0.1, shaftMetal).position.x = 0.69;
  axle(camshaft, 0.139, 0.1, shaftMetal).position.x = -0.69;
  axle(rockers, 0.065, 1.23, armMetal).position.set(0, pivotY, valveTip.z - rockerReach);

  const links = [intake, exhaust].map((valve, index) => {
    const liftKey = index === 0 ? 'intakeLift' : 'exhaustLift';
    const tip = new THREE.Vector3(0, 0.686, 0).applyEuler(valve.rotation).add(valve.position);
    const lobe = new THREE.Mesh(lobeGeometry(liftKey), shaftMetal);
    lobe.position.x = tip.x - 0.068;
    camshaft.add(lobe);

    const arm = new THREE.Group();
    arm.position.set(tip.x, pivotY, tip.z - rockerReach);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.086, rockerReach + 0.10), armMetal);
    beam.position.z = rockerReach / 2;
    arm.add(beam);
    axle(arm, 0.089, 0.17, armMetal);
    rockers.add(arm);

    const anchor = new THREE.Group();
    anchor.rotation.copy(valve.rotation);
    anchor.position.set(0, springSeat, 0).applyEuler(valve.rotation).add(valve.position);
    const coil = new THREE.Mesh(springGeometry(), springMetal);
    anchor.add(coil);
    springs.add(anchor);

    return { liftKey, arm, coil, verticalRatio: Math.cos(valve.rotation.z) };
  });

  head.add(camshaft, rockers, springs);
  return { camshaft, rockers, springs, links };
}

function axle(group, radius, length, material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 32), material);
  mesh.rotation.z = Math.PI / 2;
  group.add(mesh);
  return mesh;
}

function lobeGeometry(liftKey) {
  const points = [];
  for (let i = 0; i < 128; i++) {
    const fraction = i / 128;
    const angle = fraction * Math.PI * 2;
    const lift = fourStroke(fraction * cycleDegrees)[liftKey];
    const radius = 0.154 + lift * 0.5;
    points.push(new THREE.Vector2(-Math.sin(angle) * radius, -Math.cos(angle) * radius));
  }
  const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), {
    depth: 0.136, bevelEnabled: false
  });
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

function springGeometry() {
  const points = [];
  for (let i = 0; i <= 100; i++) {
    const progress = i / 100;
    const angle = progress * Math.PI * 10;
    points.push(new THREE.Vector3(0.091 * Math.cos(angle), springHeight * progress, 0.091 * Math.sin(angle)));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.017, 8);
}

export function poseValvetrain(camshaft, links, angle, cycle) {
  camshaft.rotation.x = angle / 2;
  for (const { liftKey, arm, coil, verticalRatio } of links) {
    const lift = cycle[liftKey];
    arm.rotation.x = Math.asin(lift * verticalRatio / rockerReach);
    coil.scale.y = 1 - lift / springHeight;
  }
}
