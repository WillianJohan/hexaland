// O que todo herói tem: cores, olhos, boca, mãos.
import { THREE, bola, peca, torno } from '../base.js';
import { adesivo, corrente, disco, em, frente, malha, ovo, risco, tom, uniao } from './formas.js';

export const OURO = '#ffc531';
export const ACO = '#d3def5';
export const ACO2 = '#8f9fc4';
export const NOITE = '#2b2f5e';
export const COURO = '#7b4a2c';
export const BRANCO = '#ffffff';
export const PUPILA = '#1d1230';
export const clara = (cor, k = 0.3) => `#${new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), k).getHexString()}`;
export const escura = (cor, k = 0.35) => `#${new THREE.Color(cor).lerp(new THREE.Color('#1a1038'), k).getHexString()}`;

// Olhos colados no rosto. A pálpebra corta o branco numa linha; inclinada para o nariz dá cara de bravo, para fora de
// manso. A sobrancelha é um risco grosso.
export function olhos(rosto, { y, z, rz = 0.1, ry = 0.13, iris, lapis = PUPILA, palpebra = 0.25, incl = 0.2, sobrancelha = null, sy = ry + 0.06, sincl = incl, grossa = 0.04, cilio = 0.022 }) {
  const g = [];
  for (const l of [-1, 1]) {
    const c = z * l;
    const teto = (w) => y + ry * (1 - 2 * palpebra) + incl * (w - c) * l;
    const ic = c - rz * 0.1 * l;
    const iy = y - ry * 0.12;
    g.push(disco(rosto, c, y, rz, ry, BRANCO, 0.012, { teto, n: 12, m: 3 }));
    g.push(disco(rosto, ic, iy, rz * 0.68, ry * 0.7, iris, 0.019, { teto }));
    g.push(disco(rosto, ic, iy, rz * 0.4, ry * 0.43, PUPILA, 0.025, { teto }));
    g.push(disco(rosto, ic + rz * 0.24, iy + ry * 0.2, rz * 0.18, ry * 0.15, tom(BRANCO, 1.3), 0.031, { n: 6, m: 1 }));
    // a linha da pálpebra vai até onde ela encontra a beira do olho
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const w = c - rz * 1.04 + (rz * 2.08 * i) / 24;
      const meia = ry * Math.sqrt(Math.max(0, 1 - ((w - c) / (rz * 1.05)) ** 2));
      const t = teto(w);
      if (t >= y - meia) pts.push([w, Math.min(t, y + meia)]);
    }
    const passo = pts.filter((_, i) => i % 4 === 0 || i === pts.length - 1);
    g.push(risco(rosto, passo, (t) => cilio * (0.45 + 0.8 * Math.sin(t * Math.PI) ** 0.5), lapis, 0.02));
    if (sobrancelha) {
      const linha = [-1, -0.33, 0.33, 1].map((u) => [c + u * rz * 1.05 * l, y + sy + sincl * u * rz + (1 - u * u) * 0.018]);
      g.push(risco(rosto, linha, [grossa * 0.8, grossa * 1.1, grossa * 0.85, grossa * 0.35], sobrancelha, 0.025));
    }
  }
  return g;
}

// boca aberta em meia-lua, com a fileira de dentes em cima; `torto` levanta um canto
export function sorriso(rosto, { y, z = 0, larg = 0.14, alto = 0.09, torto = 0, dentes = true, lingua = null }) {
  const u = (w) => (w - z) / larg;
  const cima = (w) => y + torto * u(w) + 0.035 * u(w) ** 2;
  const baixo = (w) => cima(w) - alto * Math.sqrt(Math.max(0, 1 - u(w) ** 2));
  const g = [adesivo(rosto, z - larg, z + larg, baixo, cima, '#5a1a30', 0.012, { n: 12 })];
  if (dentes) g.push(adesivo(rosto, z - larg * 0.82, z + larg * 0.82, (w) => Math.max(baixo(w), cima(w) - alto * 0.34), (w) => cima(w) - 0.006, BRANCO, 0.018, { m: 2 }));
  if (lingua) g.push(adesivo(rosto, z - larg * 0.55, z + larg * 0.55, baixo, (w) => Math.min(cima(w) - alto * 0.5, baixo(w) + alto * 0.35 * Math.sqrt(Math.max(0, 1 - (u(w) / 0.55) ** 2))), lingua, 0.02, { m: 2 }));
  const borda = [-1, -0.5, 0, 0.5, 1].map((k) => [z + k * larg, cima(z + k * larg)]);
  g.push(risco(rosto, borda, [0.008, 0.016, 0.018, 0.016, 0.008], '#7a2a38', 0.016));
  return g;
}

// bochecha corada
export const corado = (rosto, y, z, cor, r = 0.07) => [-1, 1].map((l) => disco(rosto, z * l, y, r, r * 0.6, cor, 0.008, { m: 2, n: 10 }));

// Punho fechado em volta de um cabo: o antebraço vem de +y, o cabo passa pelo centro ao longo de x, os dedos dão a volta
// por baixo e o polegar fecha por dentro (-z). `giro` roda o punho junto com a arma.
export function punho(y, s, giro = 0) {
  const P = (p) => [p[0] * s, p[1] * s, p[2] * s];
  const dedo = (x, r) => corrente([[...P([x, 0.07, 0.1]), r * s], [...P([x, -0.06, 0.125]), r * s], [...P([x, -0.125, 0.02]), r * s], [...P([x, -0.085, -0.085]), r * 0.92 * s], [...P([x, -0.01, -0.105]), r * 0.85 * s]], 0.01 * s);
  const palma = ovo(P([-0.005, 0.075, 0.02]), P([0.155, 0.1, 0.12]));
  const polegar = corrente([[...P([0.02, 0.13, -0.03]), 0.075 * s], [...P([0.11, 0.08, -0.115]), 0.062 * s], [...P([0.135, -0.02, -0.12]), 0.053 * s]], 0.02 * s);
  return em(uniao(0.016 * s, palma, dedo(-0.093, 0.052), dedo(0, 0.056), dedo(0.092, 0.05), polegar), [0, y, 0], [0, 0, giro]);
}
export const mao = (y, s, cor, giro = 0, op = {}) => malha(punho(y, s, giro), cor, { h: 0.03 * s, ...op });

// gota: mecha de chama
export const gota = (r, h) => torno([[0, -r], [r * 0.75, -r * 0.6], [r, 0], [r * 0.72, h * 0.45], [r * 0.3, h * 0.8], [0, h]], 10);
export const rebite = (rosto, z, y, r, cor, alto = 0) => peca(bola(r, 8), cor, (([x, yy, zz]) => ({ x, y: yy, z: zz }))(frente(rosto, z, y, alto).p));
