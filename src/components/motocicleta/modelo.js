import * as THREE from 'three';

const unitsPerMillimeter = 3.2 / 1363;

export function createBike({ id, count, color }) {
  const groups = Object.fromEntries(
    ['engine', 'frame', 'suspension', 'wheels', 'body', 'exhaust', 'cooling', 'chain'].map((key) => [key, new THREE.Group()])
  );
  if (id === 'nkd125') {
    createNkd125(groups, color);
    return groups;
  }
  const { wheels, frame, suspension, engine, body, exhaust } = groups;
  const rubber = material(0x171c24, 0);
  rubber.roughness = 0.89;
  const alloy = material(0x75899e);
  const isNs200 = id === 'ns200';
  const graphite = material(isNs200 ? 0x252a30 : 0x39485e);
  const paint = material(color, 0.3);
  if (isNs200) {
    paint.color.convertSRGBToLinear();
    paint.roughness = 0.31;
  }
  const brass = material(0xb58549);

  for (const x of [-1.58, 1.62]) {
    const front = x > 0;
    const tireWidth = front ? 100 : 130;
    const sidewall = tireWidth * (front ? 0.80 : 0.70);
    const rimRadius = 17 * 25.4 / 2 * unitsPerMillimeter;
    const radius = isNs200 ? rimRadius + sidewall * unitsPerMillimeter : 0.705;
    const tireDepth = isNs200 ? sidewall * unitsPerMillimeter / 2 : 0.115;
    const hubY = isNs200 ? radius : 0.71;
    mesh(wheels, new THREE.TorusGeometry(radius - tireDepth, tireDepth, 20, 80), rubber, [x, hubY, 0])
      .scale.z = isNs200 ? tireWidth * unitsPerMillimeter / (2 * tireDepth) : front ? 1.15 : 1.65;
    mesh(wheels, new THREE.TorusGeometry(isNs200 ? rimRadius : 0.49, 0.048, 12, 48),
      isNs200 ? graphite : alloy, [x, hubY, 0]);
    mesh(wheels, new THREE.CylinderGeometry(0.13, 0.13, 0.27, 24), graphite, [x, hubY, 0])
      .rotation.x = Math.PI / 2;
    const discRadius = isNs200 ? (front ? 300 : 230) * unitsPerMillimeter / 2 : 0.34;
    mesh(wheels, new THREE.CylinderGeometry(discRadius, discRadius, 0.027, 48), alloy, [x, hubY, 0.12])
      .rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      tube(wheels, [x, hubY, 0], [x + Math.cos(angle) * 0.49, hubY + Math.sin(angle) * 0.49, 0], 0.034, graphite);
    }
    mesh(wheels, new THREE.BoxGeometry(0.12, 0.16, 0.10), brass, [x - 0.25, 0.94, 0.14]);
  }

  for (const z of [-0.23, 0.23]) {
    tube(frame, [-0.89, 1.68, z], [0.89, 1.91, z * 0.54], 0.066, graphite);
    if (isNs200) {
      const spar = mesh(frame, new THREE.BoxGeometry(1.62, 0.19, 0.105), graphite, [0.10, 1.48, z]);
      spar.rotation.z = 0.49;
    } else {
      tube(frame, [-0.55, 0.94, z], [0.89, 1.91, z * 0.54], 0.061, graphite);
    }
    tube(frame, [-0.55, 0.94, z], [-0.89, 1.68, z], 0.061, graphite);
    tube(suspension, [-1.58, 0.71, z * 0.82], [-0.45, 1.01, z], 0.061, graphite);
    tube(suspension, [1.62, 0.71, z * 0.7], [0.91, 1.99, z * 0.7], 0.058, alloy);
    tube(suspension, isNs200 ? [1.31, 1.28, z * 0.7] : [1.48, 0.96, z * 0.7],
      [0.91, 1.99, z * 0.7], isNs200 ? 0.088 : 0.072, brass);
  }
  tube(suspension, [-0.96, 0.87, 0], [-0.54, 1.68, 0], 0.09, brass);
  tube(frame, [0.93, 1.96, 0], [0.79, 2.17, 0], 0.055, alloy);
  tube(frame, [0.73, 2.18, -0.38], [0.73, 2.18, 0.38], 0.042, graphite);

  if (isNs200) {
    createDriveChain(groups.chain, alloy, graphite);
    createNs200Body(body, { paint, graphite, rubber, alloy });
    const radiator = new THREE.Group();
    radiator.position.set(0.71, 1.34, 0);
    radiator.rotation.z = -0.15;
    mesh(radiator, new THREE.BoxGeometry(0.14, 0.36, 0.64), graphite);
    for (let i = 0; i < 7; i++) {
      mesh(radiator, new THREE.BoxGeometry(0.025, 0.018, 0.58), alloy, [0.076, i * 0.047 - 0.14, 0]);
    }
    // Keep the selectable meshes directly under their catalog group.
    radiator.updateMatrix();
    for (const part of [...radiator.children]) {
      part.applyMatrix4(radiator.matrix);
      groups.cooling.add(part);
    }
    tube(groups.cooling, [0.67, 1.24, 0.29], [0.37, 1.12, 0.28], 0.034, rubber);
  } else {
    oval(body, [0.13, 1.76, 0], [0.75, 0.29, 0.38], paint).rotation.z = -0.08;
    oval(body, [-0.89, 1.69, 0], [0.62, 0.125, 0.28], rubber);
    oval(body, [1.08, 1.78, 0], [0.16, 0.145, 0.25], alloy);
  }
  if (!isNs200) oval(body, [-1.26, 1.57, 0], [0.37, 0.14, 0.27], paint);

  const width = 0.38 + count * 0.14;
  const cylinderWidth = width / count;
  mesh(engine, new THREE.BoxGeometry(0.78, 0.43, width), graphite, [0.03, 0.95, 0]);
  oval(engine, [-0.14, 0.94, width / 2], [0.27, 0.21, 0.10], alloy);
  for (let i = 0; i < count; i++) {
    const z = -width / 2 + (i + 0.5) * cylinderWidth;
    mesh(engine, new THREE.BoxGeometry(0.47, 0.50, cylinderWidth * 0.88), alloy, [0.22, 1.33, z]);
    for (let j = 0; !isNs200 && j < 5; j++) {
      mesh(engine, new THREE.BoxGeometry(0.52, 0.026, cylinderWidth * 0.94), graphite, [0.22, 1.15 + j * 0.075, z]);
    }
    const pipe = new THREE.CatmullRomCurve3([
      [0.43, 1.39, z], [0.69, 1.19, z], [0.62, 0.79, z], [0.25, 0.58, z],
      isNs200 ? [-0.18, 0.53, 0.12] : [-0.55, 0.66, width / 2 + 0.08]
    ].map((point) => new THREE.Vector3(...point)));
    mesh(exhaust, new THREE.TubeGeometry(pipe, 30, 0.037, 10), brass);
  }
  if (isNs200) {
    mesh(exhaust, new THREE.BoxGeometry(0.69, 0.20, 0.49), graphite, [-0.14, 0.51, 0]);
    tube(exhaust, [-0.36, 0.51, 0.14], [-0.53, 0.55, 0.31], 0.073, alloy);
  } else {
    tube(exhaust, [-0.45, 0.66, width / 2 + 0.08], [-1.43, 0.92, width / 2 + 0.08], 0.10, alloy);
  }

  return groups;
}

function createDriveChain(group, alloy, graphite) {
  const plane = -0.28;
  const sprockets = [
    { x: -1.58, y: 0.72, radius: 0.23, start: Math.PI / 2 },
    { x: -0.39, y: 0.84, radius: 0.09, start: -Math.PI / 2 }
  ];
  const outline = new THREE.CurvePath();
  const points = [];
  for (const { x, y, radius, start } of sprockets) {
    mesh(group, new THREE.CylinderGeometry(radius - 0.014, radius - 0.014, 0.032, 32),
      graphite, [x, y, plane]).rotation.x = Math.PI / 2;
    for (let i = 0; i <= 16; i++) {
      const angle = start + Math.PI * i / 16;
      points.push(new THREE.Vector3(x + radius * Math.cos(angle), y + radius * Math.sin(angle), plane));
    }
  }
  for (let i = 0; i < points.length; i++) {
    outline.add(new THREE.LineCurve3(points[i], points[(i + 1) % points.length]));
  }
  mesh(group, new THREE.TubeGeometry(outline, 100, 0.025, 6, true), alloy);
}

function createNkd125({ wheels, frame, suspension, engine, body, exhaust }, color) {
  const paint = material(new THREE.Color(color).convertSRGBToLinear(), 0.32);
  const black = material(0x171d26, 0.4);
  const rubber = material(0x0d1118, 0);
  rubber.roughness = 0.88;
  const chrome = material(0xa2abb4, 0.74);
  const cast = material(0x66717e, 0.48);
  const lamp = material(0xc6dce6, 0.12);
  const rear = -1.47;
  const front = rear + 1270 * unitsPerMillimeter;
  const rim = 18 * 25.4 * unitsPerMillimeter / 2;
  const frontHub = rim + 2.75 * 25.4 * unitsPerMillimeter;
  const rearHub = rim + 3 * 25.4 * unitsPerMillimeter;

  for (const [x, hub, width] of [[rear, rearHub, 3], [front, frontHub, 2.75]]) {
    const tire = width * 25.4 * unitsPerMillimeter / 2;
    mesh(wheels, new THREE.TorusGeometry(hub - tire, tire, 16, 64), rubber, [x, hub, 0]);
    mesh(wheels, new THREE.TorusGeometry(rim, 0.026, 10, 64), chrome, [x, hub, 0]);
    const hubRadius = x === rear ? 0.185 : 0.115;
    mesh(wheels, new THREE.CylinderGeometry(hubRadius, hubRadius, 0.17, 32), cast, [x, hub, 0]).rotation.x = Math.PI / 2;
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12;
      const offset = i % 2 === 0 ? -0.48 : 0.48;
      tube(wheels, [x + hubRadius * Math.cos(angle + offset), hub + hubRadius * Math.sin(angle + offset), offset * 0.15],
        [x + rim * Math.cos(angle), hub + rim * Math.sin(angle), 0], 0.009, chrome);
    }
  }
  mesh(wheels, new THREE.CylinderGeometry(0.29, 0.29, 0.021, 48), chrome, [front, frontHub, 0.092]).rotation.x = Math.PI / 2;
  mesh(wheels, new THREE.BoxGeometry(0.10, 0.13, 0.07), black, [front - 0.225, frontHub + 0.15, 0.107]);
  tube(wheels, [rear - 0.11, rearHub - 0.09, 0.104], [-0.19, 0.75, 0.16], 0.01, chrome);

  const steering = [0.89, 1.97, 0];
  tube(frame, steering, [-0.48, 1.67, 0], 0.065, black);
  tube(frame, steering, [0.47, 0.82, 0], 0.051, black);
  tube(frame, [0.47, 0.82, 0], [-0.58, 0.89, 0], 0.046, black);
  for (const side of [-1, 1]) {
    const z = side * 0.19;
    tube(frame, [-1.47, 1.65, z], [-0.35, 1.63, z], 0.037, black);
    tube(frame, [-1.35, 1.65, z], [-0.57, 0.91, z], 0.039, black);
    tube(suspension, [rear, rearHub, z * 0.78], [-0.56, 0.89, z], 0.046, black);
    tube(suspension, [front, frontHub, z * 0.8], [0.91, 2.02, z * 0.8], 0.036, chrome);
    tube(suspension, [front, frontHub, z * 0.8], [1.24, 1.26, z * 0.8], 0.054, cast);
    addNkdShock(suspension, [-1.39, 0.78, z * 1.18], [-1.06, 1.64, z * 1.18], black, chrome);
    tube(frame, [0.86, 2.04, 0], [0.79, 2.17, side * 0.57], 0.028, chrome);
    tube(frame, [0.79, 2.17, side * 0.55], [0.79, 2.17, side * 0.72], 0.041, rubber);
    tube(body, [0.81, 2.17, side * 0.46], [0.83, 2.44, side * 0.76], 0.014, chrome);
    oval(body, [0.83, 2.47, side * 0.77], [0.035, 0.07, 0.095], black);
    oval(body, [1.11, 1.85, side * 0.26], [0.045, 0.041, 0.058], material(0xb66a13, 0.14));
    oval(body, [-0.52, 1.38, z], [0.39, 0.19, 0.088], black).rotation.z = 0.19;
  }

  loft(body, [[-0.49, 1.70, 0.10, 0.16], [-0.26, 1.74, 0.16, 0.23],
    [0.14, 1.83, 0.185, 0.26], [0.43, 1.82, 0.15, 0.24], [0.62, 1.74, 0.084, 0.15]], paint, 24);
  loft(body, [[-1.62, 1.73, 0.035, 0.14], [-1.39, 1.73, 0.066, 0.22],
    [-0.97, 1.70, 0.071, 0.24], [-0.57, 1.685, 0.066, 0.225], [-0.36, 1.72, 0.042, 0.16]], rubber);
  loft(body, [[0.99, 1.32, 0.032, 0.097], [1.28, 1.43, 0.042, 0.105],
    [1.57, 1.456, 0.042, 0.105], [1.89, 1.39, 0.04, 0.098], [2.01, 1.29, 0.029, 0.085]], paint);
  loft(body, [[-1.96, 1.24, 0.042, 0.11], [-1.71, 1.47, 0.048, 0.13],
    [-1.40, 1.52, 0.05, 0.14], [-1.15, 1.48, 0.04, 0.13]], black);
  mesh(body, new THREE.BoxGeometry(0.075, 0.08, 0.255), material(0x9b1927, 0.1), [-1.65, 1.65, 0]);
  for (const [radius, length, x, surface] of [[0.168, 0.18, 1.07, black], [0.173, 0.038, 1.17, chrome], [0.149, 0.026, 1.195, lamp]]) {
    mesh(body, new THREE.CylinderGeometry(radius, radius, length, 40), surface, [x, 1.94, 0]).rotation.z = Math.PI / 2;
  }

  oval(engine, [-0.14, 0.93, 0], [0.43, 0.24, 0.272], cast);
  oval(engine, [-0.23, 0.91, 0.24], [0.22, 0.184, 0.038], chrome);
  mesh(engine, new THREE.BoxGeometry(0.40, 0.43, 0.35), cast, [0.20, 1.243, 0]).rotation.z = -0.17;
  for (let i = 0; i < 7; i++) {
    const y = 1.08 + i * 0.056;
    mesh(engine, new THREE.BoxGeometry(0.445, 0.027, 0.421), cast, [0.17 + i * 0.009, y, 0]).rotation.z = -0.17;
  }
  oval(engine, [0.25, 1.46, 0], [0.24, 0.092, 0.237], chrome);
  const header = new THREE.CatmullRomCurve3([
    [0.40, 1.34, 0.05], [0.56, 1.18, 0.12], [0.42, 0.79, 0.23], [0.13, 0.64, 0.30], [-0.30, 0.66, 0.31]
  ].map((point) => new THREE.Vector3(...point)));
  mesh(exhaust, new THREE.TubeGeometry(header, 32, 0.035, 12), chrome);
  tube(exhaust, [-0.26, 0.66, 0.31], [-1.62, 0.81, 0.31], 0.081, chrome);
  tube(exhaust, [-1.59, 0.807, 0.31], [-1.67, 0.816, 0.31], 0.053, black);
}

function addNkdShock(group, from, to, housing, wire) {
  tube(group, from, to, 0.031, housing);
  const axis = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
  const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
  const points = Array.from({ length: 81 }, (_, i) => {
    const progress = i / 80;
    const angle = progress * Math.PI * 16;
    return new THREE.Vector3(Math.cos(angle) * 0.062, axis.length() * (0.16 + progress * 0.68), Math.sin(angle) * 0.062)
      .applyQuaternion(rotation).add(new THREE.Vector3(...from));
  });
  mesh(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 110, 0.013, 7), wire);
}

function createNs200Body(body, { paint, graphite, rubber, alloy }) {
  const trim = material(0x10161f, 0.22);
  const lens = material(0x32465a, 0.35);
  const runningLight = new THREE.MeshStandardMaterial({
    color: 0xd7edff, emissive: 0xc9e7ff, emissiveIntensity: 0.38, roughness: 0.32
  });

  // Cross sections are ordered from the tail toward the front.
  loft(body, [
    [-0.60, 1.77, 0.09, 0.17], [-0.46, 1.82, 0.15, 0.23], [-0.30, 1.89, 0.21, 0.28],
    [-0.12, 1.97, 0.24, 0.34], [0.11, 1.99, 0.235, 0.37],
    [0.29, 1.96, 0.22, 0.36], [0.47, 1.90, 0.17, 0.29], [0.63, 1.82, 0.11, 0.20]
  ], paint, 24);
  loft(body, [
    [-1.66, 1.88, 0.028, 0.11], [-1.53, 1.88, 0.048, 0.15],
    [-1.31, 1.85, 0.066, 0.22], [-1.08, 1.78, 0.093, 0.235], [-0.72, 1.67, 0.06, 0.21]
  ], paint);
  loft(body, [
    [-1.53, 1.831, 0.024, 0.12], [-1.18, 1.741, 0.056, 0.19],
    [-0.82, 1.615, 0.056, 0.20], [-0.52, 1.62, 0.062, 0.22]
  ], trim);
  loft(body, [
    [-0.99, 1.793, 0.039, 0.20], [-0.89, 1.757, 0.051, 0.235], [-0.75, 1.718, 0.051, 0.248],
    [-0.54, 1.715, 0.051, 0.222], [-0.41, 1.753, 0.043, 0.173]
  ], rubber);
  loft(body, [
    [-1.53, 1.919, 0.025, 0.115], [-1.39, 1.933, 0.042, 0.165],
    [-1.18, 1.908, 0.049, 0.211], [-1.01, 1.864, 0.046, 0.197]
  ], rubber);

  for (const side of [-1, 1]) {
    loft(body, [
      [-0.26, 1.729, 0.044, 0.022, side * 0.246],
      [-0.07, 1.761, 0.09, 0.047, side * 0.304],
      [0.16, 1.755, 0.14, 0.067, side * 0.342],
      [0.39, 1.725, 0.187, 0.076, side * 0.363],
      [0.61, 1.626, 0.205, 0.058, side * 0.365],
      [0.72, 1.553, 0.085, 0.037, side * 0.347]
    ], trim, 8);
    loft(body, [
      [-0.20, 1.818, 0.025, 0.018, side * 0.277],
      [0.01, 1.839, 0.068, 0.042, side * 0.326],
      [0.22, 1.815, 0.105, 0.061, side * 0.363],
      [0.42, 1.757, 0.135, 0.064, side * 0.385],
      [0.61, 1.675, 0.135, 0.052, side * 0.388],
      [0.71, 1.613, 0.031, 0.025, side * 0.365]
    ], paint, 8);
    tube(body, [0.76, 2.17, side * 0.35], [0.90, 2.43, side * 0.78], 0.022, graphite);
    oval(body, [0.90, 2.47, side * 0.813], [0.068, 0.054, 0.13], graphite);
  }

  loft(body, [
    [0.82, 1.86, 0.15, 0.17], [0.99, 1.86, 0.222, 0.245],
    [1.17, 1.795, 0.19, 0.237], [1.29, 1.77, 0.15, 0.192],
    [1.34, 1.755, 0.08, 0.128]
  ], trim, 8);
  frontPanel(body, 1.302, [
    [-0.186, 1.889], [0.186, 1.889], [0.153, 1.772], [0.090, 1.686],
    [-0.090, 1.686], [-0.153, 1.772]
  ], lens);
  for (const side of [-1, 1]) {
    frontPanel(body, 1.322, [
      [side * 0.188, 1.895], [side * 0.151, 1.905], [side * 0.088, 1.813],
      [side * 0.114, 1.794], [side * 0.166, 1.852]
    ], runningLight);
  }
  frontPanel(body, 1.354, [
    [-0.081, 1.778], [0.081, 1.778], [0.057, 1.729], [-0.057, 1.729]
  ], alloy);
  loft(body, [
    [1.16, 1.30, 0.045, 0.14], [1.42, 1.43, 0.052, 0.16],
    [1.72, 1.445, 0.05, 0.169], [2.02, 1.35, 0.035, 0.134]
  ], paint);
  const tailLight = material(0x8c1b22, 0.12);
  for (const side of [-1, 1]) {
    mesh(body, new THREE.BoxGeometry(0.032, 0.036, 0.109), tailLight, [-1.657, 1.875, side * 0.068]);
  }
  tube(body, [-1.52, 1.83, 0], [-2.03, 1.31, 0], 0.03, graphite);
}

function frontPanel(group, x, outline, surface) {
  const shape = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(-z, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.026, bevelEnabled: false });
  geometry.rotateY(Math.PI / 2);
  mesh(group, geometry, surface, [x, 0, 0]);
}

function loft(group, stations, surface, sides = 16) {
  const positions = [];
  const indices = [];
  stations.forEach(([x, y, height, halfWidth, centerZ = 0], row) => {
    for (let side = 0; side < sides; side++) {
      const angle = side * Math.PI * 2 / sides;
      positions.push(x, y + Math.cos(angle) * height, centerZ + Math.sin(angle) * halfWidth);
      if (row < stations.length - 1) {
        const a = row * sides + side;
        const b = row * sides + (side + 1) % sides;
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  });
  const last = (stations.length - 1) * sides;
  for (let i = 1; i < sides - 1; i++) {
    indices.push(0, i + 1, i, last, last + i, last + i + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(group, geometry, surface);
}

function material(color, metalness = 0.45) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.43 });
}

function mesh(group, geometry, surface, position = [0, 0, 0]) {
  const part = new THREE.Mesh(geometry, surface.clone());
  part.position.set(...position);
  group.add(part);
  return part;
}

function oval(group, position, scale, surface) {
  const part = mesh(group, new THREE.SphereGeometry(1, 32, 18), surface, position);
  part.scale.set(...scale);
  return part;
}

function tube(group, from, to, radius, surface) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = end.clone().sub(start);
  const part = mesh(group, new THREE.CylinderGeometry(radius, radius, direction.length(), 16), surface,
    start.lerp(end, 0.5).toArray());
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}
