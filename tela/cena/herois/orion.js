// Orion: mago que flutua, sem pernas. Capuz fundo com um rosto escuro e dois olhos acesos; um cristal gira em volta.
import { THREE, bola, peca, placa, tubo } from '../base.js';
import { assentar, cinta, corrente, corte, disco, em, frente, malha, osso, ovo, raio, tom, uniao, volta } from './formas.js';
import { BRANCO, OURO, escura, mao } from './comum.js';

export default function orion(c) {
  const vazio = '#241c4a';
  const aceso = tom('#8ff6ff', 1.45);
  const cristal = tom('#6fe9ff', 1.25);
  const luva = '#f4f1ff';
  const estrela = (r) => placa(Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + Math.PI / 2; const q = k % 2 ? r * 0.36 : r * (k % 4 ? 0.7 : 1); return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.04, 0.012).rotateY(Math.PI / 2);

  // ---- manto: sino aberto embaixo, a barra recortada em bicos
  const sino = volta([0, 0, 0], [[0.04, -0.66], [0.3, -0.56], [0.52, -0.38], [0.45, -0.18], [0.31, 0.12], [0.29, 0.36], [0.33, 0.56], [0.2, 0.74], [0.1, 0.76]], { sz: 1.08, quina: 0.03 });
  const barra = (x, y, z) => { const a = Math.atan2(z, x); return y - (-0.33 + 0.045 * Math.cos(a * 8)); };
  const ombros = volta([0, 0, 0], [[0.56, 0.42], [0.53, 0.5], [0.36, 0.69], [0.2, 0.79], [0.1, 0.8]], { sx: 0.86, sz: 1.04, quina: 0.03 });
  const broche = frente(ombros, 0, 0.57, 0.03);
  const tronco = {
    s: [
      malha(sino, c, { h: 0.05, tintas: [[barra, escura(c, 0.5)], [(x, y, z) => barra(x, y, z) - 0.05, OURO, 0.048], [(x, y, z) => Math.max(Math.abs(z) - 0.07, -x, y - 0.1, -0.24 - y), '#f3e2b8']] }),
      malha(ombros, escura(c, 0.3), { h: 0.05, tintas: [[(x, y) => y - 0.485, OURO]] }),
      cinta(sino, 0.14, 0.12, 0.035, '#5b3a8f'),
      assentar(peca(estrela(0.13), OURO), broche),
      assentar(peca(new THREE.OctahedronGeometry(0.055), cristal, { x: 0.035, sx: 0.6 }), broche),
      assentar(peca(estrela(0.085), OURO), frente(sino, 0, 0.14, 0.05)),
    ],
    e: [],
  };

  // ---- capuz: casca oca com a boca aberta para a frente e a ponta caindo para trás
  const fora = uniao(0.14,
    ovo([-0.02, 0.45, 0], [0.55, 0.55, 0.55]),
    corrente([[-0.14, 0.82, 0, 0.3], [-0.42, 1.04, 0, 0.17], [-0.68, 1.07, 0, 0.085], [-0.86, 0.95, 0, 0.022]], 0.05));
  const boca = ovo([0.55, 0.4, 0], [0.5, 0.4, 0.385]);
  const capuz = corte(0.035, corte(0.02, fora, ovo([0.02, 0.43, 0], [0.43, 0.43, 0.43])), boca);
  const cara = ovo([0.0, 0.42, 0], [0.4, 0.41, 0.41]);
  const olho = [-1, 1].flatMap((l) => {
    const z = 0.155 * l;
    const teto = (w) => 0.515 + (w - z) * l * 0.55;
    return [
      disco(cara, z, 0.45, 0.095, 0.125, aceso, 0.012, { teto, n: 14, m: 3 }),
      disco(cara, z - 0.012 * l, 0.435, 0.05, 0.068, tom(BRANCO, 1.7), 0.02, { teto }),
    ];
  });
  const cabeca = {
    y: 0.72,
    s: [
      malha(cara, vazio, { h: 0.065 }),
      malha(capuz, c, {
        h: 0.043,
        tintas: [
          [(x, y, z) => Math.hypot(x - 0.02, y - 0.43, z) - 0.47, escura(c, 0.55)],
          [(x, y, z) => Math.max(boca.d(x, y, z) - 0.075, -x), OURO],
        ],
      }),
      ...[-1, 1].map((l) => assentar(peca(estrela(0.09), OURO), (([p, n]) => ({ p, n }))((() => { const r = raio(fora, [0.0, 0.62, l * 2], [0, 0, -l]); return [r.p, r.n]; })()))),
      peca(new THREE.OctahedronGeometry(0.085), OURO, { x: -0.87, y: 0.87, sy: 1.4 }),
    ],
    e: [...olho],
  };

  // ---- mangas em boca de sino e luvas brancas
  const braco = () => ({ s: [malha(osso([0, 0, 0], [0, -0.28, 0], 0.13, 0.12), c, { h: 0.045 })], e: [] });
  const manga = corte(0.012, volta([0, 0, 0], [[0.215, -0.27], [0.2, -0.2], [0.13, -0.02], [0.08, 0.06]], { quina: 0.025 }), volta([0, 0, 0], [[0.165, -0.45], [0.15, -0.24], [0.02, -0.17]]));
  const antebraco = (l, giro) => ({
    s: [
      malha(manga, c, { h: 0.04, tintas: [[(x, y) => y + 0.23, OURO], [(x, y, z) => Math.max(Math.hypot(x, z) - 0.175, y + 0.15), escura(c, 0.55)]] }),
      malha(osso([0, -0.1, 0], [0, -0.33, 0], 0.085, 0.08), escura(c, 0.55), { h: 0.04 }),
      mao(-0.4, 1.05, luva, giro),
    ],
    e: [],
  });

  // ---- cajado com lua e cristal
  const lua = placa(Array.from({ length: 24 }, (_, k) => {
    const dentro = k >= 12;
    const u = dentro ? (23 - k) / 11 : k / 11;
    const a = -Math.PI / 2 - 2.55 + u * 5.1;
    const r = dentro ? 0.3 - 0.06 * Math.sin(u * Math.PI) : 0.33;
    return [Math.cos(a) * r, Math.sin(a) * r + (dentro ? 0.09 * Math.sin(u * Math.PI) : 0)];
  }), 0.1, 0.028).rotateY(Math.PI / 2 - 0.5);
  const cajado = [
    peca(tubo(0.052, 0.066, 1.62, 9), '#7a55ab', { y: 0.1 }),
    ...[-0.71, -0.16, 0.2, 0.88].map((y) => peca(tubo(0.082, 0.082, 0.07, 10), OURO, { y })),
    peca(new THREE.ConeGeometry(0.075, 0.16, 8), OURO, { y: -0.82, rx: Math.PI }),
    peca(lua, OURO, { y: 1.22 }),
  ];

  const gema = (r) => new THREE.OctahedronGeometry(r);
  return {
    tamanho: 1.12, altura: 3.3, flutua: true,
    quadril: 0.86, passada: 0,
    tronco, cabeca,
    ombro: [0.56, 0.37], umero: 0.28, mao: 0.4, braco, antebraco,
    arma: { lado: 1, punho: -1.05, tomba: 0.1, s: cajado, e: [] },
    extras: [
      { pai: 'arma', onde: [0, 1.25, 0], s: [peca(gema(0.15), cristal, { sy: 1.45 }), peca(gema(0.065), tom(BRANCO, 1.5), { x: 0.075, y: 0.07, z: 0.075 })], traco: 0.022, anda: (no, t) => { no.rotation.y = t * 1.8; no.position.y = 1.25 + Math.sin(t * 3) * 0.035; } },
      { pai: 'corpo', s: [peca(gema(0.15), cristal, { x: 0.93, y: 0.72, sy: 1.45 }), peca(gema(0.085), tom('#ffa8ec', 1.2), { x: -0.55, y: 1.0, z: 0.75, sy: 1.4 }), peca(gema(0.07), tom(OURO, 1.2), { x: -0.5, y: 0.45, z: -0.78, sy: 1.4 })], traco: 0.022, anda: (no, t) => { no.rotation.y = t * 1.4; no.position.y = Math.sin(t * 2) * 0.09; } },
    ],
    descanso: { d: { z: 0.1, x: 0.7, c: 0.85 }, e: { z: 0.05, x: 0.5, c: 0.65 } },
    dur: 0.42,
    golpe: [
      [0.3, { bz: 0.3, bc: 0.7, aw: 0.55, ez: 0.5, ec: 0.6, tz: 0.16, ty: -0.35 }],
      [0.52, { bz: 1.3, bc: -0.75, aw: -1.1, ez: -0.5, ex: 0.4, tz: -0.28, ty: 0.3, dx: 0.2 }],
      [0.74, { bz: 1.25, bc: -0.7, aw: -1.05, ez: -0.4, ex: 0.3, tz: -0.2, ty: 0.25, dx: 0.14 }],
    ],
    conjura: [
      [0.32, { bz: 2.0, bc: -0.5, bx: 0.25, aw: -1.3, ez: 1.9, ec: 0.1, ex: 0.55, tz: 0.18, dy: 0.3, hz: 0.2 }],
      [0.75, { bz: 2.15, bc: -0.55, bx: 0.3, aw: -1.4, ez: 2.1, ec: 0.1, ex: 0.65, tz: 0.14, dy: 0.34, hz: 0.18 }],
    ],
  };
}
