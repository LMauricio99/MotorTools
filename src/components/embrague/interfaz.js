import { gearRatios, initialClutchState, nextGear, shiftBlockReason, stepClutch } from './simulacion.js';
import { createClutchViewer } from './visor.js';
import { bindGrip, bindPedal } from './mandos.js';

const states = {
  disengaged: ['Desacoplado', 'Los discos se separan. La rueda conserva su movimiento sin recibir empuje del motor.'],
  slipping: ['Punto de fricción', 'Los discos empiezan a transmitir fuerza mientras giran a distinta velocidad.'],
  engaged: ['Acoplado', 'Los discos se comprimen y la campana gira junto con el eje de entrada.'],
  stalled: ['Motor calado', 'Reinicia y suelta la maneta de forma más progresiva.']
};

const gearName = (gear) => gear === 0 ? 'N' : `${gear}.ª`;
const ratioFormat = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export function initClutch(section) {
  const find = (id) => section.querySelector(`#${id}`);
  const scene = find('clutch-scene');
  const lever = find('clutch-lever');
  const throttle = find('clutch-throttle');
  const leverValue = find('clutch-lever-value');
  const throttleValue = find('clutch-throttle-value');
  const leverArm = find('clutch-lever-arm');
  const throttleMark = find('clutch-throttle-mark');
  const statusTitle = find('clutch-state-title');
  const statusDescription = find('clutch-state-description');
  const wheel = find('clutch-wheel');
  const gearOutput = find('gearbox-gear');
  const shiftUp = find('gearbox-shift');
  const shiftDown = find('gearbox-down');
  const shiftNeutral = find('gearbox-neutral');
  const shiftFeedback = find('gearbox-feedback');
  const views = find('clutch-views');
  const showDiagram = find('gearbox-show-diagram');
  const show3d = find('gearbox-show-3d');
  const diagram = find('gearbox-diagram');
  const cutaway = find('gearbox-cutaway');
  const explore = find('gearbox-explore');
  const practice = find('gearbox-practice');
  const flowStatus = find('gearbox-flow-status');
  const comparison = find('gearbox-comparison');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let state = initialClutchState();
  let status;
  let viewer;
  let frameId;
  let previousTime;
  let engineAngle = 0;
  let transmissionAngle = 0;
  let wheelAngle = 0;
  let gear = 1;
  let exploredGear = 1;
  let exploring = false;
  let showing3d = false;
  let shift;
  let lastDiagram;

  function chooseGear(value) {
    exploredGear = value;
    syncDiagram();
  }

  const choices = gearRatios.map((ratio, value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = gearName(value);
    button.setAttribute('aria-label', value === 0 ? 'Neutro' : `${gearName(value)} marcha`);
    button.addEventListener('click', () => chooseGear(value));
    find('gearbox-choices').append(button);
    return button;
  });

  const pairs = gearRatios.slice(1).map((ratio, index) => {
    const pair = document.createElement('div');
    pair.className = 'gearbox-pair';
    const label = document.createElement('strong');
    label.textContent = gearName(index + 1);
    const input = document.createElement('span');
    const output = document.createElement('span');
    input.className = 'gearbox-cog';
    output.className = 'gearbox-cog';
    const inputSize = 56 / (1 + ratio);
    input.style.setProperty('--cog-size', `${inputSize}px`);
    output.style.setProperty('--cog-size', `${56 - inputSize}px`);
    output.style.setProperty('--cog-period', `${1.5 * ratio}s`);
    input.setAttribute('aria-hidden', 'true');
    output.setAttribute('aria-hidden', 'true');
    pair.append(label, input, output);
    find('gearbox-pairs').append(pair);
    return pair;
  });

  function syncDiagram() {
    const selected = exploring ? exploredGear : shift ? 0 : gear;
    const flow = exploring ? (selected ? 'drive' : 'neutral')
      : state.stalled ? 'stopped' : shift ? 'shifting' : state.engagement === 0 ? 'open'
        : selected === 0 ? 'neutral' : 'drive';
    const diagramKey = `${exploring}:${selected}:${flow}`;
    if (lastDiagram === diagramKey) return;
    lastDiagram = diagramKey;
    diagram.dataset.flow = flow;
    choices.forEach((button, value) => button.setAttribute('aria-pressed', String(value === exploredGear)));
    pairs.forEach((pair, index) => {
      const active = index + 1 === selected;
      pair.classList.toggle('selected', active);
      pair.setAttribute('aria-label', `${gearName(index + 1)} marcha${active ? ', seleccionada' : ''}`);
    });
    comparison.textContent = exploredGear
      ? `${ratioFormat.format(gearRatios[exploredGear])} vueltas del eje de entrada por cada vuelta del eje de salida.`
      : 'En neutro, ningún par queda acoplado al eje de salida.';
    const messages = {
      drive: `La ${gearName(selected)} marcha transmite fuerza hacia la rueda.`,
      neutral: 'En neutro, el recorrido se interrumpe dentro de la caja.',
      open: 'La maneta está apretada. El recorrido se interrumpe en el embrague.',
      shifting: 'El tambor mueve la horquilla para acoplar otro par.',
      stopped: 'El motor está calado.'
    };
    flowStatus.textContent = messages[flow];
  }

  function setRepresentation(use3d) {
    const available = !exploring && (gear === 1 || gear === 2) && (!shift || shift.target === 1 || shift.target === 2);
    showing3d = Boolean(use3d && available);
    show3d.hidden = !available;
    show3d.setAttribute('aria-pressed', String(showing3d));
    showDiagram.setAttribute('aria-pressed', String(!showing3d));
    cutaway.hidden = !showing3d;
    diagram.hidden = showing3d;
    if (showing3d && viewer === undefined) {
      try {
        viewer = createClutchViewer(scene);
        views.hidden = false;
      } catch (error) {
        console.error(error);
        viewer = null;
        scene.textContent = 'El corte 3D requiere WebGL. El esquema y la práctica siguen disponibles.';
        scene.classList.add('scene-error');
      }
    }
  }

  function syncShifter() {
    lever.disabled = throttle.disabled = Boolean(shift);
    shiftUp.disabled = Boolean(shift) || gear === 6;
    shiftDown.disabled = Boolean(shift) || gear === 1;
    shiftNeutral.disabled = Boolean(shift) || (gear !== 1 && gear !== 2);
  }

  function finishShift() {
    gear = shift.target;
    shift = undefined;
    posePedal(0);
    gearOutput.value = gearName(gear);
    shiftFeedback.textContent = gear === 0
      ? 'Neutro. La caja queda sin un par acoplado al eje de salida.'
      : `${gearName(gear)} marcha acoplada. Suelta la maneta suavemente y vuelve a acelerar.`;
    syncShifter();
    setRepresentation(showing3d);
    if (document.activeElement === gearOutput) lever.focus();
  }

  function render(seconds) {
    if (!exploring) {
      if (shift) {
        shift.progress = reducedMotion.matches ? 1 : Math.min(1, shift.progress + seconds / 1.05);
        posePedal(Math.sin(shift.progress * Math.PI) * shift.direction * 17);
        if (shift.progress === 1) finishShift();
      }
      state = stepClutch(state, lever.valueAsNumber, throttle.valueAsNumber / 100, seconds, shift ? 0 : gear);
      wheel.value = state.speed;
      const { engagement, stalled } = state;
      const nextStatus = stalled ? 'stalled' : engagement === 0 ? 'disengaged' : engagement === 1 ? 'engaged' : 'slipping';
      if (status !== nextStatus) {
        status = nextStatus;
        [statusTitle.textContent, statusDescription.textContent] = states[status];
      }
      if (showing3d && viewer) {
        if (!reducedMotion.matches) {
          engineAngle += state.engineRate * seconds;
          transmissionAngle += state.transmissionInputRate * seconds;
          wheelAngle += state.wheelRate * seconds;
        }
        const start = gear === 2 ? 1 : 0;
        const travel = shift ? (start + ((shift.target === 2 ? 1 : 0) - start) * shift.progress) : start;
        viewer.pose(engagement, engineAngle, transmissionAngle, wheelAngle, travel);
      }
    }
    syncDiagram();
  }

  function syncControls() {
    leverValue.value = `${lever.value} %`;
    throttleValue.value = `${throttle.value} %`;
    leverArm.setAttribute('transform', `rotate(${lever.valueAsNumber * 21 / 100} 49 63)`);
    throttleMark.setAttribute('transform', `rotate(${throttle.valueAsNumber * 115 / 100} 143 64)`);
    render(0);
  }

  function requestShift(direction) {
    const target = nextGear(gear, direction);
    if (shift || target === gear) return;
    const reason = shiftBlockReason(state, lever.valueAsNumber, throttle.valueAsNumber / 100, direction > 0);
    if (reason) {
      shiftFeedback.textContent = reason;
      return;
    }
    shift = { target, direction, progress: 0 };
    gearOutput.value = `${gearName(gear)} → ${gearName(target)}`;
    shiftFeedback.textContent = 'El tambor gira y la horquilla desplaza el collarín.';
    syncShifter();
    setRepresentation(showing3d);
    if (showing3d) viewer?.setView('gearbox');
    gearOutput.focus();
    render(0);
  }

  function setMode(useExplorer) {
    exploring = useExplorer;
    explore.setAttribute('aria-pressed', String(exploring));
    practice.setAttribute('aria-pressed', String(!exploring));
    find('gearbox-explore-panel').hidden = !exploring;
    find('gearbox-practice-panel').hidden = exploring;
    setRepresentation(false);
    syncControls();
  }

  explore.addEventListener('click', () => setMode(true));
  practice.addEventListener('click', () => setMode(false));
  showDiagram.addEventListener('click', () => setRepresentation(false));
  show3d.addEventListener('click', () => setRepresentation(true));
  lever.addEventListener('input', syncControls);
  throttle.addEventListener('input', syncControls);
  bindGrip(find('clutch-lever-drawing'), lever, 1);
  bindGrip(find('clutch-throttle-drawing'), throttle, -1);
  const posePedal = bindPedal(find('gearbox-pedal-drawing'), find('gearbox-pedal-arm'), () => !shift, requestShift);
  shiftUp.addEventListener('click', () => requestShift(1));
  shiftDown.addEventListener('click', () => requestShift(-1));
  shiftNeutral.addEventListener('click', () => requestShift(0));
  for (const button of views.querySelectorAll('button')) {
    button.addEventListener('click', () => viewer?.setView(button.dataset.clutchView));
  }
  find('clutch-reset').addEventListener('click', () => {
    lever.value = 100;
    throttle.value = 0;
    state = initialClutchState();
    engineAngle = transmissionAngle = wheelAngle = 0;
    gear = 1;
    shift = undefined;
    posePedal(0);
    gearOutput.value = '1.ª';
    shiftFeedback.textContent = 'La práctica comienza con primera seleccionada.';
    syncShifter();
    setRepresentation(showing3d);
    viewer?.setView('clutch');
    syncControls();
  });

  function frame(now) {
    const seconds = previousTime === undefined ? 0 : Math.min((now - previousTime) / 1000, 0.05);
    previousTime = now;
    render(seconds);
    frameId = requestAnimationFrame(frame);
  }

  function syncView() {
    if (section.hidden) {
      cancelAnimationFrame(frameId);
      frameId = undefined;
      previousTime = undefined;
    } else if (frameId === undefined) {
      frameId = requestAnimationFrame(frame);
    }
  }

  syncShifter();
  setMode(false);
  syncView();
  window.addEventListener('hashchange', syncView);
}
