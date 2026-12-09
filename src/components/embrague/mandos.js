function bindVerticalDrag(element, start, move, finish) {
  let drag;
  element.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || !start()) return;
    drag = { id: event.pointerId, origin: event.clientY };
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener('pointermove', (event) => {
    if (event.pointerId === drag?.id) move(event.clientY - drag.origin);
  });
  element.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.id) return;
    const distance = event.clientY - drag.origin;
    drag = undefined;
    finish?.(distance);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, (event) => {
      if (event.pointerId !== drag?.id) return;
      drag = undefined;
      finish?.(0);
    });
  }
}

export function bindGrip(drawing, input, direction) {
  let initialValue;
  bindVerticalDrag(drawing, () => {
    if (input.disabled) return false;
    initialValue = input.valueAsNumber;
    input.focus({ preventScroll: true });
    return true;
  }, (distance) => {
    if (input.disabled) return;
    input.value = Math.round(Math.max(0, Math.min(100, initialValue + distance * direction * 100 / 72)));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

export function bindPedal(drawing, arm, canShift, requestShift) {
  function pose(degrees) {
    arm.setAttribute('transform', `rotate(${degrees} 151 63)`);
  }
  bindVerticalDrag(drawing, canShift, (distance) => {
    pose(Math.max(-17, Math.min(17, -distance * 0.65)));
  }, (distance) => {
    pose(0);
    if (canShift() && Math.abs(distance) >= 14) requestShift(distance < 0 ? 1 : -1);
  });
  return pose;
}
