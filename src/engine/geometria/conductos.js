import * as THREE from 'three';

const samples = 24;
const depthSegments = 12;

export function portEdges() {
  const outerX = (y) => THREE.MathUtils.lerp(1.18, 1.10, (y - 0.09) / 0.47);
  const upper = curve([0.28, 0.30], [0.54, 0.48], [0.84, 0.49], [outerX(0.49), 0.49]);
  const lower = curve([0.47, 0.22], [0.63, 0.31], [0.86, 0.27], [outerX(0.27), 0.27]);
  return { upper, lower };
}

export function createPortSections() {
  const { upper, lower } = portEdges();
  return {
    upper,
    lower,
    intakePort: createPort(upper, lower, -1, 0x287e74),
    exhaustPort: createPort(upper, lower, 1, 0xa9523d)
  };
}

function curve(...points) {
  return new THREE.CubicBezierCurve(...points.map(([x, y]) => new THREE.Vector2(x, y)))
    .getPoints(samples)
    .map(({ x, y }) => [x, y]);
}

function createPort(upper, lower, side, color) {
  const vertices = [];
  const indices = [];
  const stride = depthSegments + 1;

  for (let i = 0; i <= samples; i++) {
    const [topX, topY] = upper[i];
    const [bottomX, bottomY] = lower[i];
    for (let j = 0; j <= depthSegments; j++) {
      const angle = j * Math.PI / depthSegments;
      const t = (1 - Math.cos(angle)) / 2;
      // Keep the channel just inside the curved outer wall at its mouth.
      const depth = 0.13 * Math.sin(angle);
      const inset = 0.014 * (i / samples) ** 8 * Math.sin(angle);
      vertices.push(
        side * (THREE.MathUtils.lerp(topX, bottomX, t) - inset),
        THREE.MathUtils.lerp(topY, bottomY, t),
        -depth
      );

      if (i < samples && j < depthSegments) {
        const a = i * stride + j;
        indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const port = new THREE.Group();
  port.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color, roughness: 0.75, side: THREE.DoubleSide
  })));
  return port;
}
