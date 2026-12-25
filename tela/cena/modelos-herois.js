// Os heróis. Cada um tem uma silhueta que se reconhece de longe: Bravo é um bloco de ombros, Faísca é fina com o cabelo
// em raio, Orion flutua sem pernas e Pavio é baixinho com a cabeça de bomba. A frente é +x; `c` é a cor do jogador.
import { THREE, bloco, bola, caixa, capsula, cone, contorno, juntar, peca, placa, toon, torno, tubo } from './base.js';

const MEIO = Math.PI / 2;
const OURO = '#ffc531';
const ACO = '#dfe9fb';
const ACO2 = '#9fb0d0';
const NOITE = '#2b2f5e';
const COURO = '#7b4a2c';
const clara = (cor, k = 0.3) => `#${new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), k).getHexString()}`;
const escura = (cor, k = 0.35) => `#${new THREE.Color(cor).lerp(new THREE.Color('#1a1038'), k).getHexString()}`;
const dois = (fn) => [-1, 1].flatMap(fn);
// ponta em gota, para mecha de cabelo e chama
const mecha = (r, h) => torno([[0, -r], [r * 0.75, -r * 0.6], [r, 0], [r * 0.72, h * 0.45], [r * 0.3, h * 0.8], [0, h]], 8);

// olho grande com íris, brilho, pálpebra e sobrancelha grossa: é ele que dá o temperamento
function olhar({ x, y, z, r = 0.2, iris, pele, pelo, bravo = 0.3, fecha = 0.3, grossa = 0.075 }) {
  return dois((l) => [
    peca(bola(r, 14), '#ffffff', { x, y, z: z * l, sx: 0.45, sy: 1.25 }),
    peca(bola(r * 0.6, 12), iris, { x: x + r * 0.26, y: y - r * 0.08, z: (z - r * 0.12) * l, sx: 0.4, sy: 1.2 }),
    peca(bola(r * 0.38, 10), '#1d1230', { x: x + r * 0.38, y: y - r * 0.08, z: (z - r * 0.13) * l, sx: 0.4, sy: 1.25 }),
    peca(bola(r * 0.17, 6), '#ffffff', { x: x + r * 0.52, y: y + r * 0.22, z: (z - r * 0.02) * l }),
    peca(new THREE.SphereGeometry(r * 1.12, 12, 6, 0, 6.2832, 0, MEIO), pele, { x: x - r * 0.02, y: y + r * (0.95 - fecha * 1.5), z: z * l, sx: 0.52, sy: 0.75, rx: -bravo * l * 0.7 }),
    peca(capsula(grossa, r * 1.35), pelo, { x: x + r * 0.34, y: y + r * 1.25, z: z * l * 1.04, rx: MEIO - bravo * l }),
  ]);
}

const FIGURAS = {
  // ---- parrudo, queixo quadrado, topete e espadão
  espada(c) {
    const pele = '#f2b184';
    const pelo = '#b8421f';
    return {
      tamanho: 1.1, quadril: 0.62, cabecaY: 1.12, ombro: [0.86, 0.72], perna: 0.3,
      tronco: [
        peca(torno([[0.4, 0], [0.47, 0.14], [0.62, 0.62], [0.6, 0.86], [0.34, 1.02], [0, 1.06]], 12), NOITE, { sx: 0.82, sz: 1.08 }),
        peca(bloco(0.5, 0.52, 0.94, 0.16), ACO, { x: 0.28, y: 0.66, rz: -0.12 }), // peitoral
        peca(bloco(0.12, 0.5, 0.12, 0.05), OURO, { x: 0.53, y: 0.64, rz: -0.12 }), peca(bola(0.1, 8), c, { x: 0.58, y: 0.78 }),
        peca(tubo(0.48, 0.5, 0.17, 12), COURO, { y: 0.14, sx: 0.88, sz: 1.06 }), peca(bloco(0.12, 0.24, 0.3, 0.05), OURO, { x: 0.43, y: 0.14 }),
        ...[-0.26, 0, 0.26].map((z) => peca(bloco(0.09, 0.4, 0.23, 0.04), c, { x: 0.4, y: -0.12, z, rz: 0.12 })),
        ...[-0.25, 0.25].map((z) => peca(bloco(0.09, 0.4, 0.42, 0.04), escura(c, 0.25), { x: -0.38, y: -0.1, z, rz: -0.12 })),
      ],
      cabeca: [
        peca(bloco(0.86, 0.72, 0.84, 0.3), pele, { y: 0.42 }), peca(bloco(0.66, 0.42, 0.74, 0.17), pele, { x: 0.14, y: 0.14 }), // queixo
        peca(bloco(0.2, 0.22, 0.22, 0.09), '#e8946a', { x: 0.5, y: 0.34 }), ...dois((l) => [peca(bola(0.13, 8), pele, { x: -0.05, y: 0.38, z: 0.45 * l, sx: 0.7 })]),
        ...olhar({ x: 0.4, y: 0.52, z: 0.21, r: 0.17, iris: '#2f9e5a', pele, pelo, bravo: 0.34, fecha: 0.42, grossa: 0.085 }),
        peca(bloco(0.08, 0.15, 0.4, 0.04), '#4a1f2a', { x: 0.45, y: 0.11, z: 0.03, rx: 0.12 }), peca(bloco(0.08, 0.08, 0.34, 0.03), '#ffffff', { x: 0.465, y: 0.135, z: 0.03, rx: 0.12 }), // sorriso de lado
        peca(bloco(0.06, 0.09, 0.26, 0.03), '#ffe9c9', { x: 0.605, y: 0.38, rx: 0.2 }), // curativo
        peca(bloco(0.78, 0.4, 0.9, 0.2), pelo, { x: -0.16, y: 0.72 }), peca(bloco(0.4, 0.6, 0.88, 0.18), pelo, { x: -0.32, y: 0.42 }),
        ...dois((l) => [peca(bloco(0.17, 0.4, 0.1, 0.05), pelo, { x: 0.06, y: 0.38, z: 0.43 * l })]),
        ...[[0.26, 0.86, 0, 0.34, 0.52, -0.95], [0.08, 0.98, 0.18, 0.28, 0.5, -0.55], [0.08, 0.98, -0.18, 0.28, 0.5, -0.55], [-0.18, 0.95, 0, 0.3, 0.42, 0.1]].map(([x, y, z, r, h, rz], k) => peca(mecha(r, h), k ? pelo : clara(pelo, 0.06), { x, y, z, rz: rz * 0.75 })),
        // cachecol
        peca(new THREE.TorusGeometry(0.4, 0.17, 8, 16), c, { y: -0.08, rx: MEIO, sx: 1.05 }), peca(bola(0.17, 8), clara(c), { x: -0.32, y: -0.06, z: 0.24 }),
      ],
      braco: (l) => [
        peca(capsula(0.2, 0.3), pele, { y: -0.24 }), peca(torno([[0.2, -0.68], [0.29, -0.62], [0.27, -0.34], [0.33, -0.3], [0.3, -0.24], [0, -0.24]], 10), ACO2), peca(bola(0.29, 10), COURO, { x: 0.03, y: -0.78, sy: 0.9 }), peca(bloco(0.2, 0.14, 0.44, 0.06), OURO, { x: 0.16, y: -0.76 }),
        ...(l > 0 ? [peca(torno([[0.42, -0.08], [0.45, 0.04], [0.34, 0.26], [0, 0.36]], 12), ACO, { z: 0.08, rx: 0.25 }), peca(torno([[0.46, -0.1], [0.48, 0], [0.45, 0.05], [0.4, 0.05]], 12), OURO, { z: 0.08, rx: 0.25 }), peca(cone(0.12, 0.34, 8), OURO, { y: 0.42, z: 0.2, rx: 0.5 })] : [peca(torno([[0.27, -0.12], [0.3, 0], [0.22, 0.17], [0, 0.22]], 10), escura(c, 0.15))]),
      ],
      pe: [peca(capsula(0.2, 0.12), NOITE, { y: -0.12 }), peca(torno([[0.26, -0.4], [0.24, -0.22], [0.3, -0.16], [0.28, -0.1], [0, -0.1]], 10), COURO), peca(bloco(0.62, 0.26, 0.42, 0.12), COURO, { x: 0.12, y: -0.46 }), peca(bloco(0.26, 0.2, 0.44, 0.08), ACO2, { x: 0.32, y: -0.46 })],
      arma: {
        onde: [0.12, -0.78, 0.06], gira: [0.45, 0, -0.6],
        pecas: [
          peca(placa([[-0.27, 0.28], [0.27, 0.28], [0.36, 1.55], [0.1, 1.95], [-0.36, 1.62]], 0.16, 0.05), ACO), peca(placa([[-0.09, 0.3], [0.09, 0.3], [0.08, 1.5], [0, 1.62], [-0.08, 1.5]], 0.22, 0.03), ACO2),
          peca(bloco(0.86, 0.2, 0.28, 0.08), OURO, { y: 0.2 }), ...dois((l) => [peca(bola(0.14, 8), OURO, { x: 0.44 * l, y: 0.24 })]), peca(bola(0.13, 8), c, { y: 0.2, z: 0.12 }), peca(tubo(0.08, 0.08, 0.5, 8), COURO, { y: -0.1 }), peca(bola(0.13, 8), OURO, { y: -0.38 }),
        ],
      },
      pano: { onde: [-0.3, 1.02, 0.22], pecas: [peca(placa([[0, 0.12], [-0.42, 0.16], [-0.86, 0.02], [-1.12, 0.16], [-1.02, -0.2], [-0.5, -0.16], [0, -0.14]], 0.1, 0.03), c)] },
    };
  },

  // ---- fina, ágil, cabelo em raio e arco de energia
  arco(c) {
    const pele = '#a9673f';
    const pelo = '#ffd91f';
    return {
      tamanho: 1.18, quadril: 0.86, cabecaY: 0.86, ombro: [0.62, 0.38], perna: 0.19,
      tronco: [
        peca(torno([[0.27, 0], [0.25, 0.22], [0.34, 0.5], [0.3, 0.7], [0.14, 0.8], [0, 0.82]], 12), '#f6f1ff'),
        peca(tubo(0.29, 0.31, 0.14, 12), COURO, { y: 0.06 }), peca(bloco(0.1, 0.18, 0.18, 0.04), OURO, { x: 0.29, y: 0.06 }),
        peca(torno([[0.52, 0.34], [0.55, 0.4], [0.4, 0.64], [0.2, 0.8], [0, 0.84]], 12), c), // capinha
        ...Array.from({ length: 10 }, (_, k) => peca(cone(0.13, 0.2, 4), k % 2 ? c : '#ffffff', { x: Math.cos(k * 0.628) * 0.5, y: 0.31, z: Math.sin(k * 0.628) * 0.5, rx: Math.PI })),
        peca(torno([[0.32, -0.26], [0.36, -0.2], [0.27, 0.04], [0, 0.06]], 10), NOITE), // short
        peca(tubo(0.17, 0.14, 0.72, 9), COURO, { x: -0.36, y: 0.5, z: -0.14, rx: 0.4, rz: 0.18 }), ...[-0.08, 0, 0.08].map((z) => peca(caixa(0.05, 0.26, 0.1), z ? '#5fe8ff' : '#ffffff', { x: -0.46, y: 0.96, z: z - 0.32, rx: 0.4 })), // aljava
      ],
      cabeca: [
        peca(torno([[0, -0.06], [0.26, 0], [0.44, 0.2], [0.5, 0.46], [0.42, 0.74], [0.2, 0.9], [0, 0.93]], 16), pele, { sx: 0.98 }),
        peca(bola(0.085, 8), '#8e5030', { x: 0.5, y: 0.3 }), ...dois((l) => [peca(cone(0.1, 0.3, 6), pele, { x: -0.04, y: 0.42, z: 0.52 * l, rx: MEIO * l, rz: 0.3 })]), // orelha pontuda
        ...olhar({ x: 0.4, y: 0.46, z: 0.21, r: 0.185, iris: '#ff8a1f', pele, pelo: '#e0a800', bravo: 0.2, fecha: 0.22, grossa: 0.05 }),
        peca(bloco(0.06, 0.07, 0.24, 0.03), '#5a1f2c', { x: 0.415, y: 0.14, z: 0.05, rx: -0.3 }),
        ...dois((l) => [peca(placa([[0, 0.1], [0.07, 0.02], [0.02, 0.02], [0.06, -0.1], [-0.05, 0], [0, 0]], 0.03, 0), '#5fe8ff', { x: 0.4, y: 0.27, z: 0.34 * l, ry: MEIO - 0.75 * l })]), // raio na bochecha
        peca(new THREE.SphereGeometry(0.55, 14, 8, 0, 6.2832, 0, 1.5), pelo, { x: -0.07, y: 0.5, rz: 0.26 }),
        peca(new THREE.TorusGeometry(0.505, 0.075, 7, 18), c, { x: -0.02, y: 0.7, rx: MEIO, ry: -0.24 }), // faixa
        ...[[0.34, 0.86, 0.2, 0.2, 0.42, -1.7, 0.3], [0.32, 0.92, -0.06, 0.2, 0.48, -1.55, 0], [0.24, 0.92, -0.28, 0.17, 0.36, -1.5, -0.4]].map(([x, y, z, r, h, rz, rx]) => peca(mecha(r, h), clara(pelo, 0.25), { x: x - 0.12, y, z, rz, rx })),
      ],
      braco: () => [peca(capsula(0.105, 0.34), pele, { y: -0.2 }), peca(tubo(0.13, 0.16, 0.24, 9), NOITE, { y: -0.42 }), peca(tubo(0.165, 0.165, 0.06, 9), '#5fe8ff', { y: -0.34 }), peca(bola(0.17, 10), NOITE, { x: 0.02, y: -0.6 })],
      pe: [peca(capsula(0.125, 0.3), pele, { y: -0.18 }), peca(torno([[0.17, -0.76], [0.16, -0.5], [0.22, -0.34], [0.24, -0.28], [0, -0.28]], 9), '#ffffff'), peca(tubo(0.235, 0.235, 0.07, 9), c, { y: -0.31 }), peca(bloco(0.5, 0.2, 0.3, 0.09), '#ffffff', { x: 0.09, y: -0.76 }), peca(bloco(0.5, 0.08, 0.32, 0.03), '#39c8e8', { x: 0.09, y: -0.84 })],
      arma: {
        onde: [0.1, -0.62, 0.08], gira: [0.5, 0, -0.15],
        pecas: [
          peca(placa([[-0.1, 0], [-0.02, 0.5], [-0.34, 1.12], [-0.42, 1.02], [-0.2, 0.52], [-0.24, 0], [-0.2, -0.52], [-0.42, -1.02], [-0.34, -1.12], [-0.02, -0.5]].map(([x, y]) => [x + 0.2, y]), 0.16, 0.04), NOITE),
          ...dois((l) => [peca(placa([[0, 0], [0.12, 0.2], [0.05, 0.2], [0.16, 0.44], [-0.08, 0.16], [0, 0.16]], 0.12, 0.02), '#5fe8ff', { x: -0.2, y: 1.0 * l, sy: l, rz: 0.4 * l })]), peca(tubo(0.022, 0.022, 2.1, 5), '#d5fbff', { x: -0.17 }), peca(bloco(0.17, 0.34, 0.2, 0.06), c, { x: 0.06 }),
        ],
      },
      // rabo de cavalo em forma de raio
      pano: { onde: [-0.42, 1.52, 0], pecas: [peca(placa([[0.12, 0.2], [-0.5, 0.34], [-0.42, 0.06], [-1.0, 0.06], [-0.66, -0.2], [-1.36, -0.62], [-0.36, -0.42], [-0.42, -0.16], [0.08, -0.18]], 0.26, 0.09), pelo), peca(tubo(0.17, 0.17, 0.2, 9), c, { rz: MEIO - 0.1 })] },
    };
  },

  // ---- flutua, sem pernas; só dois olhos acesos dentro do capuz
  mago(c) {
    const vazio = '#2a2058';
    const estrela = (r, cor, o) => peca(placa(Array.from({ length: 10 }, (_, k) => { const a = k * 0.6283 + MEIO; const q = k % 2 ? r * 0.45 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.07, 0.015), cor, o);
    return {
      tamanho: 1.12, quadril: 0.72, cabecaY: 0.84, ombro: [0.56, 0.7], perna: 0, flutua: true,
      tronco: [
        peca(torno([[0.08, -0.62], [0.36, -0.5], [0.62, -0.3], [0.6, -0.12], [0.42, 0.24], [0.4, 0.55], [0.28, 0.78], [0, 0.82]], 16), c),
        ...Array.from({ length: 8 }, (_, k) => peca(cone(0.23, 0.52, 5), k % 2 ? c : escura(c, 0.3), { x: Math.cos(k * 0.785) * 0.44, y: -0.56, z: Math.sin(k * 0.785) * 0.44, rx: Math.PI, rz: 0.12 * Math.cos(k * 0.785) })), // barra em pontas
        peca(torno([[0.64, -0.3], [0.67, -0.22], [0.62, -0.14], [0.6, -0.2]], 16), OURO),
        peca(torno([[0.66, 0.38], [0.7, 0.44], [0.5, 0.66], [0.3, 0.84], [0, 0.88]], 16), escura(c, 0.28)), peca(torno([[0.665, 0.36], [0.71, 0.42], [0.68, 0.47], [0.62, 0.42]], 16), OURO), // manto
        estrela(0.17, OURO, { x: 0.58, y: 0.56, ry: MEIO, rx: 0 }), peca(bola(0.08, 8), '#9ff4ff', { x: 0.63, y: 0.56 }),
        peca(tubo(0.44, 0.46, 0.13, 14), COURO, { y: 0.16 }), peca(bloco(0.14, 0.34, 0.26, 0.05), '#f3e2b8', { x: 0.36, y: 0.06, z: 0.24, ry: -0.5 }),
      ],
      cabeca: [
        peca(bola(0.5, 16), vazio, { x: 0.06, y: 0.42, sy: 1.02 }),
        ...dois((l) => [peca(bola(0.165, 12), '#c9fbff', { x: 0.5, y: 0.46, z: 0.19 * l, sx: 0.4, sy: 1.35, rx: 0.22 * l }), peca(bola(0.09, 8), '#ffffff', { x: 0.55, y: 0.5, z: 0.19 * l, sx: 0.4, sy: 1.3 })]),
        ...[[0.5, 0.24, 0.05], [0.45, 0.28, -0.24], [0.48, 0.68, 0.02], [0.44, 0.23, 0.26]].map(([x, y, z], k) => peca(bola(k % 2 ? 0.026 : 0.036, 5), '#ffe9a0', { x, y, z })),
        // capuz com a ponta caída
        peca(torno([[0.5, -0.02], [0.63, 0.1], [0.66, 0.42], [0.56, 0.78], [0.34, 1.04], [0.14, 1.2], [0, 1.24]], 16).scale(1, 1, 1), c, { x: -0.16, rz: 0.08 }),
        peca(new THREE.TorusGeometry(0.5, 0.1, 8, 20), OURO, { x: 0.24, y: 0.42, ry: MEIO, sy: 1.12 }), peca(new THREE.TorusGeometry(0.59, 0.09, 8, 20), clara(c, 0.2), { x: 0.14, y: 0.43, ry: MEIO, sy: 1.12 }),
        peca(cone(0.27, 0.66, 10), c, { x: -0.42, y: 1.24, rz: 0.95 }), peca(cone(0.17, 0.46, 8), escura(c, 0.15), { x: -0.84, y: 1.3, rz: 1.75 }), estrela(0.2, OURO, { x: -1.08, y: 1.16 }), estrela(0.13, OURO, { x: 0.02, y: 1.0, z: 0.42, rx: -0.6 }),
      ],
      braco: () => [peca(torno([[0.27, -0.5], [0.3, -0.44], [0.2, -0.1], [0.12, 0.05], [0, 0.08]], 10), c), peca(torno([[0.28, -0.52], [0.32, -0.46], [0.27, -0.4]], 10), OURO), peca(bola(0.2, 10), '#f7f4ff', { x: 0.03, y: -0.62 }), ...[-0.1, 0.02, 0.13].map((z) => peca(capsula(0.06, 0.1), '#f7f4ff', { x: 0.16, y: -0.68, z, rz: 0.9 }))],
      arma: {
        onde: [0.14, -0.62, 0.06], gira: [0.42, 0, -0.05],
        pecas: [
          peca(tubo(0.065, 0.085, 2.1, 7), '#6d4a9c', { y: 0.16 }), ...[-0.55, 0.45].map((y) => peca(tubo(0.105, 0.105, 0.12, 8), OURO, { y })),
          peca(placa(Array.from({ length: 22 }, (_, k) => { const f = k < 11; const a = f ? -2.6 + k * 0.52 : 2.6 - (k - 11) * 0.52; const r = f ? 0.52 : 0.36; return [Math.cos(a + MEIO) * r + (f ? 0 : 0), Math.sin(a + MEIO) * r + (f ? 0 : 0.13)]; }), 0.16, 0.03), OURO, { y: 1.62, rx: 0, rz: Math.PI }),
          peca(new THREE.OctahedronGeometry(0.26), '#7ff0ff', { y: 1.66, sy: 1.3 }), peca(new THREE.OctahedronGeometry(0.12), '#ffffff', { x: 0.1, y: 1.74, z: 0.1, sy: 1.3 }),
        ],
      },
      orbita: [peca(new THREE.OctahedronGeometry(0.17), '#9ff4ff', { x: 1.02, y: 0.9 }), peca(bola(0.13, 8), '#ffb3f0', { x: -0.52, y: 1.15, z: 0.88 }), peca(bola(0.11, 8), OURO, { x: -0.5, y: 0.7, z: -0.86 })],
    };
  },

  // ---- baixinho, capacete que é uma bomba acesa, óculos e mochila-foguete
  bomba(c) {
    const pele = '#ffc79a';
    const ferro = '#363853';
    return {
      tamanho: 1.12, quadril: 0.46, cabecaY: 0.66, ombro: [0.5, 0.52], perna: 0.22,
      tronco: [
        peca(torno([[0.36, -0.06], [0.5, 0.1], [0.53, 0.32], [0.44, 0.6], [0.2, 0.72], [0, 0.74]], 14), '#ffe6a3'),
        peca(torno([[0.38, -0.1], [0.53, 0.08], [0.555, 0.3], [0.52, 0.36], [0, 0.36]], 14), c), peca(bloco(0.16, 0.36, 0.5, 0.07), c, { x: 0.43, y: 0.44, rz: 0.12 }), peca(bloco(0.1, 0.2, 0.28, 0.04), escura(c, 0.25), { x: 0.52, y: 0.4, rz: 0.12 }),
        ...dois((l) => [peca(caixa(0.1, 0.44, 0.13), c, { x: 0.28, y: 0.62, z: 0.25 * l, rz: 0.75 }), peca(bola(0.075, 8), OURO, { x: 0.5, y: 0.57, z: 0.2 * l })]),
        ...dois((l) => [ // foguetes
          peca(capsula(0.21, 0.5), '#ff5a4d', { x: -0.62, y: 0.46, z: 0.26 * l }), peca(tubo(0.225, 0.225, 0.12, 10), '#ffffff', { x: -0.62, y: 0.5, z: 0.26 * l }), peca(cone(0.2, 0.24, 9), ferro, { x: -0.62, y: 0.02, z: 0.26 * l }), peca(placa([[0, 0.1], [0.22, -0.16], [0, -0.06]], 0.05, 0), OURO, { x: -0.62, y: 0.2, z: 0.45 * l, ry: -MEIO * l }),
        ]), peca(bloco(0.24, 0.44, 0.6, 0.08), COURO, { x: -0.42, y: 0.42 }),
      ],
      cabeca: [
        peca(bola(0.55, 16), pele, { x: 0.04, y: 0.42, sy: 0.94 }), peca(bola(0.13, 10), '#ff9a78', { x: 0.62, y: 0.36 }),
        // óculos com o olho dentro
        ...dois((l) => [peca(new THREE.TorusGeometry(0.2, 0.065, 8, 16), OURO, { x: 0.52, y: 0.52, z: 0.23 * l, ry: MEIO - 0.32 * l }), peca(bola(0.19, 12), '#ffffff', { x: 0.48, y: 0.52, z: 0.22 * l, sx: 0.45 }), peca(bola(0.105, 10), '#3b7de0', { x: 0.55, y: 0.51, z: 0.2 * l, sx: 0.4 }), peca(bola(0.06, 8), '#1d1230', { x: 0.585, y: 0.51, z: 0.19 * l, sx: 0.4 }), peca(bola(0.03, 5), '#ffffff', { x: 0.605, y: 0.56, z: 0.22 * l })]),
        peca(bloco(0.1, 0.09, 0.14, 0.03), OURO, { x: 0.6, y: 0.53 }),
        ...dois((l) => [peca(capsula(0.07, 0.2), '#d9622a', { x: 0.52, y: 0.8, z: 0.24 * l, rx: MEIO + 0.25 * l })]),
        peca(bloco(0.09, 0.2, 0.46, 0.06), '#5a1f2c', { x: 0.51, y: 0.13, rz: 0.2 }), peca(bloco(0.08, 0.09, 0.15, 0.02), '#ffffff', { x: 0.545, y: 0.185, z: 0.09, rz: 0.2 }), peca(bloco(0.08, 0.09, 0.15, 0.02), '#ffffff', { x: 0.545, y: 0.185, z: -0.09, rz: 0.2 }), // dentinhos separados
        ...[[0.5, 0.29, 0.34], [0.52, 0.24, 0.28], [0.5, 0.29, -0.34], [0.52, 0.24, -0.28]].map(([x, y, z]) => peca(bola(0.026, 5), '#d9834a', { x, y, z })),
        // capacete-bomba
        peca(new THREE.SphereGeometry(0.7, 18, 10, 0, 6.2832, 0, 1.62), ferro, { x: -0.1, y: 0.58, rz: 0.24 }), peca(new THREE.TorusGeometry(0.69, 0.075, 8, 22), '#565a80', { x: -0.1, y: 0.57, rx: MEIO, ry: -0.24 }), peca(bola(0.16, 8), '#ffffff', { x: 0.22, y: 1.04, z: 0.32, s: 0.8, sy: 0.6, rz: -0.5 }), peca(bola(0.07, 6), '#ffffff', { x: 0.1, y: 1.16, z: 0.38, sy: 0.6 }),
        ...dois((l) => [peca(bloco(0.32, 0.44, 0.14, 0.07), COURO, { x: -0.1, y: 0.36, z: 0.58 * l }), peca(bola(0.1, 8), OURO, { x: -0.1, y: 0.58, z: 0.7 * l })]),
        peca(tubo(0.2, 0.24, 0.18, 10), '#8d92b8', { x: -0.27, y: 1.26, rz: 0.24 }), peca(capsula(0.055, 0.24), '#f0dcae', { x: -0.36, y: 1.46, rz: 0.35 }), peca(capsula(0.055, 0.2), '#f0dcae', { x: -0.5, y: 1.62, rz: 1.1 }),
      ],
      braco: () => [peca(capsula(0.14, 0.16), '#ffe6a3', { y: -0.14 }), peca(torno([[0.2, -0.44], [0.27, -0.38], [0.22, -0.22], [0, -0.22]], 9), COURO), peca(bola(0.26, 10), COURO, { x: 0.03, y: -0.5 }), peca(bola(0.12, 7), COURO, { x: 0.2, y: -0.42, z: 0.1 })],
      pe: [peca(capsula(0.17, 0.05), escura(c, 0.25), { y: -0.08 }), peca(bloco(0.6, 0.32, 0.44, 0.15), '#6a3d25', { x: 0.1, y: -0.3 }), peca(bloco(0.64, 0.1, 0.48, 0.04), ferro, { x: 0.1, y: -0.42 })],
      arma: { onde: [0.2, -0.58, 0.06], gira: [0, 0, 0], pecas: [peca(bola(0.4, 14), ferro, { y: -0.12 }), peca(bola(0.1, 6), '#ffffff', { x: 0.22, y: 0.08, z: 0.2, sy: 0.7 }), peca(tubo(0.11, 0.13, 0.14, 8), '#8d92b8', { y: 0.29 }), peca(capsula(0.035, 0.16), '#f0dcae', { x: 0.03, y: 0.44, rz: -0.4 }), peca(bola(0.085, 6), '#ffb52b', { x: 0.08, y: 0.56 })] },
      // chama do pavio
      chama: { onde: [-0.6, 2.32, 0], pecas: [peca(mecha(0.17, 0.42), '#ff7a1f'), peca(mecha(0.1, 0.28), '#ffe27a', { x: 0.06, z: 0.06 })] },
    };
  },
};
export const FORMAS = Object.keys(FIGURAS);

let material = null;
function parte(pecas, espessura = 0.045) {
  material ??= toon({ borda: 0.55 });
  const g = juntar(pecas);
  const grupo = new THREE.Group();
  const malha = new THREE.Mesh(g, material);
  malha.castShadow = true;
  grupo.add(malha, contorno(g, espessura));
  return grupo;
}

export function criarFigura(tipo, cor) {
  const f = FIGURAS[tipo](cor);
  const raiz = new THREE.Group();
  const corpo = new THREE.Group();
  raiz.add(corpo);
  const em = (pecas, [x, y, z], grossura) => { const g = parte(pecas, grossura); g.position.set(x, y, z); return g; };
  const [oy, oz] = f.ombro;
  const cabeca = em(f.cabeca, [0, f.cabecaY, 0]);
  const bd = em(f.braco(1), [0, oy, oz]);
  const be = em(f.braco(-1), [0, oy, -oz]);
  be.scale.z = -1; // o braço esquerdo é o espelho
  const pernas = f.pe ? [em(f.pe, [0, 0.05, f.perna]), em(f.pe, [0, 0.05, -f.perna])] : [];
  const arma = em(f.arma.pecas, f.arma.onde, 0.038);
  arma.rotation.set(...f.arma.gira);
  bd.add(arma);
  const pano = f.pano && em(f.pano.pecas, f.pano.onde, 0.038);
  const chama = f.chama && em(f.chama.pecas, f.chama.onde, 0.03);
  const orbita = f.orbita && em(f.orbita, [0, 0, 0], 0.03);
  corpo.add(em(f.tronco, [0, 0, 0]), cabeca, bd, be, ...pernas, ...[pano, chama, orbita].filter(Boolean));
  corpo.position.y = f.quadril;
  let passo = 0;
  let golpe = 0;
  let pulo = 0;
  let giro = 0;
  let mexe = 0;
  let pose = 0; // braços para cima, ao soltar habilidade
  return {
    raiz, tamanho: f.tamanho, altura: (f.quadril + f.cabecaY + 1.3) * f.tamanho,
    bater() { golpe = 1; },
    pular(forca = 1) { pulo = forca; },
    rodopiar() { giro = 1; },
    lancar() { pose = 1; },
    // andando 0..1; tudo o que balança sai daqui
    animar(dt, t, andando, gelo = false, girando = false) {
      if (gelo) return;
      mexe += (andando - mexe) * Math.min(1, dt * 12);
      passo += dt * 13 * (0.3 + mexe * 0.7);
      golpe = Math.max(0, golpe - dt * 4.2);
      pulo = Math.max(0, pulo - dt * 2.4);
      giro = Math.max(0, giro - dt * 2.2);
      pose = Math.max(0, pose - dt * 2.4);
      const s = Math.sin(passo);
      const g = Math.sin(golpe * Math.PI);
      const p = Math.sin(Math.min(1, pose * 1.4) * MEIO);
      const respira = Math.sin(t * 3.2) * (1 - mexe);
      if (pernas.length) { pernas[0].rotation.z = s * 0.95 * mexe; pernas[1].rotation.z = -s * 0.95 * mexe; }
      const largo = girando ? 1.35 : 0;
      be.rotation.z = (f.flutua ? respira * 0.12 - 0.25 * mexe : s * 0.8 * mexe + respira * 0.08) + p * 2.2;
      bd.rotation.z = (f.flutua ? -respira * 0.1 : -s * 0.5 * mexe + respira * 0.08) + g * 2.2 + p * 1.7;
      be.rotation.x = 0.22 + respira * 0.05 + largo;
      bd.rotation.x = -0.22 - respira * 0.05 - largo;
      const boia = f.flutua ? Math.sin(t * 2.4) * 0.12 : Math.abs(Math.cos(passo)) * 0.17 * mexe;
      corpo.position.y = f.quadril + boia + Math.sin(pulo * Math.PI) * 1.7;
      corpo.rotation.z = (f.flutua ? -0.3 : -0.14) * mexe - g * 0.18 + p * 0.12;
      corpo.rotation.y = giro * Math.PI * 4 + (girando ? t * 17 : 0);
      const a = 1 + respira * 0.022 - Math.abs(s) * 0.05 * mexe * (f.flutua ? 0 : 1);
      corpo.scale.set(2 - a, a, 2 - a);
      cabeca.rotation.x = Math.sin(passo) * 0.06 * mexe + Math.sin(t * 1.3) * 0.04;
      cabeca.rotation.z = g * 0.12 + 0.04 * respira;
      cabeca.position.y = f.cabecaY + respira * 0.03;
      if (pano) { pano.rotation.z = Math.sin(t * 5.2) * (0.1 + mexe * 0.12) + mexe * -0.35; pano.rotation.y = Math.sin(t * 3.7) * (0.12 + mexe * 0.14); }
      if (chama) { const k = 1 + Math.sin(t * 23) * 0.14 + Math.sin(t * 37) * 0.1; chama.scale.set(k, 1.1 + Math.sin(t * 29) * 0.2, k); chama.rotation.z = 0.2 + mexe * 0.6 + Math.sin(t * 17) * 0.12; }
      if (orbita) { orbita.rotation.y = t * 1.5; orbita.position.y = Math.sin(t * 2) * 0.08; }
    },
  };
}
