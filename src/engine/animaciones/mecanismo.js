export const crankRadius = 0.68;
export const rodLength = 2.15;

export function linkage(angle) {
  const pinX = -Math.sin(angle) * crankRadius;
  const pinY = Math.cos(angle) * crankRadius;
  const rise = Math.sqrt(rodLength ** 2 - pinX ** 2);

  return {
    pistonY: pinY + rise,
    rodX: pinX,
    rodY: pinY,
    rodAngle: Math.atan2(pinX, rise)
  };
}
