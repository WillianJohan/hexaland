// O que não é de ninguém: chão, árvores, pedras, paredões, moitas, caixote, barril e baú.
import { THREE, TIME, TIME2, bloco, bola, caixa, capsula, cone, juntar, peca, pedrinha, placa, torno, tubo } from './base.js';

const MEIO = Math.PI / 2;
const CASCA = '#8a5632';
const OURO = '#ffc531';
const facetado = (r, r2, h, n, giro = 0) => { const g = tubo(r, r2, h, n).toNonIndexed(); g.rotateY(giro); g.computeVertexNormals(); return g; };
const volta = (n, fn) => Array.from({ length: n }, (_, k) => fn((k / n) * 6.2832, k)).flat();

export const CENARIO_3D = {
  // tampo de grama com beirada caída; embaixo, as camadas de terra que aparecem nos degraus
  tile: () => juntar([
    peca(tubo(1.93, 2.0, 0.12, 6), TIME, { y: -0.06 }), ...[[2.0, 1.97, 0.2, TIME2, -0.22], [1.97, 1.97, 0.55, '#c68a58', -0.59], [1.99, 1.99, 0.14, '#a76d45', -0.93], [1.97, 1.97, 0.7, '#b87c4e', -1.35], [1.99, 1.94, 1.6, '#9a6440', -2.5]].map(([r, r2, h, c, y]) => peca(new THREE.CylinderGeometry(r, r2, h, 6, 1, true), c, { y })),
    ...volta(4, (a, k) => peca(caixa(0.3, 0.2, 0.26), k % 2 ? '#dcb48e' : '#8f5c3b', { x: Math.cos(a + 0.52) * 1.66, y: -0.62 - (k % 3) * 0.3, z: Math.sin(a + 0.52) * 1.66, ry: -a - 0.52 })),
  ]),
  agua: () => juntar([peca(tubo(2.02, 2.02, 0.1, 6), '#2f9fe0', { y: -0.05 }), peca(tubo(1.45, 1.45, 0.02, 6), '#48bdf0', { y: 0.005 })]),
  beira: () => juntar([peca(bloco(0.2, 0.05, 2.0, 0.02, 1), '#e9fbff', {})]),
  brilho: () => juntar([peca(capsula(0.045, 0.5), '#e2f9ff', { rz: MEIO, sy: 1, sz: 0.5 })]),
  vitoria: () => juntar([peca(tubo(0.42, 0.42, 0.05, 12), '#4fbf5a'), peca(caixa(0.44, 0.06, 0.08), '#2f9fe0', { x: 0.24 }), ...volta(5, (a) => peca(capsula(0.06, 0.1), '#ffb3dc', { x: Math.cos(a) * 0.1, z: Math.sin(a) * 0.1, y: 0.12, rz: -Math.cos(a) * 0.7, rx: Math.sin(a) * 0.7 })), peca(bola(0.06, 6), OURO, { y: 0.14 })]),
  redonda: () => juntar([
    peca(torno([[0.4, 0], [0.24, 0.16], [0.19, 0.7], [0.27, 1.05], [0, 1.05]], 8), CASCA), peca(bola(1.0, 11), '#349a45', { y: 1.72, sy: 0.88 }), peca(bola(0.72, 10), '#4cbb4c', { x: 0.36, y: 2.05, z: 0.36, sy: 0.9 }), peca(bola(0.62, 9), '#43ad49', { x: -0.42, y: 2.2, z: -0.05, sy: 0.9 }), peca(bola(0.46, 9), '#7bdc5c', { x: 0.1, y: 2.52, z: 0.16, sy: 0.8 }),
    ...[[0.78, 1.55, 0.6], [-0.2, 1.62, 0.95], [0.2, 2.2, 0.98]].map(([x, y, z]) => peca(bola(0.13, 7), '#ff5a4d', { x, y, z })),
  ]),
  pinho: () => juntar([
    peca(torno([[0.34, 0], [0.2, 0.18], [0.17, 0.8], [0, 0.8]], 8), CASCA), ...[[1.12, 1.15, 0.6, '#257d58'], [0.92, 1.05, 1.28, '#2f9464'], [0.68, 0.95, 1.95, '#3cac70'], [0.42, 0.75, 2.6, '#5cc986']].map(([r, h, y, c], k) => peca(facetado(0.02, r, h, 9, k * 0.4), c, { y: y + h / 2 })),
  ]),
  pedra: () => juntar([
    peca(pedrinha(0.95), '#aab4c9', { y: 0.55, sy: 1.05, ry: 0.4 }), peca(pedrinha(0.6), '#cdd6e6', { x: 0.75, y: 0.35, z: 0.45, ry: 1 }), peca(pedrinha(0.5), '#8f9ab4', { x: -0.72, y: 0.3, z: 0.52, rx: 0.5 }), peca(pedrinha(0.42), '#cdd6e6', { x: -0.1, y: 1.28, z: -0.1 }),
    ...[[0.28, 1.12, 0.52, 0.4], [-0.45, 0.95, 0.5, -0.5], [0.62, 0.8, -0.1, 0.9]].map(([x, y, z, rz], k) => peca(new THREE.OctahedronGeometry(0.17), k === 1 ? '#c9b3ff' : '#7fe3ff', { x, y, z, rz, sy: 1.7 })),
  ]),
  // paredão: enche o tile inteiro, para dois vizinhos virarem um só
  rochedo: () => juntar([
    peca(facetado(1.82, 2.0, 1.1, 6, 0), '#b9533f', { y: 0.5 }), peca(facetado(1.74, 1.86, 0.2, 6, 0), '#96402f', { y: 1.12 }), peca(facetado(1.5, 1.78, 0.95, 6, 0), '#cd6649', { y: 1.68 }), peca(facetado(1.3, 1.52, 0.18, 6, 0), '#f0936a', { y: 2.22 }),
    peca(facetado(0.66, 0.86, 0.85, 6, 0.4), '#cd6649', { x: -0.35, y: 2.6, z: -0.3 }), peca(facetado(0.5, 0.68, 0.14, 6, 0.4), '#f6a57c', { x: -0.35, y: 3.08, z: -0.3 }), peca(pedrinha(0.42), '#e07d58', { x: 0.62, y: 2.45, z: 0.35 }), peca(pedrinha(0.36), '#b9533f', { x: 1.62, y: 0.2, z: 1.0 }), peca(pedrinha(0.28), '#e07d58', { x: -1.5, y: 0.2, z: 1.2 }),
    ...volta(3, (a) => peca(cone(0.1, 0.34, 4), '#7bc84a', { x: 0.35 + Math.cos(a) * 0.12, y: 2.44, z: -0.75 + Math.sin(a) * 0.12, rz: -Math.cos(a) * 0.4, rx: Math.sin(a) * 0.4 })),
  ]),
  moita: () => juntar([
    peca(tubo(1.7, 1.8, 0.2, 7), '#2f8f43', { y: 0.05 }),
    ...[[6, 1.35, 1.35, '#2f9a46', 0.3], [6, 0.98, 1.6, '#46b34e', 0.8], [5, 0.52, 1.8, '#66cb55', 0.2]].flatMap(([n, r, h, c, giro], f) => volta(n, (a, k) => { const b = a + giro; const alto = h * (0.88 + ((k * 7 + f) % 5) * 0.06); return [peca(facetado(0.03, 0.3, alto, 4, 0.7), c, { x: Math.cos(b) * r, y: alto / 2, z: Math.sin(b) * r, rz: -Math.cos(b) * 0.26, rx: Math.sin(b) * 0.26 }), peca(cone(0.12, 0.42, 4), '#a8ea72', { x: Math.cos(b) * (r + alto * 0.2), y: alto * 0.86, z: Math.sin(b) * (r + alto * 0.2), rz: -Math.cos(b) * 0.26, rx: Math.sin(b) * 0.26 })]; })),
  ]),
  tufo: () => juntar([-0.35, 0, 0.35].map((a, k) => peca(cone(0.09, 0.42, 4), k === 1 ? '#5fb834' : '#74c93f', { x: a * 0.45, y: 0.18, rz: -a }))),
  flor: () => juntar([peca(tubo(0.03, 0.03, 0.3, 4), '#4fa52e', { y: 0.15 }), peca(bola(0.09, 6), '#ffd23f', { y: 0.36 }), ...volta(5, (a) => peca(bola(0.085, 5), TIME, { x: Math.cos(a) * 0.13, y: 0.34, z: Math.sin(a) * 0.13 }))]),
  caixote: () => juntar([
    peca(caixa(1.36, 1.3, 1.36), '#e0a35c', { y: 0.68 }), ...[-0.34, 0, 0.34].flatMap((d) => [peca(caixa(1.39, 1.3, 0.035), '#a86b38', { y: 0.68, z: d }), peca(caixa(0.035, 1.3, 1.39), '#a86b38', { y: 0.68, x: d })]), ...[0.13, 1.24].flatMap((y) => [-1, 1].flatMap((l) => [peca(bloco(1.56, 0.22, 0.16, 0.04, 1), '#8f5730', { y, z: 0.7 * l }), peca(bloco(0.16, 0.22, 1.56, 0.04, 1), '#8f5730', { y, x: 0.7 * l })])), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([a, b]) => [peca(bloco(0.2, 1.3, 0.2, 0.04, 1), '#9c6236', { x: 0.7 * a, y: 0.68, z: 0.7 * b }), ...[0.13, 1.24].map((y) => peca(bloco(0.26, 0.26, 0.26, 0.05, 1), '#a9b6d4', { x: 0.7 * a, y, z: 0.7 * b }))]),
    peca(caixa(1.2, 0.05, 1.2), '#eab673', { y: 1.33 }), ...[-1, 1].map((l) => peca(caixa(0.16, 0.06, 1.5), '#9c6236', { y: 1.37, ry: 0.785 * l })), peca(caixa(0.14, 1.3, 0.06), '#9c6236', { y: 0.68, z: 0.71, rz: 0.75 }), peca(caixa(0.06, 1.3, 0.14), '#9c6236', { y: 0.68, x: 0.71, rx: 0.75 }),
  ]),
  barril: () => juntar([
    peca(torno([[0.5, 0], [0.62, 0.3], [0.66, 0.7], [0.6, 1.12], [0.5, 1.4], [0, 1.4]], 14), '#e5423c'), ...[0.22, 1.16].map((y) => peca(tubo(0.62, 0.62, 0.14, 14), '#3c3f5e', { y })), peca(tubo(0.675, 0.675, 0.34, 14), '#ffe27a', { y: 0.7 }), peca(tubo(0.42, 0.42, 0.06, 12), '#8f2430', { y: 1.41 }), peca(capsula(0.05, 0.26), '#f0dcae', { x: 0.1, y: 1.58, rz: -0.35 }), peca(bola(0.09, 6), '#ff9a2b', { x: 0.17, y: 1.76 }),
    ...[0.2, 1.8, 3.4, 5].map((a) => peca(placa([[0, 0.2], [0.11, 0.02], [0.09, -0.12], [0, -0.17], [-0.09, -0.12], [-0.11, 0.02], [-0.03, 0.06]], 0.05, 0), '#e5423c', { x: Math.cos(a) * 0.68, y: 0.71, z: Math.sin(a) * 0.68, ry: MEIO - a })),
  ]),
  // o baú abre girando a tampa na dobradiça de trás; a frente é +x
  bau: () => juntar([
    peca(bloco(1.15, 0.72, 1.7, 0.08, 2), '#9a4f2c', { y: 0.42 }), ...[-0.62, 0, 0.62].map((z) => peca(bloco(1.22, 0.78, 0.18, 0.04, 1), OURO, { y: 0.42, z })), peca(bloco(1.24, 0.13, 1.8, 0.04, 1), OURO, { y: 0.1 }), peca(bloco(1.2, 0.12, 1.76, 0.04, 1), OURO, { y: 0.78 }), peca(bola(0.5, 10), '#ffe27a', { y: 0.72, sx: 0.9, sy: 0.4, sz: 1.35 }), ...volta(6, (a, k) => peca(tubo(0.13, 0.13, 0.05, 9), k % 2 ? '#fff0a8' : OURO, { x: Math.cos(a) * 0.3, y: 0.92, z: Math.sin(a) * 0.52, rx: 0.5 * Math.sin(a * 3), rz: 0.6 * Math.cos(a) })),
    ...[[-0.7, 1.0], [0.75, 0.95], [0.82, -0.85]].map(([x, z]) => peca(tubo(0.14, 0.14, 0.05, 9), OURO, { x, y: 0.04, z })),
  ]),
  tampa: () => juntar([
    peca(tubo(0.6, 0.6, 1.66, 14), '#b8603a', { x: 0.58, rx: MEIO, sx: 1, sz: 0.72 }), ...[-0.62, 0, 0.62].map((z) => peca(tubo(0.64, 0.64, 0.18, 14), OURO, { x: 0.58, z, rx: MEIO, sz: 0.72 })), peca(bloco(0.16, 0.36, 0.34, 0.06, 2), OURO, { x: 1.2, y: 0.0 }), peca(bola(0.07, 7), '#3a2440', { x: 1.29, y: 0 }),
  ]),
  nuvem: () => juntar([peca(bola(1.75, 8), '#ffffff', { sy: 0.6 }), peca(bola(1.1, 7), '#f3f9ff', { x: 1, y: 0.35, z: 0.5, sy: 0.7 })]),
};
