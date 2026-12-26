// Jade: botânica jovem. A assinatura é o broto que leva nas costas, num vaso; o cabelo é de folhas, com uma flor.
import { THREE, bola, peca, placa, torno, tubo } from '../base.js';
import { assentar, caixa, cinta, corrente, corte, costas, disco, em, fio, frente, malha, osso, ovo, risco, tom, uniao, volta } from './formas.js';
import { COURO, OURO, clara, corado, escura, mao, olhos, sorriso } from './comum.js';

// folha com a nervura, curvada; nasce na origem e cresce em +y, com a face em +x
function folha(comp, larg, cor, curva = 0.16) {
  const meia = [0, 0.14, 0.32, 0.52, 0.72, 0.88, 1].map((t) => [t * comp, Math.sin(Math.PI * t ** 0.8) * larg * (1 - t * 0.25)]);
  const lado = meia.map(([y, x]) => [x, y]);
  const g = placa([...lado, ...lado.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 0.04, 0.014).rotateY(Math.PI / 2);
  const dobra = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / comp; p.setX(i, p.getX(i) + curva * t * t + Math.abs(p.getZ(i)) * 0.25); } geo.computeVertexNormals(); return geo; };
  const nervura = fio([0, 0.25, 0.5, 0.75, 0.93].map((t) => [curva * t * t + 0.022, t * comp, 0]), [0.018, 0.015, 0.006], clara(cor, 0.35), { lados: 4, n: 8 });
  return [dobra(peca(g, cor)), nervura];
}
const por = (pecas, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 }) => pecas.map((g) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))));

export default function jade(c) {
  const pele = '#d99566';
  const verde = '#3fae52';
  const verde2 = '#8bd63f';
  const creme = '#fff1cf';
  const madeira = '#9a6238';

  const torso = uniao(0.17, ovo([0.01, 0.43, 0], [0.24, 0.22, 0.29]), ovo([0, 0.57, 0], [0.19, 0.14, 0.33]), ovo([0, 0.21, 0], [0.19, 0.2, 0.23]), ovo([0, 0.02, 0], [0.24, 0.17, 0.3]));
  const alca = (l) => fio([frente(torso, 0.13 * l, 0.46, 0.012).p, frente(torso, 0.17 * l, 0.58, 0.016).p, [0.0, 0.71, 0.18 * l], costas(torso, 0.16 * l, 0.55, 0.016).p, costas(torso, 0.1 * l, 0.24, 0.012).p], 0.033, c, { lados: 6, n: 14 });
  const tronco = {
    s: [
      malha(torso, creme, { h: 0.056, tintas: [[(x, y) => y - 0.2, c], [(x, y, z) => Math.max(Math.abs(z) - 0.17, -x, y - 0.49), c]] }),
      // barra do avental
      malha(corte(0.01, volta([0, 0, 0], [[0.36, -0.22], [0.27, 0.0], [0.23, 0.14]], { sz: 1.2, quina: 0.018 }), caixa([-0.5, -0.1, 0], [0.45, 0.5, 0.8], 0.02)), c, { h: 0.064, tintas: [[(x, y) => y + 0.185, escura(c, 0.25)]] }),
      alca(1), alca(-1),
      cinta(torso, 0.15, 0.075, 0.03, COURO),
      // vaso
      ...[
        peca(torno([[0, 0], [0.17, 0.01], [0.24, 0.36], [0.27, 0.37], [0.27, 0.46], [0.22, 0.47], [0.2, 0.42], [0, 0.42]], 12), c),
        peca(tubo(0.276, 0.276, 0.05, 12), creme, { y: 0.415 }),
        peca(torno([[0.21, 0.43], [0.14, 0.47], [0, 0.48]], 12), '#5b3526'),
      ].map((g) => g.rotateZ(0.14).translate(-0.38, 0.14, 0)),
    ],
    e: [
      ...[-1, 1].map((l) => assentar(peca(bola(0.04, 10), OURO, { sx: 0.6 }), frente(torso, 0.125 * l, 0.445, 0.022))),
      assentar(peca(placa([[0, 0.07], [0.052, 0.012], [0.034, -0.05], [0, -0.065], [-0.034, -0.05], [-0.052, 0.012]], 0.02, 0.005), verde2, { ry: Math.PI / 2 }), frente(torso, 0, 0.33, 0.016)),
      risco(torso, [[-0.14, 0.215], [0, 0.205], [0.14, 0.215]], 0.014, escura(c, 0.3), 0.012),
    ],
  };

  // ---- cabeça
  const cranio = uniao(0.14, ovo([0, 0.43, 0], [0.4, 0.41, 0.43]), ovo([0.11, 0.25, 0], [0.24, 0.18, 0.28]), ovo([0.4, 0.34, 0], [0.065, 0.055, 0.058]));
  const cabelo = uniao(0.07,
    corte(0.05,
      uniao(0.1, ovo([-0.05, 0.53, 0], [0.47, 0.39, 0.51]), ...[-1, 1].map((l) => ovo([-0.08, 0.32, 0.33 * l], [0.27, 0.3, 0.2])), ovo([-0.22, 0.34, 0], [0.3, 0.31, 0.42])),
      uniao(0.14, ovo([0.4, 0.29, 0], [0.33, 0.41, 0.385]), ovo([0.1, -0.08, 0], [0.55, 0.22, 0.7]))),
    corrente([[0.16, 0.85, 0.12, 0.14], [0.36, 0.79, -0.06, 0.11], [0.41, 0.69, -0.24, 0.055], [0.37, 0.58, -0.35, 0.012]]),
    corrente([[0.16, 0.86, 0.14, 0.11], [0.34, 0.77, 0.27, 0.06], [0.33, 0.66, 0.36, 0.012]]));
  const petala = (k) => { const a = (k / 5) * Math.PI * 2 + 0.3; return peca(bola(0.085, 8), '#ff86c2', { x: 0, y: Math.cos(a) * 0.095, z: Math.sin(a) * 0.095, sx: 0.4, rx: a, sy: 1.2 }); };
  const flor = [...[0, 1, 2, 3, 4].map(petala), peca(bola(0.062, 10), OURO, { x: 0.035, sx: 0.7 })].map((g) => g.rotateY(-0.7).rotateZ(0.3).translate(0.24, 0.76, 0.37));
  const cabeca = {
    y: 0.74,
    s: [
      malha(cranio, pele, { h: 0.07 }),
      malha(cabelo, verde, { h: 0.074 }),
      ...por(folha(0.5, 0.15, verde2, 0.14), { x: -0.12, y: 0.82, z: 0.04, rz: 0.75 }),
      ...por(folha(0.42, 0.13, verde, 0.12), { x: -0.1, y: 0.8, z: -0.16, ry: 0.8, rx: -0.5, rz: 0.7 }),
      ...por(folha(0.3, 0.1, verde2, 0.08), { x: 0.02, y: 0.86, z: 0.14, rx: 0.5, rz: -0.1 }),
      ...flor,
    ],
    e: [
      ...olhos(cranio, { y: 0.43, z: 0.165, rz: 0.1, ry: 0.122, iris: '#1fa06a', palpebra: 0.07, incl: -0.08, sobrancelha: '#1f6b3a', sy: 0.16, sincl: -0.08, grossa: 0.02, cilio: 0.026 }),
      ...sorriso(cranio, { y: 0.23, larg: 0.12, alto: 0.1, lingua: '#ff6f7d' }),
      ...corado(cranio, 0.285, 0.275, '#e8705c', 0.055),
      ...[-1, 1].flatMap((l) => [[0.235, 0.33], [0.285, 0.345], [0.33, 0.32]].map(([z, y]) => disco(cranio, z * l, y, 0.013, 0.012, '#a35f3c', 0.014, { n: 6, m: 1 }))),
    ],
  };

  // ---- braços: manga bufante e luvas de jardim
  const braco = () => ({ s: [malha(uniao(0.04, osso([0, 0, 0], [0, -0.29, 0], 0.095, 0.08), ovo([0, -0.06, 0], [0.135, 0.13, 0.135])), pele, { h: 0.038, tintas: [[(x, y) => -y - 0.14, creme]] })], e: [] });
  const luva = volta([0, 0, 0], [[0.085, -0.23], [0.105, -0.2], [0.155, -0.02], [0.135, 0.01]], { quina: 0.016 });
  const antebraco = (l, giro) => ({
    s: [
      malha(osso([0, 0, 0], [0, -0.17, 0], 0.08, 0.075), pele, { h: 0.035 }),
      malha(em(luva, [0, -0.11, 0]), c, { h: 0.042, tintas: [[(x, y) => -y - 0.14, creme]] }),
      mao(-0.41, 1.05, c, giro, { h: 0.037 }),
    ],
    e: [],
  });

  // ---- pernas: calça justa e galochas
  const coxa = () => ({ s: [malha(osso([0, 0, 0], [0, -0.33, 0], 0.135, 0.1), '#4b5a3a', { h: 0.045 })], e: [] });
  const galocha = corte(0.008, uniao(0.06,
    volta([0, 0, 0], [[0.1, -0.37], [0.11, -0.28], [0.155, -0.09], [0.14, -0.06]], { quina: 0.016 }),
    osso([0, -0.31, 0], [0.18, -0.33, 0], 0.12, 0.11)), ovo([0, -0.49, 0], [0.6, 0.1, 0.4]));
  const canela = () => ({ s: [malha(osso([0, 0, 0], [0, -0.2, 0], 0.1, 0.095), '#4b5a3a', { h: 0.04 }), malha(galocha, escura(c, 0.22), { h: 0.042, tintas: [[(x, y) => -y - 0.115, creme], [(x, y) => y + 0.375, creme]] })], e: [] });

  // ---- lança-sementes: punho no eixo y, cano em +x
  const bojo = uniao(0.05, ovo([0.03, 0.22, 0], [0.24, 0.16, 0.16]), osso([0.18, 0.22, 0], [0.36, 0.22, 0], 0.095, 0.08));
  const bocal = torno([[0.08, 0], [0.085, 0.08], [0.13, 0.17], [0.155, 0.2], [0.12, 0.2], [0.07, 0.11], [0, 0.11]], 14);
  const lancador = [
    peca(tubo(0.062, 0.058, 0.27, 10), madeira, { y: -0.01 }),
    peca(bola(0.072, 10), OURO, { y: -0.15 }),
    malha(bojo, verde2, { h: 0.054, tintas: [[(x) => x - 0.02, c, 0.052]] }),
    peca(bocal, madeira, { x: 0.38, y: 0.22, rz: -Math.PI / 2 }),
    peca(bola(0.07, 10), tom('#ffe066', 1.2), { x: 0.5, y: 0.22, sx: 0.8 }),
    ...por(folha(0.27, 0.09, verde, 0.07), { x: -0.07, y: 0.34, rz: 0.75 }),
  ];

  const broto = [
    fio([[0, 0, 0], [-0.04, 0.2, 0], [0.02, 0.4, 0], [-0.03, 0.56, 0]], [0.04, 0.032, 0.024], verde, { n: 12 }),
    ...por(folha(0.4, 0.14, verde2, 0.1), { x: -0.03, y: 0.24, rx: 1.0, ry: 0.1 }),
    ...por(folha(0.36, 0.13, verde2, 0.1), { x: 0.0, y: 0.34, rx: -1.0, ry: -0.1 }),
    peca(bola(0.1, 9), '#ff86c2', { x: -0.035, y: 0.62, sy: 1.2 }),
    peca(torno([[0.02, 0], [0.09, 0.05], [0.11, 0.11], [0.06, 0.08], [0, 0.07]], 10), verde, { x: -0.032, y: 0.5 }),
  ];
  return {
    tamanho: 1.14, altura: 3.25,
    quadril: 0.71, coxa: 0.33, passada: 0.16,
    tronco, cabeca,
    ombro: [0.55, 0.37], umero: 0.29, mao: 0.41, braco, antebraco, perna: { coxa, canela },
    arma: { lado: 1, punho: -1.45, tomba: 0, s: lancador, e: [] },
    extras: [{ pai: 'tronco', onde: [-0.47, 0.57, 0], s: broto, traco: 0.024, anda: (no, t, mexe) => { no.rotation.x = Math.sin(t * 2.3) * (0.1 + mexe * 0.12); no.rotation.z = 0.2 + Math.sin(t * 3.1) * 0.08 + mexe * 0.2; } }],
    descanso: { d: { z: 0.12, x: 0.55, c: 1.33 }, e: { z: 0.05, x: 0.5, c: 0.75 } },
    dur: 0.4,
    golpe: [
      [0.3, { bz: 0.65, bc: -0.55, aw: -0.1, ez: 0.8, ec: 0.6, ex: -0.3, ty: -0.2, tz: -0.1 }],
      [0.46, { bz: 0.25, bc: 0.25, aw: -0.1, ez: 0.7, ec: 0.6, ex: -0.25, ty: -0.35, tz: 0.2, dx: -0.14 }],
      [0.7, { bz: 0.5, bc: -0.3, aw: -0.2, ez: 0.4, ec: 0.3, tz: 0.04 }],
    ],
    conjura: [
      [0.3, { bz: 2.3, bc: -0.7, bx: -0.75, aw: -0.2, ez: 2.3, ec: 0.2, ex: -0.5, tz: 0.14, dy: 0.14, hz: 0.2 }],
      [0.75, { bz: 2.45, bc: -0.75, bx: -0.8, aw: -0.2, ez: 2.5, ec: 0.2, ex: -0.55, tz: 0.1, hz: 0.15 }],
    ],
  };
}
