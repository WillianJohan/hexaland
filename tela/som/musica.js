// A banda: um solo por tema, baixo de tuba, cavaquinho e percussão leve. Troca de tema sempre no começo do compasso.
import { hz } from './instrumentos.js';
import { ACORDES, PARTIDAS, TEMAS } from './musicas.js';

export function criarMusica(i, mesa) {
  const { ctx } = i;
  const saida = mesa.barras.musica;
  let base = '';
  let atual = '';
  let passo = 0;
  let quando = 0;
  let perigo = false;
  let fila = [];

  const nota = (midi, dur, volume, tipo, extra) => i.tom(hz(midi), { dur, volume, tipo, destino: saida, musical: true, ataque: 0.008, ...extra });
  const ruido = (f, dur, volume, filtro) => i.chiado(f, { dur, volume, filtro, destino: saida, musical: true, ataque: 0.002 });
  const SOLOS = {
    assobio: (n, d) => { nota(n, d, 0.3, 'sine', { ataque: 0.03, sustenta: d * 0.6, vib: hz(n) * 0.008 }); nota(n + 12, d * 0.6, 0.03, 'sine'); },
    marimba: (n, d) => { nota(n, Math.min(0.42, d + 0.12), 0.42, 'sine', { ataque: 0.003 }); nota(n + 24, 0.07, 0.12, 'sine', { ataque: 0.002 }); nota(n + 12, 0.16, 0.08, 'triangle'); },
    flauta: (n, d) => { nota(n, d, 0.24, 'triangle', { ataque: 0.035, sustenta: d * 0.65, vib: hz(n) * 0.006, ritmo: 5 }); i.chiado(hz(n) * 2, { dur: 0.06, volume: 0.04, filtro: 'bandpass', destino: saida, musical: true }); },
    quadrada: (n, d) => { nota(n, d * 0.92, 0.1, 'square', { corte: 3600, sustenta: d * 0.4 }); nota(n, d * 0.92, 0.06, 'square', { em: 0.09, corte: 2400, desafina: 8 }); },
  };
  const tuba = (n, d, v = 0.34) => { nota(n - 12, d, v, 'triangle', { corte: 620, sustenta: d * 0.4 }); nota(n - 12, d, v * 0.5, 'sine'); };
  const cavaco = (acorde, d, v = 0.075) => acorde.forEach((n, k) => nota(n + 12, d, v, 'triangle', { em: k * 0.012, ataque: 0.003 }));
  const bumbo = (v = 0.4) => i.tom(130, { para: 52, dur: 0.12, volume: v, destino: saida, musical: true, ataque: 0.002 });
  const caixinha = (v = 0.12) => ruido(1900, 0.07, v, 'bandpass');
  const chocalho = (v = 0.05) => ruido(7800, 0.035, v, 'highpass');

  const BASES = {
    dedilhado(t, a, c) { const k = [0, 1, 2, 1, 0, 2, 1, 2][t]; nota(a[k] + 12, c * 2.4, 0.1, 'triangle', { ataque: 0.004 }); if (t === 0) tuba(a[0], c * 3, 0.24); if (t === 4) tuba(a[2] - 12, c * 2.4, 0.18); if (t % 4 === 2) chocalho(0.035); },
    pulo(t, a, c) { if (t % 4 === 0) { tuba(t ? a[2] - 12 : a[0], c * 1.2); bumbo(0.3); } if (t % 2 === 1 || t === 2 || t === 6) cavaco(a, c * 0.6, t % 2 ? 0.04 : 0.08); if (t % 4 === 2) caixinha(0.1); chocalho(t % 2 ? 0.05 : 0.025); },
    marcha(t, a, c) { if (t % 4 === 0) { tuba(t ? a[2] - 12 : a[0], c * 1.7); bumbo(0.36); } if (t % 4 === 2) { cavaco(a, c * 1.3); caixinha(0.13); } if (t === 7 || t === 3) caixinha(0.05); if (t % 2 === 0) chocalho(0.04); },
    corrida(t, a, c) { tuba(t % 2 ? a[0] + 12 : a[0], c * 0.8, 0.26); if (t % 2 === 0) bumbo(t % 4 ? 0.22 : 0.42); if (t % 4 === 2) { caixinha(0.17); cavaco(a, c, 0.09); } chocalho(0.055); },
  };

  function colcheia(m) {
    const n = passo % m.melodia.length;
    const t = n % 8;
    const c = m.colcheia;
    BASES[m.base](t, ACORDES[m.acordes[Math.floor(n / 8)]], c);
    const nt = m.melodia[n];
    if (nt <= 0) return;
    let dura = 1;
    while (m.melodia[n + dura] === -1) dura++;
    SOLOS[m.solo](nt, c * dura);
    // na segunda volta alguém faz a segunda voz
    if (passo >= m.melodia.length && !m.uma) nota(nt - 12, c * dura * 0.9, 0.055, 'triangle', { ataque: 0.02 });
  }

  const alvo = () => (perigo && PARTIDAS.includes(base) ? 'perigo' : base);
  return {
    pedir(cena) {
      if (cena === 'partida') {
        // as três em rodízio, começando por uma sorteada
        if (!fila.length) fila = [...PARTIDAS].sort(() => Math.random() - 0.5);
        cena = fila.pop();
      }
      if (cena === base && atual) return;
      base = atual = cena;
      perigo = false;
      passo = 0;
      quando = ctx.currentTime + 0.08;
    },
    perigo(sim) { perigo = sim; },
    tema: () => atual,
    // agenda um pouco à frente para o ritmo não depender do laço do jogo
    agendar() {
      if (!atual) return;
      if (quando < ctx.currentTime) quando = ctx.currentTime + 0.05;
      while (atual && quando < ctx.currentTime + 0.3) {
        i.em = quando - ctx.currentTime;
        if (passo % 8 === 0) {
          // depois de duas voltas a música da partida dá lugar à próxima
          if (PARTIDAS.includes(base) && !perigo && atual === base && passo >= TEMAS[atual].melodia.length * 2) { if (!fila.length) fila = PARTIDAS.filter((p) => p !== base).sort(() => Math.random() - 0.5); base = fila.pop(); }
          if (alvo() !== atual && !TEMAS[atual].uma) { atual = alvo(); passo = 0; }
        }
        const m = TEMAS[atual];
        colcheia(m);
        quando += m.colcheia;
        passo++;
        if (m.uma && passo >= m.melodia.length) atual = '';
      }
      i.em = 0;
    },
    calar() { base = atual = ''; },
  };
}
