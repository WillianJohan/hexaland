// Bravo: guerreiro parrudo. Peito largo e cintura fina, topete ruivo, manoplas grandes, uma ombreira só e o espadão.
import { THREE, bola, peca, placa, torno, tubo } from '../base.js';
import { assentar, caixa, cinta, corrente, corte, em, frente, malha, osso, ovo, uniao, volta, bola as esfera } from './formas.js';
import { ACO, ACO2, COURO, NOITE, OURO, clara, escura, mao, olhos, sorriso } from './comum.js';

export default function bravo(c) {
  const pele = '#f4b487';
  const pelo = '#d14a1c';
  const bota = '#8a5232';

  const torso = uniao(0.2,
    ovo([0.02, 0.52, 0], [0.4, 0.35, 0.54]),
    ovo([0.0, 0.23, 0], [0.29, 0.25, 0.36]),
    ovo([0.0, 0.0, 0], [0.31, 0.19, 0.4]),
    ovo([-0.02, 0.73, 0], [0.28, 0.17, 0.44]));
  const hex = (r, x, cor) => new THREE.CylinderGeometry(r, r, 0.05, 6).rotateZ(Math.PI / 2).rotateX(Math.PI / 6).translate(x, 0, 0);
  const emblema = frente(torso, 0, 0.52, 0.012);
  const fivela = frente(torso, 0, 0.14, 0.055);
  const tronco = {
    s: [
      malha(torso, c, { h: 0.065, tintas: [[(x, y) => y - 0.13, NOITE]] }),
      cinta(torso, 0.14, 0.13, 0.04, COURO),
      assentar(peca(placa([[-0.11, -0.08], [0.11, -0.08], [0.11, 0.08], [-0.11, 0.08]], 0.05, 0.015), OURO, { ry: Math.PI / 2 }), fivela),
      // gola grossa
      peca(new THREE.TorusGeometry(0.23, 0.085, 8, 18), ACO, { x: 0.0, y: 0.85, rx: Math.PI / 2 }),
    ],
    e: [
      assentar(peca(hex(0.135, 0), OURO), emblema),
      assentar(peca(hex(0.085, 0.022), clara(c, 0.7)), emblema),
      cinta(torso, 0.19 - 0.145, 0.03, 0.01, escura(NOITE, 0.4)),
    ],
  };

  // ---- cabeça
  const cranio = uniao(0.16,
    ovo([0, 0.47, 0], [0.43, 0.43, 0.45]),
    caixa([0.1, 0.25, 0], [0.31, 0.2, 0.36], 0.17),
    ovo([0.42, 0.39, 0], [0.11, 0.09, 0.095]));
  const orelha = (l) => corte(0.03, ovo([-0.03, 0.42, 0.45 * l], [0.1, 0.13, 0.07]), esfera([0.0, 0.42, 0.53 * l], 0.065));
  // cabelo: calota aberta na cara, costeletas e o topete em três mechas que sobem e tombam para a frente
  const calota = corte(0.05,
    uniao(0.08, ovo([-0.04, 0.55, 0], [0.47, 0.42, 0.49]), ovo([-0.16, 0.42, 0], [0.34, 0.3, 0.44])),
    uniao(0.12, ovo([0.42, 0.34, 0], [0.34, 0.45, 0.385]), caixa([0.2, 0.0, 0], [0.5, 0.2, 0.6], 0.1)));
  const topete = uniao(0.05,
    calota,
    corrente([[0.14, 0.86, 0.0, 0.2], [0.33, 1.04, 0.02, 0.18], [0.52, 1.06, 0.06, 0.09], [0.59, 0.98, 0.09, 0.025]]),
    corrente([[0.0, 0.9, 0.17, 0.17], [0.14, 1.11, 0.19, 0.13], [0.33, 1.17, 0.2, 0.03]]),
    corrente([[0.02, 0.87, -0.19, 0.17], [0.18, 1.02, -0.25, 0.12], [0.34, 1.03, -0.3, 0.025]]),
    corrente([[-0.16, 0.9, 0.0, 0.17], [-0.18, 1.08, -0.04, 0.09], [-0.08, 1.17, -0.06, 0.02]]));
  const rosto = cranio;
  const cabeca = {
    y: 0.86,
    s: [
      malha(cranio, pele, { h: 0.055 }),
      ...[-1, 1].map((l) => malha(orelha(l), pele, { h: 0.035 })),
      malha(topete, pelo, { h: 0.045 }),
    ],
    e: [
      ...olhos(rosto, { y: 0.49, z: 0.165, rz: 0.098, ry: 0.108, iris: '#2f9e5a', palpebra: 0.16, incl: 0.28, sobrancelha: escura(pelo, 0.2), sy: 0.135, sincl: 0.42, grossa: 0.04 }),
      ...sorriso(rosto, { y: 0.245, z: 0.025, larg: 0.17, alto: 0.115, torto: 0.03 }),
    ],
  };

  // ---- braços
  const ombreira = corte(0.015, ovo([0, 0.02, 0.05], [0.27, 0.24, 0.27]), caixa([0, -0.27, 0], [0.5, 0.2, 0.5], 0.02));
  const braco = (l) => {
    const superior = uniao(0.06, osso([0, 0, 0], [0, -0.33, 0], 0.17, 0.135), ovo([0, -0.14, 0.015], [0.165, 0.18, 0.165]));
    const s = [malha(superior, pele, { h: 0.045, tintas: [[(x, y) => -y - 0.15, c]] })];
    if (l > 0) {
      s.push(malha(ombreira, ACO, { h: 0.045, tintas: [[(x, y) => y - 0.015, OURO]] }));
      s.push(peca(torno([[0.085, 0], [0.07, 0.08], [0.02, 0.19], [0, 0.2]], 10), OURO, { y: 0.23, z: 0.1, rx: 0.4 }));
    }
    return { s, e: [] };
  };
  const manopla = volta([0, 0, 0], [[0.13, -0.33], [0.175, -0.3], [0.215, -0.1], [0.2, -0.03], [0.1, 0.0]], { quina: 0.02 });
  const antebraco = (l, punhoGiro) => ({
    s: [
      malha(uniao(0.05, esfera([0, 0, 0], 0.135), osso([0, 0, 0], [0, -0.2, 0], 0.135, 0.14)), pele, { h: 0.04 }),
      malha(em(manopla, [0, -0.07, 0]), ACO, { h: 0.045, tintas: [[(x, y) => -y - 0.145, COURO], [(x, y) => y + 0.33, ACO2]] }),
      mao(-0.47, 1.3, '#a4673f', punhoGiro),
    ],
    e: [peca(bola(0.045, 8), OURO, { x: 0.205, y: -0.25 })],
  });

  // ---- pernas
  const coxa = () => ({ s: [malha(osso([0, 0, 0], [0.01, -0.32, 0], 0.19, 0.145), NOITE, { h: 0.055 })], e: [] });
  const forma = uniao(0.07,
    osso([0, 0, 0], [0, -0.12, 0], 0.145, 0.16),
    volta([0, 0, 0], [[0.165, -0.34], [0.18, -0.2], [0.215, -0.1], [0.19, -0.07]], { quina: 0.015 }),
    caixa([0.09, -0.29, 0], [0.26, 0.09, 0.2], 0.085));
  const bt = corte(0.008, forma, caixa([0, -0.48, 0], [0.6, 0.1, 0.4], 0.005));
  const canela = () => ({
    s: [malha(bt, bota, { h: 0.045, tintas: [[(x, y) => -y - 0.07, NOITE], [(x, y) => y + 0.15, clara(bota, 0.25), 0.04], [(x, y) => Math.max(0.23 - x, y + 0.25), ACO2], [(x, y) => y + 0.335, escura(bota, 0.6)]] })],
    e: [],
  });

  // ---- espadão: o cabo sobe pelo eixo y, a mão fica na origem
  const lamina = [
    peca(placa([[-0.15, 0.32], [0.15, 0.32], [0.2, 1.42], [0, 1.82], [-0.2, 1.42]], 0.13, 0.05), ACO),
    peca(placa([[-0.045, 0.36], [0.045, 0.36], [0.04, 1.36], [0, 1.48], [-0.04, 1.36]], 0.15, 0.012), ACO2),
    peca(placa([[-0.4, 0.34], [-0.3, 0.19], [0.3, 0.19], [0.4, 0.34], [0.2, 0.33], [-0.2, 0.33]], 0.18, 0.045), OURO),
    peca(bola(0.085, 10), c, { y: 0.26, sz: 1.25 }),
    peca(tubo(0.07, 0.07, 0.56, 10), COURO, { y: -0.04 }),
    ...[-0.19, 0.19].map((y) => peca(tubo(0.082, 0.082, 0.04, 10), OURO, { y })),
    peca(bola(0.115, 10), OURO, { y: -0.36 }),
  ].map((g) => g.rotateY(Math.PI / 2 - 0.75).scale(1.14, 1.14, 1.14));

  return {
    tamanho: 1.1, altura: 3.2,
    quadril: 0.7, coxa: 0.32, passada: 0.2,
    tronco, cabeca,
    ombro: [0.66, 0.57], umero: 0.33, mao: 0.47, braco, antebraco, perna: { coxa, canela },
    arma: { lado: 1, punho: -0.75, tomba: 0.14, s: lamina, e: [] },
    descanso: { d: { z: 0.05, x: 0.42, c: 1.3 }, e: { z: 0.12, x: 0.24, c: 0.55 } },
    dur: 0.42,
    golpe: [
      [0.28, { bz: 2.3, bc: -0.3, bx: -0.85, aw: -1.1, ty: -0.5, tz: 0.18, ez: -0.3, ex: 0.3 }],
      [0.55, { bz: 0.8, bc: -1.0, bx: -0.05, aw: -2.1, ty: 0.55, tz: -0.3, ez: -0.5, dx: 0.25 }],
      [0.75, { bz: 0.6, bc: -0.95, aw: -2.2, ty: 0.6, tz: -0.26, ez: -0.4, dx: 0.2 }],
    ],
    conjura: [
      [0.3, { bz: 2.6, bc: -0.9, bx: -0.75, aw: -2.3, ez: 1.6, ec: 0.6, ex: 0.1, tz: 0.14 }],
      [0.75, { bz: 2.7, bc: -1.0, bx: -0.8, aw: -2.35, ez: 1.8, ec: 0.7, ex: 0.35, tz: 0.1 }],
    ],
  };
}
