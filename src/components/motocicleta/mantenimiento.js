const oilSteps = [
  {
    title: 'Prepara la moto y las herramientas',
    description: 'Estaciona en suelo nivelado, sobre el soporte central y con el motor apagado. Deja enfriar las superficies calientes. Confirma el sello y el par de apriete del drenaje en la documentación de servicio de tu versión.'
  },
  {
    title: 'Drena el aceite usado',
    description: 'Coloca la bandeja bajo el drenaje identificado en tu moto. Retira el tornillo según el procedimiento de servicio y recoge el aceite. Reinstala el conjunto con el sello indicado y el par especificado para tu versión. Grupo UMA remite a su red de servicio para limpiar el cedazo y cambiar el filtro de papel.',
    point: { label: 'Drenaje', position: [0.05, 0.71, 0.36], camera: [0.6, 0.48, 2.5] }
  },
  {
    title: 'Agrega el aceite nuevo',
    description: 'Con el drenaje instalado, abre el tapón de llenado de la tapa derecha. Agrega el aceite gradualmente con un embudo, tomando la capacidad de cambio como referencia y comprobando la mirilla para evitar sobrellenar. Coloca el tapón.',
    point: { label: 'Tapón de llenado', position: [-0.12, 1.15, 0.38], camera: [0.6, 1.55, 2.5] }
  },
  {
    title: 'Verifica el nivel y revisa fugas',
    description: 'Con la moto nivelada sobre el soporte central y el motor apagado, comprueba que el aceite esté entre las marcas de la mirilla antes de encender. Revisa que no haya fugas en el drenaje ni en el tapón. Lleva el aceite usado en un recipiente cerrado a un punto de recolección.',
    point: { label: 'Mirilla de nivel', position: [-0.12, 0.82, 0.38], camera: [0.6, 1.24, 2.5] }
  }
];

const lowerChain = { label: 'Tramo inferior de la cadena', position: [-1.02, 0.53, -0.28], camera: [-1.12, 0.94, -2.75] };
const chainSteps = [
  {
    title: 'Inspecciona la cadena',
    description: 'Con la moto estable, el motor apagado y la transmisión en neutro, busca eslabones rígidos, sellos dañados, óxido marcado y dientes desgastados. Si giras la rueda a mano, hazlo desde el neumático y detenla antes de tocar la cadena. Si encuentras daños, lleva la moto a revisión antes de rodar.',
    point: { label: 'Cadena y corona trasera', position: [-1.46, 0.70, -0.28], camera: [-1.64, 1.12, -2.85] }
  },
  {
    title: 'Limpia y lubrica',
    description: 'Con la rueda detenida, retira la suciedad con un trapo suave humedecido con limpiador compatible con O-ring. Deja secar y aplica lubricante compatible en la cara interna de los eslabones. Gira la rueda a mano desde el neumático entre tramos. Retira el exceso y protege el freno y el neumático de salpicaduras.',
    point: lowerChain
  },
  {
    title: 'Mide la holgura',
    description: 'Consulta la posición de medición indicada para tu versión. Con el motor apagado, coloca una regla junto al centro del tramo inferior y mide cuánto se desplaza un mismo eslabón entre su posición más baja y la más alta. Repite en varios puntos al girar la rueda a mano y compara el tramo más tenso con el rango de 25–35 mm. Si queda fuera del rango, solicita un ajuste y una revisión de la alineación antes de rodar.',
    point: lowerChain
  }
];

const guides = {
  'cambio-de-aceite': { title: 'Cambio de aceite', system: 'engine', steps: oilSteps },
  'cuidado-de-la-cadena': { title: 'Cuidado de la cadena', system: 'chain', steps: chainSteps }
};

export function maintenanceRoute() {
  const route = location.hash.slice(1);
  return Object.hasOwn(guides, route) ? route : null;
}

export function initMaintenance(viewer) {
  const bikeViewer = document.querySelector('#bike-viewer');
  const catalogSlot = bikeViewer.parentElement;
  const guideSlot = document.querySelector('#maintenance-visual');
  const subtitle = document.querySelector('#bike-subtitle');
  const guideTitle = document.querySelector('#maintenance-guide-title');
  const progress = document.querySelector('#maintenance-progress');
  const fill = document.querySelector('#maintenance-progress-fill');
  const title = document.querySelector('#maintenance-step-title');
  const description = document.querySelector('#maintenance-step-description');
  const tools = document.querySelector('#maintenance-tools');
  const zone = document.querySelector('#maintenance-zone');
  const guideContent = document.querySelectorAll('#maintenance-guide [data-guide]');
  const previous = document.querySelector('#maintenance-previous');
  const next = document.querySelector('#maintenance-next');
  const finish = document.querySelector('#maintenance-finish');
  let catalogSubtitle;
  let currentRoute;
  let index = 0;

  function render() {
    const { steps } = guides[currentRoute];
    const step = steps[index];
    const lastStep = index === steps.length - 1;
    progress.textContent = `Paso ${index + 1} de ${steps.length}`;
    fill.style.width = `${(index + 1) / steps.length * 100}%`;
    title.textContent = step.title;
    description.textContent = step.description;
    previous.disabled = index === 0;
    next.hidden = lastStep;
    finish.hidden = !lastStep;
    tools.hidden = index !== 0;
    for (const element of guideContent) {
      element.hidden = element.dataset.guide !== currentRoute || (element.matches('figure') && !lastStep);
    }
    zone.hidden = !step.point;
    zone.textContent = step.point ? `${step.point.label} · ubicación aproximada en el 3D` : '';
    subtitle.textContent = step.point?.label ?? 'Vista general';
    viewer?.markGuidePoint(step.point);
    if (step.point) viewer?.focusGuidePoint(step.point);
    else viewer?.setView('perspective');
  }

  previous.addEventListener('click', () => {
    index--;
    render();
    if (previous.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    index++;
    render();
    if (next.hidden) finish.focus();
  });

  return (route) => {
    if (route && route !== currentRoute) {
      if (!currentRoute) {
        catalogSubtitle = subtitle.textContent;
        guideSlot.append(bikeViewer);
      }
      currentRoute = route;
      guideTitle.textContent = guides[route].title;
      viewer?.highlight(guides[route].system, 0xffad63);
      index = 0;
      render();
    } else if (!route && currentRoute) {
      currentRoute = null;
      catalogSlot.prepend(bikeViewer);
      subtitle.textContent = catalogSubtitle;
      viewer?.markGuidePoint();
      viewer?.setView('perspective');
      return true;
    }
    return false;
  };
}
