// Matemática 3x3 do cubo de navegação (sistema de coordenadas do CSS: x→direita, y→baixo, z→observador)
const rad = (d) => (d * Math.PI) / 180;
export const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export const rx = (d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
export const ry = (d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };

export function mul(a, b) {
  const o = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[i][j] += a[i][k] * b[k][j];
  return o;
}
export const transpose = (a) => a[0].map((_, j) => a.map((r) => r[j]));

// Rotação que leva a orientação `from` até `to` (em torno de UM único eixo, pelo caminho mais curto)
export function axisAngle(R) {
  const t = R[0][0] + R[1][1] + R[2][2];
  const angle = Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2)));
  if (angle < 1e-5) return { axis: [0, 1, 0], angle: 0 };
  if (Math.PI - angle < 1e-4) {
    // 180°: eixo extraído de (R + I) / 2; prefere o eixo vertical (giro horizontal) quando possível
    const col = [0, 1, 2].map((i) => ({ i, v: (R[i][i] + 1) / 2 })).sort((p, q) => q.v - p.v);
    const pick = R[1][1] > 0.99 ? 1 : col[0].i;
    const v = [0, 1, 2].map((r) => (R[r][pick] + (r === pick ? 1 : 0)) / 2);
    const n = Math.hypot(...v) || 1;
    return { axis: v.map((x) => x / n), angle };
  }
  const k = 1 / (2 * Math.sin(angle));
  return { axis: [(R[2][1] - R[1][2]) * k, (R[0][2] - R[2][0]) * k, (R[1][0] - R[0][1]) * k], angle };
}

export function rodrigues([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a), u = 1 - c;
  return [
    [c + x * x * u, x * y * u - z * s, x * z * u + y * s],
    [y * x * u + z * s, c + y * y * u, y * z * u - x * s],
    [z * x * u - y * s, z * y * u + x * s, c + z * z * u],
  ];
}

export const toCss = (m) =>
  `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;

// Orientação do cubo que traz cada face para a frente, mantendo a página sempre "em pé".
// Anel horizontal: home → about → projects → experience (90° cada). Topo: contact (alcançado a partir de experience).
export const FACE_ORIENTATION = {
  home: IDENTITY,
  about: ry(-90),
  projects: ry(180),
  experience: ry(90),
  contact: mul(rx(-90), ry(90)),
};

// Posicionamento de cada face no cubo (CSS) + normal externa
export const FACES = [
  { id: "home", css: "translateZ(calc(var(--L) * 0.5))", n: [0, 0, 1] },
  { id: "about", css: "rotateY(90deg) translateZ(calc(var(--L) * 0.5))", n: [1, 0, 0] },
  { id: "projects", css: "rotateY(180deg) translateZ(calc(var(--L) * 0.5))", n: [0, 0, -1] },
  { id: "experience", css: "rotateY(-90deg) translateZ(calc(var(--L) * 0.5))", n: [-1, 0, 0] },
  { id: "contact", css: "rotateX(90deg) translateZ(calc(var(--L) * 0.5)) rotateZ(90deg)", n: [0, -1, 0] },
  { id: "signature", css: "rotateX(-90deg) translateZ(calc(var(--L) * 0.5))", n: [0, 1, 0] },
];
