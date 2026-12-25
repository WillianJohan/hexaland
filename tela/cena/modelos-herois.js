// Os heróis: cabeçudos, de luva branca e botina, montados em partes que balançam. A frente é +x.
import { THREE, bola, caixa, capsula, cone, contorno, juntar, peca, toon, tubo } from './base.js';

const PELE = '#ffcf9f';
const LUVA = '#ffffff';
const BOTA = '#7a4526';
const MEIO = Math.PI / 2;
const meia = (r) => new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);

const rosto = (pele = PELE) => [
  peca(bola(0.62, 16), pele, { y: 0.55 }),
  peca(bola(0.17, 10), '#ff9f7a', { x: 0.66, y: 0.5 }), // narigão
  ...[-1, 1].flatMap((l) => [
    peca(bola(0.15, 10), '#ffffff', { x: 0.5, y: 0.72, z: 0.21 * l, sx: 0.55, sy: 1.35 }),
    peca(bola(0.09, 8), '#2a1a3a', { x: 0.575, y: 0.7, z: 0.2 * l, sx: 0.5, sy: 1.4 }),
    peca(bola(0.035, 6), '#ffffff', { x: 0.625, y: 0.77, z: 0.21 * l }),
    peca(bola(0.13, 8), pele, { y: 0.55, z: 0.63 * l }), // orelha
    peca(bola(0.1, 8), '#ff9d9d', { x: 0.5, y: 0.45, z: 0.36 * l, sx: 0.4 }), // bochecha
  ]),
];
const tronco = (cor, roupa) => [
  peca(bola(0.5, 14), cor, { y: 0.48, sy: 1.05 }), peca(bola(0.51, 14), roupa, { y: 0.32, sy: 0.72 }),
  ...[-1, 1].flatMap((l) => [peca(caixa(0.1, 0.5, 0.13), roupa, { x: 0.36, y: 0.62, z: 0.2 * l, rz: 0.35 }), peca(bola(0.075, 8), '#ffd23f', { x: 0.5, y: 0.5, z: 0.2 * l })]),
];
const braco = (cor) => juntar([peca(capsula(0.13, 0.32), cor, { y: -0.2 }), peca(bola(0.19, 10), LUVA, { y: -0.48 })]);
const perna = (cor) => juntar([peca(capsula(0.15, 0.16), cor, { y: -0.12 }), peca(bola(0.24, 10), BOTA, { x: 0.09, y: -0.34, sx: 1.35, sy: 0.8 })]);

// cada herói: roupa, cabeça e o que leva na mão; `c` é a cor do jogador
const FIGURAS = {
  espada: (c) => ({
    tronco: tronco(c, '#35407d'), manga: c, calca: '#35407d',
    cabeca: [
      ...rosto(),
      peca(meia(0.66), c, { y: 0.88, x: -0.1, rz: 0.16, sy: 0.95 }), peca(bola(0.52, 14), '#5a3218', { x: -0.17, y: 0.62, sy: 0.95 }), peca(tubo(0.46, 0.46, 0.09, 14), c, { x: 0.4, y: 0.99, sx: 1.05, rz: 0.12 }), peca(bola(0.17, 10), '#ffffff', { x: 0.46, y: 1.2, sx: 0.45, rz: 0.5 }), // boné
      ...[-1, 1].map((l) => peca(capsula(0.1, 0.22), '#5a3218', { x: 0.6, y: 0.34, z: 0.17 * l, rx: MEIO + 0.35 * l })), // bigode
      ...[-1, 1].map((l) => peca(bola(0.16, 8), '#5a3218', { x: -0.25, y: 0.6, z: 0.5 * l })),
    ],
    mao: [peca(caixa(0.14, 1.15, 0.24), '#e8f2ff', { y: 0.42 }), peca(cone(0.17, 0.28, 4), '#e8f2ff', { y: 1.12, ry: 0.785, sx: 0.6 }), peca(caixa(0.18, 0.13, 0.62), '#ffc21a', { y: -0.18 }), peca(tubo(0.07, 0.07, 0.3, 8), '#8a5230', { y: -0.36 })],
    outra: [peca(tubo(0.46, 0.46, 0.12, 16), '#ffffff', { rx: MEIO, z: 0.14 }), peca(tubo(0.36, 0.36, 0.14, 16), c, { rx: MEIO, z: 0.16 }), peca(bola(0.13, 8), '#ffd23f', { z: 0.24 })],
  }),
  arco: (c) => ({
    tronco: tronco('#fff1d0', c), manga: '#fff1d0', calca: '#8a5a36',
    cabeca: [
      ...rosto('#e8ac7c'),
      peca(meia(0.69), '#ff8a2b', { y: 0.6, x: -0.06 }), peca(bola(0.3, 10), '#ff8a2b', { x: 0.36, y: 1.08, z: 0.22, sy: 0.6 }), // franja
      peca(capsula(0.21, 0.6), '#ff8a2b', { x: -0.78, y: 0.42, rz: -0.55 }), peca(bola(0.15, 8), c, { x: -0.6, y: 0.8 }), // rabo de cavalo
      peca(cone(0.68, 0.5, 12), c, { x: -0.05, y: 1.22 }), peca(tubo(0.72, 0.76, 0.12, 14), c, { x: 0.02, y: 1 }), peca(capsula(0.07, 0.5), '#ffffff', { x: -0.3, y: 1.5, z: 0.35, rx: 0.5, rz: 0.6 }), // chapéu com pena
    ],
    mao: [peca(new THREE.TorusGeometry(0.62, 0.065, 6, 14, Math.PI), '#9a5a2c', { rz: -MEIO, x: -0.1 }), peca(tubo(0.018, 0.018, 1.24, 4), '#ffffff', { x: -0.1 })],
    outra: [peca(tubo(0.14, 0.12, 0.6, 8), '#8a5230', { x: -0.45, y: 0.55, z: -0.35, rz: 0.4 })],
  }),
  mago: (c) => ({
    tronco: [peca(cone(0.68, 1.15, 14), c, { y: 0.42 }), peca(bola(0.4, 12), c, { y: 0.68 }), peca(tubo(0.5, 0.54, 0.12, 14), '#ffd23f', { y: 0.26 })], manga: c, calca: '#5b3a8a',
    cabeca: [
      ...rosto(),
      peca(cone(0.42, 0.85, 10), '#f4f4ff', { x: 0.36, y: 0.02, rz: Math.PI - 0.25 }), peca(bola(0.28, 10), '#f4f4ff', { x: 0.42, y: 0.32, z: 0.2 }), peca(bola(0.28, 10), '#f4f4ff', { x: 0.42, y: 0.32, z: -0.2 }), // barba
      peca(tubo(0.98, 1.02, 0.1, 18), c, { y: 0.98 }), peca(cone(0.62, 1.0, 12), c, { y: 1.45 }), peca(cone(0.3, 0.65, 10), c, { x: -0.2, y: 2.05, rz: 0.55 }), peca(bola(0.13, 8), '#ffd23f', { x: -0.38, y: 2.34 }), peca(tubo(0.61, 0.64, 0.14, 14), '#ffd23f', { y: 1.07 }),
    ],
    mao: [peca(tubo(0.065, 0.085, 1.7, 7), '#9a5a2c', { y: 0.2 }), peca(new THREE.OctahedronGeometry(0.26), '#7ff0ff', { y: 1.25 }), peca(new THREE.TorusGeometry(0.27, 0.05, 6, 12), '#ffd23f', { y: 1.22 })],
    outra: null,
  }),
  bomba: (c) => ({
    tronco: tronco('#ffe08a', c), manga: '#ffe08a', calca: c,
    cabeca: [
      ...rosto('#c98a5e'),
      peca(bola(0.71, 16), '#ffffff', { x: -0.12, y: 0.66 }), peca(tubo(0.72, 0.72, 0.16, 16), c, { x: -0.12, y: 0.66, rx: MEIO, sx: 1 }), // capacete
      ...[-1, 1].flatMap((l) => [peca(tubo(0.2, 0.2, 0.14, 12), '#3a3a4a', { x: 0.42, y: 1.06, z: 0.22 * l, rz: MEIO - 0.6 }), peca(tubo(0.15, 0.15, 0.16, 12), '#8fe8ff', { x: 0.44, y: 1.075, z: 0.22 * l, rz: MEIO - 0.6 })]), // óculos
      peca(tubo(0.05, 0.05, 0.34, 6), '#8a5230', { x: -0.12, y: 1.46 }), peca(bola(0.14, 8), '#ff8a1f', { x: -0.12, y: 1.68 }),
    ],
    mao: [peca(bola(0.4, 14), '#34344a', { y: -0.2 }), peca(bola(0.09, 6), '#ffffff', { x: 0.24, y: 0.02, z: 0.16 }), peca(tubo(0.09, 0.11, 0.14, 8), '#8d8da5', { y: 0.2 }), peca(tubo(0.03, 0.03, 0.24, 5), '#e8c58a', { y: 0.36, rz: 0.4 }), peca(bola(0.08, 6), '#ffb52b', { x: -0.06, y: 0.5 })],
    outra: null,
  }),
};

const material = toon();
function parte(pecas, espessura = 0.045) {
  const g = Array.isArray(pecas) ? juntar(pecas) : pecas;
  const grupo = new THREE.Group();
  grupo.add(new THREE.Mesh(g, material), contorno(g, espessura));
  return grupo;
}

export function criarFigura(tipo, cor) {
  const f = FIGURAS[tipo](cor);
  const raiz = new THREE.Group();
  const corpo = new THREE.Group();
  raiz.add(corpo);
  const tr = parte(f.tronco);
  const cabeca = parte(f.cabeca);
  cabeca.position.y = 0.92;
  const membro = (geo, x, y, z) => { const g = parte(geo); g.position.set(x, y, z); return g; };
  const bd = membro(braco(f.manga), 0, 0.72, 0.5);
  const be = membro(braco(f.manga), 0, 0.72, -0.5);
  const pd = membro(perna(f.calca), 0, 0.05, 0.22);
  const pe = membro(perna(f.calca), 0, 0.05, -0.22);
  const arma = parte(f.mao, 0.035);
  arma.position.set(0.08, -0.5, 0);
  arma.rotation.z = -1.1;
  bd.add(arma);
  if (f.outra) { const o = parte(f.outra, 0.035); o.position.set(0.05, -0.35, tipo === 'arco' ? 0.3 : -0.32); if (tipo === 'espada') o.rotation.y = Math.PI; (tipo === 'arco' ? tr : be).add(o); }
  corpo.add(tr, cabeca, bd, be, pd, pe);
  corpo.position.y = 0.5;
  raiz.scale.setScalar(1.12);
  let passo = 0;
  let golpe = 0;
  let pulo = 0;
  let giro = 0;
  let mexe = 0;
  return {
    raiz,
    bater() { golpe = 1; },
    pular(forca = 1) { pulo = forca; },
    rodopiar() { giro = 1; },
    // andando 0..1; tudo o que balança sai daqui
    animar(dt, t, andando, gelo = false) {
      if (gelo) return;
      mexe += (andando - mexe) * Math.min(1, dt * 12);
      passo += dt * 13 * (0.3 + mexe * 0.7);
      golpe = Math.max(0, golpe - dt * 4.2);
      pulo = Math.max(0, pulo - dt * 2.4);
      giro = Math.max(0, giro - dt * 2.2);
      const s = Math.sin(passo);
      const respira = Math.sin(t * 3.2) * (1 - mexe);
      pd.rotation.z = s * 0.95 * mexe;
      pe.rotation.z = -s * 0.95 * mexe;
      be.rotation.z = s * 0.9 * mexe + respira * 0.08;
      bd.rotation.z = -s * 0.6 * mexe + respira * 0.08 + Math.sin(golpe * Math.PI) * 2.3;
      be.rotation.x = 0.28 + respira * 0.05;
      bd.rotation.x = -0.28 - respira * 0.05;
      corpo.position.y = 0.5 + Math.abs(Math.cos(passo)) * 0.17 * mexe + Math.sin(pulo * Math.PI) * 1.5;
      corpo.rotation.z = -0.14 * mexe - Math.sin(golpe * Math.PI) * 0.18;
      corpo.rotation.y = giro * Math.PI * 4;
      const a = 1 + respira * 0.025 - Math.abs(s) * 0.05 * mexe;
      corpo.scale.set(2 - a, a, 2 - a);
      cabeca.rotation.x = Math.sin(passo) * 0.07 * mexe + Math.sin(t * 1.3) * 0.04;
      cabeca.position.y = 0.92 + respira * 0.03;
    },
  };
}
