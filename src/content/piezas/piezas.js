export const parts = [
  {
    id: 'piston',
    name: 'Pistón',
    color: '#ffad63',
    description: 'Se desplaza dentro del cilindro. Durante la expansión, la presión de los gases empuja el pistón y transmite fuerza a la biela.',
    connection: 'Se une a la biela mediante el bulón.'
  },
  {
    id: 'rod',
    name: 'Biela',
    color: '#8ddbc8',
    description: 'Conecta el pistón al cigüeñal. Oscila mientras transmite fuerzas entre ambos durante el giro.',
    connection: 'Su extremo pequeño aloja el bulón y el grande rodea la muñequilla del cigüeñal.'
  },
  {
    id: 'crank',
    name: 'Cigüeñal',
    color: '#9baefb',
    description: 'Gira alrededor de su eje. Su muñequilla está desplazada del centro y permite que la fuerza de la biela produzca un par de giro.',
    connection: 'Cada vuelta del cigüeñal corresponde a una subida y una bajada del pistón.'
  },
  {
    id: 'cylinder',
    name: 'Cilindro',
    color: '#f0ca78',
    description: 'Su pared interior guía el pistón durante todo el recorrido. Los segmentos se apoyan contra esa pared para limitar el paso de gases.',
    connection: 'Las aletas exteriores representan un cilindro refrigerado por aire.'
  },
  {
    id: 'head',
    name: 'Culata',
    color: '#c6a6ff',
    description: 'Cierra la parte superior del cilindro. El hueco que se aprecia en el corte forma parte de la cámara de combustión, sobre la cabeza del pistón.',
    connection: 'En un motor de este tipo, la culata aloja las válvulas y la bujía.'
  },
  {
    id: 'intake',
    name: 'Válvula de admisión',
    color: '#76e0c9',
    description: 'Al abrirse, permite que la carga fresca entre en el cilindro durante la admisión. Al cerrarse, sella su paso para la compresión.',
    connection: 'El disco apoya contra su asiento en la culata. En el modelo se distingue por el color verde.'
  },
  {
    id: 'exhaust',
    name: 'Válvula de escape',
    color: '#ff9d82',
    description: 'Al abrirse, deja salir los gases quemados. El pistón empuja esos gases hacia el escape al subir.',
    connection: 'El disco apoya contra su propio asiento en la culata. En el modelo se distingue por el color cobrizo.'
  },
  {
    id: 'intakePort',
    name: 'Conducto de admisión',
    color: '#79d8c2',
    description: 'Guía la carga fresca desde la entrada de la culata hasta la válvula de admisión.',
    connection: 'En el corte se ve en verde, entre la entrada lateral y la cámara de combustión.'
  },
  {
    id: 'exhaustPort',
    name: 'Conducto de escape',
    color: '#ff987c',
    description: 'Conduce los gases quemados desde la válvula de escape hasta la salida lateral de la culata.',
    connection: 'En el corte se ve en cobrizo. La salida se conecta al colector de escape.'
  },
  {
    id: 'camshaft',
    name: 'Árbol de levas',
    color: '#a0bdf9',
    description: 'Gira una vez por cada dos vueltas del cigüeñal. Sus dos levas accionan los balancines en los tiempos de admisión y escape.',
    connection: 'En esta distribución SOHC, un solo árbol en la culata acciona ambas válvulas.'
  },
  {
    id: 'rockers',
    name: 'Balancines',
    color: '#ffc779',
    description: 'Pivotan cuando las levas los empujan. El otro extremo de cada balancín presiona el vástago de su válvula para abrirla.',
    connection: 'Cada balancín vincula una leva con la válvula correspondiente.'
  },
  {
    id: 'springs',
    name: 'Resortes de válvula',
    color: '#c9bcff',
    description: 'Se comprimen cuando abre la válvula y la devuelven a su asiento cuando la leva deja de presionar el balancín.',
    connection: 'Cada resorte rodea el vástago y actúa entre la culata y el retenedor de la válvula.'
  },
  {
    id: 'sparkPlug',
    name: 'Bujía',
    color: '#b0d9ff',
    description: 'Produce una chispa entre sus electrodos cerca del final de la compresión. Esa chispa inicia la combustión de la mezcla de aire y combustible.',
    connection: 'Va roscada en la culata, con la punta orientada hacia la cámara de combustión.'
  }
];
