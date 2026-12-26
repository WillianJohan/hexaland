// O mundo e o passo da simulação. Regras puras: sem tela, sem relógio, sem Math.random. Roda no navegador de quem cria
// a partida e no Node, nos testes.
import { criarBandeira, passoBandeira, perderBandeira } from './bandeiras.js';
import { passoBot } from './bot.js';
import { criarCoisa, passoCoisas } from './achados.js';
import { avisar, esconder, passoProjeteis, passoZonas, repartirCelas } from './combate.js';
import { evolucaoNova, passoEvolucao } from './evolucao.js';
import { cairPredio, criarNexo, passoPredio } from './construcoes.js';
import { CONSTRUCOES, DIFICULDADES, REGRAS, TESOURO, TROPAS, maxTropas, mesmoTime } from './dados.js';
import { criarHeroi, ganharXp, matarHeroi, passoHeroi } from './herois.js';
import { RAIO_SOLIDO, gerarMapa } from './mapa.js';
import { criarSorte } from './sorte.js';
import { morrerTropa, passoTropa } from './tropas.js';
import { atualizarVisao, criarVisao } from './visao.js';

export const DT = 1 / 20;

// jogadores: [{ nome, heroi, bot: '' ou um nível de DIFICULDADES, time }]; os ids saem de 1 em diante, na ordem. Sem
// `time`, cada um é o próprio time. O mapa põe os nexus em roda nessa mesma ordem: companheiros juntos na lista são vizinhos
export function criarMundo({ semente, tamanho = 'pequeno', jogadores }) {
  const mapa = gerarMapa({ tamanho, semente, jogadores: jogadores.length });
  let id = 100;
  const mundo = {
    mapa, semente, tempo: 0, passos: 0, sorte: criarSorte(semente ^ 0x5bd1e995), fim: null,
    jogadores: [], predios: [], bandeiras: [], tropas: [], voando: [], zonas: [], minas: [], coisas: [], eventos: [],
    coisaEm: new Array(mapa.grade.total).fill(null), versaoChao: 0, rotas: { versao: 0, campos: new Map() }, proximoBau: TESOURO.primeiro,
    predioEm: new Array(mapa.grade.total).fill(null), solidos: Float32Array.from(mapa.tiles, (t) => RAIO_SOLIDO[t]),
    donos: mapa.bases.map((_, k) => (k < jogadores.length ? k + 1 : 0)), // dono de cada base (nexus, depois bandeiras)
    nexoEm: mapa.bases.map(() => null), // o nexus de pé em cada área
    celas: new Array(mapa.grade.total), ocupadas: [],
    novoId: () => ++id,
    jogador: (n) => mundo.jogadores[n - 1],
    aliados: (a, b) => mesmoTime(mundo.jogadores, a, b),
    donoDoTile: (i) => (i >= 0 && mapa.regiao[i] >= 0 ? mundo.donos[mapa.regiao[i]] : 0),
    nexoDe: (n) => mundo.nexos[n - 1],
    fichaDe: (c) => CONSTRUCOES[c.tipo],
    maxDe: (c) => maxTropas(c.tipo, c.nv),
    dificuldadeDe: (j) => DIFICULDADES[j.bot],
    predioPorId: (n) => mundo.predios.find((c) => c.id === n),
  };
  const evolucoes = jogadores.map(evolucaoNova);
  mundo.nexos = jogadores.map((_, k) => criarNexo(mundo, k + 1, mapa.bases[k], evolucoes[k].nv.nexo)); // o principal de cada um
  for (let k = jogadores.length; k < mapa.bases.length; k++) criarBandeira(mundo, mapa.bases[k], k - jogadores.length);
  mundo.jogadores = jogadores.map((d, k) => ({
    id: k + 1, nome: d.nome, heroi: d.heroi, bot: d.bot || '', time: d.time ?? k + 1, mente: null, rec: { ...REGRAS.inicio }, pop: 0, fora: false, entrada: { x: 0, z: 0 }, h: null,
    ...evolucoes[k], visao: criarVisao(mapa.grade), numeros: { abates: 0, herois: 0, mortes: 0, bandeiras: 0, obras: 0, tropas: 0, derrubou: 0, achados: 0 },
  }));
  for (const j of mundo.jogadores) j.h = criarHeroi(mundo, j, mundo.nexos[j.id - 1]);
  for (const [tipo, i] of mapa.coisas) criarCoisa(mundo, tipo, i);
  for (const j of mundo.jogadores) atualizarVisao(mundo, j);
  return mundo;
}

export function eliminar(mundo, id, por = 0) {
  const j = mundo.jogador(id);
  if (!j || j.fora || mundo.fim) return;
  j.fora = true;
  j.h.vida = 0;
  j.h.morto = Infinity;
  avisar(mundo, { e: 'eliminado', dono: id, por, x: mundo.nexoDe(id).x, z: mundo.nexoDe(id).z, geral: true });
  for (const c of mundo.predios) if (c.dono === id) { c.vida = 0; c.ultimo = 0; }
  for (const u of mundo.tropas) if (u.dono === id) { u.vida = 0; u.ultimo = 0; }
  for (const b of mundo.bandeiras) {
    if (b.dono !== id) continue;
    // companheiro com nexus de pé ali herda a área, em vez de ver o nexus desabar
    const nexo = mundo.nexoEm[mundo.mapa.regiao[b.i]];
    if (nexo && nexo.dono !== id && nexo.vida > 0 && mundo.aliados(nexo.dono, id)) { b.dono = nexo.dono; mundo.donos[mundo.jogadores.length + b.n] = nexo.dono; } else perderBandeira(mundo, b, por);
  }
  mundo.minas = mundo.minas.filter((m) => m.dono !== id);
  mundo.donos[id - 1] = 0;
  const vivos = mundo.jogadores.filter((o) => !o.fora);
  if (vivos.every((o) => o.time === vivos[0].time)) {
    // quem já tinha caído vence junto com o time
    mundo.fim = { vencedores: mundo.jogadores.filter((o) => o.time === vivos[0]?.time).map((o) => o.id), tempo: mundo.tempo };
    avisar(mundo, { e: 'fim', geral: true });
  }
}

// caiu um nexus: quem tem outro de pé continua, e ele vira o principal
function perderNexo(mundo, c) {
  const outros = mundo.predios.filter((o) => o.tipo === 'nexo' && o.dono === c.dono && o.pronto === 1);
  if (!outros.length) { eliminar(mundo, c.dono, c.ultimo); return; }
  if (mundo.nexos[c.dono - 1] === c) [mundo.nexos[c.dono - 1]] = outros.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z));
  avisar(mundo, { e: 'nexoCaiu', dono: c.dono, por: c.ultimo, restam: outros.length, x: c.x, z: c.z, geral: true });
}

function enterrar(mundo) {
  for (const j of mundo.jogadores) if (!j.fora && !j.h.morto && j.h.vida <= 0) matarHeroi(mundo, j);
  if (mundo.tropas.some((u) => u.vida <= 0)) {
    mundo.tropas = mundo.tropas.filter((u) => {
      if (u.vida > 0) return true;
      morrerTropa(mundo, u);
      const j = u.ultimo && mundo.jogador(u.ultimo);
      if (j) { j.numeros.abates++; ganharXp(mundo, j.id, TROPAS[u.tipo].xp); }
      return false;
    });
  }
  const caidos = mundo.predios.filter((c) => c.vida <= 0);
  if (!caidos.length) return;
  mundo.predios = mundo.predios.filter((c) => c.vida > 0);
  for (const c of caidos) {
    cairPredio(mundo, c);
    const j = c.ultimo && mundo.jogador(c.ultimo);
    if (j) { j.numeros.derrubou++; ganharXp(mundo, j.id, c.tipo === 'nexo' ? REGRAS.xp.nexo : REGRAS.xp.derrubou); }
    if (c.tipo === 'nexo') perderNexo(mundo, c);
  }
}

export function passo(mundo, dt = DT) {
  if (mundo.fim) return;
  mundo.tempo += dt;
  mundo.passos++;
  repartirCelas(mundo);
  esconder(mundo);
  for (const j of mundo.jogadores) j.pop = 0;
  for (const u of mundo.tropas) mundo.jogador(u.dono).pop++;
  for (const j of mundo.jogadores) {
    if (j.fora) continue;
    for (const r of ['m', 'p', 'c']) j.rec[r] += REGRAS.gotejo * dt;
    passoEvolucao(mundo, j, dt);
    if (j.bot) passoBot(mundo, j, dt);
    passoHeroi(mundo, j, dt);
  }
  for (const u of mundo.tropas) passoTropa(mundo, u, dt);
  for (const c of [...mundo.predios]) passoPredio(mundo, c, dt);
  passoProjeteis(mundo, dt);
  passoZonas(mundo, dt);
  passoCoisas(mundo, dt);
  for (const b of mundo.bandeiras) passoBandeira(mundo, b, dt);
  enterrar(mundo);
  if (mundo.passos % 4 === 0 || mundo.fim) for (const j of mundo.jogadores) atualizarVisao(mundo, j);
}
