// Bigorna: robô de forja, enorme e bonachão. A assinatura é a fornalha acesa no peito.
import { THREE, bola, peca, placa, torno, tubo } from '../base.js';
import { caixa, cinta, disco, em, fio, frente, malha, osso, ovo, raio, risco, tom, uniao, volta, bola as esfera } from './formas.js';
import { escura, mao } from './comum.js';

export default function bigorna(c) {
  const ferro = '#474b6e';
  const ferro2 = '#6d729c';
  const latao = '#f2ab34';
  const brasa = tom('#ff6a14', 1.3);
  const fogo = tom('#ffd23a', 1.45);
  const tela = '#1d1a3d';
  const luz = tom('#ffe36b', 1.5);

  const caldeira = volta([0, 0, 0], [[0.3, 0.07], [0.5, 0.17], [0.63, 0.46], [0.65, 0.74], [0.54, 1.0], [0.28, 1.1]], { sz: 1.1, quina: 0.05 });
  const oval = (rz, ry, y, n = 20) => Array.from({ length: n }, (_, k) => [Math.cos((k / n) * Math.PI * 2) * rz, y + Math.sin((k / n) * Math.PI * 2) * ry]);
  const tronco = {
    s: [
      malha(caldeira, c, { h: 0.082, tintas: [[(x, y) => y - 0.19, ferro]] }),
      malha(ovo([0, 0.06, 0], [0.34, 0.17, 0.46]), ferro, { h: 0.055 }),
      cinta(caldeira, 0.2, 0.1, 0.045, latao),
      cinta(caldeira, 0.96, 0.085, 0.04, latao),
      fio(oval(0.295, 0.265, 0.56).map(([z, y]) => frente(caldeira, z, y, 0.025).p), 0.062, latao, { n: 28, lados: 7, fecha: true }),
      peca(torno([[0.3, 0], [0.34, 0.04], [0.27, 0.09], [0.2, 0.09]], 18), latao, { y: 1.1 }),
      // chaminé
      peca(tubo(0.12, 0.14, 0.62, 12), ferro, { x: -0.55, y: 1.02, z: -0.26, rz: 0.2 }),
      peca(tubo(0.17, 0.15, 0.12, 12), latao, { x: -0.62, y: 1.37, z: -0.26, rz: 0.2 }),
    ],
    e: [
      disco(caldeira, 0, 0.56, 0.27, 0.242, brasa, 0.012, { n: 16, m: 4 }),
      disco(caldeira, 0, 0.5, 0.17, 0.15, fogo, 0.02, { n: 14, m: 3 }),
      ...[-0.11, 0, 0.11].map((z) => risco(caldeira, [-0.225, -0.11, 0, 0.11, 0.225].map((dy) => [z, 0.56 + dy * (z ? 0.93 : 1)]), 0.024, ferro, 0.035, { n: 8 })),
      ...[0.2, 0.96].flatMap((y) => [-1.1, -0.45, 0.45, 1.1, 2.1, -2.1].map((a) => { const r = raio(caldeira, [Math.cos(a) * 2, y, Math.sin(a) * 2], [-Math.cos(a), 0, -Math.sin(a)]); return peca(bola(0.028, 6), ferro, { x: r.p[0] + r.n[0] * 0.045, y: r.p[1], z: r.p[2] + r.n[2] * 0.045 }); })),
    ],
  };

  // ---- cabeça pequena: uma cúpula com visor
  const cupula = uniao(0.04, volta([0, 0, 0], [[0.27, 0.0], [0.29, 0.14], [0.25, 0.28], [0.14, 0.36], [0.02, 0.38]], { quina: 0.04 }));
  const visor = (x, y, z) => Math.max(Math.pow(Math.abs(z / 0.24), 4) + Math.pow(Math.abs((y - 0.19) / 0.11), 4) - 1, -x);
  const cabeca = {
    y: 1.15,
    s: [
      malha(cupula, ferro2, { h: 0.046, tintas: [[visor, tela]] }),
      ...[-1, 1].map((l) => peca(tubo(0.085, 0.085, 0.09, 12), latao, { y: 0.16, z: 0.33 * l, rx: Math.PI / 2 })),
      // bigode de latão
      ...[-1, 1].map((l) => fio([frente(cupula, 0.01 * l, 0.055, 0.035).p, frente(cupula, 0.12 * l, 0.025, 0.05).p, frente(cupula, 0.22 * l, 0.035, 0.045).p, frente(cupula, 0.27 * l, 0.1, 0.03).p], [0.05, 0.062, 0.035, 0.014], latao, { n: 12 })),
      peca(tubo(0.022, 0.022, 0.14, 6), ferro, { y: 0.47 }),
      peca(bola(0.065, 10), brasa, { y: 0.56 }),
    ],
    // olhos em arco: está sempre sorrindo
    e: [-1, 1].map((l) => risco(cupula, [-1, -0.5, 0, 0.5, 1].map((u) => [0.11 * l + u * 0.062, 0.175 + (1 - u * u) * 0.062]), [0.014, 0.026, 0.028, 0.026, 0.014], luz, 0.014, { n: 10 })),
  };

  // ---- braços: pistão fino, antebraço de caldeira e punho de ferro
  const braco = () => ({
    s: [
      malha(osso([0, 0, 0], [0, -0.34, 0], 0.11, 0.1), ferro, { h: 0.045 }),
      peca(new THREE.SphereGeometry(0.23, 16, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), latao, { y: 0.0 }),
      peca(new THREE.TorusGeometry(0.215, 0.028, 6, 20), escura(latao, 0.2), { y: -0.07, rx: Math.PI / 2 }),
    ],
    e: [],
  });
  const manopla = volta([0, 0, 0], [[0.2, -0.38], [0.27, -0.34], [0.25, -0.14], [0.15, 0.0], [0.08, 0.03]], { quina: 0.03 });
  const antebraco = (l, giro) => ({
    s: [
      malha(esfera([0, 0, 0], 0.125), ferro2, { h: 0.04 }),
      malha(em(manopla, [0, -0.06, 0]), c, { h: 0.055, tintas: [[(x, y) => y + 0.39, latao]] }),
      peca(tubo(0.19, 0.17, 0.09, 16), ferro, { y: -0.48 }),
      mao(-0.65, 1.55, ferro2, giro, { h: 0.053 }),
    ],
    e: [-1, 1].map((k) => peca(bola(0.032, 6), latao, { x: 0.27, y: -0.33, z: k * 0.08 })),
  });

  // ---- pernas curtas e pés largos
  const coxa = () => ({ s: [malha(osso([0, 0, 0], [0, -0.27, 0], 0.13, 0.12), ferro, { h: 0.05 })], e: [] });
  const pe = uniao(0.05,
    volta([0, 0, 0], [[0.15, -0.3], [0.17, -0.14], [0.14, -0.04]], { quina: 0.03 }),
    caixa([0.07, -0.265, 0], [0.29, 0.095, 0.23], 0.075));
  const canela = () => ({ s: [malha(esfera([0, 0, 0], 0.13), ferro2, { h: 0.045 }), malha(pe, c, { h: 0.05, tintas: [[(x, y) => y + 0.285, ferro], [(x, y) => y + 0.08, latao, 0.03]] })], e: [] });

  // ---- martelo: uma bigorna num cabo
  const cabecaM = placa([[-0.5, 0.2], [-0.27, 0.23], [0.34, 0.23], [0.34, 0.06], [0.19, 0.03], [0.13, -0.08], [0.24, -0.19], [0.24, -0.23], [-0.24, -0.23], [-0.24, -0.19], [-0.13, -0.08], [-0.19, 0.03], [-0.29, 0.08]], 0.34, 0.045);
  const martelo = [
    peca(tubo(0.075, 0.085, 1.42, 10), '#8a5232', { y: 0.34 }),
    peca(tubo(0.11, 0.11, 0.09, 12), latao, { y: -0.39 }),
    peca(tubo(0.12, 0.12, 0.12, 12), latao, { y: 0.86 }),
    peca(cabecaM.clone(), ferro2, { y: 1.14 }),
    peca(new THREE.BoxGeometry(0.62, 0.05, 0.36), '#b9c0e6', { x: 0.035, y: 1.37 }),
    peca(new THREE.BoxGeometry(0.2, 0.09, 0.37), latao, { y: 1.06 }),
  ];

  const fumaca = [[0, 0, 0, 0.1], [-0.05, 0.19, 0.03, 0.075], [0.02, 0.34, -0.02, 0.05]].map(([x, y, z, r]) => peca(new THREE.IcosahedronGeometry(r, 1), '#c3c9e0', { x, y, z }));
  return {
    tamanho: 1.36, altura: 3.55,
    quadril: 0.63, coxa: 0.27, passada: 0.3, balanco: 0.5,
    tronco, cabeca,
    ombro: [0.86, 0.77], umero: 0.34, mao: 0.65, braco, antebraco, perna: { coxa, canela },
    punhoLivre: 1.4,
    arma: { lado: 1, punho: -0.75, tomba: 0.12, s: martelo, e: [] },
    extras: [{ pai: 'tronco', onde: [-0.66, 1.55, -0.26], s: fumaca, semTraco: true, anda: (no, t) => { const k = (t * 0.7) % 1; no.position.y = 1.52 + k * 0.45; no.position.x = -0.66 - k * 0.16; no.scale.setScalar(0.45 + Math.sin(k * Math.PI) * 0.65); } }],
    descanso: { d: { z: -0.05, x: 0.42, c: 1.3 }, e: { z: 0.08, x: 0.34, c: 0.4 } },
    dur: 0.55,
    golpe: [
      [0.34, { bz: 2.4, bc: -0.1, bx: -0.55, aw: -1.2, ez: 1.6, ec: 0.6, tz: 0.24, dy: 0.08 }],
      [0.54, { bz: 0.85, bc: -1.05, aw: -2.3, ez: 0.2, ec: 0.2, tz: -0.38, dx: 0.25, dy: -0.06 }],
      [0.78, { bz: 0.8, bc: -1.02, aw: -2.3, ez: 0.1, ec: 0.2, tz: -0.34, dx: 0.22, dy: -0.05 }],
    ],
    conjura: [
      [0.3, { bz: 2.5, bc: -0.8, bx: -0.6, aw: -2.1, ez: 2.3, ec: 0.3, ex: -0.3, tz: 0.18, hz: 0.2 }],
      [0.75, { bz: 2.65, bc: -0.9, bx: -0.65, aw: -2.15, ez: 2.5, ec: 0.3, ex: -0.4, tz: 0.14, hz: 0.15 }],
    ],
  };
}
