export const cycleDegrees = 720;

const strokes = [
  { name: 'Admisión', description: 'El pistón baja y entra la carga fresca.' },
  { name: 'Compresión', description: 'El pistón sube y comprime la mezcla.' },
  { name: 'Expansión', description: 'Los gases de la combustión empujan el pistón hacia abajo.' },
  { name: 'Escape', description: 'El pistón sube y expulsa los gases quemados.' }
];

export function fourStroke(degrees) {
  const angle = ((degrees % cycleDegrees) + cycleDegrees) % cycleDegrees;
  const index = Math.floor(angle / 180);
  const progress = (angle % 180) / 180;
  const lift = Math.sin(progress * Math.PI) ** 2 * 0.15;

  // Idealized timing with no overlap. Ignition occurs just before compression ends.
  return {
    stroke: strokes[index],
    intakeLift: index === 0 ? lift : 0,
    exhaustLift: index === 3 ? lift : 0,
    spark: angle >= 350 && angle < 360
  };
}
