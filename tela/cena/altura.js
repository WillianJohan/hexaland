// A altura do chão na tela. As regras só conhecem o degrau de cada tile; aqui ele vira altura, com uma rampa curta na
// divisa para quem anda não dar tranco.
import { LAGO } from '../../nucleo/mapa.js';

export const DEGRAU = 1.05;
export const AGUA = -0.55;
const RAMPA = 0.75;

export function criarAltura({ grade, tiles, niveis }) {
  const doTile = (i) => (i < 0 ? 0 : tiles[i] === LAGO ? AGUA : niveis[i] * DEGRAU);
  return {
    doTile,
    em(x, z) {
      const i = grade.em(x, z);
      if (i < 0) return 0;
      const h = doTile(i);
      const d0 = Math.hypot(x - grade.X[i], z - grade.Z[i]);
      let perto = 99;
      let vizinha = h;
      for (const v of grade.vizinhos[i]) {
        if (v < 0) continue;
        const d = Math.hypot(x - grade.X[v], z - grade.Z[v]);
        if (d < perto) { perto = d; vizinha = doTile(v); }
      }
      if (vizinha === h) return h;
      const k = Math.min(1, 0.5 + (perto - d0) / (2 * RAMPA));
      return vizinha + (h - vizinha) * k * k * (3 - 2 * k) * 1;
    },
  };
}
