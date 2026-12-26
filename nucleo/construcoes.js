// Construções: levantar, produzir, treinar tropa, atirar, melhorar, ruir em terreno perdido e cair.
import { atirar, avisar, inimigoPerto } from './combate.js';
import { CONSTRUCOES, NEXO, POR_NIVEL, RAIO_PREDIO, REGRAS, TAMANHOS, TROPAS, alcanceTorre, danoTorre, intervaloTreino, maxTropas, podePagar, ritmoTorre } from './dados.js';
import { ganharXp } from './herois.js';
import { PASSO } from './hex.js';
import { NOME_TILE, RAIO_SOLIDO } from './mapa.js';
import { soltar } from './movimento.js';
import { criarTropa } from './tropas.js';

const cobrar = (rec, custo) => { for (const r of ['m', 'p', 'c']) rec[r] -= custo[r] ?? 0; };

export function criarNexo(mundo, dono, i, nv) {
  const { grade } = mundo.mapa;
  const c = {
    id: mundo.novoId(), classe: 'c', tipo: 'nexo', dono, i, x: grade.X[i], z: grade.Z[i], raio: NEXO.raio, vida: NEXO.vida, vidaMax: NEXO.vida,
    pronto: 1, nv, espera: 0, ferido: -99, golpe: -99, tropas: [],
  };
  mundo.predios.push(c);
  mundo.predioEm[i] = c;
  mundo.nexoEm[mundo.mapa.regiao[i]] = c;
  mundo.solidos[i] = NEXO.raio;
  mundo.versaoChao++;
  return c;
}

// por que não dá para construir aqui; '' = dá
export function impedimento(mundo, j, tipo, i) {
  const f = CONSTRUCOES[tipo];
  if (!f || !Number.isInteger(i) || !mundo.mapa.tiles[i]) return 'invalido';
  if (mundo.predioEm[i] || mundo.coisaEm[i]) return 'ocupado';
  if (!f.em.includes(NOME_TILE[mundo.mapa.tiles[i]])) return 'chao';
  if (mundo.donoDoTile(i) !== j.id) return 'terreno';
  if (tipo === 'nexo' && mundo.tempo > REGRAS.horaFinal) return 'final';
  if (tipo === 'nexo' && mundo.nexoEm[mundo.mapa.regiao[i]]) return 'nexo';
  if (!podePagar(j.rec, f.custo)) return 'recursos';
  return '';
}

export function construir(mundo, j, tipo, i) {
  const motivo = impedimento(mundo, j, tipo, i);
  if (motivo) { avisar(mundo, { e: 'nao', para: j.id, motivo }); return null; }
  const f = CONSTRUCOES[tipo];
  const { grade } = mundo.mapa;
  cobrar(j.rec, f.custo);
  const raio = tipo === 'nexo' ? NEXO.raioExtra : RAIO_PREDIO;
  const vida = f.vida * (tipo === 'nexo' ? 1 + POR_NIVEL.muralha * j.evo.muralha : 1);
  const c = {
    id: mundo.novoId(), classe: 'c', tipo, dono: j.id, i, x: grade.X[i], z: grade.Z[i], raio, vida: vida * 0.25, vidaMax: vida,
    pronto: 0, nv: j.nv[tipo], espera: 0, treino: 0, ferido: -99, golpe: -99, tropas: [], ruindo: false,
    ordem: { modo: 'defender', x: grade.X[i], z: grade.Z[i], i },
  };
  mundo.predios.push(c);
  mundo.predioEm[i] = c;
  mundo.solidos[i] = raio;
  if (tipo === 'nexo') mundo.nexoEm[mundo.mapa.regiao[i]] = c;
  mundo.versaoChao++;
  // quem estava em cima sai de lado
  for (const e of [...mundo.jogadores.map((o) => o.h), ...mundo.tropas]) if (Math.hypot(e.x - c.x, e.z - c.z) < raio + 0.8) soltar(e, mundo.mapa, mundo.solidos);
  j.numeros.obras++;
  avisar(mundo, { e: 'obra', x: c.x, z: c.z, tipo, dono: j.id });
  return c;
}

export function demolir(mundo, j, c) {
  const { custo } = CONSTRUCOES[c.tipo];
  const k = REGRAS.devolve * (c.vida / c.vidaMax);
  for (const r of ['m', 'p', 'c']) j.rec[r] += Math.round((custo[r] ?? 0) * k);
  c.vida = 0;
  c.ultimo = 0;
}

const renda = (mundo, j) => (j.bot ? mundo.dificuldadeDe(j).renda : 1);

function produzir(mundo, c, f, j, dt) {
  const mais = (1 + 0.4 * c.nv[0]) * (1 + POR_NIVEL.fartura * j.evo.fartura);
  if (f.porSeg) {
    c.vizinhos ??= mundo.mapa.grade.vizinhos[c.i].filter((v) => v >= 0 && mundo.mapa.tiles[v] === mundo.mapa.tiles[c.i]).length;
    c.monte = (c.monte ?? 0) + f.porSeg * (1 + 0.12 * c.vizinhos) * mais * renda(mundo, j) * dt;
  } else {
    c.espera += dt;
    if (c.espera >= f.colheita) { c.espera = 0; c.monte = (c.monte ?? 0) + f.rende[NOME_TILE[mundo.mapa.tiles[c.i]]] * mais * renda(mundo, j); }
  }
  // entrega em punhados, para aparecer na tela
  if (c.monte >= (f.porSeg ? 4 : 1)) {
    j.rec[f.recurso] += c.monte;
    avisar(mundo, { e: 'rendeu', para: j.id, r: f.recurso, n: Math.round(c.monte), x: c.x, z: c.z });
    c.monte = 0;
  }
}

function treinar(mundo, c, f, j, dt) {
  const max = maxTropas(c.tipo, c.nv);
  if (c.tropas.length >= max || j.pop >= TAMANHOS[mundo.mapa.tamanho].popMax) { c.treino = Math.min(c.treino, 0.9); return; }
  c.treino += dt / intervaloTreino(c.tipo, c.nv);
  if (c.treino < 1) return;
  const { comida } = TROPAS[f.tropa];
  c.comFome = j.rec.c < comida;
  if (c.comFome) { c.treino = 1; return; }
  j.rec.c -= comida;
  j.pop++;
  j.numeros.tropas++;
  c.treino = 0;
  c.tropas.push(criarTropa(mundo, c));
  avisar(mundo, { e: 'nasceu', x: c.x, z: c.z, tipo: f.tropa, dono: c.dono });
}

function vigiar(mundo, c, dt, alcance, dano, ritmo, tiro, opcoes) {
  c.espera -= dt;
  if (c.espera > 0) return;
  const alvo = inimigoPerto(mundo, c.dono, c.x, c.z, alcance * PASSO);
  if (!alvo) { c.espera = 0.2; return; }
  c.espera = ritmo;
  c.golpe = mundo.tempo;
  atirar(mundo, c, alvo, tiro, dano, opcoes);
}

export function passoPredio(mundo, c, dt) {
  if (c.vida <= 0) return; // já caiu neste passo: nem obra nem conserto trazem de volta
  const j = mundo.jogador(c.dono);
  const f = CONSTRUCOES[c.tipo];
  c.ruindo = !mundo.aliados(mundo.donoDoTile(c.i), c.dono); // se o companheiro retomar a área, a obra se salva
  if (c.ruindo) { c.vida -= c.vidaMax * REGRAS.ruina * dt; return; }
  if (c.pronto < 1) {
    c.pronto = Math.min(1, c.pronto + dt / f.obra);
    c.vida = Math.min(c.vidaMax, c.vida + (c.vidaMax * 0.75 * dt) / f.obra);
    if (c.pronto === 1) { avisar(mundo, { e: 'pronto', x: c.x, z: c.z, tipo: c.tipo, dono: c.dono }); ganharXp(mundo, c.dono, REGRAS.xp.obra); }
    return;
  }
  if (c.tipo === 'nexo' && mundo.tempo > REGRAS.horaFinal) {
    const bandeiras = mundo.bandeiras.reduce((n, b) => n + (mundo.aliados(b.dono, c.dono) ? 1 : 0), 0);
    c.vida -= c.vidaMax * NEXO.ruinaFinal * ((mundo.tempo - REGRAS.horaFinal) / 240) * (c.raio === NEXO.raioExtra ? 3 : 1) / (1 + bandeiras) * dt;
  }
  if (c.tipo === 'nexo') { vigiar(mundo, c, dt, NEXO.alcanceTiles + (c.nv[0] > 2 ? 1 : 0), NEXO.dano * (1 + POR_NIVEL.torreta * c.nv[0]), NEXO.ritmo, 'magia', {}); return; } // só o nexus não se conserta sozinho
  if (mundo.tempo - c.ferido > 6) c.vida = Math.min(c.vidaMax, c.vida + c.vidaMax * 0.02 * dt);
  if (f.familia === 'mina') produzir(mundo, c, f, j, dt);
  else if (f.familia === 'quartel') treinar(mundo, c, f, j, dt);
  else vigiar(mundo, c, dt, alcanceTorre(c.tipo, c.nv), danoTorre(c.tipo, c.nv), ritmoTorre(c.tipo, c.nv), f.tiro, { area: f.area, lento: f.lento });
}

export function cairPredio(mundo, c) {
  mundo.predioEm[c.i] = null;
  if (c.tipo === 'nexo') mundo.nexoEm[mundo.mapa.regiao[c.i]] = null;
  mundo.versaoChao++;
  mundo.solidos[c.i] = RAIO_SOLIDO[mundo.mapa.tiles[c.i]];
  avisar(mundo, { e: 'caiu', x: c.x, z: c.z, tipo: c.tipo, dono: c.dono, por: c.ultimo });
  // tropa sem quartel continua com a última ordem, mas ninguém mais repõe
}
