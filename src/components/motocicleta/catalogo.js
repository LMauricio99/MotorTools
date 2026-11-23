export const bikes = [
  {
    id: 'ns200',
    name: 'Bajaj Pulsar NS200',
    subtitle: 'FI ABS DC · Colombia',
    count: 1,
    color: '#da4939',
    description: 'Monocilíndrico de 199,4 cc, SOHC de cuatro válvulas, inyección electrónica y caja de seis marchas.',
    comparison: 'Exterior modelado a partir de referencias de la versión colombiana, con 1.363 mm entre ejes y ruedas de 17 pulgadas. El corte del motor es didáctico.',
    source: { label: 'Ficha oficial de Grupo UMA', url: 'https://grupouma.com/colombia/motos/pulsar/pulsar-ns200-fi-abs-dc/' }
  },
  {
    id: 'nkd125',
    name: 'AKT NKD 125',
    subtitle: 'NKD 125 · Colombia',
    count: 1,
    color: '#3474d4',
    description: 'Motor monocilíndrico de cuatro tiempos de 124 cc, refrigerado por aire y con distribución OHV. Las varillas transmiten el movimiento del árbol de levas a los balancines.',
    comparison: 'Modelo exterior con 1.270 mm entre ejes y ruedas de 18 pulgadas.',
    source: { label: 'Ficha oficial de AKT Motos', url: 'https://aktmotos.com/motos-akt/calle/nkd-125/' },
    systemDescriptions: {
      suspension: 'Usa una horquilla telescópica hidráulica delante y dos amortiguadores regulables detrás, uno a cada lado.',
      wheels: 'Las ruedas de 18 pulgadas llevan radios. El freno delantero es de disco y el trasero es de tambor.',
      body: 'El perfil reúne un tanque estrecho, asiento corrido, guardabarros y una farola redonda.'
    }
  },
  {
    id: 'single',
    name: 'Monocilíndrico',
    count: 1,
    color: '#ffad63',
    description: 'Un cilindro con un solo pistón. El modelo detallado de MotorTools usa esta configuración.',
    comparison: 'En el motor didáctico, un árbol de levas en la culata acciona dos válvulas.'
  },
  {
    id: 'twin',
    name: 'Bicilíndrico en paralelo',
    count: 2,
    color: '#85dfca',
    description: 'Dos cilindros lado a lado comparten el cigüeñal. Cada cilindro realiza su propio ciclo de cuatro tiempos.',
    comparison: 'El orden y el intervalo de encendido dependen del diseño del cigüeñal. El visor muestra la disposición exterior.'
  },
  {
    id: 'four',
    name: 'Cuatro cilindros en línea',
    count: 4,
    color: '#a8baff',
    description: 'Cuatro cilindros en fila comparten el cigüeñal. En una moto suelen disponerse transversalmente.',
    comparison: 'La hilera de cilindros hace más ancho el motor. El visor muestra la disposición exterior.'
  }
];

export const systems = [
  { id: 'engine', name: 'Motor', description: '' },
  { id: 'frame', name: 'Chasis', description: 'Une la columna de dirección con la zona del basculante y sostiene el motor y el conjunto superior.' },
  { id: 'suspension', name: 'Suspensión', description: 'La horquilla delantera y el amortiguador trasero permiten que las ruedas se muevan respecto al chasis al pasar sobre irregularidades.' },
  { id: 'wheels', name: 'Ruedas y frenos', description: 'Los neumáticos hacen contacto con el suelo. Las pinzas aprietan los discos unidos a las ruedas para reducir su velocidad.' },
  { id: 'body', name: 'Carrocería', description: 'Incluye las cubiertas del depósito, los asientos y los elementos que definen el perfil y el frente de la moto.' },
  { id: 'exhaust', name: 'Escape', description: 'Recoge los gases que salen del motor y los lleva al silenciador antes de expulsarlos.' }
];
