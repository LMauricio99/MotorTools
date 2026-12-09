import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBike } from './modelo.js';

const views = {
  perspective: [2.5, 2.38, 6.15],
  profile: [0, 1.18, 6.75],
  front: [5.85, 1.28, 0]
};

export function createBikeViewer(container, onSelect) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 65);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.76;
  container.append(renderer.domElement);

  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.target.set(0, 1.04, 0);
  camera.position.set(...views.perspective);
  orbit.minDistance = 3;
  orbit.maxDistance = 14;
  orbit.enablePan = false;
  orbit.update();

  scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x637887, 1.35));
  const light = new THREE.DirectionalLight(0xffe4cf, 1.45);
  light.position.set(4, 6, 5);
  scene.add(light, new THREE.GridHelper(10, 20, 0x43546b, 0x263548));
  const guideMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.043, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffcc70, depthTest: false, toneMapped: false })
  );
  guideMarker.visible = false;
  guideMarker.renderOrder = 1;
  scene.add(guideMarker);

  let groups = {};
  const draw = () => renderer.render(scene, camera);
  orbit.addEventListener('change', draw);
  function resize() {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(Math.PI / 10) / Math.min(1, camera.aspect)));
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    draw();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let start;
  renderer.domElement.addEventListener('pointerdown', (event) => {
    start = event.isPrimary && event.button === 0 ? [event.clientX, event.clientY] : undefined;
  });
  renderer.domElement.addEventListener('pointercancel', () => { start = undefined; });
  renderer.domElement.addEventListener('pointerup', (event) => {
    const origin = start;
    start = undefined;
    if (!event.isPrimary || !origin || Math.hypot(event.clientX - origin[0], event.clientY - origin[1]) > 5) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set(
      (event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(Object.values(groups), true)[0];
    if (hit) onSelect(hit.object.parent.userData.system);
  });

  return {
    markGuidePoint(point) {
      guideMarker.visible = Boolean(point);
      if (point) guideMarker.position.set(...point.position);
      draw();
    },
    focusGuidePoint(point) {
      camera.position.set(...point.camera);
      orbit.target.set(...point.position);
      orbit.update();
      draw();
    },
    setView(view) {
      camera.position.set(...views[view]);
      orbit.target.set(0, 1.18, 0);
      orbit.update();
      draw();
    },
    load(bike) {
      for (const group of Object.values(groups)) {
        scene.remove(group);
        for (const part of group.children) {
          part.geometry.dispose();
          part.material.dispose();
        }
      }
      groups = createBike(bike);
      for (const [id, group] of Object.entries(groups)) {
        group.userData.system = id;
        for (const part of group.children) {
          part.userData.emissive = part.material.emissive.getHex();
          part.userData.emissiveIntensity = part.material.emissiveIntensity;
        }
        scene.add(group);
      }
      draw();
    },
    highlight(id, color) {
      for (const [system, group] of Object.entries(groups)) {
        for (const part of group.children) {
          part.material.emissive.set(system === id ? color : part.userData.emissive);
          part.material.emissiveIntensity = system === id ? 0.26 : part.userData.emissiveIntensity;
        }
      }
      draw();
    }
  };
}
