// O mapinha: respeita a névoa (cinza no que já se viu, nuvem no que não).
import { ARVORE, PEDRA, TERRA } from '../../nucleo/mapa.js';
import { CORES } from '../../nucleo/dados.js';

export function criarMinimapa(canvas, mapa, aoTocar) {
  const g = canvas.getContext('2d');
  const { grade, tiles } = mapa;
  const lado = 260;
  canvas.width = canvas.height = lado;
  const k = lado / (grade.R * 2 + 1.6) / 3.47;
  const px = (x) => lado / 2 + x * k;
  const t = 3.47 * k;
  const tocar = (e) => { const r = canvas.getBoundingClientRect(); aoTocar(((e.clientX - r.left) / r.width - 0.5) * lado / k, ((e.clientY - r.top) / r.height - 0.5) * lado / k); };
  canvas.onpointerdown = (e) => { e.stopPropagation(); canvas.setPointerCapture(e.pointerId); tocar(e); };
  canvas.onpointermove = (e) => { if (e.buttons) tocar(e); };
  return {
    pintar(partida, eu, foco) {
      const v = partida.vista;
      const explorado = partida.explorado();
      g.clearRect(0, 0, lado, lado);
      for (const i of grade.validos) {
        const x = px(grade.X[i]);
        const y = px(grade.Z[i]);
        const claro = v.visivel[i];
        if (!explorado[i]) g.fillStyle = '#dcebfa';
        else {
          const d = partida.donoDoTile(i);
          g.fillStyle = tiles[i] === ARVORE ? (claro ? '#3fae3f' : '#6d7f78') : tiles[i] === PEDRA ? (claro ? '#a9b4c6' : '#8a8fa0') : tiles[i] === TERRA ? (claro ? '#d9a066' : '#8f8a88') : claro ? '#8fd94f' : '#8a9a8c';
          if (d) { g.fillRect(x - t / 2, y - t / 2, t + 0.6, t + 0.6); g.globalAlpha = 0.55; g.fillStyle = CORES[d - 1]; }
        }
        g.fillRect(x - t / 2, y - t / 2, t + 0.6, t + 0.6);
        g.globalAlpha = 1;
      }
      const ponto = (x, y, r, cor, borda = '#2a1a3a') => { g.beginPath(); g.arc(px(x), px(y), r, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 2.5; g.strokeStyle = borda; g.stroke(); };
      for (const [i, c] of v.predios) if (c.tipo !== 'nexo') { g.fillStyle = '#2a1a3a'; g.fillRect(px(grade.X[i]) - 4, px(grade.Z[i]) - 4, 8, 8); g.fillStyle = CORES[c.dono - 1]; g.fillRect(px(grade.X[i]) - 2.5, px(grade.Z[i]) - 2.5, 5, 5); }
      for (const [, , dono, x, z] of v.u) { g.fillStyle = CORES[dono - 1]; g.fillRect(px(x) - 2, px(z) - 2, 4, 4); }
      for (let n = mapa.nexos; n < mapa.bases.length; n++) { const i = mapa.bases[n]; if (!explorado[i]) continue; const b = v.bandeiras.get(n - mapa.nexos); ponto(grade.X[i], grade.Z[i], 6, b?.dono ? CORES[b.dono - 1] : '#ffffff'); }
      for (const [i, c] of v.predios) if (c.tipo === 'nexo') ponto(grade.X[i], grade.Z[i], 11, CORES[c.dono - 1], '#ffffff');
      for (const [, dono, x, z] of v.h) ponto(x, z, dono === eu ? 8 : 7, CORES[dono - 1], dono === eu ? '#ffffff' : '#2a1a3a');
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(px(foco.x) - 30, px(foco.z) - 24, 60, 48);
    },
  };
}
