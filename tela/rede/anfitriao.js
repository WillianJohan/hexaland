// Quem cria a partida roda a simulação para todos, no próprio navegador. Sozinho com bots é a mesma coisa, só que sem
// abrir a sala para ninguém.
import { comandar } from '../../nucleo/comandos.js';
import { HEROIS, TAMANHOS, coresDe, heroiPorId } from '../../nucleo/dados.js';
import { DT, criarMundo, passo } from '../../nucleo/mundo.js';
import { criarEmissor, empacotarBits } from '../../nucleo/pacote.js';
import { eventosDe, montarVista } from '../../nucleo/vista.js';
import * as peerjs from './transporte.js';

const NOMES_BOT = ['Pipoca', 'Farofa', 'Paçoca', 'Jabuti', 'Tapioca', 'Curió', 'Mingau', 'Pitanga'];
const SILENCIO = 7000; // ms sem notícia até um bot assumir o lugar
const PEDIDOS = 40; // comandos por segundo e por convidado

export const limparNome = (n) => (typeof n === 'string' ? n.replace(/\p{C}/gu, '').trim().slice(0, 14) : '') || 'Jogador';
const heroiValido = (h) => (heroiPorId(h) ? h : HEROIS[0].id);
const chaveNova = () => [...crypto.getRandomValues(new Uint32Array(3))].map((n) => n.toString(36)).join('');

export async function criarAnfitriao({ nome, heroi, tamanho = 'pequeno', modo = 'todos', bots = true, dificuldade = 'medio', emRede = false, ao = {}, transporte = peerjs }) {
  const sala = emRede ? await transporte.abrirSala() : null;
  const pessoas = [{ time: 1, nome: limparNome(nome), heroi: heroiValido(heroi), chave: '', ligacao: null, id: 0, visto: 0, fila: [], emissor: null, gasto: 0, perdido: false }];
  const lados = new Map(); // chave de quem caiu na sala: o time em que estava
  let mundo = null;
  let relogio = 0;
  let acumulado = 0;
  let ultimo = 0;
  let voltas = 0;

  const s = {
    anfitriao: true, emRede, codigo: sala?.codigo ?? '', fase: 'sala', tamanho, modo, bots, dificuldade, eu: 1, jogadores: [], mapa: null, pausado: false, atraso: 0,
    // quem está na sala, para a tela
    get lista() { return pessoas.map((p, k) => ({ nome: p.nome, heroi: p.heroi, time: p.time, dono: k === 0, perdido: p.perdido })); },
    get vagas() { return TAMANHOS[s.tamanho].vagas; },
    configurar(o) {
      if (s.fase !== 'sala') return;
      if (o.modo) s.modo = o.modo === 'times' ? 'times' : 'todos';
      if (o.tamanho && TAMANHOS[o.tamanho].vagas >= pessoas.length) s.tamanho = o.tamanho;
      if (o.bots !== undefined) s.bots = !!o.bots;
      if (o.dificuldade) s.dificuldade = o.dificuldade;
      if (o.heroi) pessoas[0].heroi = heroiValido(o.heroi);
      if (o.trocar !== undefined) trocarDeTime(pessoas[o.trocar], true);
      contar();
    },
    comecar(semente = crypto.getRandomValues(new Uint32Array(1))[0]) {
      const lista = pessoas.filter((p) => !p.perdido).map((p) => ({ nome: p.nome, heroi: p.heroi, bot: '', p }));
      for (let k = pessoas.length - 1; k > 0; k--) if (pessoas[k].perdido) pessoas.splice(k, 1);
      // sem bot, as vagas ficam vazias (menos nos times, que saem sempre iguais); mas ninguém joga sozinho: se não veio gente, entra um
      const quantos = s.bots || s.modo === 'times' ? s.vagas : Math.max(2, lista.length);
      const nomes = [...NOMES_BOT].sort(() => Math.random() - 0.5);
      while (lista.length < quantos) lista.push({ nome: nomes.pop(), heroi: HEROIS[Math.floor(Math.random() * HEROIS.length)].id, bot: s.dificuldade });
      if (s.modo === 'times') {
        for (const l of lista) l.time = l.p?.time ?? (lista.filter((o) => (o.time ?? o.p?.time) === 1).length < s.vagas / 2 ? 1 : 2);
        lista.sort((a, b) => a.time - b.time); // companheiros nascem lado a lado
      }
      mundo = criarMundo({ semente, tamanho: s.tamanho, jogadores: lista });
      s.mundo = mundo;
      s.mapa = mundo.mapa;
      const cores = coresDe(mundo.jogadores);
      s.jogadores = mundo.jogadores.map((j, k) => ({ nome: j.nome, heroi: j.heroi, bot: !!j.bot, time: j.time, cor: cores[k] }));
      s.fase = 'jogando';
      s.pausado = false;
      lista.forEach((l, k) => { if (l.p) { l.p.id = k + 1; l.p.fila = []; } });
      s.eu = pessoas[0].id;
      acumulado = 0;
      voltas = 0;
      ultimo = performance.now();
      clearInterval(relogio);
      relogio = setInterval(bater, 1000 / 40);
      for (const p of pessoas) if (p.ligacao) largar(p);
      ao.comecou?.(s);
      ao.vista?.(montarVista(mundo, s.eu));
    },
    comandar(c) { if (mundo && !s.pausado) comandar(mundo, s.eu, c); },
    pausar(sim) { if (!pessoas.some((p) => p.ligacao)) s.pausado = sim; },
    podePausar: () => !pessoas.some((p) => p.ligacao),
    voltarParaSala() {
      clearInterval(relogio);
      mundo = s.mundo = null;
      s.fase = 'sala';
      for (const p of pessoas) p.emissor = null;
      contar();
    },
    sair() {
      clearInterval(relogio);
      for (const p of pessoas) if (p.ligacao) { p.ligacao.enviar({ t: 'fechou' }); p.ligacao.fechar(); }
      clearInterval(ronda);
      sala?.fechar();
    },
  };

  // o dono troca qualquer um de lado, mesmo com o outro cheio: aí o último de lá vem para cá
  function trocarDeTime(p, troca) {
    if (!p || s.modo !== 'times') return;
    const la = pessoas.filter((o) => o.time !== p.time);
    if (la.length >= s.vagas / 2) { if (!troca) return; la.at(-1).time = p.time; }
    p.time = 3 - p.time;
  }
  // times cabem em mapa de 4 vagas para cima, e quem sobra num lado passa para o outro
  function arrumarTimes() {
    if (s.modo !== 'times') return;
    if (s.vagas < 4) s.tamanho = 'medio';
    for (const time of [1, 2]) for (const p of pessoas.filter((o) => o.time === time).slice(s.vagas / 2)) p.time = 3 - time;
  }

  function contar() {
    if (s.fase === 'sala') arrumarTimes();
    pessoas.forEach((p, k) => p.ligacao?.enviar({ t: 'sala', eu: k, chave: p.chave, fase: s.fase, tamanho: s.tamanho, modo: s.modo, bots: s.bots, dificuldade: s.dificuldade, vagas: s.vagas, lista: s.lista }));
    ao.mudou?.(s);
  }

  function largar(p) {
    const { tamanho: tam, tiles, niveis, bases, nexos, grade } = mundo.mapa;
    p.emissor = criarEmissor(grade.validos);
    p.ligacao.enviar({
      t: 'comecar', eu: p.id, jogadores: s.jogadores, mapa: { tamanho: tam, tiles: grade.validos.map((i) => tiles[i]).join(''), niveis: grade.validos.map((i) => niveis[i]).join(''), bases, nexos },
      explorado: empacotarBits(mundo.jogador(p.id).visao.explorado, grade.validos),
    });
  }

  function repartir() {
    for (const p of pessoas) {
      if (!p.id) continue;
      const evs = eventosDe(mundo, mundo.jogador(p.id));
      if (evs.length) p.fila.push(...evs);
      if (p.fila.length > 300) p.fila.splice(0, p.fila.length - 300);
    }
    mundo.eventos.length = 0;
  }

  function bater() {
    const agora = performance.now();
    // aba escondida bate 1 vez por segundo: recupera até um segundo e meio de uma vez
    acumulado = Math.min(1.5, acumulado + (agora - ultimo) / 1000);
    ultimo = agora;
    if (s.pausado) { acumulado = 0; return; }
    let andou = false;
    while (acumulado >= DT) { acumulado -= DT; passo(mundo); repartir(); voltas++; andou = true; }
    if (!andou) return;
    const eu = pessoas[0];
    ao.vista?.(montarVista(mundo, s.eu, eu.fila.splice(0)));
    if (voltas % 2 === 0 || mundo.fim) {
      for (const p of pessoas) {
        if (!p.ligacao || !p.emissor || p.ligacao.cheia()) continue;
        p.ligacao.enviar({ t: 'v', v: p.emissor(montarVista(mundo, p.id, p.fila.splice(0))) });
      }
    }
    if (mundo.fim) { clearInterval(relogio); s.fase = 'fim'; }
  }

  // quem some no meio da partida deixa um bot jogando no lugar, e pode voltar
  function perder(p, deVez) {
    p.ligacao = null;
    p.emissor = null;
    if (s.fase === 'sala' || deVez) { const k = pessoas.indexOf(p); if (k > 0) { pessoas.splice(k, 1); if (!deVez) lados.set(p.chave, p.time); } } else p.perdido = true;
    const j = mundo?.jogador(p.id);
    if (j && !mundo.fim) { j.bot = s.dificuldade; j.mente = null; }
    contar();
  }

  function chegar(ligacao) {
    let p = null;
    const recusar = (motivo) => { ligacao.enviar({ t: 'nao', motivo }); ligacao.fechar(); };
    const prazo = setTimeout(() => { if (!p) ligacao.fechar(); }, 8000);
    ligacao.aoReceber((m) => {
      if (!m || typeof m !== 'object') return;
      if (!p) {
        if (m.t !== 'ola') return;
        clearTimeout(prazo);
        const antigo = typeof m.chave === 'string' && m.chave && pessoas.find((o) => o.chave === m.chave);
        if (antigo) {
          antigo.ligacao?.fechar();
          p = Object.assign(antigo, { ligacao, perdido: false, visto: performance.now(), fila: [] });
          const j = mundo?.jogador(p.id);
          if (j) { j.bot = ''; j.mente = null; j.entrada = { x: 0, z: 0 }; }
          contar();
          if (s.fase === 'jogando') largar(p);
          return;
        }
        if (s.fase !== 'sala') return recusar('em-partida');
        if (pessoas.length >= s.vagas) return recusar('cheia');
        p = { time: lados.get(m.chave) ?? pessoas[0].time, nome: limparNome(m.nome), heroi: heroiValido(m.heroi), chave: chaveNova(), ligacao, id: 0, visto: performance.now(), fila: [], emissor: null, gasto: 0, perdido: false };
        pessoas.push(p);
        contar();
        return;
      }
      if (p.ligacao !== ligacao) return;
      p.visto = performance.now();
      if (m.t === 'ping') { ligacao.enviar({ t: 'pong', n: m.n }); return; }
      if (m.t === 'tchau') { ligacao.fechar(); perder(p, true); return; }
      if (p.gasto++ > PEDIDOS) return;
      if (m.t === 'trocar' && s.fase === 'sala') { trocarDeTime(p, false); contar(); }
      if (m.t === 'heroi' && s.fase === 'sala') { p.heroi = heroiValido(m.heroi); contar(); }
      if (m.t === 'c' && mundo && m.c && typeof m.c === 'object') comandar(mundo, p.id, m.c);
    });
    ligacao.aoCair(() => { clearTimeout(prazo); if (p?.ligacao === ligacao) perder(p, false); });
  }
  arrumarTimes();
  sala?.aoEntrar(chegar);
  let antes = performance.now();
  const ronda = setInterval(() => {
    const agora = performance.now();
    const congelou = agora - antes > 3500; // foi este aparelho que parou, não os outros
    antes = agora;
    for (const p of [...pessoas]) {
      p.gasto = 0;
      if (!p.ligacao) continue;
      if (congelou) p.visto = agora;
      else if (agora - p.visto > SILENCIO * (s.fase === 'sala' ? 8 : 1)) { p.ligacao.fechar(); perder(p, false); }
    }
  }, 1000);
  return s;
}
