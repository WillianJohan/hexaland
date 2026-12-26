// Todo o som do jogo, feito na hora em WebAudio: nenhum arquivo para baixar.
import { criarInstrumentos, entre, varia } from './som/instrumentos.js';
import { criarMesa } from './som/mesa.js';
import { criarMusica } from './som/musica.js';
import { guardar, ler } from './memoria.js';

export function criarSom() {
  let ctx = null;
  let mesa = null;
  let i = null;
  let musica = null;
  const ligado = { musica: ler('musica', ler('som', true)), efeitos: ler('efeitos', ler('som', true)) };
  let querida = 'menu';
  let foco = { x: 0, z: 0 };
  const ultimos = new Map();

  function acordar() {
    if (!ctx) {
      const Contexto = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Contexto) return;
      ctx = new Contexto({ latencyHint: 'interactive' });
      mesa = criarMesa(ctx);
      mesa.ligar(ligado.musica, ligado.efeitos);
      i = criarInstrumentos(ctx);
      i.porta = mesa.barras.avisos;
      musica = criarMusica(i, mesa);
      if (querida) musica.pedir(querida);
      setInterval(() => { if (!document.hidden && ligado.musica) musica.agendar(); }, 60);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, acordar, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume().catch(() => {}); });

  // toca `fn` no lugar certo do mapa; longe some, e o mesmo som não se empilha
  function tocar(nome, fn, { x, z, barra = 'avisos', folga = 0.05 } = {}) {
    if (!ctx || !ligado.efeitos || ctx.state !== 'running' || i.vozes > 60) return;
    const agora = ctx.currentTime;
    if (agora - (ultimos.get(nome) ?? -9) < folga) return;
    let porta = mesa.barras[barra];
    if (x !== undefined) {
      const d = Math.hypot(x - foco.x, z - foco.z);
      if (d > 46) return;
      porta = mesa.lugar(barra, Math.max(-1, Math.min(1, (x - foco.x) / 24)), d < 14 ? 0 : d < 26 ? 1 : 2);
    }
    ultimos.set(nome, agora);
    const antes = i.porta;
    i.porta = porta;
    fn();
    i.porta = antes;
  }
  const briga = (x, z, folga) => ({ x, z, barra: 'armas', folga });

  const TIRO = {
    flecha: () => { i.chiado(varia(2600), { para: 900, dur: 0.09, volume: 0.14, filtro: 'bandpass' }); i.tom(varia(520), { para: 240, dur: 0.07, volume: 0.07, tipo: 'triangle' }); },
    flechona: () => { i.chiado(1900, { para: 500, dur: 0.25, volume: 0.25, filtro: 'bandpass' }); i.tom(700, { para: 160, dur: 0.2, volume: 0.14, tipo: 'triangle' }); },
    magia: () => i.tom(varia(620), { para: varia(1150), dur: 0.12, volume: 0.09, tipo: 'sine' }),
    bomba: () => i.tom(varia(190), { para: 420, dur: 0.13, volume: 0.15, tipo: 'triangle' }),
    pedra: () => { i.pancada(150, { dur: 0.14, volume: 0.18 }); i.chiado(600, { para: 1500, dur: 0.2, volume: 0.08, filtro: 'bandpass' }); },
    gelo: () => i.sino(varia(1500), { dur: 0.16, volume: 0.05 }),
    semente: () => i.tom(varia(840), { para: 420, dur: 0.08, volume: 0.11, tipo: 'triangle' }),
  };
  const HAB = {
    giro: () => i.chiado(500, { para: 2400, dur: 0.4, volume: 0.3, filtro: 'bandpass', treme: 14 }),
    investida: () => i.chiado(900, { para: 3200, dur: 0.24, volume: 0.32, filtro: 'bandpass' }),
    escudo: () => { i.sino(520, { dur: 0.6, volume: 0.16 }); i.sino(780, { dur: 0.6, volume: 0.1, em: 0.07 }); },
    chuva: () => { for (let k = 0; k < 9; k++) i.chiado(entre(1800, 3000), { para: 700, dur: 0.1, volume: 0.1, filtro: 'bandpass', em: 0.3 + k * 0.28 }); },
    rolar: () => i.tom(300, { para: 760, dur: 0.2, volume: 0.17, tipo: 'triangle' }),
    flechona: TIRO.flechona,
    fogo: () => i.chiado(400, { para: 1700, dur: 0.35, volume: 0.34, filtro: 'bandpass' }),
    gelo: () => { i.arpejo([91, 88, 84, 79], 0.05, { dur: 0.24, volume: 0.1 }); i.chiado(5200, { para: 1800, dur: 0.4, volume: 0.13, filtro: 'highpass' }); },
    cura: () => i.arpejo([72, 76, 79, 84, 88], 0.06, { dur: 0.32, volume: 0.13 }),
    bombao: () => i.tom(240, { para: 660, dur: 0.6, volume: 0.17, tipo: 'triangle' }),
    mina: () => { i.pancada(330, { dur: 0.08, volume: 0.2 }); i.tom(1300, { dur: 0.05, volume: 0.08, em: 0.12 }); },
    ima: () => { i.tom(170, { para: 620, dur: 0.45, volume: 0.16, tipo: 'sawtooth' }); i.sino(460, { dur: 0.4, volume: 0.09, em: 0.3 }); },
    cupula: () => { i.tom(260, { para: 780, dur: 0.4, volume: 0.14, tipo: 'sine' }); i.sino(1040, { dur: 0.7, volume: 0.1, em: 0.15 }); },
    marretada: () => { i.chiado(300, { para: 1400, dur: 0.25, volume: 0.25, filtro: 'bandpass' }); i.sino(210, { dur: 0.5, volume: 0.16, em: 0.1 }); },
    flor: () => { i.tom(300, { para: 720, dur: 0.16, volume: 0.16, tipo: 'triangle' }); i.arpejo([79, 83, 86], 0.07, { dur: 0.2, volume: 0.09 }); },
    cipo: () => { for (let k = 0; k < 5; k++) i.pancada(170 + k * 45, { dur: 0.08, volume: 0.18, em: k * 0.05 }); i.chiado(700, { para: 1900, dur: 0.3, volume: 0.14, filtro: 'bandpass' }); },
    cogumelo: () => { i.tom(180, { para: 900, dur: 0.26, volume: 0.22, tipo: 'sine' }); i.chiado(2600, { para: 900, dur: 0.4, volume: 0.07, filtro: 'highpass' }); },
    foguete: () => i.chiado(260, { para: 2600, dur: 0.5, volume: 0.4, filtro: 'bandpass' }),
  };
  const AVISOS = {
    toque: () => i.tom(620, { para: 860, dur: 0.06, volume: 0.14, tipo: 'triangle' }),
    abrir: () => i.arpejo([72, 79], 0.05, { dur: 0.1, volume: 0.12, tipo: 'triangle' }),
    fechar: () => i.arpejo([76, 69], 0.05, { dur: 0.09, volume: 0.1, tipo: 'triangle' }),
    nao: () => i.arpejo([57, 53], 0.09, { dur: 0.13, volume: 0.15, tipo: 'square', corte: 900 }),
    ordem: () => i.arpejo([67, 67, 74], 0.09, { dur: 0.13, volume: 0.16, tipo: 'square', corte: 1700 }),
    obra: () => { for (let k = 0; k < 3; k++) i.pancada(420 + k * 40, { dur: 0.07, volume: 0.22, em: k * 0.11 }); },
    pronto: () => i.arpejo([67, 72, 76, 79], 0.06, { dur: 0.16, volume: 0.16, tipo: 'triangle' }),
    melhorou: () => i.arpejo([72, 76, 79, 84], 0.055, { dur: 0.2, volume: 0.15 }),
    rendeu: () => i.tom(varia(980, 0.03), { para: 1320, dur: 0.07, volume: 0.05 }),
    colheu: () => i.pancada(varia(310), { dur: 0.07, volume: 0.2 }),
    nivel: () => i.arpejo([67, 71, 74, 79, 83, 86], 0.07, { dur: 0.25, volume: 0.17, tipo: 'triangle' }),
    tomou: () => { i.arpejo([60, 64, 67, 72], 0.08, { dur: 0.26, volume: 0.17, tipo: 'square', corte: 2100 }); i.arpejo([76, 79, 84], 0.09, { dur: 0.3, volume: 0.13, em: 0.34 }); },
    perdeu: () => i.arpejo([67, 63, 60, 55], 0.12, { dur: 0.22, volume: 0.17, tipo: 'square', corte: 1300 }),
    alarme: () => { for (let k = 0; k < 3; k++) i.tom(780, { para: 520, dur: 0.17, volume: 0.17, tipo: 'square', corte: 2000, em: k * 0.22 }); },
    bau: () => i.arpejo([79, 83, 86, 91], 0.09, { dur: 0.3, volume: 0.12 }),
    tesouro: () => { i.arpejo([67, 72, 76, 79, 84, 88], 0.06, { dur: 0.3, volume: 0.18, tipo: 'triangle' }); i.arpejo([91, 96], 0.1, { dur: 0.4, volume: 0.12, em: 0.38 }); },
    saque: () => i.arpejo([76, 83], 0.05, { dur: 0.14, volume: 0.13 }),
    entrou: () => i.arpejo([72, 79, 84], 0.06, { dur: 0.16, volume: 0.15, tipo: 'triangle' }),
    pronta: () => i.sino(1320, { dur: 0.14, volume: 0.06 }),
    morri: () => i.arpejo([76, 72, 67, 60, 52], 0.09, { dur: 0.2, volume: 0.17, tipo: 'triangle' }),
    renasci: () => i.arpejo([60, 67, 72, 79], 0.06, { dur: 0.2, volume: 0.15, tipo: 'triangle' }),
    cortinaFecha: () => { for (let k = 0; k < 9; k++) i.tom(300 + k * 75, { dur: 0.05, volume: 0.09, tipo: 'square', corte: 1800, em: k * 0.045 }); },
    cortinaAbre: () => { for (let k = 0; k < 9; k++) i.tom(980 - k * 65, { dur: 0.05, volume: 0.075, tipo: 'square', corte: 1800, em: k * 0.045 }); },
  };

  return {
    aviso(nome, folga = 0.05) { tocar(nome, AVISOS[nome], { folga }); },
    golpe(heroi, x, z) { if (heroi === 'forja') tocar('martelo', () => { i.pancada(varia(120), { dur: 0.14, volume: 0.24 }); i.sino(varia(430), { dur: 0.16, volume: 0.07 }); }, briga(x, z, 0.09)); else if (heroi === 'espada') tocar('espada', () => { i.chiado(varia(1500), { para: 3400, dur: 0.1, volume: 0.17, filtro: 'bandpass' }); i.sino(varia(900), { dur: 0.09, volume: 0.05 }); }, briga(x, z, 0.09)); },
    aparou(x, z) { tocar('aparou', () => i.sino(varia(1700), { dur: 0.14, volume: 0.06 }), briga(x, z, 0.08)); },
    tropa(tipo, x, z) { if (tipo === 'soldado' || tipo === 'javali') tocar('tropa', () => i.pancada(varia(tipo === 'javali' ? 170 : 520, 0.2), { dur: 0.06, volume: 0.11 }), briga(x, z, 0.07)); },
    tiro(tipo, x, z) { tocar(`tiro-${tipo}`, TIRO[tipo], briga(x, z, 0.07)); },
    habilidade(id, x, z) { tocar(`hab-${id}`, HAB[id], briga(x, z, 0.05)); },
    estouro(tipo, x, z) {
      if (tipo === 'gelo') return tocar('estala', () => i.sino(varia(1900), { dur: 0.2, volume: 0.06 }), briga(x, z, 0.1));
      if (tipo === 'magia') return tocar('puf', () => i.chiado(varia(900), { para: 300, dur: 0.12, volume: 0.13 }), briga(x, z, 0.08));
      const grande = tipo === 'bombao' || tipo === 'fogo' || tipo === 'marreta';
      return tocar(`boom-${grande}`, () => { i.tom(varia(150), { para: 42, dur: grande ? 0.5 : 0.25, volume: grande ? 0.5 : 0.28 }); i.chiado(varia(1200), { para: 180, dur: grande ? 0.5 : 0.22, volume: grande ? 0.4 : 0.2 }); if (grande) mesa.abaixar('musica', 0.5, 0.3); }, { x, z, barra: 'impactos', folga: 0.08 });
    },
    ouvir(x, z) { foco = { x, z }; },
    musica(cena) { querida = cena; musica?.pedir(cena); },
    perigo(sim) { musica?.perigo(sim); },
    ligado,
    // sem dizer qual, vale para os dois
    alternar(qual) {
      const sim = qual ? !ligado[qual] : !(ligado.musica || ligado.efeitos);
      for (const q of qual ? [qual] : ['musica', 'efeitos']) { ligado[q] = sim; guardar(q, sim); }
      acordar();
      mesa?.ligar(ligado.musica, ligado.efeitos);
      return sim;
    },
    // para os testes de tela
    estado: () => ({ ctx: ctx?.state, tema: musica?.tema(), vozes: i?.vozes }),
  };
}
