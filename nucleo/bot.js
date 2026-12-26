// O bot joga pelos mesmos comandos que uma pessoa. A única vantagem que tem é saber onde ficam as bases; a dificuldade
// muda a rapidez com que pensa, a renda e o tamanho do exército que junta antes de atacar.
import { comandar } from './comandos.js';
import { dist, inimigoPerto, moveisPerto, protegida } from './combate.js';
import { impedimento } from './construcoes.js';
import { BANDEIRA, CONSTRUCOES, LINHAS, ORDEM_LINHAS, REGRAS, custoLinha, heroiPorId, nivelPedido, podePagar } from './dados.js';
import { NOME_TILE } from './mapa.js';
import { seguir } from './rota.js';

// a ordem em que levanta a base; o que não couber (sem árvore no terreno, por exemplo) é pulado
const PLANOS = [
  ['serraria', 'horta', 'serraria', 'pedreira', 'quartel', 'horta', 'torre', 'serraria', 'arqueria', 'pedreira', 'horta', 'quartel', 'canhao', 'oficina', 'horta', 'torre', 'curral', 'nexo', 'serraria', 'horta', 'arqueria', 'mirante', 'oficina', 'horta', 'curral'],
  ['serraria', 'serraria', 'horta', 'quartel', 'pedreira', 'horta', 'quartel', 'pedreira', 'curral', 'horta', 'torre', 'serraria', 'oficina', 'horta', 'gelo', 'arqueria', 'curral', 'horta', 'canhao', 'nexo', 'oficina', 'horta', 'quartel'],
  ['serraria', 'pedreira', 'horta', 'torre', 'serraria', 'arqueria', 'horta', 'pedreira', 'quartel', 'horta', 'canhao', 'arqueria', 'oficina', 'horta', 'serraria', 'gelo', 'curral', 'horta', 'nexo', 'mirante', 'arqueria', 'quartel', 'horta', 'oficina'],
];

// o bot decide o destino de vez em quando, mas contorna os obstáculos o tempo todo
const ir = (h, alvo, folga = 1) => ({ alvo: { x: alvo.x, z: alvo.z }, folga });
function guiar(mundo, j, b) {
  const { h } = j;
  if (!b.destino || h.tarefa || dist(h, b.destino.alvo) < b.destino.folga) { j.entrada = { x: 0, z: 0 }; return; }
  const v = seguir(mundo, h, b.destino.alvo);
  const d = dist(h, v) || 1;
  j.entrada = { x: (v.x - h.x) / d, z: (v.z - h.z) / d };
}

function proximaObra(mundo, j, b) {
  const tenho = {};
  const d = mundo.dificuldadeDe(j);
  let quarteis = 0;
  for (const c of mundo.predios) if (c.dono === j.id && c !== mundo.nexoDe(j.id)) tenho[c.tipo] = (tenho[c.tipo] ?? 0) + 1;
  const quero = {};
  const cabeNexo = mundo.tempo < REGRAS.horaFinal && mundo.donos.some((d, k) => d === j.id && !mundo.nexoEm[k]);
  for (const tipo of b.plano) {
    if (tipo === 'nexo' && !cabeNexo) continue;
    if (CONSTRUCOES[tipo].familia === 'quartel' && ++quarteis > d.quarteis) continue;
    quero[tipo] = (quero[tipo] ?? 0) + 1;
    if ((tenho[tipo] ?? 0) < quero[tipo] && b.semLugar[tipo] !== mundo.donos.join()) return tipo;
  }
  return null;
}

function lugarPara(mundo, j, tipo) {
  const f = CONSTRUCOES[tipo];
  const { mapa } = mundo;
  const casa = mundo.nexoDe(j.id);
  const rival = rivalMaisPerto(mundo, j) ?? casa;
  let melhor = -1;
  let nota = -Infinity;
  mapa.area.forEach((area, k) => {
    if (mundo.donos[k] !== j.id || (tipo === 'nexo' && mundo.nexoEm[k])) return;
    for (const i of area) {
      if (mundo.predioEm[i] || mundo.coisaEm[i] || !f.em.includes(NOME_TILE[mapa.tiles[i]])) continue;
      const p = { x: mapa.grade.X[i], z: mapa.grade.Z[i] };
      let n = -dist(p, j.h) * 0.4 + mundo.sorte() * 4;
      if (f.familia === 'torre') n -= dist(p, rival) * 0.5 + (mundo.predios.some((c) => c.dono === j.id && CONSTRUCOES[c.tipo]?.familia === 'torre' && dist(c, p) < 7) ? 12 : 0);
      if (f.familia === 'quartel') n -= dist(p, casa) * 0.3;
      if (tipo === 'horta') n += NOME_TILE[mapa.tiles[i]] === 'terra' ? 10 : 0;
      if (f.porSeg) for (const v of mapa.grade.vizinhos[i]) if (v >= 0 && mapa.tiles[v] === mapa.tiles[i]) n += 2;
      if (inimigoPerto(mundo, j.id, p.x, p.z, 9)) n -= 40;
      if (n > nota) { nota = n; melhor = i; }
    }
  });
  return melhor;
}

function rivalMaisPerto(mundo, j) {
  const casa = mundo.nexoDe(j.id);
  let melhor = null;
  for (const o of mundo.jogadores) if (!o.fora && !mundo.aliados(o.id, j.id) && (!melhor || dist(casa, mundo.nexoDe(o.id)) < dist(casa, melhor))) melhor = mundo.nexoDe(o.id);
  return melhor;
}

// o que as tropas de um companheiro já estão atacando: indo juntos, dói mais
function alvoDoTime(mundo, j) {
  for (const c of mundo.predios) {
    if (c.dono === j.id || c.ordem?.modo !== 'atacar' || !c.tropas.length || !mundo.aliados(c.dono, j.id)) continue;
    const alvo = mundo.predioEm[c.ordem.i];
    if (alvo?.dono && alvo.vida > 0 && !mundo.aliados(alvo.dono, j.id)) return alvo;
  }
  return null;
}

// rival em cima do nexus de um companheiro
function perigoNoTime(mundo, j) {
  for (const c of mundo.predios) {
    if (c.tipo !== 'nexo' || c.dono === j.id || mundo.tempo - (c.ferido ?? -99) > 4 || !mundo.aliados(c.dono, j.id)) continue;
    const e = inimigoPerto(mundo, j.id, c.x, c.z, 20);
    if (e) return e;
  }
  return null;
}

function cuidarDaBase(mundo, j, b) {
  if (j.h.morto || j.h.tarefa) return;
  const tipo = proximaObra(mundo, j, b);
  if (tipo) {
    if (podePagar(j.rec, CONSTRUCOES[tipo].custo)) {
      const i = lugarPara(mundo, j, tipo);
      if (i < 0 || impedimento(mundo, j, tipo, i)) b.semLugar[tipo] = mundo.donos.join();
      else comandar(mundo, j.id, { c: 'construir', tipo, i });
      return;
    }
    // guardando para a próxima obra: só melhora o que sobra com folga
    if (tipo === 'nexo' ? j.rec.m < 260 || j.rec.p < 260 : j.rec.m < 160 && j.rec.p < 160) return;
  }
  // evolui o que tem mais gente usando; nexus e herói entram no sorteio com peso menor
  const peso = {};
  for (const c of mundo.predios) if (c.dono === j.id && LINHAS[c.tipo]) peso[c.tipo] = (peso[c.tipo] ?? 0) + 1;
  const pode = ORDEM_LINHAS.filter((id) => (peso[id] || LINHAS[id].grupo !== 'obras') && j.pesquisa[id] === undefined && j.evo[id] < Math.min(LINHAS[id].max, mundo.dificuldadeDe(j).evolui) && j.h.nivel >= nivelPedido(id, j.evo[id]) && podePagar(j.rec, custoLinha(id, j.evo[id])));
  const nota = (id) => (peso[id] ?? 1) / (1 + j.evo[id]) + mundo.sorte();
  if (pode.length) comandar(mundo, j.id, { c: 'evoluir', linha: pode.map((id) => [nota(id), id]).sort((x, y) => y[0] - x[0])[0][1] });
}

function comandarTropas(mundo, j, b, perigo) {
  const quarteis = mundo.predios.filter((c) => c.dono === j.id && c.ordem && CONSTRUCOES[c.tipo].familia === 'quartel');
  if (!quarteis.length) return;
  const mandar = (modo, i) => {
    if (b.ordem === `${modo}${i}${quarteis.length}`) return;
    b.ordem = `${modo}${i}${quarteis.length}`;
    comandar(mundo, j.id, { c: 'ordem', ids: quarteis.map((c) => c.id), modo, i });
  };
  const d = mundo.dificuldadeDe(j);
  const casa = mundo.nexoDe(j.id);
  const gente = mundo.tropas.reduce((n, u) => n + (u.dono === j.id ? 1 : 0), 0);
  if (perigo) { b.atacando = false; mandar('defender', mundo.mapa.grade.em(perigo.x, perigo.z)); return; }
  if (b.atacando && gente < d.exercito * 0.3) b.atacando = false;
  // a cada onda, junta mais gente que na anterior
  if (!b.atacando && mundo.tempo >= d.tregua && gente >= Math.min(d.exercito + b.ondas * 2, d.teto)) { b.atacando = true; b.ondas++; b.alvo = null; }
  if (b.atacando) {
    const alvoVivo = b.alvo && (b.alvo.classe === 'b' ? !mundo.aliados(b.alvo.dono, j.id) : b.alvo.vida > 0);
    if (!alvoVivo) {
      const rivais = mundo.bandeiras.filter((o) => !mundo.aliados(o.dono, j.id) && (o.dono || mundo.sorte() < 0.3)).sort((x, y) => dist(x, casa) - dist(y, casa));
      const aliado = alvoDoTime(mundo, j);
      b.alvo = aliado && mundo.sorte() < 0.7 ? aliado : rivais.length && (b.ondas < 3 || mundo.sorte() < 0.25) ? rivais[0] : rivalMaisPerto(mundo, j);
    }
    if (b.alvo) mandar('atacar', (b.alvo.classe === 'b' && b.alvo.dono && protegida(mundo, b.alvo) ? mundo.nexoEm[mundo.mapa.regiao[b.alvo.i]] : b.alvo).i);
    return;
  }
  // em casa, espera na bandeira própria mais perto do rival
  const rival = rivalMaisPerto(mundo, j);
  const minhas = mundo.bandeiras.filter((o) => o.dono === j.id);
  const posto = rival && minhas.length ? minhas.sort((x, y) => dist(x, rival) - dist(y, rival))[0] : casa;
  mandar('defender', posto.i);
}

function guiarHeroi(mundo, j, b, perigo) {
  const { h } = j;
  const casa = mundo.nexoDe(j.id);
  const parar = () => { b.destino = null; };
  if (h.morto) return parar();
  const f = heroiPorId(h.tipo);
  const vida = h.vida / h.vidaMax;
  if (vida < 0.32) b.fugindo = true;
  if (vida > 0.85) b.fugindo = false;
  const inimigo = inimigoPerto(mundo, j.id, h.x, h.z, 15);
  if (inimigo && mundo.sorte() < mundo.dificuldadeDe(j).habil) {
    let perto = 0;
    moveisPerto(mundo, h.x, h.z, 7, (e) => { if (!mundo.aliados(e.dono, j.id)) perto += e.classe === 'h' ? 3 : 1; });
    const n = Math.floor(mundo.sorte() * 3);
    const { id } = f.habilidades[n];
    const defesa = id === 'cura';
    const casaPara = dist(h, casa) || 1;
    const pulo = id === 'rolar' || id === 'foguete' || id === 'cogumelo';
    if (defesa ? vida < 0.65 && perto : pulo ? b.fugindo && perto : perto >= 2 || dist(h, inimigo) < f.alcance) comandar(mundo, j.id, pulo ? { c: 'habilidade', n, x: ((casa.x - h.x) / casaPara) * 9, z: ((casa.z - h.z) / casaPara) * 9 } : { c: 'habilidade', n });
  }
  if (b.fugindo) { h.tarefa = null; b.destino = ir(h, casa, 4); return; }
  if (h.tarefa) return parar();
  if (perigo) { b.destino = ir(h, perigo, f.alcance * 0.7); return; }
  // sozinho não entra em alcance de exército: recua para casa e volta depois
  let contra = 0;
  let favor = 1.5 * vida;
  moveisPerto(mundo, h.x, h.z, 13, (e) => { const k = e.classe === 'h' ? 2.5 * (e.vida / e.vidaMax) : 0.45; if (e === h) return; if (mundo.aliados(e.dono, j.id)) favor += k; else contra += k; });
  if (contra > favor * 1.6 + 1) { b.destino = ir(h, casa, 4); return; }
  const bau = mundo.coisas.filter((c) => c.tipo === 'bau' && dist(h, c) < 42).sort((x, y) => dist(h, x) - dist(h, y))[0];
  if (bau && vida > 0.5) { b.destino = ir(h, bau, 2.4); return; }
  const { bandeiras, tregua } = mundo.dificuldadeDe(j);
  const cheio = mundo.bandeiras.reduce((n, o) => n + (o.dono === j.id ? 1 : 0), 0) >= bandeiras;
  const tomar = !cheio && mundo.bandeiras.filter((o) => (!o.dono || mundo.tempo >= tregua) && !mundo.aliados(o.dono, j.id) && !(o.dono && protegida(mundo, o)) && !(b.evitar[o.n] > mundo.tempo)).sort((x, y) => dist(h, x) + dist(casa, x) * 0.6 + (x.dono ? 14 : 0) - dist(h, y) - dist(casa, y) * 0.6 - (y.dono ? 14 : 0))[0];
  // sem recurso para a próxima obra logo no começo: colhe um pouco à mão
  if (tomar && !(b.atacando && b.alvo && mundo.sorte() < 0.5)) {
    if (tomar !== b.meta) { b.meta = tomar; b.desde = mundo.tempo; }
    if (mundo.tempo - b.desde > 45) { b.evitar[tomar.n] = mundo.tempo + 60; b.meta = null; }
    b.destino = ir(h, tomar, BANDEIRA.circulo * 0.5);
    return;
  }
  if (b.atacando && b.alvo) {
    // vai com a tropa, um pouco atrás da linha de frente
    const linha = mundo.tropas.filter((u) => u.dono === j.id && u.partiu).sort((x, y) => dist(x, b.alvo) - dist(y, b.alvo))[2];
    if (linha) { b.destino = ir(h, linha, 3); return; }
  }
  b.destino = ir(h, casa, 6);
}

export function passoBot(mundo, j, dt) {
  const b = (j.mente ??= { espera: 1 + mundo.sorte(), plano: mundo.sorte.de(PLANOS), semLugar: {}, ondas: 0, atacando: false, alvo: null, ordem: '', evitar: {}, fugindo: false });
  b.espera -= dt;
  if (b.espera > 0) { if (mundo.passos % 3 === 0) guiar(mundo, j, b); return; }
  b.espera = mundo.dificuldadeDe(j).pensa * (0.8 + mundo.sorte() * 0.4);
  const casa = mundo.nexoDe(j.id);
  // a própria casa vem primeiro; sem nada nela e sem ataque em andamento, acode o companheiro
  const perigo = inimigoPerto(mundo, j.id, casa.x, casa.z, 24) ?? (b.atacando ? null : perigoNoTime(mundo, j));
  cuidarDaBase(mundo, j, b);
  comandarTropas(mundo, j, b, perigo);
  guiarHeroi(mundo, j, b, perigo);
  guiar(mundo, j, b);
}
