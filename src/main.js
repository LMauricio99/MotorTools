import { cycleDegrees, fourStroke } from './engine/animaciones/ciclo.js';
import { createViewer } from './components/visor-3d/visor.js';
import { createPartPicker } from './components/fichas/fichas.js';
import { initCatalog } from './components/motocicleta/interfaz.js';
import { maintenanceRoute } from './components/motocicleta/mantenimiento.js';
import { initClutch } from './components/embrague/interfaz.js';

const catalog = document.querySelector('#catalogo');
const motor = document.querySelector('#motor');
const guide = document.querySelector('#maintenance-guide');
const clutch = document.querySelector('#clutch');
const catalogNav = document.querySelector('#catalog-nav');
const motorNav = document.querySelector('#motor-nav');

function syncView(event) {
  const openMotor = location.hash === '#motor' || location.hash === '#motor-ns200';
  const openGuide = Boolean(maintenanceRoute());
  const openClutch = location.hash === '#embrague';
  catalog.hidden = openMotor || openGuide || openClutch;
  motor.hidden = !openMotor;
  guide.hidden = !openGuide;
  clutch.hidden = !openClutch;
  const active = openMotor ? motorNav : catalogNav;
  const inactive = openMotor ? catalogNav : motorNav;
  active.setAttribute('aria-current', 'page');
  inactive.removeAttribute('aria-current');
  if (event) {
    const heading = [motor, guide, clutch, catalog].find((section) => !section.hidden).querySelector('h1');
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', syncView);
initCatalog();
syncView();
initClutch(clutch);
document.querySelector('#app-status').hidden = true;

const scene = document.querySelector('#scene');
const play = document.querySelector('#play');
const angle = document.querySelector('#angle');
const degrees = document.querySelector('#degrees');
const explode = document.querySelector('#explode');
const reset = document.querySelector('#reset');
let viewer;
let selectedPartId = 'piston';
const isNs200Selected = () => location.hash === '#motor-ns200';

function selectPart(id) {
  selectedPartId = id;
  const part = show(id, isNs200Selected());
  viewer?.highlight(part);
}

const show = createPartPicker(selectPart);
selectPart(selectedPartId);

try {
  viewer = createViewer(scene, selectPart);
} catch (error) {
  console.error(error);
  scene.textContent = 'El visor 3D requiere un navegador con WebGL disponible.';
  scene.classList.add('scene-error');
  document.querySelector('#hint').hidden = true;
  reset.hidden = true;
}

if (viewer) {
  const engineModel = document.querySelector('#engine-model');
  const engineDescription = document.querySelector('#engine-description');

  function syncEngineVariant() {
    const isNs200 = isNs200Selected();
    viewer.setVariant(isNs200);
    selectPart(selectedPartId);
    engineModel.textContent = isNs200 ? 'Pulsar NS200 · 4 válvulas' : 'Motor monocilíndrico';
    engineDescription.textContent = isNs200
      ? 'Corte didáctico de la arquitectura SOHC: dos válvulas de admisión y dos de escape. La distribución, el encendido y el flujo se muestran de forma simplificada.'
      : 'Explora el mecanismo de un motor de moto y observa cómo se mueve el pistón dentro del cilindro.';
  }

  window.addEventListener('hashchange', syncEngineVariant);
  syncEngineVariant();

  const cyclePanel = document.querySelector('#cycle');
  const stroke = document.querySelector('#stroke');
  const strokeDescription = document.querySelector('#stroke-description');
  const cycleStatus = document.querySelector('#cycle-status');
  cyclePanel.hidden = false;
  angle.max = cycleDegrees;

  let playing = false;
  let rotation = Number(angle.value);
  let previousTime = performance.now();

  for (const control of [play, angle, explode]) control.disabled = false;
  reset.addEventListener('click', () => viewer.reset());

  function setPlaying(value) {
    playing = value;
    play.textContent = playing ? 'Pausar' : 'Reproducir';
  }

  window.addEventListener('hashchange', () => {
    if (motor.hidden) setPlaying(false);
  });

  play.addEventListener('click', () => {
    if (!playing) explode.value = 0;
    setPlaying(!playing);
  });
  angle.addEventListener('input', () => {
    setPlaying(false);
    rotation = Number(angle.value);
  });
  explode.addEventListener('input', () => setPlaying(false));

  function frame(time) {
    requestAnimationFrame(frame);
    if (motor.hidden) {
      previousTime = time;
      return;
    }
    if (playing) {
      rotation = (rotation + Math.min(time - previousTime, 50) * 0.09) % cycleDegrees;
      angle.value = Math.floor(rotation);
    }
    previousTime = time;
    degrees.value = `${angle.value}°`;
    const cycle = fourStroke(rotation);
    const separation = Number(explode.value) / 100;
    const valveLabel = cycle.intakeLift > 0 ? 'Admisión abierta'
      : cycle.exhaustLift > 0 ? 'Escape abierto' : 'Válvulas cerradas';
    const nextStatus = cycle.spark ? 'Válvulas cerradas · Chispa' : valveLabel;

    if (stroke.textContent !== cycle.stroke.name) {
      stroke.textContent = cycle.stroke.name;
      strokeDescription.textContent = cycle.stroke.description;
    }
    if (cycleStatus.textContent !== nextStatus) cycleStatus.textContent = nextStatus;
    cycleStatus.classList.toggle('ignition', cycle.spark);
    viewer.pose(rotation * Math.PI / 180, separation, cycle);
    viewer.draw();
  }

  requestAnimationFrame(frame);
}
