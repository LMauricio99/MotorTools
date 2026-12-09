import * as THREE from 'three';
import { firstRatio, secondRatio } from './simulacion.js';

export function createGearbox(scene) {
  const steel = new THREE.MeshStandardMaterial({ color: 0x72bdd9, metalness: 0.35, roughness: 0.4 });
  const silver = new THREE.MeshStandardMaterial({ color: 0x9baabb, metalness: 0.4, roughness: 0.45 });
  const selector = new THREE.MeshStandardMaterial({ color: 0xc5a3f4, metalness: 0.2, roughness: 0.48 });
  const groove = new THREE.MeshStandardMaterial({ color: 0x563b74, roughness: 0.65 });
  const outputY = -0.88;
  const drumY = 0.34;
  const drumZ = 0.83;
  const drumTurn = Math.PI / 2;
  const firstPosition = 2.44;
  const secondPosition = 3.04;

  function shaft(x, y, z, radius, length, material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 32), material);
    mesh.rotation.z = -Math.PI / 2;
    mesh.position.set(x, y, z);
    return mesh;
  }

  function gear(x, y, radius, teeth, material) {
    const shape = new THREE.Shape();
    for (let i = 0; i < teeth * 4; i++) {
      const angle = i * Math.PI / (teeth * 2);
      const edge = radius + (i % 4 === 1 || i % 4 === 2 ? 0.024 : -0.029);
      const point = [Math.cos(angle) * edge, Math.sin(angle) * edge];
      if (i === 0) shape.moveTo(...point);
      else shape.lineTo(...point);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
    geometry.translate(0, 0, -0.08);
    const wheel = new THREE.Mesh(geometry, material);
    wheel.rotation.y = Math.PI / 2;
    const group = new THREE.Group();
    group.position.set(x, y, 0);
    group.add(wheel);
    scene.add(group);
    return group;
  }

  function dogs(group, x, material) {
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.08), material);
      lug.position.set(x, Math.cos(angle) * 0.22, Math.sin(angle) * 0.22);
      lug.rotation.x = angle;
      group.add(lug);
    }
  }

  scene.add(shaft(2.67, 0, 0, 0.13, 2.02, steel));
  scene.add(shaft(2.76, outputY, 0, 0.12, 2.32, silver));
  const inputGears = [gear(2.19, 0, 0.27, 13, steel), gear(3.29, 0, 0.37, 18, steel)];
  const outputGears = [gear(2.19, outputY, 0.63, 30, silver), gear(3.29, outputY, 0.53, 26, silver)];
  dogs(outputGears[0], 0.12, silver);
  dogs(outputGears[1], -0.12, silver);

  const collar = new THREE.Group();
  collar.position.y = outputY;
  collar.add(shaft(0, 0, 0, 0.26, 0.15, selector));
  dogs(collar, -0.11, selector);
  dogs(collar, 0.11, selector);
  const fork = new THREE.Group();
  fork.position.y = outputY;
  const grip = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.033, 10, 24, Math.PI * 1.18), selector);
  grip.rotation.set(0, Math.PI / 2, Math.PI / 4);
  fork.add(grip);
  const pinAngle = -Math.PI / 2;
  const armStart = new THREE.Vector3(0, 0.21, 0.19);
  const armEnd = new THREE.Vector3(0, drumY - outputY + Math.cos(pinAngle) * 0.19, drumZ + Math.sin(pinAngle) * 0.19);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.055, armStart.distanceTo(armEnd), 12), selector);
  arm.position.copy(armStart).lerp(armEnd, 0.5);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), armEnd.clone().sub(armStart).normalize());
  fork.add(arm);
  scene.add(collar, fork);

  const drum = new THREE.Group();
  drum.position.set(0, drumY, drumZ);
  drum.add(shaft(2.74, 0, 0, 0.19, 1.65, selector));
  const track = Array.from({ length: 33 }, (_, index) => {
    const t = index / 32;
    const angle = pinAngle - drumTurn * t;
    return new THREE.Vector3(THREE.MathUtils.lerp(firstPosition, secondPosition, t),
      Math.cos(angle) * 0.191, Math.sin(angle) * 0.191);
  });
  drum.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(track), 40, 0.017, 8), groove));
  scene.add(drum);

  return (travel, inputAngle, outputAngle) => {
    drum.rotation.x = travel * drumTurn;
    fork.position.x = collar.position.x = THREE.MathUtils.lerp(firstPosition, secondPosition, travel);
    collar.rotation.x = -outputAngle;
    inputGears.forEach((group) => { group.rotation.x = inputAngle; });
    outputGears[0].rotation.x = -inputAngle / firstRatio;
    outputGears[1].rotation.x = -inputAngle / secondRatio;
  };
}
