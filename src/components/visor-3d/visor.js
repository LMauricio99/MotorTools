import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createEngine } from '../../engine/geometria/motor.js';
import { linkage } from '../../engine/animaciones/mecanismo.js';
import { createPortFlow } from '../../engine/animaciones/flujo.js';
import { createValvetrain, poseValvetrain } from '../../engine/geometria/distribucion.js';

export function createViewer(container, onSelect) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  container.append(renderer.domElement);

  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.enablePan = false;
  orbit.minDistance = 4;
  orbit.maxDistance = 18;
  orbit.target.set(0, 2.19, 0);
  camera.position.set(3.2, 4.72, 12.9);
  orbit.update();
  orbit.saveState();

  scene.add(new THREE.HemisphereLight(0xe4f3ff, 0x777f9b, 1.5));
  for (const [color, intensity, position] of [
    [0xffe8d3, 2.2, [4, 6, 5]],
    [0x93b9ff, 1.8, [-3, 3, -5]]
  ]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    scene.add(light);
  }

  const grid = new THREE.GridHelper(13, 26, 0x425063, 0x293646);
  grid.position.y = -1.13;
  grid.material.transparent = true;
  grid.material.opacity = 0.52;
  scene.add(grid);

  const engine = createEngine();
  const { camshaft, rockers, springs, links } = createValvetrain(engine.head, engine.intake, engine.exhaust);
  Object.assign(engine, { camshaft, rockers, springs });
  for (const [id, group] of Object.entries(engine)) {
    if (!group.parent) scene.add(group);
    group.traverse((object) => {
      if (object.isMesh) object.userData.partId = id;
    });
  }

  const engineRoots = Object.values(engine).filter((group) => group.parent === scene);
  const updateFlow = createPortFlow(engine.intakePort, engine.exhaustPort);
  const deckHeight = engine.head.position.y;
  const valves = [engine.intake, engine.exhaust].map((group, index) => {
    const companion = group.clone();
    companion.position.z += 0.235;
    companion.scale.set(0.76, 1, 0.76);
    companion.visible = false;
    engine.head.add(companion);

    const spring = links[index].coil.parent;
    const companionSpring = spring.clone();
    companionSpring.position.z += 0.235;
    companionSpring.visible = false;
    engine.springs.add(companionSpring);
    return {
      group, companion, companionSpring,
      seated: group.position.clone(),
      companionSeat: companion.position.clone()
    };
  });
  const sparkPath = new THREE.CatmullRomCurve3([
    [-0.004, 0.263, 0.014], [0.012, 0.253, 0.022],
    [0.011, 0.259, 0.027], [0.027, 0.246, 0.016]
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const spark = new THREE.Mesh(
    new THREE.TubeGeometry(sparkPath, 12, 0.007, 6),
    new THREE.MeshBasicMaterial({ color: 0xe6f9ff, toneMapped: false })
  );
  spark.visible = false;
  spark.raycast = () => {};
  engine.sparkPlug.add(spark);
  const flash = new THREE.PointLight(0x7acbff, 0, 0.7);
  flash.position.set(0.015, 0.25, 0.055);
  engine.sparkPlug.add(flash);
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let start;
  renderer.domElement.addEventListener('pointerdown', (event) => {
    start = event.isPrimary && event.button === 0
      ? [event.clientX, event.clientY] : undefined;
  });
  renderer.domElement.addEventListener('pointercancel', () => { start = undefined; });
  renderer.domElement.addEventListener('pointerup', (event) => {
    if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5) return;
    start = undefined;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set(
      (event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(engineRoots, true).find(({ object }) => {
      for (let part = object; part; part = part.parent) {
        if (!part.visible) return false;
      }
      return true;
    });
    if (hit) onSelect(hit.object.userData.partId);
  });

  function resize() {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  new ResizeObserver(resize).observe(container);
  resize();

  return {
    setVariant(isNs200) {
      for (const valve of valves) {
        valve.group.scale.set(isNs200 ? 0.76 : 1, 1, isNs200 ? 0.76 : 1);
        valve.companion.visible = isNs200;
        valve.companionSpring.visible = isNs200;
      }
      for (const root of engineRoots) {
        root.traverse((part) => {
          if (part.userData.airCooling) part.visible = !isNs200;
        });
      }
    },
    pose(angle, separation, cycle) {
      poseValvetrain(camshaft, links, angle, cycle);
      updateFlow(angle, separation, cycle);
      const lifts = [cycle.intakeLift, cycle.exhaustLift];
      valves.forEach(({ group, seated, companion, companionSeat, companionSpring }, index) => {
        group.position.copy(seated);
        group.translateY(-lifts[index]);
        companion.position.copy(companionSeat);
        companion.translateY(-lifts[index]);
        companionSpring.children[0].scale.y = links[index].coil.scale.y;
      });
      spark.visible = cycle.spark;
      flash.intensity = cycle.spark ? 2 : 0;
      const { pistonY, rodX, rodY, rodAngle } = linkage(angle);
      engine.crank.rotation.z = angle;
      engine.rod.rotation.z = rodAngle;
      engine.rod.position.set(rodX + separation * 0.8, rodY, separation * 0.8);
      engine.piston.position.set(0, pistonY + separation * 0.85, 0);
      engine.cylinder.position.set(-0.85 * separation, 0, -1.2 * separation);
      engine.head.position.set(-0.85 * separation, deckHeight + 0.85 * separation, -1.2 * separation);
    },
    highlight(selected) {
      for (const group of engineRoots) {
        group.traverse((object) => {
          if (!object.userData.partId) return;
          const isSelected = object.userData.partId === selected.id;
          object.material.emissive.set(isSelected ? selected.color : 0x000000);
          object.material.emissiveIntensity = 0.31;
        });
      }
    },
    reset() { orbit.reset(); },
    draw() {
      orbit.update();
      renderer.render(scene, camera);
    }
  };
}
