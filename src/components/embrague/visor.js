import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createGearbox } from './caja.js';

export function createClutchViewer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(4.6, 2.8, 6.6);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.minDistance = 4;
  orbit.maxDistance = 13;
  orbit.update();
  const light = new THREE.DirectionalLight(0xfff1e0, 1.65);
  light.position.set(3, 5, 5);
  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x818b9e, 1.35), light);

  const input = new THREE.Group();
  const output = new THREE.Group();
  scene.add(input, output);
  const bronze = new THREE.MeshStandardMaterial({ color: 0xdb8843, metalness: 0.38, roughness: 0.45 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x72bdd9, metalness: 0.35, roughness: 0.38 });
  const pressure = new THREE.MeshStandardMaterial({ color: 0x8c9aaa, metalness: 0.3, roughness: 0.46 });

  function ring(group, x, inner, outer, thickness, material) {
    const half = thickness / 2;
    const profile = [[inner, -half], [outer, -half], [outer, half], [inner, half], [inner, -half]]
      .map(([radius, height]) => new THREE.Vector2(radius, height));
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), material);
    mesh.rotation.z = -Math.PI / 2;
    mesh.position.x = x;
    group.add(mesh);
    return mesh;
  }

  ring(input, -1.16, 0.29, 1.14, 0.17, bronze);
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    const tab = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.13, 0.105), bronze);
    tab.position.set(-0.15, Math.cos(angle) * 1.08, Math.sin(angle) * 1.08);
    tab.rotation.x = angle;
    input.add(tab);
  }
  ring(output, 0.45, 0.001, 0.22, 2.58, steel);
  const plates = Array.from({ length: 9 }, (_, index) => {
    const friction = index % 2 === 0;
    const group = new THREE.Group();
    ring(group, 0, friction ? 0.57 : 0.25, friction ? 1.015 : 0.88, 0.055, friction ? bronze : steel);
    (friction ? input : output).add(group);
    return group;
  });
  const pressurePlate = new THREE.Group();
  ring(pressurePlate, 0, 0.28, 0.99, 0.105, pressure);
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), steel);
    bolt.position.set(0.07, Math.cos(angle) * 0.66, Math.sin(angle) * 0.66);
    pressurePlate.add(bolt);
  }
  output.add(pressurePlate);
  const poseGearbox = createGearbox(scene);
  const draw = () => renderer.render(scene, camera);
  orbit.addEventListener('change', draw);
  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(Math.PI / 10) / Math.min(1, camera.aspect)));
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    draw();
  }).observe(container);

  return {
    pose(engagement, engineAngle, transmissionAngle, wheelAngle, shiftTravel) {
      const spacing = 0.055 + (1 - engagement) * 0.13;
      plates.forEach((plate, index) => { plate.position.x = -0.85 + index * spacing; });
      pressurePlate.position.x = plates.at(-1).position.x + spacing;
      input.rotation.x = engineAngle;
      output.rotation.x = transmissionAngle;
      poseGearbox(shiftTravel, transmissionAngle, wheelAngle);
      draw();
    },
    setView(view) {
      if (view === 'gearbox') {
        orbit.target.set(2.52, -0.28, 0.1);
        camera.position.set(5.2, 2.15, 5.25);
      } else {
        orbit.target.set(0, 0, 0);
        camera.position.set(4.6, 2.8, 6.6);
      }
      orbit.update();
      draw();
    }
  };
}
