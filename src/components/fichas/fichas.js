import { parts } from '../../content/piezas/piezas.js';

const ns200Details = {
  cylinder: { connection: 'En la NS200, el refrigerante circula alrededor del cilindro para llevar calor al radiador.' },
  intake: { name: 'Válvulas de admisión', connection: 'Las dos válvulas de admisión se abren juntas en esta representación.' },
  exhaust: { name: 'Válvulas de escape', connection: 'Las dos válvulas de escape se abren juntas en esta representación.' },
  sparkPlug: { connection: 'En este corte simplificado, una bujía visible señala el momento del encendido.' }
};

export function createPartPicker(onSelect) {
  const list = document.querySelector('#part-list');
  const name = document.querySelector('#part-name');
  const description = document.querySelector('#part-description');
  const connection = document.querySelector('#part-connection');
  const detail = document.querySelector('#part-detail');

  const buttons = parts.map((part) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = part.name;
    button.style.setProperty('--part-color', part.color);
    button.addEventListener('click', () => onSelect(part.id));
    list.append(button);
    return button;
  });

  return function show(id, isNs200 = false) {
    const part = parts.find((candidate) => candidate.id === id);
    const presented = isNs200 ? { ...part, ...ns200Details[id] } : part;
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(parts[index] === part));
    });
    detail.style.setProperty('--part-color', part.color);
    name.textContent = presented.name;
    description.textContent = presented.description;
    connection.textContent = presented.connection;
    return part;
  };
}
