// Hexágonos de ponta para cima, em coordenadas axiais (q, r). O mapa é um hexágono grande de raio R guardado numa
// grade quadrada: índice = (r + R) * lado + (q + R).
export const PASSO = 2 * Math.sqrt(3); // distância entre o centro de dois tiles vizinhos
export const RAIO_TILE = 2;
export const VIZINHOS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

export const xDe = (q, r) => PASSO * (q + r / 2);
export const zDe = (q, r) => 3 * r;
export const distHex = (q1, r1, q2, r2) => (Math.abs(q1 - q2) + Math.abs(r1 - r2) + Math.abs(q1 + r1 - q2 - r2)) / 2;

export function hexDe(x, z) {
  const rf = z / 3;
  const qf = x / PASSO - rf / 2;
  let q = Math.round(qf);
  let r = Math.round(rf);
  const s = Math.round(-qf - rf);
  const dq = Math.abs(q - qf);
  const dr = Math.abs(r - rf);
  const ds = Math.abs(s + qf + rf);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q, r };
}

const discos = new Map();
// deslocamentos de todos os tiles até `n` de distância, do centro para fora
export function disco(n) {
  let d = discos.get(n);
  if (d) return d;
  d = [];
  for (let q = -n; q <= n; q++) for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) d.push([q, r]);
  d.sort((a, b) => distHex(0, 0, ...a) - distHex(0, 0, ...b));
  discos.set(n, d);
  return d;
}

export function criarGrade(R) {
  const lado = 2 * R + 1;
  const total = lado * lado;
  const dentro = (q, r) => Math.abs(q) <= R && Math.abs(r) <= R && Math.abs(q + r) <= R;
  const indice = (q, r) => (dentro(q, r) ? (r + R) * lado + q + R : -1);
  const qDe = (i) => (i % lado) - R;
  const rDe = (i) => Math.floor(i / lado) - R;
  const X = new Float32Array(total);
  const Z = new Float32Array(total);
  const validos = [];
  for (let i = 0; i < total; i++) {
    const q = qDe(i);
    const r = rDe(i);
    X[i] = xDe(q, r);
    Z[i] = zDe(q, r);
    if (dentro(q, r)) validos.push(i);
  }
  const vizinhos = validos.reduce((v, i) => { v[i] = VIZINHOS.map(([q, r]) => indice(qDe(i) + q, rDe(i) + r)); return v; }, new Array(total));
  return {
    R, lado, total, dentro, indice, qDe, rDe, X, Z, validos, vizinhos,
    em: (x, z) => { const h = hexDe(x, z); return indice(h.q, h.r); },
    dist: (a, b) => distHex(qDe(a), rDe(a), qDe(b), rDe(b)),
    // chama fn(índice) para cada tile até n de distância
    emVolta(i, n, fn) {
      const q = qDe(i);
      const r = rDe(i);
      for (const [dq, dr] of disco(n)) {
        const k = indice(q + dq, r + dr);
        if (k >= 0) fn(k);
      }
    },
  };
}
