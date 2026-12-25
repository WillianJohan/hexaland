// Tropas e construções. TIME é a cor de quem é dono; a frente das tropas é +x.
import { THREE, TIME, bola, caixa, capsula, cone, juntar, peca, pedrinha, tubo } from './base.js';

const MEIO = Math.PI / 2;
const MADEIRA = '#b87a45';
const ESCURA = '#8a5230';
const PEDRA = '#b9c2d3';
const PEDRA2 = '#98a3b8';
const CREME = '#fff0cc';

const olhos = (x, y, z, r = 0.09) => [-1, 1].flatMap((l) => [peca(bola(r, 8), '#ffffff', { x, y, z: z * l, sx: 0.5, sy: 1.3 }), peca(bola(r * 0.6, 6), '#2a1a3a', { x: x + r * 0.4, y, z: z * l, sx: 0.5, sy: 1.3 })]);
const boneco = (y = 0) => [
  peca(bola(0.36, 10), TIME, { y: 0.45 + y, sy: 1.05 }), peca(bola(0.4, 12), '#ffcf9f', { y: 1.02 + y }), ...olhos(0.35, 1.08 + y, 0.14),
  ...[-1, 1].flatMap((l) => [peca(bola(0.16, 8), ESCURA, { x: 0.06, y: 0.1 + y, z: 0.18 * l, sx: 1.4, sy: 0.7 }), peca(bola(0.13, 8), '#ffffff', { x: 0.14, y: 0.5 + y, z: 0.4 * l })]),
];

export const TROPAS_3D = {
  soldado: () => juntar([
    ...boneco(),
    peca(new THREE.SphereGeometry(0.44, 12, 7, 0, 6.29, 0, MEIO), '#cfd8e8', { y: 1.08 }), peca(tubo(0.46, 0.46, 0.08, 12), '#98a3b8', { y: 1.08 }), peca(capsula(0.08, 0.3), TIME, { x: -0.05, y: 1.6, rz: 0.5 }),
    peca(caixa(0.8, 0.13, 0.07), '#eef5ff', { x: 0.6, y: 0.62, z: 0.44, rz: 0.5 }), peca(caixa(0.08, 0.3, 0.12), '#ffc21a', { x: 0.27, y: 0.46, z: 0.44, rz: 0.5 }),
    peca(tubo(0.29, 0.29, 0.09, 10), TIME, { x: 0.3, y: 0.52, z: -0.44, rx: MEIO, ry: 0.5 }), peca(bola(0.1, 6), '#ffd23f', { x: 0.33, y: 0.52, z: -0.52 }),
  ]),
  arqueiro: () => juntar([
    ...boneco(),
    peca(cone(0.5, 0.62, 10), '#4aa03a', { x: -0.06, y: 1.42, rz: 0.15 }), peca(tubo(0.5, 0.52, 0.07, 12), TIME, { y: 1.17 }), peca(capsula(0.04, 0.32), '#ff5a4d', { x: -0.2, y: 1.6, z: 0.24, rx: 0.5 }),
    peca(new THREE.TorusGeometry(0.42, 0.05, 5, 10, Math.PI), ESCURA, { x: 0.42, y: 0.6, z: 0.4, rz: -MEIO }), peca(tubo(0.014, 0.014, 0.84, 4), '#ffffff', { x: 0.42, y: 0.6, z: 0.4 }),
    peca(tubo(0.11, 0.1, 0.5, 7), MADEIRA, { x: -0.38, y: 0.72, rz: 0.4 }),
  ]),
  javali: () => juntar([
    peca(bola(0.62, 12), '#a5673f', { y: 0.72, sx: 1.35, sy: 0.95 }), peca(bola(0.42, 12), '#b87a4d', { x: 0.82, y: 0.82 }), peca(tubo(0.17, 0.21, 0.28, 9), '#ff9f9f', { x: 1.24, y: 0.72, rz: -MEIO }), ...olhos(1.1, 1.0, 0.17, 0.08),
    ...[-1, 1].flatMap((l) => [peca(cone(0.07, 0.34, 6), '#ffffff', { x: 1.18, y: 0.72, z: 0.25 * l, rz: 0.3 }), peca(cone(0.14, 0.26, 5), '#8a5230', { x: 0.7, y: 1.24, z: 0.24 * l }), peca(tubo(0.12, 0.1, 0.4, 7), '#7a4526', { x: 0.45, y: 0.2, z: 0.3 * l }), peca(tubo(0.12, 0.1, 0.4, 7), '#7a4526', { x: -0.45, y: 0.2, z: 0.3 * l })]),
    peca(tubo(0.5, 0.56, 0.14, 12), TIME, { x: -0.05, y: 1.18, sx: 1.05 }), peca(bola(0.27, 10), TIME, { x: -0.05, y: 1.45 }), peca(bola(0.3, 10), '#ffcf9f', { x: -0.05, y: 1.86 }), ...olhos(0.21, 1.9, 0.1, 0.07), peca(new THREE.SphereGeometry(0.33, 10, 6, 0, 6.29, 0, MEIO), '#ffd23f', { x: -0.05, y: 1.92 }),
    ...[0, 1, 2].map((k) => peca(cone(0.09, 0.26, 4), '#5a3218', { x: 0.42 - k * 0.02, y: 1.3 - k * 0.02, z: 0, rz: 0.3 - k * 0.5 })),
  ]),
  catapulta: () => juntar([
    peca(caixa(1.7, 0.22, 0.95), MADEIRA, { y: 0.48 }), ...[-1, 1].flatMap((l) => [0.6, -0.6].map((x) => peca(tubo(0.36, 0.36, 0.16, 12), ESCURA, { x, y: 0.36, z: 0.58 * l, rx: MEIO }))),
    ...[-1, 1].map((l) => peca(caixa(0.16, 1, 0.14), ESCURA, { x: 0.1, y: 1, z: 0.36 * l, rz: 0.15 })), peca(tubo(0.09, 0.09, 0.9, 8), '#ffc21a', { x: 0.02, y: 1.38, rx: MEIO }),
    peca(caixa(1.7, 0.14, 0.16), MADEIRA, { x: -0.42, y: 1.2, rz: -0.5 }), peca(bola(0.32, 9), PEDRA2, { x: -1.08, y: 0.98 }), peca(caixa(0.34, 0.5, 0.05), TIME, { x: 0.75, y: 0.86, z: 0.5 }), peca(caixa(0.34, 0.5, 0.05), TIME, { x: 0.75, y: 0.86, z: -0.5 }),
  ]),
};

// cada água do telhado com a sua luz
const telhado = (r, h, y, lados = 4) => { const g = cone(r, h, lados).toNonIndexed(); g.computeVertexNormals(); return peca(g, TIME, { y, ry: Math.PI / 4 }); };
const flamula = (x, y, z) => [peca(tubo(0.035, 0.035, 0.8, 5), CREME, { x, y: y + 0.4, z }), peca(caixa(0.42, 0.26, 0.04), TIME, { x: x + 0.22, y: y + 0.66, z })];
const porta = (x, y) => [peca(caixa(0.08, 0.62, 0.44), ESCURA, { x, y }), peca(tubo(0.22, 0.22, 0.08, 10), ESCURA, { x, y: y + 0.3, rz: MEIO })];
const ameias = (r, y, n = 7) => Array.from({ length: n }, (_, k) => peca(caixa(0.26, 0.3, 0.3), PEDRA, { x: Math.cos((k / n) * 6.283) * r, y, z: Math.sin((k / n) * 6.283) * r, ry: -(k / n) * 6.283 }));

export const PREDIOS_3D = {
  serraria: () => juntar([
    peca(caixa(1.35, 0.95, 1.2), MADEIRA, { x: -0.25, y: 0.5 }), ...[0.25, 0.5, 0.75].map((y) => peca(caixa(1.4, 0.05, 1.25), ESCURA, { x: -0.25, y })), telhado(1.22, 0.8, 1.38).translate(-0.25, 0, 0), ...porta(0.45, 0.35),
    peca(tubo(0.44, 0.44, 0.07, 14), '#e8f2ff', { x: 0.85, y: 0.55, z: 0.35, rx: MEIO }), peca(bola(0.1, 6), '#ffc21a', { x: 0.85, y: 0.55, z: 0.42 }), peca(caixa(0.7, 0.2, 0.55), ESCURA, { x: 0.85, y: 0.15, z: 0.35 }),
    ...[[0, 0.18], [0.34, 0.18], [0.17, 0.46]].map(([z, y]) => peca(tubo(0.16, 0.16, 0.9, 8), '#d9a066', { x: 0.6, y, z: -0.85 + z, rz: MEIO })),
  ]),
  pedreira: () => juntar([
    peca(pedrinha(0.85), PEDRA2, { x: -0.55, y: 0.5, z: -0.35, sy: 1.1 }), peca(pedrinha(0.55), PEDRA, { x: 0.3, y: 0.3, z: -0.75 }), peca(caixa(0.9, 0.8, 0.9), '#5b4a5e', { x: 0.05, y: 0.4, z: 0.25 }),
    ...[-1, 1].map((l) => peca(caixa(0.16, 1.1, 0.16), MADEIRA, { x: 0.55, y: 0.55, z: 0.25 + 0.5 * l })), peca(caixa(0.2, 0.2, 1.35), MADEIRA, { x: 0.55, y: 1.12, z: 0.25 }), peca(caixa(1.15, 0.14, 1.35), TIME, { x: 0.1, y: 1.24, z: 0.25, rz: 0.12 }),
    peca(caixa(0.62, 0.36, 0.5), ESCURA, { x: 1.0, y: 0.36, z: 0.25 }), peca(pedrinha(0.24), PEDRA, { x: 0.95, y: 0.6, z: 0.25 }), ...[-1, 1].map((l) => peca(tubo(0.14, 0.14, 0.08, 9), '#4a4658', { x: 1, y: 0.15, z: 0.25 + 0.28 * l, rx: MEIO })), ...flamula(-0.4, 1.2, -0.4),
  ]),
  horta: () => juntar([
    ...[-0.75, -0.25, 0.25, 0.75].map((z) => peca(capsula(0.17, 1.7), '#9a6236', { z, y: 0.05, rz: MEIO, sy: 1 })),
    ...[-1, 1].flatMap((l) => [peca(caixa(2.3, 0.1, 0.08), CREME, { y: 0.42, z: 1.15 * l }), ...[-1, 0, 1].map((x) => peca(caixa(0.12, 0.6, 0.12), CREME, { x, y: 0.3, z: 1.15 * l }))]),
    peca(tubo(0.06, 0.06, 1.2, 6), ESCURA, { x: -0.95, y: 0.6 }), peca(caixa(0.12, 0.5, 0.5), TIME, { x: -0.95, y: 0.9 }), peca(tubo(0.05, 0.05, 1, 5), ESCURA, { x: -0.95, y: 0.98, rx: MEIO }), peca(bola(0.22, 9), '#ffe08a', { x: -0.95, y: 1.36 }), peca(cone(0.34, 0.36, 9), TIME, { x: -0.95, y: 1.62 }),
  ]),
  // o que cresce na horta, com altura conforme a colheita
  cenoura: () => juntar([-0.75, -0.25, 0.25, 0.75].flatMap((z) => [-0.5, 0, 0.5].flatMap((x) => [peca(cone(0.13, 0.4, 7), '#ff8a2b', { x: x + 0.15, z, y: 0.12, rx: Math.PI }), peca(cone(0.16, 0.42, 5), '#4fbf3f', { x: x + 0.15, z, y: 0.48 })]))),
  quartel: () => juntar([
    peca(caixa(1.7, 1.15, 1.7), PEDRA, { y: 0.58 }), telhado(1.42, 0.95, 1.6), ...porta(0.86, 0.36),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([a, b]) => [peca(tubo(0.27, 0.32, 1.5, 9), PEDRA2, { x: 0.82 * a, y: 0.75, z: 0.82 * b }), peca(cone(0.38, 0.5, 9), TIME, { x: 0.82 * a, y: 1.74, z: 0.82 * b })]),
    peca(tubo(0.27, 0.27, 0.08, 10), '#ffd23f', { x: 0.88, y: 1.05, rz: MEIO }), ...flamula(0, 1.95, 0),
  ]),
  arqueria: () => juntar([
    peca(tubo(0.95, 1.05, 0.9, 10), CREME, { y: 0.45 }), ...[0, 1, 2, 3, 4].map((k) => peca(caixa(0.12, 0.92, 0.3), TIME, { x: Math.cos(k * 1.257 + 0.6) * 1.0, y: 0.46, z: Math.sin(k * 1.257 + 0.6) * 1.0, ry: -(k * 1.257 + 0.6) })), peca(cone(1.3, 1.15, 10), TIME, { y: 1.45 }), peca(cone(0.62, 0.56, 10), CREME, { y: 1.77 }), ...flamula(0, 1.95, 0),
    ...[[0.4, '#ffffff'], [0.28, '#ff5a4d'], [0.14, '#ffd23f']].map(([r, c], k) => peca(tubo(r, r, 0.08, 14), c, { x: 1.12 + k * 0.03, y: 0.55, z: 0.5, rz: MEIO })), ...porta(1.0, 0.32),
  ]),
  curral: () => juntar([
    peca(caixa(1.1, 0.9, 1.7), '#d9704a', { x: -0.5, y: 0.46 }), peca(caixa(0.85, 0.12, 1.95), TIME, { x: -0.86, y: 1.12, rz: 0.6 }), peca(caixa(0.85, 0.12, 1.95), TIME, { x: -0.16, y: 1.12, rz: -0.6 }), peca(caixa(0.06, 0.6, 0.7), CREME, { x: 0.06, y: 0.34 }), peca(caixa(0.07, 0.09, 0.8), '#d9704a', { x: 0.08, y: 0.34, rx: 0.7 }),
    ...[-1, 1].flatMap((l) => [peca(caixa(1.2, 0.1, 0.08), MADEIRA, { x: 0.6, y: 0.5, z: 0.95 * l }), peca(caixa(0.13, 0.7, 0.13), ESCURA, { x: 1.15, y: 0.35, z: 0.95 * l })]), peca(caixa(0.08, 0.1, 1.9), MADEIRA, { x: 1.15, y: 0.5 }), peca(tubo(0.3, 0.3, 0.45, 10), '#ffd66b', { x: 0.65, y: 0.3, z: -0.5, rx: MEIO }), peca(bola(0.24, 8), '#a5673f', { x: 0.7, y: 0.3, z: 0.4, sx: 1.4 }), ...flamula(-0.5, 1.35, 0.6),
  ]),
  oficina: () => juntar([
    peca(caixa(1.6, 1.0, 1.5), '#c9785a', { x: -0.15, y: 0.5 }), telhado(1.35, 0.6, 1.3, 4).translate(-0.15, 0, 0), peca(tubo(0.2, 0.26, 1.4, 8), PEDRA2, { x: -0.6, y: 1.35, z: -0.5 }), peca(tubo(0.27, 0.27, 0.14, 8), '#5b4a5e', { x: -0.6, y: 2.05, z: -0.5 }), ...porta(0.66, 0.34),
    peca(tubo(0.52, 0.52, 0.16, 12), '#ffc21a', { x: 0.55, y: 1.45, z: 0.35, rx: MEIO }), ...Array.from({ length: 8 }, (_, k) => peca(caixa(0.2, 0.2, 0.16), '#ffc21a', { x: 0.55 + Math.cos(k * 0.785) * 0.56, y: 1.45 + Math.sin(k * 0.785) * 0.56, z: 0.35, rz: k * 0.785 })), peca(tubo(0.18, 0.18, 0.2, 10), ESCURA, { x: 0.55, y: 1.45, z: 0.35, rx: MEIO }),
  ]),
  torre: () => juntar([
    peca(tubo(0.68, 0.88, 1.9, 10), PEDRA, { y: 0.95 }), peca(tubo(0.92, 0.72, 0.36, 10), PEDRA2, { y: 2.02 }), ...ameias(0.8, 2.32), peca(cone(0.66, 0.85, 10), TIME, { y: 2.9 }), ...[0, 1, 2].map((k) => peca(caixa(0.1, 0.5, 0.18), '#4a4658', { x: Math.cos(k * 2.09) * 0.77, y: 1.2, z: Math.sin(k * 2.09) * 0.77, ry: -k * 2.09 })), peca(tubo(0.7, 0.72, 0.14, 10), TIME, { y: 1.72 }), peca(tubo(0.1, 0.1, 0.5, 6), ESCURA, { y: 2.4 }),
  ]),
  canhao: () => juntar([
    peca(tubo(0.92, 1.08, 1.2, 8), PEDRA2, { y: 0.6 }), peca(tubo(1.08, 0.94, 0.3, 8), PEDRA, { y: 1.3 }), ...ameias(0.92, 1.58, 6), peca(tubo(0.93, 0.95, 0.16, 8), TIME, { y: 0.95 }),
    peca(bola(0.52, 12), '#3e3e55', { y: 1.72 }), peca(tubo(0.34, 0.4, 1.15, 10), '#3e3e55', { x: 0.62, y: 1.95, rz: -MEIO + 0.35 }), peca(tubo(0.42, 0.42, 0.2, 10), TIME, { x: 1.08, y: 2.12, rz: -MEIO + 0.35 }), peca(tubo(0.05, 0.05, 0.3, 5), CREME, { x: -0.35, y: 2.2, rz: 0.4 }),
  ]),
  gelo: () => juntar([
    peca(tubo(0.62, 0.95, 1.3, 7), '#d6ecff', { y: 0.65 }), peca(tubo(0.8, 0.64, 0.26, 7), TIME, { y: 1.4 }), peca(new THREE.OctahedronGeometry(0.72), '#7fe3ff', { y: 2.3, sy: 1.35 }), ...[0, 1, 2, 3].map((k) => peca(cone(0.2, 0.75, 5), '#a9efff', { x: Math.cos(k * 1.57 + 0.4) * 0.72, y: 1.7, z: Math.sin(k * 1.57 + 0.4) * 0.72 })), ...[0, 1, 2].map((k) => peca(cone(0.24, 0.6, 5), '#c9f5ff', { x: Math.cos(k * 2.1) * 0.98, y: 0.28, z: Math.sin(k * 2.1) * 0.98 })),
  ]),
  mirante: () => juntar([
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => peca(tubo(0.11, 0.13, 3.1, 6), MADEIRA, { x: 0.55 * a, y: 1.5, z: 0.55 * b, rz: 0.1 * a, rx: -0.1 * b })), ...[0.8, 1.8].flatMap((y) => [peca(caixa(1.2, 0.1, 0.1), ESCURA, { y, z: 0.56 }), peca(caixa(1.2, 0.1, 0.1), ESCURA, { y, z: -0.56 }), peca(caixa(0.1, 0.1, 1.2), ESCURA, { y, x: 0.56 })]),
    peca(caixa(1.55, 0.16, 1.55), MADEIRA, { y: 3 }), peca(caixa(1.55, 0.36, 0.1), TIME, { y: 3.24, z: 0.75 }), peca(caixa(1.55, 0.36, 0.1), TIME, { y: 3.24, z: -0.75 }), peca(caixa(0.1, 0.36, 1.55), TIME, { y: 3.24, x: -0.75 }), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => peca(tubo(0.06, 0.06, 0.9, 5), MADEIRA, { x: 0.65 * a, y: 3.5, z: 0.65 * b })), telhado(1.3, 0.75, 4.3), peca(tubo(0.13, 0.2, 0.95, 9), '#ffc21a', { x: 0.55, y: 3.5, rz: -MEIO - 0.15 }),
  ]),
  nexo: () => juntar([
    peca(tubo(2.0, 2.3, 0.5, 6), PEDRA2, { y: 0.25 }), peca(tubo(1.5, 1.8, 0.5, 6), PEDRA, { y: 0.72 }), peca(tubo(1.05, 1.2, 0.26, 12), TIME, { y: 1.06 }),
    ...[0, 1, 2, 3, 4, 5].flatMap((k) => { const a = k * 1.0472 + 0.5236; return [peca(cone(0.32, 1.9, 6), TIME, { x: Math.cos(a) * 1.72, y: 1.35, z: Math.sin(a) * 1.72, rz: Math.cos(a) * 0.28, rx: -Math.sin(a) * 0.28 }), peca(bola(0.2, 8), '#ffd23f', { x: Math.cos(a) * 1.46, y: 2.3, z: Math.sin(a) * 1.46 })]; }),
  ]),
  cristal: () => juntar([peca(cone(1.05, 1.9, 6), TIME, { y: 0.95 }), peca(cone(1.05, 1.1, 6), TIME, { y: -0.55, rx: Math.PI }), ...[0, 2, 4].map((k) => peca(cone(0.2, 0.9, 4), '#ffffff', { x: Math.cos(k * 1.047 + 0.52) * 0.62, y: 0.62, z: Math.sin(k * 1.047 + 0.52) * 0.62, rz: Math.cos(k * 1.047 + 0.52) * 0.5, rx: -Math.sin(k * 1.047 + 0.52) * 0.5 }))]),
  mastro: () => juntar([peca(tubo(0.75, 0.95, 0.3, 8), PEDRA, { y: 0.15 }), peca(tubo(0.5, 0.6, 0.26, 8), PEDRA2, { y: 0.42 }), peca(tubo(0.09, 0.12, 4, 8), CREME, { y: 2.3 }), peca(bola(0.22, 10), '#ffd23f', { y: 4.4 })]),
  pano: () => juntar([peca(caixa(0.6, 1.15, 0.07), TIME, { x: 0.32 }), peca(caixa(0.6, 1.05, 0.07), TIME, { x: 0.9, z: 0.06, ry: -0.18 }), peca(caixa(0.45, 0.85, 0.07), TIME, { x: 1.38, z: 0.03, ry: 0.2 }), peca(bola(0.22, 8), '#ffffff', { x: 0.75, z: 0.06, sz: 0.4 })]),
  // andaime de obra
  andaime: () => juntar([...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => peca(tubo(0.07, 0.07, 1.8, 5), '#e8bd6a', { x: 1.05 * a, y: 0.9, z: 1.05 * b })), ...[0.6, 1.4].flatMap((y) => [peca(caixa(2.3, 0.09, 0.09), '#d9a066', { y, z: 1.05 }), peca(caixa(2.3, 0.09, 0.09), '#d9a066', { y, z: -1.05 }), peca(caixa(0.09, 0.09, 2.3), '#d9a066', { y, x: 1.05 }), peca(caixa(0.09, 0.09, 2.3), '#d9a066', { y, x: -1.05 })])]),
};
