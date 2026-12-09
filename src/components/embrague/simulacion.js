const frictionStart = 70;
const frictionEnd = 25;
export const firstRatio = 0.63 / 0.27;
export const secondRatio = 0.53 / 0.37;
export const gearRatios = [0, firstRatio, secondRatio, 1.19, 1, 0.88, 0.78];

export function nextGear(gear, direction) {
  if (direction === 0) return gear === 1 || gear === 2 ? 0 : gear;
  if (gear === 0) return direction > 0 ? 2 : 1;
  return Math.min(6, Math.max(1, gear + direction));
}

export function shiftBlockReason(state, lever, throttle, requireMotion) {
  if (state.stalled) return 'Reinicia la práctica para volver a arrancar.';
  if (requireMotion && state.speed < 0.06) return 'Pon la rueda en movimiento antes de subir de marcha.';
  if (throttle > 0.1) return 'Cierra el acelerador antes del cambio.';
  if (lever < frictionStart) return 'Aprieta la maneta hasta desacoplar el embrague.';
  return '';
}

export function initialClutchState() {
  return { speed: 0, overload: 0, stalled: false };
}

export function stepClutch(state, lever, throttle, seconds, gear = 1) {
  const engagement = Math.min(1, Math.max(0, (frictionStart - lever) / (frictionStart - frictionEnd)));
  const ratio = gearRatios[gear];
  const loadedAtLowSpeed = gear !== 0 && engagement > 0.85 && state.speed < 0.12 && throttle < 0.15;
  const overload = loadedAtLowSpeed ? state.overload + seconds : 0;
  const stalled = state.stalled || overload >= 0.35;
  const drive = stalled ? 0 : engagement * (0.18 + throttle * 0.82) * ratio / firstRatio;
  const acceleration = drive * 1.5 - state.speed * ((gear === 0 ? 0 : engagement) + 0.32);
  const speed = Math.min(1, Math.max(0, state.speed + acceleration * seconds));
  const wheelRate = speed * 5;
  const freeEngineRate = 1.8 + throttle * 7;
  const transmissionInputRate = gear === 0 ? (stalled ? 0 : freeEngineRate * engagement) : wheelRate * ratio;
  const engineRate = stalled ? 0 : gear === 0 ? freeEngineRate : transmissionInputRate * engagement + freeEngineRate * (1 - engagement);
  return { speed, overload, stalled, engagement, engineRate, transmissionInputRate, wheelRate };
}
