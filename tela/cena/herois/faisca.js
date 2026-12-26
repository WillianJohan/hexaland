// Faísca: arqueira ágil de pernas compridas. A assinatura é o rabo de cavalo em forma de raio.
import { THREE, bola, peca, placa, tubo } from '../base.js';
import { assentar, cinta, corrente, corte, em, fio, frente, malha, osso, ovo, tom, uniao, volta } from './formas.js';
import { BRANCO, COURO, NOITE, OURO, escura, mao, olhos, sorriso } from './comum.js';

export default function faisca(c) {
  const pele = '#a8643e';
  const pelo = '#ffd622';
  const raioCor = tom('#5fe8ff', 1.35);

  const torso = uniao(0.17,
    ovo([0.01, 0.46, 0], [0.22, 0.22, 0.27]),
    ovo([0, 0.59, 0], [0.17, 0.13, 0.33]),
    ovo([0, 0.21, 0], [0.155, 0.2, 0.19]),
    ovo([0, 0.01, 0], [0.21, 0.16, 0.27]));
  const tronco = {
    s: [
      malha(torso, pele, { h: 0.045, tintas: [[(x, y) => Math.max(0.3 - y, y - 0.64), c], [(x, y) => y - 0.325, BRANCO, 0.025], [(x, y, z) => Math.hypot(x - 0.06, y - 0.72, z) - 0.17, pele], [(x, y) => y - 0.11, NOITE]] }),
      malha(osso([0, 0.56, 0], [0.01, 0.82, 0], 0.095, 0.085), pele, { h: 0.04 }),
      cinta(torso, 0.1, 0.09, 0.03, COURO),
      assentar(peca(bola(0.06, 12), OURO, { sx: 0.45 }), frente(torso, 0, 0.1, 0.035)),
      // aljava
      ...[
        peca(tubo(0.15, 0.12, 0.62, 12), c), peca(tubo(0.166, 0.166, 0.07, 12), OURO, { y: 0.29 }),
        ...[[-0.05, 0.05], [0.05, -0.03], [-0.02, -0.07]].flatMap(([x, z], k) => [peca(tubo(0.016, 0.016, 0.3, 5), '#f0dcae', { x, y: 0.42 + k * 0.03, z }), ...[0, Math.PI / 2].map((ry) => peca(placa([[0, 0.12], [0.065, 0.02], [0.045, -0.09], [0, -0.04], [-0.045, -0.09], [-0.065, 0.02]], 0.018, 0), k ? raioCor : BRANCO, { x, y: 0.6 + k * 0.03, z, ry: ry + 0.4 }))]),
      ].map((g) => g.rotateX(-0.55).rotateZ(0.12).translate(-0.27, 0.43, -0.08)),
    ],
    e: [],
  };

  // ---- cabeça
  const cranio = uniao(0.14, ovo([0, 0.43, 0], [0.4, 0.4, 0.42]), ovo([0.14, 0.25, 0], [0.22, 0.17, 0.24]), ovo([0.39, 0.34, 0], [0.065, 0.055, 0.055]));
  const orelha = (l) => corrente([[-0.03, 0.38, 0.38 * l, 0.085], [-0.07, 0.45, 0.49 * l, 0.05], [-0.13, 0.55, 0.57 * l, 0.012]], 0.04);
  const cabelo = uniao(0.04,
    corte(0.04,
      uniao(0.1, ovo([-0.05, 0.52, 0], [0.45, 0.39, 0.47]), ovo([-0.14, 0.38, 0], [0.33, 0.3, 0.43])),
      uniao(0.14, ovo([0.4, 0.28, 0], [0.33, 0.43, 0.375]), ovo([0.1, 0.0, 0], [0.5, 0.25, 0.6]))),
    // franja em três pontas jogada de lado
    corrente([[0.2, 0.82, -0.12, 0.15], [0.4, 0.78, 0.06, 0.11], [0.45, 0.66, 0.24, 0.05], [0.4, 0.55, 0.34, 0.012]]),
    corrente([[0.14, 0.85, 0.06, 0.13], [0.3, 0.86, 0.24, 0.09], [0.3, 0.74, 0.4, 0.015]]),
    corrente([[0.2, 0.82, -0.12, 0.13], [0.37, 0.73, -0.28, 0.07], [0.36, 0.58, -0.36, 0.012]]),
    ...[-1, 1].map((l) => corrente([[0.08, 0.6, 0.39 * l, 0.085], [0.14, 0.38, 0.41 * l, 0.05], [0.2, 0.2, 0.37 * l, 0.01]])));
  const bochecha = frente(cranio, 0.265, 0.295, 0.012);
  const marca = placa([[0.02, 0.085], [-0.045, -0.005], [-0.005, -0.005], [-0.025, -0.085], [0.045, 0.012], [0.005, 0.012]], 0.016, 0).rotateY(Math.PI / 2);
  const cabeca = {
    y: 0.76,
    s: [
      malha(cranio, pele, { h: 0.05 }),
      ...[-1, 1].map((l) => malha(orelha(l), pele, { h: 0.032 })),
      // a faixa é pintada no próprio cabelo: acompanha cada mecha
      malha(cabelo, pelo, { h: 0.053, tintas: [[(x, y) => y - 0.7 - x * 0.22, c, 0.048]] }),
      ...[-1, 1].map((l) => peca(new THREE.TorusGeometry(0.055, 0.016, 6, 14), OURO, { x: -0.02, y: 0.27, z: 0.42 * l })),
    ],
    e: [
      ...olhos(cranio, { y: 0.43, z: 0.165, rz: 0.1, ry: 0.122, iris: '#ff9a1f', palpebra: 0.14, incl: 0.12, sobrancelha: '#5a2a1c', sy: 0.165, sincl: 0.2, grossa: 0.022, cilio: 0.028 }),
      ...sorriso(cranio, { y: 0.215, z: 0.03, larg: 0.105, alto: 0.07, torto: 0.035 }),
      assentar(peca(marca, raioCor), bochecha),
    ],
  };

  // ---- braços e pernas
  const braco = () => ({ s: [malha(osso([0, 0, 0], [0, -0.3, 0], 0.1, 0.078), pele, { h: 0.038 })], e: [] });
  const luva = volta([0, 0, 0], [[0.075, -0.25], [0.095, -0.22], [0.125, -0.06], [0.115, -0.03], [0.06, 0]], { quina: 0.015 });
  const antebraco = (l, giro) => ({
    s: [
      malha(uniao(0.03, osso([0, 0, 0], [0, -0.22, 0], 0.078, 0.07)), pele, { h: 0.034 }),
      malha(em(luva, [0, -0.08, 0]), NOITE, { h: 0.035, tintas: [[(x, y) => y + 0.135, raioCor, 0.022]] }),
      mao(-0.42, 0.95, escura(c, 0.45), giro),
    ],
    e: [],
  });
  const coxa = () => ({ s: [malha(osso([0, 0, 0], [0, -0.43, 0], 0.145, 0.095), pele, { h: 0.045, tintas: [[(x, y) => -y - 0.14, NOITE], [(x, y) => y + 0.162, OURO, 0.023]] })], e: [] });
  const bota = corte(0.008, uniao(0.06,
    volta([0, 0, 0], [[0.085, -0.45], [0.09, -0.34], [0.14, -0.16], [0.125, -0.13]], { quina: 0.015 }),
    osso([0, -0.4, 0], [0.19, -0.42, 0], 0.11, 0.095)), ovo([0, -0.58, 0], [0.6, 0.1, 0.4]));
  const canela = () => ({
    s: [
      malha(osso([0, 0, 0], [0, -0.3, 0], 0.095, 0.08), pele, { h: 0.042 }),
      malha(bota, c, { h: 0.04, tintas: [[(x, y) => -y - 0.2, BRANCO], [(x, y) => y + 0.44, BRANCO]] }),
    ],
    e: [],
  });

  // ---- arco: o punho na origem, as pontas para trás
  const lamina = (l) => fio([[0, 0.09 * l, 0], [0.11, 0.38 * l, 0], [0.02, 0.68 * l, 0], [-0.2, 0.92 * l, 0], [-0.23, 1.04 * l, 0]], [0.062, 0.072, 0.055, 0.035, 0.026], c, { n: 16, lados: 8 });
  const arco = [
    lamina(1), lamina(-1),
    peca(tubo(0.07, 0.07, 0.24, 10), COURO),
    ...[-1, 1].flatMap((l) => [
      peca(tubo(0.082, 0.082, 0.05, 10), OURO, { y: 0.13 * l }),
      peca(new THREE.OctahedronGeometry(0.085), raioCor, { x: -0.23, y: 1.06 * l, sy: 1.5, sz: 0.7 }),
    ]),
  ];
  const corda = [-1, 1].map((l) => { const g = peca(tubo(0.011, 0.011, 1, 4), '#e8fdff'); const a = new THREE.Vector3(0, 1.04 * l, 0); const b = new THREE.Vector3(-1, 0, 0); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize()), new THREE.Vector3(1, a.distanceTo(b), 1))); return g; });
  const flecha = [
    peca(tubo(0.02, 0.02, 0.9, 6), '#f0dcae', { x: 0.45, rz: Math.PI / 2 }),
    peca(new THREE.ConeGeometry(0.07, 0.18, 8), raioCor, { x: 0.97, rz: -Math.PI / 2 }),
    ...[0, Math.PI / 2].map((rx) => peca(placa([[0, 0], [0.06, 0.075], [0.17, 0.075], [0.12, 0], [0.17, -0.075], [0.06, -0.075]], 0.016, 0), c, { rx })),
  ];

  // ---- rabo de cavalo em raio
  const rabo = placa([[0.06, 0.17], [-0.46, 0.36], [-0.42, 0.14], [-0.98, 0.2], [-0.68, -0.06], [-1.12, -0.42], [-0.5, -0.3], [-0.46, -0.16], [0.02, -0.13]], 0.22, 0.07);

  const puxa = (no, { golpe }) => (golpe < 0.45 ? Math.min(1, golpe / 0.36) : 0);
  return {
    tamanho: 1.16, altura: 3.35,
    quadril: 0.92, coxa: 0.43, passada: 0.15,
    tronco, cabeca,
    ombro: [0.58, 0.36], umero: 0.3, mao: 0.42, braco, antebraco, perna: { coxa, canela },
    arma: { lado: -1, punho: -1.12, tomba: 0.06, s: arco, e: [] },
    extras: [
      { pai: 'cabeca', onde: [-0.43, 0.72, 0], s: [peca(rabo, pelo, { s: 0.88 })], e: [peca(tubo(0.135, 0.135, 0.13, 12), c, { x: -0.02, y: 0.02, rz: Math.PI / 2 - 0.1 })], anda: (no, t, mexe) => { no.rotation.z = Math.sin(t * 5) * (0.07 + mexe * 0.12) - mexe * 0.3; no.rotation.y = Math.sin(t * 3.3) * (0.1 + mexe * 0.14); } },
      { pai: 'arma', onde: [-0.23, 0, 0], s: corda, semTraco: true, anda: (no, t, mexe, e) => { no.scale.x = 0.004 + puxa(no, e) * 0.42; } },
      { pai: 'arma', onde: [-0.23, 0, 0], s: flecha, traco: 0.022, anda: (no, t, mexe, e) => { no.visible = e.golpe < 0.45; no.position.x = -0.23 - puxa(no, e) * 0.42; } },
    ],
    descanso: { d: { z: 0.0, x: 0.3, c: 0.5 }, e: { z: 0.12, x: 0.56, c: 0.72 } },
    dur: 0.46,
    golpe: [
      [0.3, { ez: 1.35, ec: -0.5, ex: -0.1, aw: -0.45, bz: 1.25, bc: 1.2, bx: -0.2, ty: -0.4, tz: 0.06 }],
      [0.44, { ez: 1.4, ec: -0.52, ex: -0.1, aw: -0.45, bz: 1.15, bc: 1.5, bx: -0.2, ty: -0.45, tz: 0.08 }],
      [0.6, { ez: 1.5, ec: -0.55, aw: -0.55, bz: 0.4, bc: 1.4, bx: 0.2, ty: -0.3, tz: 0.14, dx: -0.12 }],
    ],
    conjura: [
      [0.3, { ez: 2.6, ec: -0.8, aw: -0.5, bz: 0.4, bc: 1.2, bx: 0.3, tz: 0.2, dy: 0.12, hz: 0.25 }],
      [0.75, { ez: 2.7, ec: -0.85, aw: -0.55, bz: 0.3, bc: 1.3, bx: 0.3, tz: 0.18, hz: 0.2 }],
    ],
  };
}
