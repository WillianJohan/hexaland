// Tropas e construções. TIME é a cor de quem é dono (TIME2 a sombra dela, TIME3 a luz); a frente é +x. O que se mexe numa
// construção fica à parte, em MOVEIS.
import { THREE, TIME, TIME2, TIME3, bloco, bola, caixa, capsula, cone, juntar, peca, pedrinha, placa, torno, tubo } from './base.js';

const MEIO = Math.PI / 2;
const MADEIRA = '#b87a45';
const ESCURA = '#8a5230';
const PEDRA = '#b9c2d3';
const PEDRA2 = '#98a3b8';
const CREME = '#fff0cc';

const olhos = (x, y, z, r = 0.09) => [-1, 1].flatMap((l) => [peca(bola(r, 8), '#ffffff', { x, y, z: z * l, sx: 0.5, sy: 1.3 }), peca(bola(r * 0.6, 6), '#2a1a3a', { x: x + r * 0.4, y, z: z * l, sx: 0.5, sy: 1.3 })]);
const testa = (x, y, z, cor) => [-1, 1].map((l) => peca(capsula(0.035, 0.13), cor, { x, y, z: z * l, rx: MEIO - 0.4 * l }));
const boneco = (y = 0) => [
  ...testa(0.4, 1.24 + y, 0.14, '#5a3218'), peca(bola(0.07, 7), '#ff9f7a', { x: 0.42, y: 0.98 + y }), peca(tubo(0.37, 0.37, 0.1, 10), ESCURA, { y: 0.36 + y }), peca(bloco(0.08, 0.12, 0.14, 0.02), '#ffc531', { x: 0.36, y: 0.36 + y }),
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

// ---- peças de obra
const CLARA = '#d99a5b';
const TIJOLO = '#cf7a58';
const TIJOLO2 = '#a9583f';
const PALHA = '#f2c65a';
const LUZ = '#ffe98a';
const FERRO = '#4a4c68';
const OURO = '#ffc531';
const CANTOS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const reto = (r, r2, h, n, giro = 0) => { const g = tubo(r, r2, h, n).toNonIndexed(); g.rotateY(giro); g.computeVertexNormals(); return g; };

// telhado de quatro águas em fiadas de telha: cada fiada passa um pouco por cima da de baixo
function telhado(r, h, y, { x = 0, z = 0, fiadas = 5, lados = 4, sz = 1 } = {}) {
  const saida = [peca(reto(r * 1.03, r * 1.05, 0.1, lados, Math.PI / lados), ESCURA, { x, y: y - 0.02, z, sz })];
  for (let k = 0; k < fiadas; k++) {
    const a = 1 - k / fiadas;
    const b = 1 - (k + 1) / fiadas;
    saida.push(peca(reto(r * b + 0.05, r * a + 0.03, h / fiadas + 0.03, lados, Math.PI / lados), k % 2 ? TIME2 : TIME, { x, y: y + (h * (k + 0.5)) / fiadas, z, sz }));
  }
  saida.push(peca(bola(0.1, 8), OURO, { x, y: y + h + 0.05, z }));
  return saida;
}
// duas águas, com telhas em fileira e cumeeira
function duasAguas({ x = 0, y, z = 0, l, p, alto, fiadas = 4, cor = [TIME, TIME2] }) {
  const lado = Math.hypot(l / 2, alto);
  const a = Math.atan2(alto, l / 2);
  const saida = [];
  for (const s of [-1, 1]) for (let k = 0; k < fiadas; k++) {
    const d = (k + 0.5) / fiadas;
    saida.push(peca(bloco(lado / fiadas + 0.12, 0.11, p, 0.04, 2), cor[k % 2], { x: x + s * (l / 2) * (1 - d) , y: y + alto * d + 0.03, z, rz: -s * (a - 0.13) }));
  }
  saida.push(peca(bloco(0.2, 0.16, p + 0.1, 0.05, 2), ESCURA, { x, y: y + alto + 0.05, z }));
  return saida;
}
const janela = (x, y, z, { g = 0, l = 0.3, a = 0.36 } = {}) => { const c = Math.cos(g); const s = Math.sin(g); const em = (dx, dz) => ({ x: x + dx * c + dz * s, z: z - dx * s + dz * c, y, ry: g }); return [peca(caixa(0.06, a + 0.12, l + 0.12), ESCURA, em(0, 0)), peca(caixa(0.07, a, l), LUZ, em(0.012, 0)), peca(caixa(0.085, a, 0.04), ESCURA, em(0.012, 0)), peca(caixa(0.085, 0.04, l), ESCURA, em(0.012, 0)), peca(bloco(0.14, 0.07, l + 0.22, 0.02, 1), CLARA, { ...em(0.04, 0), y: y - a / 2 - 0.08 })]; };
const porta = (x, y, { a = 0.62, l = 0.44, z = 0 } = {}) => [
  peca(bloco(0.1, a + 0.12, l + 0.18, 0.04, 2), PEDRA2, { x: x - 0.01, y: y + 0.04, z }), peca(tubo(l / 2 + 0.09, l / 2 + 0.09, 0.1, 12), PEDRA2, { x: x - 0.01, y: y + a / 2, z, rz: MEIO }), peca(caixa(0.12, a, l), ESCURA, { x, y, z }), peca(tubo(l / 2, l / 2, 0.12, 12), ESCURA, { x, y: y + a / 2, z, rz: MEIO }),
  ...[-0.15, 0.1].map((d) => peca(caixa(0.135, 0.05, l), FERRO, { x, y: y + d, z })), peca(caixa(0.13, a + 0.1, 0.025), '#5a3218', { x, y: y + 0.06, z }), peca(bola(0.04, 6), OURO, { x: x + 0.08, y, z: z + l * 0.16 }), peca(bloco(0.26, 0.1, l + 0.24, 0.03, 1), PEDRA, { x: x + 0.13, y: y - a / 2 - 0.0, z }),
];
// pedras que saltam da parede; `onde` recebe k e devolve posição e giro
const marcas = (lista, cor = PEDRA2, r = [0.09, 0.15, 0.26]) => lista.map(([x, y, z, ry = 0]) => peca(bloco(...r, 0.03, 1), cor, { x, y, z, ry }));
const roda = (n, r, y, fn, giro = 0) => Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.2832 + giro; return fn(Math.cos(a) * r, y, Math.sin(a) * r, -a, k); });
const ameias = (r, y, n = 7) => roda(n, r, y, (x, h, z, ry) => peca(bloco(0.26, 0.34, 0.34, 0.05, 1), PEDRA, { x, y: h, z, ry }));
const flamula = (x, y, z, h = 0.9) => [peca(tubo(0.035, 0.045, h, 6), CREME, { x, y: y + h / 2, z }), peca(bola(0.065, 6), OURO, { x, y: y + h + 0.03, z }), peca(placa([[0, 0.17], [0.56, 0.1], [0.4, 0], [0.56, -0.1], [0, -0.17]], 0.05, 0), TIME, { x, y: y + h - 0.2, z: z - 0.03, ry: MEIO })];
const barril = (x, z, s = 1, cor = MADEIRA) => [peca(torno([[0.15, 0], [0.2, 0.2], [0.15, 0.4], [0, 0.4]], 9), cor, { x, z, s }), ...[0.09, 0.31].map((y) => peca(tubo(0.19, 0.19, 0.045, 9), FERRO, { x, y: y * s, z, s }))];
const caixote = (x, y, z, s = 0.36, ry = 0) => [peca(caixa(s, s, s), CLARA, { x, y: y + s / 2, z, ry }), ...[-1, 1].map((l) => peca(caixa(s * 1.08, s * 0.16, s * 1.08), ESCURA, { x, y: y + s / 2 + l * s * 0.42, z, ry }))];
const lampiao = (x, y, z) => [peca(caixa(0.12, 0.17, 0.12), LUZ, { x, y, z }), peca(cone(0.12, 0.1, 4), FERRO, { x, y: y + 0.13, z, ry: MEIO / 2 }), peca(caixa(0.15, 0.04, 0.15), FERRO, { x, y: y - 0.1, z })];
const capim = (lista) => lista.flatMap(([x, z]) => [-1, 0, 1].map((k) => peca(cone(0.06, 0.26, 4), k ? '#5fb834' : '#7fd048', { x: x + k * 0.08, y: 0.11, z, rz: -k * 0.4 })));
const base = (n = 8, r = 1.25, cor = PEDRA2) => [peca(reto(r - 0.05, r + 0.05, 0.16, n, Math.PI / n), cor, { y: 0.07 })];
const vigas = (l, a, p, x = 0, y = 0) => CANTOS.map(([i, k]) => peca(bloco(0.14, a, 0.14, 0.03, 1), ESCURA, { x: x + (l / 2) * i, y: y + a / 2, z: (p / 2) * k }));

export const PREDIOS_3D = {
  serraria: () => juntar([
    ...base(6, 1.45, '#a9744a'), peca(caixa(1.3, 0.95, 1.35), CLARA, { x: -0.35, y: 0.55 }), ...[0.28, 0.5, 0.72, 0.94].map((y) => peca(caixa(1.34, 0.035, 1.39), ESCURA, { x: -0.35, y })), ...vigas(1.3, 0.98, 1.35, -0.35, 0.08),
    ...duasAguas({ x: -0.35, y: 1.02, l: 1.75, p: 1.75, alto: 0.72 }), ...porta(0.31, 0.42, { z: -0.36, a: 0.56 }), ...janela(0.31, 0.68, 0.3), ...janela(-0.35, 0.62, 0.69, { g: -MEIO }),
    peca(bloco(0.95, 0.12, 0.6, 0.03, 1), MADEIRA, { x: 0.86, y: 0.46, z: 0.42 }), ...CANTOS.map(([a, b]) => peca(caixa(0.1, 0.42, 0.1), ESCURA, { x: 0.86 + 0.38 * a, y: 0.22, z: 0.42 + 0.22 * b })), peca(tubo(0.15, 0.15, 0.7, 9), '#9a5f34', { x: 0.72, y: 0.66, z: 0.62, rz: MEIO }), peca(tubo(0.12, 0.12, 0.72, 9), '#f2c98a', { x: 0.72, y: 0.66, z: 0.62, rz: MEIO }),
    ...[[0, 0.2], [0.36, 0.2], [0.18, 0.5]].flatMap(([z, y]) => [peca(tubo(0.18, 0.18, 0.85, 9), '#8a5230', { x: 0.72, y: y + 0.06, z: -0.98 + z, rz: MEIO }), peca(tubo(0.14, 0.14, 0.88, 9), '#f2c98a', { x: 0.72, y: y + 0.06, z: -0.98 + z, rz: MEIO })]),
    peca(tubo(0.2, 0.24, 0.3, 9), '#9a5f34', { x: 1.12, y: 0.2, z: 1.02 }), peca(tubo(0.16, 0.16, 0.32, 9), '#f2c98a', { x: 1.12, y: 0.2, z: 1.02 }), peca(caixa(0.05, 0.5, 0.05), MADEIRA, { x: 1.12, y: 0.62, z: 1.02, rx: 0.5 }), peca(placa([[0, 0.12], [0.2, 0.16], [0.2, -0.16], [0, -0.1]], 0.07, 0.015), '#dfe9fb', { x: 1.12, y: 0.44, z: 0.92, ry: -MEIO }), ...capim([[-1.05, 1.05], [-1.15, -0.9]]),
  ]),
  pedreira: () => juntar([
    peca(pedrinha(0.98), PEDRA2, { x: -0.62, y: 0.5, z: -0.42, sy: 1.25, ry: 0.5 }), peca(pedrinha(0.7), PEDRA, { x: 0.28, y: 0.36, z: -0.86, sy: 1.2 }), peca(pedrinha(0.55), '#c9d2e2', { x: -0.95, y: 0.3, z: 0.62 }), peca(pedrinha(0.36), PEDRA, { x: -0.42, y: 1.52, z: -0.5 }),
    ...[[-0.2, 1.05, -0.15], [0.55, 0.9, -0.6], [-1.02, 0.9, 0.2]].map(([x, y, z], k) => peca(new THREE.OctahedronGeometry(0.17), k % 2 ? '#c9b3ff' : '#7fe3ff', { x, y, z, sy: 1.6, rz: 0.4 - k * 0.3 })),
    peca(torno([[0.52, 0], [0.52, 0.5], [0.36, 0.84], [0, 0.96]], 9), '#3a3350', { x: 0.12, y: 0.05, z: 0.3, sx: 0.7 }), ...[-0.5, 0.5].map((l) => peca(bloco(0.2, 1.12, 0.2, 0.04, 1), MADEIRA, { x: 0.5, y: 0.6, z: 0.3 + l * 1.05 })), peca(bloco(0.24, 0.24, 1.5, 0.05, 1), CLARA, { x: 0.5, y: 1.2, z: 0.3 }), ...[-1, 1].map((l) => peca(caixa(0.1, 0.42, 0.1), ESCURA, { x: 0.52, y: 1.0, z: 0.3 + 0.36 * l, rx: 0.8 * l })),
    ...duasAguas({ x: 0.36, y: 1.32, z: 0.3, l: 0.9, p: 1.6, alto: 0.24, fiadas: 2 }), ...lampiao(0.72, 0.98, 0.3),
    ...[-0.17, 0.17].map((l) => peca(caixa(1.15, 0.06, 0.06), FERRO, { x: 0.95, y: 0.1, z: 0.3 + l })), ...[0.55, 0.85, 1.15, 1.42].map((x) => peca(caixa(0.12, 0.06, 0.56), ESCURA, { x, y: 0.05, z: 0.3 })),
    peca(placa([[-0.34, 0.2], [0.34, 0.2], [0.24, -0.18], [-0.24, -0.18]], 0.46, 0.03), FERRO, { x: 1.12, y: 0.42, z: 0.3 }), peca(bloco(0.72, 0.07, 0.54, 0.02, 1), TIME, { x: 1.12, y: 0.6, z: 0.3 }), ...[[0, 0], [0.16, 0.1], [-0.15, -0.08]].map(([a, b], k) => peca(pedrinha(0.17), k ? PEDRA : '#7fe3ff', { x: 1.12 + a, y: 0.68, z: 0.3 + b })), ...CANTOS.map(([a, b]) => peca(tubo(0.1, 0.1, 0.06, 9), PEDRA2, { x: 1.12 + 0.18 * a, y: 0.2, z: 0.3 + 0.24 * b, rx: MEIO })),
    ...barril(0.95, -0.55), ...flamula(-0.42, 1.7, -0.5, 0.75), ...marcas([[0.2, 0.2, 1.12], [0.62, 0.12, 1.2, 0.5]], PEDRA, [0.3, 0.22, 0.26]),
  ]),
  horta: () => juntar([
    peca(bloco(2.35, 0.14, 2.2, 0.05, 1), '#8a5636', { y: 0.05 }), ...[-0.75, -0.25, 0.25, 0.75].map((z) => peca(capsula(0.17, 1.6), '#a86c40', { x: 0.1, z, y: 0.12, rz: MEIO })), 
    ...[-1, 1].flatMap((l) => [0.28, 0.5].map((y) => peca(bloco(2.4, 0.09, 0.06, 0.02, 1), CREME, { y, z: 1.14 * l })).concat([-1.05, -0.35, 0.35, 1.05].flatMap((x) => [peca(caixa(0.13, 0.6, 0.12), CREME, { x, y: 0.32, z: 1.14 * l }), peca(cone(0.1, 0.12, 4), CREME, { x, y: 0.68, z: 1.14 * l, ry: MEIO / 2 })]))),
    // espantalho com a roupa do dono
    peca(tubo(0.06, 0.06, 1.3, 6), ESCURA, { x: -1.0, y: 0.7 }), peca(tubo(0.045, 0.045, 1.25, 6), ESCURA, { x: -1.0, y: 1.05, rx: MEIO }), peca(torno([[0.3, 0], [0.26, 0.24], [0.14, 0.5], [0, 0.54]], 8), TIME, { x: -1.0, y: 0.68 }), ...[-1, 1].flatMap((l) => [peca(tubo(0.1, 0.13, 0.42, 7), TIME, { x: -1.0, y: 1.05, z: 0.33 * l, rx: MEIO * l }), peca(cone(0.11, 0.2, 6), PALHA, { x: -1.0, y: 1.05, z: 0.64 * l, rx: MEIO * l })]), peca(bola(0.24, 10), '#ffe0a0', { x: -1.0, y: 1.45 }), ...[-1, 1].map((l) => peca(bola(0.045, 6), '#2a1a3a', { x: -0.79, y: 1.49, z: 0.09 * l })), peca(caixa(0.04, 0.03, 0.18), '#2a1a3a', { x: -0.78, y: 1.37 }), peca(tubo(0.4, 0.44, 0.05, 10), PALHA, { x: -1.0, y: 1.62 }), peca(cone(0.25, 0.38, 9), PALHA, { x: -1.0, y: 1.82 }), peca(tubo(0.25, 0.26, 0.07, 9), TIME2, { x: -1.0, y: 1.68 }),
    ...barril(1.02, 0.9, 0.9, '#5fa8d8'), peca(tubo(0.15, 0.15, 0.02, 9), '#a8ecff', { x: 1.02, y: 0.37, z: 0.9 }),
  ]),
  // o que cresce na horta, com altura conforme a colheita
  cenoura: () => juntar([-0.75, -0.25, 0.25, 0.75].flatMap((z, q) => [-0.5, 0, 0.5].flatMap((x) => (q % 2 ? [peca(bola(0.2, 8), '#7ed957', { x: x + 0.15, z, y: 0.26, sy: 0.85 }), ...[0, 1, 2].map((k) => peca(bola(0.13, 6), '#4fae3a', { x: x + 0.15 + Math.cos(k * 2.1) * 0.13, z: z + Math.sin(k * 2.1) * 0.13, y: 0.24, sy: 1.1 }))] : [peca(torno([[0, 0], [0.12, 0.2], [0.13, 0.3], [0, 0.34]], 7), '#ff8a2b', { x: x + 0.15, z, y: 0.02 }), ...[-1, 0, 1].map((k) => peca(cone(0.05, 0.4, 4), k ? '#4fbf3f' : '#7ed957', { x: x + 0.15 + k * 0.06, z, y: 0.5, rz: -k * 0.4 }))])))),
  quartel: () => juntar([
    ...base(8, 1.5), peca(caixa(1.6, 1.15, 1.6), PEDRA, { y: 0.66 }), peca(caixa(1.68, 0.14, 1.68), PEDRA2, { y: 1.2 }), ...marcas([[0.81, 0.98, -0.45], [0.81, 0.3, 0.52], [0.81, 0.62, 0.42], [0.81, 0.45, -0.5]]), ...marcas([[-0.3, 0.9, 0.81], [0.35, 0.45, 0.81], [-0.45, 0.4, 0.81], [0.1, 0.72, 0.81]], PEDRA2, [0.26, 0.15, 0.09]),
    ...telhado(1.32, 0.95, 1.3), ...porta(0.82, 0.46, { l: 0.5, a: 0.66 }), ...[-1, 1].flatMap((l) => [peca(caixa(0.05, 0.62, 0.24), TIME, { x: 0.84, y: 0.82, z: 0.47 * l }), peca(cone(0.17, 0.16, 4), TIME, { x: 0.84, y: 0.46, z: 0.47 * l, rx: Math.PI, ry: MEIO / 2, sx: 0.2 }), peca(bola(0.06, 6), OURO, { x: 0.875, y: 0.86, z: 0.47 * l })]),
    ...CANTOS.flatMap(([a, b]) => [peca(tubo(0.27, 0.34, 1.6, 10), PEDRA, { x: 0.84 * a, y: 0.86, z: 0.84 * b }), peca(tubo(0.37, 0.3, 0.2, 10), PEDRA2, { x: 0.84 * a, y: 1.66, z: 0.84 * b }), ...telhado(0.44, 0.62, 1.8, { x: 0.84 * a, z: 0.84 * b, fiadas: 3, lados: 8 }), peca(caixa(0.06, 0.32, 0.1), '#2a2440', { x: 0.84 * a + 0.29, y: 1.12, z: 0.84 * b })]),
    // escudo com espadas cruzadas
    peca(placa([[-0.26, 0.24], [0.26, 0.24], [0.24, -0.06], [0, -0.32], [-0.24, -0.06]], 0.1, 0.03), TIME3, { x: 0.9, y: 1.42, ry: MEIO }), ...[-1, 1].map((l) => peca(caixa(0.04, 0.8, 0.08), '#eef5ff', { x: 0.93, y: 1.42, rx: 0.8 * l })),
    ...flamula(0, 2.2, 0, 0.95), ...[0, 0.18].map((d) => peca(tubo(0.03, 0.03, 1, 5), MADEIRA, { x: 1.12, y: 0.55, z: -0.95 + d, rx: 0.12 })), ...[0, 0.18].map((d) => peca(cone(0.07, 0.2, 4), '#dfe9fb', { x: 1.12, y: 1.12, z: -0.89 + d, rx: 0.12 })), ...barril(1.08, 1.0), ...lampiao(0.98, 0.92, 0),
  ]),
  arqueria: () => juntar([
    ...base(10, 1.35, '#a9744a'), peca(tubo(0.96, 1.05, 0.9, 12), CREME, { y: 0.55 }), ...roda(6, 1.0, 0.56, (x, y, z, ry) => peca(bloco(0.12, 0.92, 0.34, 0.04, 1), TIME, { x, y, z, ry }), 0.52),
    ...Array.from({ length: 12 }, (_, k) => peca(new THREE.CylinderGeometry(0.06, 1.36, 1.15, 2, 1, false, k * 0.5236, 0.5236), k % 2 ? CREME : TIME, { y: 1.55 })), peca(new THREE.CylinderGeometry(0.06, 1.34, 1.12, 12, 1), CREME, { y: 1.54 }), ...roda(12, 1.28, 0.96, (x, y, z, ry, k) => peca(tubo(0.17, 0.17, 0.07, 10), k % 2 ? TIME : CREME, { x, y, z, ry, rz: MEIO })),
    peca(bola(0.14, 8), OURO, { y: 2.14 }), ...flamula(0, 2.16, 0, 0.75), ...porta(1.0, 0.42, { l: 0.42, a: 0.5, z: -0.12 }),
    ...[[0.46, '#ffffff'], [0.35, '#3f8fff'], [0.24, '#ff5a4d'], [0.12, OURO]].map(([r, c], k) => peca(tubo(r, r, 0.1, 16), c, { x: 1.12 + k * 0.03, y: 0.66, z: 0.72, rz: MEIO - 0.14 })), ...[-1, 1].map((l) => peca(caixa(0.07, 1.0, 0.07), ESCURA, { x: 1.02, y: 0.45, z: 0.72 + 0.3 * l, rx: -0.2 * l })), ...[[0.7, 0.76], [0.6, 0.62]].flatMap(([y, z]) => [peca(tubo(0.022, 0.022, 0.4, 5), MADEIRA, { x: 1.4, y, z, rz: MEIO }), peca(caixa(0.12, 0.1, 0.02), TIME, { x: 1.56, y, z })]),
    ...barril(1.0, -0.95), ...[0, 1, 2].flatMap((k) => [peca(tubo(0.018, 0.018, 0.5, 4), CLARA, { x: 1.0 + Math.cos(k * 2) * 0.07, y: 0.58, z: -0.95 + Math.sin(k * 2) * 0.07, rz: 0.1 * (k - 1) }), peca(caixa(0.09, 0.13, 0.02), k === 1 ? '#ffffff' : TIME, { x: 1.0 + Math.cos(k * 2) * 0.07, y: 0.82, z: -0.95 + Math.sin(k * 2) * 0.07 })]), ...capim([[-1.1, 0.95], [-1.2, -0.7]]),
  ]),
  curral: () => juntar([
    peca(bloco(2.5, 0.12, 2.3, 0.05, 1), '#c99a62', { y: 0.03 }), peca(caixa(1.05, 0.95, 1.75), TIJOLO, { x: -0.62, y: 0.5 }), peca(placa([[-0.52, 0], [0.52, 0], [0, 0.55]], 1.74, 0), TIJOLO, { x: -0.62, y: 0.96 }), ...[-0.7, -0.35, 0, 0.35, 0.7].map((z) => peca(caixa(1.08, 0.95, 0.03), TIJOLO2, { x: -0.62, y: 0.5, z })), ...vigas(1.05, 0.98, 1.75, -0.62),
    ...duasAguas({ x: -0.62, y: 0.98, l: 1.5, p: 2.05, alto: 0.64 }), peca(caixa(0.08, 0.72, 0.84), CREME, { x: -0.08, y: 0.4 }), peca(caixa(0.09, 0.62, 0.74), '#b85d40', { x: -0.075, y: 0.4 }), ...[-1, 1].map((l) => peca(caixa(0.11, 0.09, 0.92), CREME, { x: -0.07, y: 0.4, rx: 0.7 * l })), ...janela(-0.09, 0.98, 0, { l: 0.26, a: 0.24 }),
    ...[-1, 1].flatMap((l) => [0.26, 0.52].map((y) => peca(bloco(1.35, 0.1, 0.07, 0.02, 1), CLARA, { x: 0.6, y, z: 1.06 * l })).concat([0.62, 1.22].map((x) => peca(bloco(0.15, 0.76, 0.15, 0.03, 1), ESCURA, { x, y: 0.38, z: 1.06 * l })))), ...[0.26, 0.52].flatMap((y) => [-1, 1].map((l) => peca(bloco(0.07, 0.1, 0.7, 0.02, 1), CLARA, { x: 1.22, y, z: 0.72 * l }))), ...[-1, 1].map((l) => peca(bloco(0.15, 0.76, 0.15, 0.03, 1), ESCURA, { x: 1.22, y: 0.38, z: 0.38 * l })),
    peca(tubo(0.3, 0.3, 0.42, 12), PALHA, { x: 0.42, y: 0.34, z: -0.66, rx: MEIO }), peca(tubo(0.31, 0.31, 0.08, 12), '#d99a3a', { x: 0.42, y: 0.34, z: -0.66, rx: MEIO }), peca(bloco(0.7, 0.24, 0.32, 0.05, 1), MADEIRA, { x: 0.5, y: 0.2, z: 0.82 }), peca(caixa(0.6, 0.05, 0.22), '#ff9a3a', { x: 0.5, y: 0.32, z: 0.82 }),
    // placa com presas
    peca(bloco(0.1, 0.42, 0.7, 0.05, 1), ESCURA, { x: 0.02, y: 1.42 }), peca(bola(0.17, 9), '#ff9f9f', { x: 0.1, y: 1.4, sx: 0.5 }), ...[-1, 1].flatMap((l) => [peca(cone(0.06, 0.24, 6), '#ffffff', { x: 0.12, y: 1.45, z: 0.22 * l, rx: 0.3 * l }), peca(bola(0.035, 5), '#8a3a3a', { x: 0.18, y: 1.4, z: 0.06 * l })]), ...flamula(-0.62, 1.62, 0.8, 0.8),
  ]),
  oficina: () => juntar([
    ...base(4, 1.75), peca(caixa(1.6, 1.05, 1.5), TIJOLO, { x: -0.2, y: 0.62 }), ...marcas([[0.61, 0.9, -0.5], [0.61, 0.32, 0.55], [0.61, 0.6, -0.55], [0.61, 0.72, 0.6]], TIJOLO2), ...marcas([[-0.6, 0.85, 0.76], [0.2, 0.36, 0.76], [-0.3, 0.32, 0.76]], TIJOLO2, [0.26, 0.15, 0.09]), ...vigas(1.6, 1.08, 1.5, -0.2, 0.08),
    ...duasAguas({ x: -0.2, y: 1.14, l: 2.0, p: 1.85, alto: 0.6 }), peca(tubo(0.22, 0.3, 1.5, 9), PEDRA2, { x: -0.72, y: 1.45, z: -0.45 }), peca(tubo(0.3, 0.3, 0.16, 9), FERRO, { x: -0.72, y: 2.2, z: -0.45 }), ...marcas([[-0.5, 1.7, -0.45], [-0.49, 1.95, -0.38]], PEDRA),
    peca(bloco(0.1, 0.8, 0.95, 0.04, 1), PEDRA2, { x: 0.61, y: 0.5, z: -0.18 }), peca(caixa(0.12, 0.66, 0.78), '#3a2f48', { x: 0.62, y: 0.46, z: -0.18 }), peca(bola(0.24, 9), '#ff8a2b', { x: 0.62, y: 0.28, z: -0.18, sx: 0.5 }), peca(bola(0.13, 8), LUZ, { x: 0.7, y: 0.26, z: -0.18 }), // forja acesa
    peca(tubo(0.17, 0.2, 0.34, 8), ESCURA, { x: 1.12, y: 0.24, z: -0.2 }), peca(bloco(0.52, 0.16, 0.24, 0.05, 1), FERRO, { x: 1.12, y: 0.5, z: -0.2 }), peca(cone(0.1, 0.24, 6), FERRO, { x: 1.46, y: 0.5, z: -0.2, rz: -MEIO }), peca(caixa(0.05, 0.34, 0.05), CLARA, { x: 1.05, y: 0.72, z: -0.2, rz: 0.6 }), peca(bloco(0.24, 0.12, 0.13, 0.02, 1), '#9fb0d0', { x: 0.96, y: 0.86, z: -0.2, rz: 0.6 }),
    ...caixote(1.0, 0.1, 0.72, 0.42, 0.3), peca(pedrinha(0.18), PEDRA2, { x: 0.98, y: 0.62, z: 0.72 }), ...barril(1.05, -1.0), ...[-1, 1].map((l) => peca(tubo(0.32, 0.32, 0.1, 12), ESCURA, { x: -0.3 + 0.5 * l, y: 0.36, z: 0.86, rx: MEIO - 0.15 })), ...[-1, 1].map((l) => peca(tubo(0.1, 0.1, 0.12, 8), OURO, { x: -0.3 + 0.5 * l, y: 0.36, z: 0.88, rx: MEIO - 0.15 })),
  ]),
  torre: () => juntar([
    ...base(10, 1.2), peca(torno([[1.0, 0.1], [0.82, 0.5], [0.7, 1.3], [0.68, 1.95], [0, 1.95]], 12), PEDRA), ...roda(5, 0.86, 0.5, (x, y, z, ry, k) => peca(bloco(0.1, 0.17, 0.3, 0.03, 1), PEDRA2, { x, y: y + (k % 2) * 0.32, z, ry }), 0.3), ...roda(5, 0.73, 1.3, (x, y, z, ry, k) => peca(bloco(0.1, 0.16, 0.28, 0.03, 1), PEDRA2, { x, y: y + (k % 2) * 0.22, z, ry }), 0.9), peca(tubo(0.77, 0.77, 0.16, 12), TIME, { y: 0.98 }),
    peca(torno([[0.66, 0], [0.96, 0.24], [0.98, 0.42], [0, 0.42]], 12), PEDRA2, { y: 1.9 }), ...ameias(0.88, 2.44), ...CANTOS.map(([a, b]) => peca(bloco(0.1, 0.8, 0.1, 0.02, 1), ESCURA, { x: 0.46 * a, y: 2.65, z: 0.46 * b })), ...telhado(0.92, 0.95, 3.02, { fiadas: 4, lados: 8 }), ...porta(0.9, 0.42, { a: 0.5, l: 0.38 }), ...[[0.72, 0], [0.5, 0.72], [0.5, -0.72]].map(([x, z], k) => peca(caixa(0.12, 0.42, 0.13), '#2a2440', { x, y: 1.52, z, ry: -k * 0.9 })), ...lampiao(0.92, 0.92, 0.34),
    // arqueiro de plantão
    peca(bola(0.24, 9), '#ffcf9f', { x: 0.06, y: 2.72 }), peca(cone(0.3, 0.36, 9), '#4aa03a', { x: 0.03, y: 2.94 }), ...olhos(0.27, 2.75, 0.09, 0.055), peca(new THREE.TorusGeometry(0.3, 0.04, 5, 10, Math.PI), ESCURA, { x: 0.42, y: 2.6, rz: -MEIO }), ...barril(1.02, -0.72, 0.85), ...capim([[-0.9, 0.95], [0.5, 1.15]]),
  ]),
  canhao: () => juntar([
    ...base(8, 1.42), peca(reto(1.0, 1.2, 1.1, 8, 0.39), PEDRA2, { y: 0.6 }), ...roda(8, 1.06, 0.62, (x, y, z, ry) => peca(bloco(0.16, 1.06, 0.2, 0.04, 1), PEDRA, { x, y, z, ry, rz: 0.16 }), 0), ...roda(8, 1.04, 0.52, (x, y, z, ry, k) => peca(bloco(0.09, 0.16, 0.3, 0.03, 1), PEDRA, { x, y: y + (k % 2) * 0.3, z, ry }), 0.39), peca(reto(1.06, 1.1, 0.16, 8, 0.39), TIME, { y: 0.96 }), peca(reto(1.2, 1.04, 0.24, 8, 0.39), PEDRA, { y: 1.24 }), ...ameias(1.06, 1.5, 8), ...porta(1.1, 0.42, { a: 0.48, l: 0.4 }),
    ...[[0, 0], [0.24, 0.04], [0.12, 0.22]].map(([a, b], k) => peca(bola(0.13, 8), '#34344a', { x: 1.12 + (k === 2 ? 0 : 0), y: 0.18 + b, z: 0.72 + a })), ...caixote(1.02, 0.08, -0.86, 0.38, 0.4), ...capim([[-1.1, 0.9]]),
  ]),
  gelo: () => juntar([
    ...base(7, 1.35, '#b9d9f5'), peca(torno([[1.05, 0.1], [0.85, 0.4], [0.6, 0.9], [0.56, 1.3], [0, 1.3]], 9), '#e4f3ff'), ...roda(7, 0.86, 0.42, (x, y, z, ry, k) => peca(bloco(0.1, 0.18, 0.28, 0.04, 1), '#a9d4f5', { x: x * (k % 2 ? 0.82 : 1), y: y + (k % 2) * 0.36, z: z * (k % 2 ? 0.82 : 1), ry })), peca(tubo(0.66, 0.66, 0.15, 9), TIME, { y: 1.05 }), peca(torno([[0.5, 0], [0.86, 0.2], [0.8, 0.34], [0, 0.34]], 9), '#c9e6ff', { y: 1.26 }),
    ...roda(5, 0.76, 1.86, (x, y, z, ry) => peca(new THREE.OctahedronGeometry(0.2), '#a9efff', { x, y, z, ry, rz: 0.35, sy: 2.4 }), 0.3), ...roda(6, 1.14, 0.3, (x, y, z, ry, k) => peca(new THREE.OctahedronGeometry(0.2), k % 2 ? '#7fdcff' : '#d5f7ff', { x, y, z, ry, rz: 0.4, sy: 1.6 + (k % 3) * 0.4 }), 0.6), ...roda(9, 0.72, 1.2, (x, y, z) => peca(cone(0.06, 0.26, 5), '#ffffff', { x, y, z, rx: Math.PI })), ...porta(0.94, 0.4, { a: 0.46, l: 0.36 }),
  ]),
  mirante: () => juntar([
    ...base(4, 1.5, '#a9744a'), ...CANTOS.map(([a, b]) => peca(tubo(0.11, 0.14, 3.1, 7), CLARA, { x: 0.62 * a, y: 1.58, z: 0.62 * b, rz: 0.09 * a, rx: -0.09 * b })), ...CANTOS.map(([a, b]) => peca(bloco(0.36, 0.26, 0.36, 0.06, 1), PEDRA, { x: 0.76 * a, y: 0.2, z: 0.76 * b })),
    ...[[0.9, 0.68], [1.95, 0.6]].flatMap(([y, d]) => [-1, 1].flatMap((l) => [peca(bloco(d * 2 + 0.2, 0.11, 0.1, 0.02, 1), ESCURA, { y, z: d * l }), peca(bloco(0.1, 0.11, d * 2 + 0.2, 0.02, 1), ESCURA, { y, x: d * l })])), ...[-1, 1].map((l) => peca(caixa(0.07, 1.5, 0.07), MADEIRA, { x: 0.66, y: 1.42, rx: 0.82 * l })), ...[-1, 1].map((l) => peca(caixa(0.07, 1.5, 0.07), MADEIRA, { z: 0.66, y: 1.42, rz: 0.82 * l })),
    ...[-0.17, 0.17].map((z) => peca(caixa(0.06, 2.9, 0.06), ESCURA, { x: 1.0, y: 1.5, z: z - 0.0, rz: 0.13 })), ...Array.from({ length: 8 }, (_, k) => peca(caixa(0.06, 0.05, 0.36), CREME, { x: 1.16 - k * 0.045, y: 0.35 + k * 0.34, z: 0 })),
    peca(bloco(1.75, 0.17, 1.75, 0.04, 1), MADEIRA, { y: 3.06 }), ...[-0.6, -0.2, 0.2, 0.6].map((z) => peca(caixa(1.77, 0.03, 0.03), ESCURA, { y: 3.15, z })), ...[-1, 1].flatMap((l) => [peca(bloco(1.75, 0.36, 0.09, 0.03, 1), TIME, { y: 3.34, z: 0.83 * l }), peca(bloco(1.8, 0.08, 0.13, 0.02, 1), CREME, { y: 3.54, z: 0.83 * l })]), peca(bloco(0.09, 0.36, 1.7, 0.03, 1), TIME, { y: 3.34, x: -0.83 }), ...[-1, 1].map((l) => peca(bloco(0.09, 0.36, 0.5, 0.03, 1), TIME, { y: 3.34, x: 0.83, z: 0.58 * l })), ...CANTOS.map(([a, b]) => peca(bloco(0.11, 1.15, 0.11, 0.02, 1), CLARA, { x: 0.76 * a, y: 3.68, z: 0.76 * b })), ...telhado(1.36, 0.85, 4.26, { fiadas: 4 }), ...lampiao(0.76, 4.02, 0), ...flamula(0, 5.05, 0, 0.6), ...caixote(-0.9, 0.05, 1.0, 0.36, 0.3), ...capim([[1.0, -0.95], [-1.1, -0.5]]),
  ]),
  nexo: () => juntar([
    peca(reto(2.05, 2.35, 0.36, 6, 0.52), PEDRA2, { y: 0.18 }), peca(reto(1.72, 1.92, 0.36, 6, 0.52), PEDRA, { y: 0.52 }), peca(reto(1.36, 1.5, 0.3, 6, 0.52), PEDRA2, { y: 0.82 }), peca(tubo(1.08, 1.2, 0.2, 14), TIME, { y: 1.04 }), peca(tubo(0.86, 0.86, 0.22, 14), '#fff4c9', { y: 1.06 }), ...roda(12, 1.98, 0.4, (x, y, z, ry, k) => peca(bloco(0.24, 0.07, 0.4, 0.02, 1), k % 2 ? PEDRA : TIME3, { x, y, z, ry })),
    // escadaria de frente
    ...[0, 1, 2].map((k) => peca(bloco(0.34, 0.24, 1.0, 0.03, 1), CREME, { x: 2.2 - k * 0.32, y: 0.14 + k * 0.24, z: 0 })),
    ...roda(6, 1.72, 0, (x, _, z, ry) => [peca(bloco(0.5, 0.5, 0.5, 0.07, 1), PEDRA, { x, y: 0.72, z, ry }), peca(tubo(0.16, 0.22, 1.3, 8), CREME, { x, y: 1.55, z }), ...[1.05, 1.98].map((y) => peca(tubo(0.23, 0.23, 0.1, 8), OURO, { x, y, z })), peca(torno([[0.18, 0], [0.32, 0.16], [0.28, 0.26], [0, 0.26]], 8), TIME, { x, y: 2.08, z }), peca(bola(0.18, 8), LUZ, { x, y: 2.44, z }), peca(cone(0.13, 0.3, 6), '#ffb52b', { x, y: 2.62, z })], 0.5236).flat(),
    ...roda(6, 1.86, 1.62, (x, y, z, ry) => peca(placa([[-0.2, 0.36], [0.2, 0.36], [0.2, -0.26], [0, -0.44], [-0.2, -0.26]], 0.05, 0.01), TIME, { x: x * 0.99, y, z: z * 0.99, ry: ry + MEIO }), 0.5236), ...roda(6, 1.14, 1.2, (x, y, z, ry) => peca(new THREE.OctahedronGeometry(0.15), TIME3, { x, y, z, ry, sy: 1.7 })),
  ]),
  mastro: () => juntar([
    peca(reto(0.98, 1.12, 0.22, 6, 0.52), PEDRA2, { y: 0.11 }), peca(reto(0.7, 0.82, 0.26, 6, 0.52), PEDRA, { y: 0.33 }), ...roda(6, 0.9, 0.24, (x, y, z, ry) => peca(bloco(0.22, 0.14, 0.26, 0.04, 1), CREME, { x, y, z, ry })), ...roda(3, 0.56, 0.52, (x, y, z) => peca(pedrinha(0.22), PEDRA2, { x, y, z }), 0.4), peca(tubo(0.1, 0.14, 4, 8), CREME, { y: 2.4 }), ...[0.62, 4.1].map((y) => peca(tubo(0.18, 0.18, 0.14, 8), OURO, { y })), ...[1.4, 2.2, 3.0].map((y) => peca(tubo(0.135, 0.135, 0.08, 8), ESCURA, { y })), peca(bola(0.24, 10), OURO, { y: 4.52 }), peca(cone(0.12, 0.34, 6), OURO, { y: 4.84 }), ...capim([[1.05, 0.5], [-0.95, 0.75], [0.2, -1.1]]),
  ]),
  pano: () => juntar([
    peca(placa([[0, 0.62], [0.55, 0.56], [0.55, -0.5], [0, -0.56]], 0.09, 0.02), TIME, { x: 0.05 }), peca(placa([[0, 0.56], [0.52, 0.48], [0.52, -0.46], [0, -0.5]], 0.09, 0.02), TIME, { x: 0.58, z: 0.05, ry: -0.2 }), peca(placa([[0, 0.48], [0.66, 0.42], [0.36, 0], [0.66, -0.42], [0, -0.46]], 0.09, 0.02), TIME, { x: 1.08, z: 0.13, ry: 0.18 }),
    ...[-0.47, 0.5].map((y) => peca(bloco(1.02, 0.09, 0.13, 0.03, 1), OURO, { x: 0.58, y, z: 0.02, ry: -0.1 })), peca(placa(Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.047 + 0.52) * 0.26, Math.sin(k * 1.047 + 0.52) * 0.26]), 0.2, 0.02), '#ffffff', { x: 0.66, z: 0.05, ry: -0.15 }),
  ]),
  cristal: () => juntar([peca(reto(0.02, 0.95, 1.7, 6), TIME, { y: 1.0 }), peca(reto(0.95, 0.02, 1.1, 6), TIME2, { y: -0.4 }), ...[0, 2, 4].map((k) => peca(placa([[0, 0.7], [0.12, 0], [0, -0.3], [-0.12, 0]], 0.04, 0), '#ffffff', { x: Math.cos(k * 1.047 + 0.52) * 0.52, y: 0.8, z: Math.sin(k * 1.047 + 0.52) * 0.52, ry: MEIO - (k * 1.047 + 0.52), rx: -0.42 })), ...roda(6, 1.18, 0.12, (x, y, z, ry) => peca(new THREE.OctahedronGeometry(0.14), TIME3, { x, y, z, ry, sy: 1.8 }))]),
  // andaime de obra
  andaime: () => juntar([...CANTOS.flatMap(([a, b]) => [peca(tubo(0.075, 0.075, 2.1, 6), PALHA, { x: 1.12 * a, y: 1.05, z: 1.12 * b }), ...[0.7, 1.5].map((y) => peca(tubo(0.1, 0.1, 0.1, 6), ESCURA, { x: 1.12 * a, y, z: 1.12 * b }))]), ...[0.7, 1.5].flatMap((y) => [-1, 1].flatMap((l) => [peca(caixa(2.45, 0.09, 0.09), CLARA, { y, z: 1.12 * l }), peca(caixa(0.09, 0.09, 2.45), CLARA, { y, x: 1.12 * l })])), peca(bloco(0.4, 0.07, 2.3, 0.02, 1), MADEIRA, { x: 1.12, y: 1.58 }), ...[-1, 1].map((l) => peca(caixa(0.07, 1.1, 0.07), MADEIRA, { x: 1.14, y: 1.1, rx: 1.05 * l })), ...caixote(1.2, 0, 0.5, 0.36, 0.3), ...barril(1.25, -0.6)]),
  // ganhos de melhoria: pedra e lampião no primeiro degrau, ouro e bandeirolas no segundo, coroa quando está no máximo
  ganho1: () => juntar(roda(6, 1.62, 0, (x, _, z, ry) => [peca(bloco(0.26, 0.42, 0.26, 0.06, 1), PEDRA, { x, y: 0.2, z, ry }), ...lampiao(x, 0.52, z)], 0).flat()),
  ganho2: () => juntar([...roda(6, 1.62, 0.02, (x, y, z, ry) => peca(bloco(0.12, 0.16, 1.5, 0.04, 1), OURO, { x: x * 0.88, y: 0.12, z: z * 0.88, ry }), 0.5236), ...[2, 4].flatMap((k) => { const a = k * 1.0472; return flamula(Math.cos(a) * 1.62, 0.6, Math.sin(a) * 1.62, 1.1); })]),
  ganho3: () => juntar([peca(torno([[0.3, 0], [0.34, 0.06], [0.3, 0.2], [0.25, 0.2]], 10), OURO), ...roda(5, 0.31, 0.3, (x, y, z) => peca(cone(0.09, 0.26, 5), OURO, { x, y, z })), ...roda(5, 0.33, 0.45, (x, y, z) => peca(bola(0.05, 6), TIME3, { x, y, z }))]),
  // muralha e torreta do nexus
  bloco: () => juntar([peca(bloco(0.62, 1.0, 1.5, 0.1, 1), PEDRA, { y: 0.5 }), ...[-0.5, 0, 0.5].map((z) => peca(bloco(0.6, 0.32, 0.34, 0.06, 1), PEDRA, { y: 1.12, z })), peca(bloco(0.1, 0.5, 0.6, 0.04, 1), TIME, { x: 0.3, y: 0.55 })]),
  torreta: () => juntar([peca(bola(0.4, 10), TIME, { sy: 0.85 }), peca(tubo(0.17, 0.2, 0.85, 9), FERRO, { x: 0.55, y: 0.06, rz: -MEIO }), peca(tubo(0.24, 0.24, 0.16, 9), OURO, { x: 0.95, y: 0.06, rz: -MEIO }), peca(tubo(0.44, 0.44, 0.1, 12), OURO, { y: -0.08 })]),
  // ---- o que se mexe
  serra: () => juntar([peca(tubo(0.4, 0.4, 0.05, 16), '#e8f2ff', { rx: MEIO }), ...Array.from({ length: 10 }, (_, k) => peca(cone(0.08, 0.14, 3), '#c3d2ea', { x: Math.cos(k * 0.6283) * 0.43, y: Math.sin(k * 0.6283) * 0.43, rz: k * 0.6283 - 0.6 })), peca(tubo(0.12, 0.12, 0.09, 10), TIME, { rx: MEIO }), peca(bola(0.05, 6), OURO, { z: 0.06 })]),
  engrenagem: () => juntar([peca(tubo(0.46, 0.46, 0.14, 14), OURO, { rx: MEIO }), ...Array.from({ length: 8 }, (_, k) => peca(bloco(0.2, 0.2, 0.14, 0.03, 1), OURO, { x: Math.cos(k * 0.785) * 0.52, y: Math.sin(k * 0.785) * 0.52, rz: k * 0.785 })), peca(tubo(0.3, 0.3, 0.17, 14), '#e0962a', { rx: MEIO }), ...[0, 1, 2].map((k) => peca(caixa(0.56, 0.1, 0.18), OURO, { rz: k * 1.047 })), peca(tubo(0.13, 0.13, 0.22, 10), TIME, { rx: MEIO })]).rotateY(MEIO),
  cano: () => juntar([peca(tubo(0.56, 0.62, 0.2, 12), MADEIRA, { y: -0.12 }), ...[-1, 1].flatMap((l) => [peca(placa([[-0.42, -0.1], [0.36, -0.1], [0.24, 0.42], [-0.12, 0.42]], 0.13, 0.02), CLARA, { z: 0.36 * l }), peca(tubo(0.1, 0.1, 0.16, 8), OURO, { z: 0.38 * l, y: 0.28, rx: MEIO })]), peca(torno([[0, -0.5], [0.24, -0.46], [0.36, -0.2], [0.34, 0.3], [0.27, 0.9], [0.27, 1.05], [0.35, 1.08], [0.35, 1.22], [0.2, 1.22], [0.18, 1.0], [0, 1.0]], 12), FERRO, { y: 0.34, rz: -MEIO + 0.2 }), peca(tubo(0.37, 0.37, 0.13, 12), TIME, { x: 0.2, y: 0.38, rz: -MEIO + 0.2 }), peca(tubo(0.315, 0.315, 0.1, 12), OURO, { x: 0.68, y: 0.48, rz: -MEIO + 0.2 }), peca(bola(0.11, 7), OURO, { x: -0.56, y: 0.22 }), peca(capsula(0.03, 0.18), CREME, { x: -0.18, y: 0.7, rz: 0.4 })]),
  gema: () => juntar([peca(reto(0.02, 0.5, 0.95, 6), '#7fe3ff', { y: 0.48 }), peca(reto(0.5, 0.02, 0.6, 6), '#4fbdf0', { y: -0.29 }), ...[0, 1, 2].map((k) => peca(placa([[0, 0.4], [0.08, 0], [0, -0.1], [-0.08, 0]], 0.03, 0), '#ffffff', { x: Math.cos(k * 2.09 + 0.5) * 0.3, y: 0.42, z: Math.sin(k * 2.09 + 0.5) * 0.3, ry: MEIO - (k * 2.09 + 0.5), rx: -0.42 }))]),
  luneta: () => juntar([peca(tubo(0.05, 0.07, 0.5, 6), ESCURA, { y: -0.2 }), peca(tubo(0.13, 0.1, 0.5, 10), OURO, { x: 0.1, y: 0.1, rz: -MEIO }), peca(tubo(0.19, 0.16, 0.5, 10), TIME, { x: 0.5, y: 0.1, rz: -MEIO }), peca(tubo(0.2, 0.2, 0.06, 10), OURO, { x: 0.74, y: 0.1, rz: -MEIO }), peca(tubo(0.15, 0.15, 0.03, 10), '#a8ecff', { x: 0.78, y: 0.1, rz: -MEIO })]),
};

// peça que se mexe em cada construção: onde fica (no sistema da construção) e como anda
export const MOVEIS = {
  serraria: [{ peca: 'serra', onde: [1.0, 0.62, 0.3], jeito: 'roda' }],
  oficina: [{ peca: 'engrenagem', onde: [0.82, 1.3, 0.46], jeito: 'gira' }],
  canhao: [{ peca: 'cano', onde: [0, 1.52, 0], jeito: 'mira' }],
  gelo: [{ peca: 'gema', onde: [0, 2.2, 0], jeito: 'boia' }],
  mirante: [{ peca: 'luneta', onde: [0.35, 3.62, 0], jeito: 'mira' }],
};
