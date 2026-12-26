// O mapinha: respeita a névoa (cinza no que já se viu, nuvem no que não).
import { ARVORE, LAGO, MOITA, PEDRA, ROCHEDO, TERRA } from '../../nucleo/mapa.js';
import { mesmoTime } from '../../nucleo/dados.js';

// [à vista, na lembrança]
const TONS = { [ARVORE]: ['#3fae3f', '#6d7f78'], [PEDRA]: ['#a9b4c6', '#8a8fa0'], [TERRA]: ['#d9a066', '#8f8a88'], [ROCHEDO]: ['#c06a45', '#80655f'], [LAGO]: ['#35b7e8', '#6f93a8'], [MOITA]: ['#5fbf3a', '#768a78'] };
const GRAMA = ['#8fd94f', '#8a9a8c'];
const ALERTA = 5; // segundos piscando

export function criarMinimapa(canvas, { mapa, jogadores, eu }, aoTocar) {
  const g = canvas.getContext('2d');
  const { grade, tiles } = mapa;
  const amigo = (id) => mesmoTime(jogadores, id, eu);
  // borda clara é do seu lado
  const borda = (id) => (id === eu ? '#ffffff' : amigo(id) ? '#8fe3ff' : '#141830');
  const lado = 260;
  canvas.width = canvas.height = lado;
  const k = lado / (grade.R * 2 + 1.6) / 3.47;
  const px = (x) => lado / 2 + x * k;
  const t = 3.47 * k;
  const tocar = (e) => { const r = canvas.getBoundingClientRect(); aoTocar(((e.clientX - r.left) / r.width - 0.5) * lado / k, ((e.clientY - r.top) / r.height - 0.5) * lado / k); };
  canvas.onpointerdown = (e) => { e.stopPropagation(); canvas.setPointerCapture(e.pointerId); tocar(e); };
  canvas.onpointermove = (e) => { if (e.buttons) tocar(e); };
  let alertas = [];
  let agora = 0;
  return {
    alertar(x, z) { alertas.push({ x, z, ate: agora + ALERTA }); },
    pintar(partida, foco, t0) {
      agora = t0;
      alertas = alertas.filter((a) => a.ate > agora);
      const v = partida.vista;
      const explorado = partida.explorado();
      g.clearRect(0, 0, lado, lado);
      for (const i of grade.validos) {
        const x = px(grade.X[i]);
        const y = px(grade.Z[i]);
        const claro = v.visivel[i];
        if (!explorado[i]) g.fillStyle = '#3d4a8c';
        else {
          const d = partida.donoDoTile(i);
          g.fillStyle = (TONS[tiles[i]] ?? GRAMA)[claro ? 0 : 1];
          if (d) { g.fillRect(x - t / 2, y - t / 2, t + 0.6, t + 0.6); g.globalAlpha = 0.55; g.fillStyle = jogadores[d - 1].cor; }
        }
        g.fillRect(x - t / 2, y - t / 2, t + 0.6, t + 0.6);
        g.globalAlpha = 1;
      }
      const ponto = (x, y, r, cor, borda = '#141830') => { g.beginPath(); g.arc(px(x), px(y), r, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 2.5; g.strokeStyle = borda; g.stroke(); };
      for (const [i, c] of v.predios) if (c.tipo !== 'nexo') { g.fillStyle = '#141830'; g.fillRect(px(grade.X[i]) - 4, px(grade.Z[i]) - 4, 8, 8); g.fillStyle = jogadores[c.dono - 1].cor; g.fillRect(px(grade.X[i]) - 2.5, px(grade.Z[i]) - 2.5, 5, 5); }
      for (const [, , dono, x, z] of v.u) { g.fillStyle = jogadores[dono - 1].cor; g.fillRect(px(x) - 2, px(z) - 2, 4, 4); }
      for (let n = mapa.nexos; n < mapa.bases.length; n++) { const i = mapa.bases[n]; if (!explorado[i]) continue; const b = v.bandeiras.get(n - mapa.nexos); ponto(grade.X[i], grade.Z[i], 6, b?.dono ? jogadores[b.dono - 1].cor : '#ffffff'); }
      for (const [i, c] of v.predios) if (c.tipo === 'nexo') ponto(grade.X[i], grade.Z[i], 11, jogadores[c.dono - 1].cor, borda(c.dono));
      for (const [, dono, x, z] of v.h) ponto(x, z, dono === eu ? 8 : 7, jogadores[dono - 1].cor, borda(dono));
      for (const [i, c] of v.coisas) if (c.tipo === 'bau') { const s = 7 + Math.sin(agora * 5) * 1.5; const x = px(grade.X[i]); const y = px(grade.Z[i]); g.fillStyle = '#141830'; g.fillRect(x - s - 2.5, y - s * 0.7 - 2.5, s * 2 + 5, s * 1.4 + 5); g.fillStyle = '#ffc928'; g.fillRect(x - s, y - s * 0.7, s * 2, s * 1.4); }
      for (const a of alertas) { const f = (agora * 1.25) % 1; g.beginPath(); g.arc(px(a.x), px(a.z), 8 + f * 22, 0, 7); g.lineWidth = 5; g.globalAlpha = 1 - f; g.strokeStyle = '#ff3b4a'; g.stroke(); g.globalAlpha = 1; }
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(px(foco.x) - 30, px(foco.z) - 24, 60, 48);
    },
  };
}
