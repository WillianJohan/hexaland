// Pavio: baixinho e roliço. A assinatura é o capacete que é uma bomba acesa.
import { THREE, bola, peca, placa, torno, tubo } from '../base.js';
import { assentar, adesivo, bola as esfera, caixa, cinta, corrente, corte, disco, em, fio, frente, costas, malha, osso, ovo, risco, tom, uniao, volta } from './formas.js';
import { ACO, ACO2, BRANCO, COURO, OURO, escura, gota, mao, olhos, sorriso } from './comum.js';

export default function pavio(c) {
  const pele = '#ffc496';
  const creme = '#ffe9b0';
  const ferro = '#3a3c5c';
  const couro = '#8a522f';
  const corda = '#f3e0ae';

  const torso = uniao(0.2, ovo([0.02, 0.24, 0], [0.37, 0.3, 0.43]), ovo([0, 0.46, 0], [0.3, 0.23, 0.39]), ovo([0, 0.05, 0], [0.3, 0.17, 0.37]));
  const alca = (l) => fio([frente(torso, 0.16 * l, 0.44, 0.012).p, frente(torso, 0.21 * l, 0.57, 0.016).p, [0.02, 0.69, 0.23 * l], costas(torso, 0.19 * l, 0.55, 0.016).p, costas(torso, 0.12 * l, 0.3, 0.012).p], 0.036, c, { lados: 6, n: 14 });
  const tronco = {
    s: [
      malha(torso, creme, { h: 0.055, tintas: [[(x, y) => y - 0.29, c], [(x, y, z) => Math.max(Math.abs(z) - 0.2, -x, y - 0.48), c]] }),
      alca(1), alca(-1),
      cinta(torso, 0.13, 0.085, 0.026, COURO),
      // foguetes e a placa que os prende
      peca(new THREE.BoxGeometry(0.16, 0.34, 0.44), couro, { x: -0.36, y: 0.42 }),
      ...[-1, 1].flatMap((l) => [
        peca(torno([[0.075, 0], [0.13, 0.07], [0.13, 0.46], [0.1, 0.57], [0, 0.63]], 12), c, { x: -0.52, y: 0.16, z: 0.19 * l }),
        peca(tubo(0.137, 0.137, 0.09, 12), ACO, { x: -0.52, y: 0.51, z: 0.19 * l }),
        peca(torno([[0.11, -0.1], [0.075, 0], [0, 0.01]], 10), ferro, { x: -0.52, y: 0.17, z: 0.19 * l }),
        peca(placa([[0, 0.16], [0.17, -0.1], [0.15, -0.15], [0, -0.06]], 0.045, 0.012), OURO, { x: -0.52, y: 0.2, z: 0.3 * l, ry: -Math.PI / 2 * l }),
      ]),
    ],
    e: [
      ...[-1, 1].map((l) => assentar(peca(bola(0.048, 10), OURO, { sx: 0.6 }), frente(torso, 0.15 * l, 0.43, 0.022))),
      adesivo(torso, -0.11, 0.11, () => 0.19, () => 0.34, escura(c, 0.22), 0.012),
      risco(torso, [[-0.115, 0.345], [0, 0.345], [0.115, 0.345]], 0.014, OURO, 0.016),
    ],
  };

  // ---- cabeça, óculos e capacete
  const cranio = uniao(0.12, ovo([0, 0.4, 0], [0.45, 0.42, 0.46]), ovo([0.45, 0.33, 0], [0.11, 0.095, 0.105]));
  const casco = corte(0.015, esfera([-0.04, 0.55, 0], 0.55), em(caixa([0, -0.5, 0], [0.9, 0.5, 0.9], 0.02), [0, 0.635, 0], [0, 0, 0.2]));
  const aro = (l) => {
    const pts = Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return frente(cranio, 0.172 * l + Math.cos(a) * 0.133, 0.45 + Math.sin(a) * 0.142, 0.03).p; });
    return fio(pts, 0.036, OURO, { lados: 6, n: 20, fecha: true });
  };
  const cabeca = {
    y: 0.62,
    s: [
      malha(cranio, pele, { h: 0.06 }),
      ...[-1, 1].map((l) => malha(corte(0.02, ovo([-0.02, 0.34, 0.46 * l], [0.09, 0.115, 0.065]), esfera([0.01, 0.34, 0.54 * l], 0.055)), pele, { h: 0.035 })),
      aro(1), aro(-1),
      fio([frente(cranio, -0.045, 0.47, 0.035).p, frente(cranio, 0, 0.48, 0.05).p, frente(cranio, 0.045, 0.47, 0.035).p], 0.022, OURO, { n: 6 }),
      cinta(cranio, 0.45, 0.075, 0.022, COURO, { de: 0.72, ate: Math.PI * 2 - 0.72 }),
      malha(casco, ferro, { h: 0.066, tintas: [[(x, y, z) => z, c, 0.12], [(x, y) => (y - 0.635) * 0.98 - x * 0.199 - 0.085, '#6a6e99']] }),
      // bocal e pavio
      peca(tubo(0.15, 0.17, 0.14, 14), ACO2, { x: -0.16, y: 1.13, rz: 0.2 }),
      peca(tubo(0.185, 0.185, 0.05, 14), ACO, { x: -0.175, y: 1.2, rz: 0.2 }),
      fio([[-0.18, 1.2, 0], [-0.22, 1.36, 0], [-0.33, 1.43, 0.01], [-0.45, 1.4, 0.02]], 0.035, corda),
    ],
    e: [
      ...olhos(cranio, { y: 0.45, z: 0.172, rz: 0.095, ry: 0.11, iris: '#3b86e8', palpebra: 0.1, incl: -0.12 }),
      ...[-1, 1].map((l) => risco(cranio, [[0.08 * l, 0.615], [0.17 * l, 0.645], [0.27 * l, 0.62]], [0.02, 0.03, 0.012], '#c65a22', 0.03)),
      ...sorriso(cranio, { y: 0.225, larg: 0.17, alto: 0.12, lingua: '#ff6f7d' }),
      risco(cranio, [[0, 0.22], [0, 0.19]], 0.012, '#5a1a30', 0.022), // a falha entre os dentes
      ...[-1, 1].flatMap((l) => [[0.3, 0.29], [0.35, 0.265], [0.34, 0.31]].map(([z, y]) => disco(cranio, z * l, y, 0.016, 0.014, '#d98452', 0.01, { n: 6, m: 1 }))),
      disco(casco, 0.25, 0.94, 0.1, 0.065, BRANCO, 0.008, { n: 10 }),
      disco(casco, 0.09, 1.01, 0.035, 0.028, BRANCO, 0.008, { n: 8, m: 1 }),
    ],
  };

  // ---- braços curtos e luvas enormes
  const braco = () => ({ s: [malha(osso([0, 0, 0], [0, -0.21, 0], 0.125, 0.11), creme, { h: 0.045 })], e: [] });
  const cano = volta([0, 0, 0], [[0.1, -0.2], [0.13, -0.17], [0.165, -0.02], [0.13, 0.02]], { quina: 0.018 });
  const L = 0.36;
  // a mão direita é uma concha virada para +x, que no braço dobrado é para cima
  const concha = uniao(0.035,
    ovo([-0.035, -L + 0.0, 0], [0.085, 0.15, 0.16]),
    ...[-0.095, 0, 0.095].map((z) => corrente([[-0.04, -L - 0.08, z, 0.058], [0.01, -L - 0.2, z, 0.055], [0.11, -L - 0.215, z, 0.05]], 0.01)),
    corrente([[-0.03, -L + 0.07, -0.12, 0.07], [0.05, -L + 0.0, -0.18, 0.06], [0.14, -L - 0.03, -0.17, 0.05]], 0.02));
  const antebraco = (l, giro) => ({
    s: [
      malha(uniao(0.02, osso([0, 0, 0], [0, -0.13, 0], 0.11, 0.1)), creme, { h: 0.04 }),
      malha(em(cano, [0, -0.08, 0]), couro, { h: 0.04, tintas: [[(x, y) => -y - 0.105, OURO]] }),
      l > 0 ? malha(concha, couro, { h: 0.036 }) : mao(-L - 0.02, 1.2, couro, giro),
    ],
    e: [],
  });

  // ---- pernas
  const coxa = () => ({ s: [malha(osso([0, 0, 0], [0, -0.2, 0], 0.155, 0.13), c, { h: 0.05 })], e: [] });
  const bota = corte(0.008, uniao(0.07, osso([0, 0, 0], [0, -0.14, 0], 0.13, 0.15), caixa([0.08, -0.17, 0], [0.25, 0.1, 0.19], 0.09)), caixa([0, -0.36, 0], [0.6, 0.1, 0.4], 0.005));
  const canela = () => ({ s: [malha(bota, couro, { h: 0.045, tintas: [[(x, y) => -y - 0.05, c], [(x, y) => y + 0.075, escura(couro, 0.25), 0.028], [(x, y) => y + 0.215, ferro]] })], e: [] });

  // ---- a bomba na mão, em pé
  const bomba = [
    peca(new THREE.SphereGeometry(0.245, 18, 13), ferro, { y: 0.3 }),
    peca(tubo(0.075, 0.085, 0.09, 12), ACO2, { y: 0.55 }),
    fio([[0, 0.58, 0], [0.01, 0.68, 0], [0.08, 0.72, 0]], 0.024, corda, { n: 8 }),
    peca(new THREE.OctahedronGeometry(0.075), tom('#ffb52b', 1.3), { x: 0.11, y: 0.74 }),
    peca(bola(0.06, 8), BRANCO, { x: 0.175, y: 0.4, z: 0.13, sx: 0.5 }),
  ];

  return {
    tamanho: 1.12, altura: 3.15,
    quadril: 0.46, coxa: 0.2, passada: 0.2, balanco: 0.8,
    tronco, cabeca,
    ombro: [0.52, 0.45], umero: 0.21, mao: L, braco, antebraco, perna: { coxa, canela },
    arma: { lado: 1, punho: -1.45, s: bomba, e: [], anda: (no, t, mexe, { golpe }) => { no.visible = golpe < 0.42 || golpe > 0.85; no.scale.setScalar(golpe > 0.85 && golpe < 1 ? (golpe - 0.85) / 0.15 : 1); } },
    extras: [
      { pai: 'cabeca', onde: [-0.47, 1.4, 0.02], s: [peca(gota(0.1, 0.25), tom('#ff7a1f', 1.1)), peca(gota(0.06, 0.16), tom('#ffe27a', 1.3), { x: 0.05, z: 0.05 })], traco: 0.026, anda: (no, t, mexe) => { const k = 1 + Math.sin(t * 23) * 0.13 + Math.sin(t * 37) * 0.09; no.scale.set(k, 1.05 + Math.sin(t * 29) * 0.18, k); no.rotation.z = 0.45 + mexe * 0.6 + Math.sin(t * 17) * 0.12; } },
    ],
    descanso: { d: { z: 0.1, x: 0.58, c: 1.35 }, e: { z: 0.1, x: 0.5, c: 0.5 } },
    dur: 0.46,
    golpe: [
      [0.3, { bz: -1.0, bc: 0.4, bx: 0.2, ty: -0.55, tz: 0.2, ez: 1.1, ec: 0.3 }],
      [0.48, { bz: 1.7, bc: -1.1, ty: 0.3, tz: -0.2, ez: -0.3 }],
      [0.7, { bz: 1.0, bc: -0.9, ty: 0.45, tz: -0.28, ez: -0.6, dx: 0.15 }],
    ],
    conjura: [
      [0.3, { bz: 2.3, bc: -0.6, ez: 2.4, ec: -0.1, ex: -0.45, bx: -0.5, tz: 0.12, dy: 0.15, hz: 0.2 }],
      [0.75, { bz: 2.4, bc: -0.7, ez: 2.6, ec: -0.1, ex: -0.5, bx: -0.55, tz: 0.1, hz: 0.15 }],
    ],
  };
}
