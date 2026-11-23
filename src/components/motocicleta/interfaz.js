import { bikes, systems } from './catalogo.js';
import { createBikeViewer } from './visor.js';

export function initCatalog() {
  const bikeTitle = document.querySelector('#bike-title');
  const partName = document.querySelector('#bike-part-name');
  const description = document.querySelector('#bike-part-description');
  const comparison = document.querySelector('#bike-part-comparison');
  const engineLink = document.querySelector('#open-engine');
  const motorNav = document.querySelector('#motor-nav');
  const bikeSubtitle = document.querySelector('#bike-subtitle');
  const source = document.querySelector('#bike-source');
  const sourceLink = source.querySelector('a');
  const container = document.querySelector('#bike-scene');
  const cameraViews = document.querySelector('#bike-views');
  let bike = bikes[0];
  let part = systems[0];
  let viewer;

  const bikeButtons = createButtons('#bike-list', bikes, (option) => {
    bike = option;
    part = systems[0];
    viewer?.load(bike);
    show();
  });
  const cooling = { id: 'cooling', name: 'Refrigeración', description: 'El radiador cede al aire el calor del líquido que circula por el motor.' };
  const availableSystems = [...systems, cooling];
  const systemButtons = createButtons('#bike-parts', availableSystems, (option) => {
    part = option;
    show();
  });

  try {
    viewer = createBikeViewer(container, (id) => {
      part = availableSystems.find((system) => system.id === id);
      show();
    });
    viewer.load(bike);
    cameraViews.hidden = false;
    for (const button of cameraViews.querySelectorAll('button')) {
      button.addEventListener('click', () => viewer.setView(button.dataset.view));
    }
  } catch (error) {
    console.error(error);
    container.textContent = 'El visor 3D requiere un navegador con WebGL disponible.';
    container.classList.add('scene-error');
    document.querySelector('#bike-hint').hidden = true;
  }
  show();

  function show() {
    const isEngine = part.id === 'engine';
    bikeTitle.textContent = bike.name;
    bikeSubtitle.textContent = bike.subtitle ?? 'Vista general';
    partName.textContent = part.name;
    description.textContent = isEngine ? bike.description : bike.systemDescriptions?.[part.id] ?? part.description;
    comparison.textContent = isEngine ? bike.comparison : '';
    comparison.hidden = !isEngine;
    source.hidden = !bike.source;
    if (bike.source) {
      sourceLink.href = bike.source.url;
      sourceLink.textContent = bike.source.label;
    }
    engineLink.hidden = !['single', 'ns200'].includes(bike.id);
    engineLink.href = bike.id === 'ns200' ? '#motor-ns200' : '#motor';
    motorNav.href = engineLink.href;
    motorNav.textContent = engineLink.hidden ? 'Corte didáctico' : 'Motor en corte';
    systemButtons.at(-1).hidden = bike.id !== 'ns200';
    bikeButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(bikes[i] === bike)));
    systemButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(availableSystems[i] === part)));
    viewer?.highlight(part.id, bike.color);
  }
}

function createButtons(selector, options, select) {
  const container = document.querySelector(selector);
  return options.map((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.name;
    button.addEventListener('click', () => select(option));
    container.append(button);
    return button;
  });
}
