import * as THREE from 'three';
import { portEdges } from '../geometria/conductos.js';

const particleCount = 9;

export function createPortFlow(intakePort, exhaustPort) {
  const { upper, lower } = portEdges();
  const geometry = new THREE.SphereGeometry(0.042, 8, 6);
  const intake = createStream(intakePort, geometry, -1, 0x83ffdc);
  const exhaust = createStream(exhaustPort, geometry, 1, 0xffae76);

  return (angle, separation, cycle) => {
    const turnsPerRadian = 2 / Math.PI;
    const progress = angle * turnsPerRadian;
    intake(progress, separation === 0 ? cycle.intakeLift : 0);
    exhaust(progress, separation === 0 ? cycle.exhaustLift : 0);
  };

  function createStream(port, particleGeometry, side, color) {
    const centerline = upper.map(([x, y], i) => {
      const [lowerX, lowerY] = lower[i];
      return new THREE.Vector3(side * (x + lowerX) / 2, (y + lowerY) / 2, 0.015);
    });
    const mouth = centerline.at(-1);
    const route = [
      new THREE.Vector3(side * 1.46, mouth.y, 0.015),
      ...centerline.reverse(),
      new THREE.Vector3(side * 0.38, 0.133, 0.17),
      new THREE.Vector3(side * 0.25, 0.015, 0.19)
    ];
    if (side > 0) route.reverse();
    const path = new THREE.CatmullRomCurve3(route);
    const material = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const particles = new THREE.Group();
    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(particleGeometry, material);
      particle.raycast = () => {};
      particles.add(particle);
    }
    particles.visible = false;
    port.add(particles);

    return (progress, lift) => {
      particles.visible = lift > 0;
      if (!particles.visible) return;

      const opening = Math.min(1, Math.sqrt(lift / 0.04));
      particles.children.forEach((particle, i) => {
        const t = (progress + i / particleCount) % 1;
        path.getPointAt(t, particle.position);
        const fade = Math.min(1, t * 9, (1 - t) * 9);
        particle.scale.setScalar(opening * fade);
      });
    };
  }
}
