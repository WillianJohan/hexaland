// O herói: anda, bate sozinho em quem chega perto, corta árvore à mão, vai até a obra, morre e renasce.
import { atirar, avisar, dist, ferir, ferirArea, coisaPerto, doAlto, inimigoPerto, predioPerto } from './combate.js';
import { POR_NIVEL, REGRAS, heroiPorId } from './dados.js';
import { construir } from './construcoes.js';
import { ARVORE, PEDRA } from './mapa.js';
import { deslocar, soltar } from './movimento.js';
import { seguir } from './rota.js';

export function criarHeroi(mundo, jogador, nexo) {
  const f = heroiPorId(jogador.heroi);
  const h = {
    id: mundo.novoId(), classe: 'h', tipo: f.id, dono: jogador.id, x: nexo.x, z: nexo.z, rumo: Math.atan2(-nexo.z, -nexo.x), raio: 0.6,
    vida: f.vida, vidaMax: f.vida, nivel: 1, xp: 0, forca: 1, recargas: [0, 0, 0], espera: 0, coleta: 0,
    escudo: 0, gelo: 0, preso: 0, lento: 0, furia: 0, giro: 0, giroEm: 0, oculto: false, intocavel: 0, morto: 0, ferido: -99, golpe: -99, tarefa: null, andando: false,
  };
  porEmCasa(mundo, h, nexo);
  return h;
}
function porEmCasa(mundo, h, nexo) {
  const a = Math.atan2(-nexo.z, -nexo.x);
  h.x = nexo.x + Math.cos(a) * 3.6;
  h.z = nexo.z + Math.sin(a) * 3.6;
  soltar(h, mundo.mapa, mundo.solidos);
}

export function ganharXp(mundo, dono, xp) {
  const j = mundo.jogador(dono);
  if (!j || j.fora) return;
  const { h } = j;
  avisar(mundo, { e: 'pontos', para: dono, n: xp });
  h.xp += xp;
  while (h.nivel < REGRAS.nivelMax && h.xp >= REGRAS.xpNivel * h.nivel) {
    h.xp -= REGRAS.xpNivel * h.nivel;
    h.nivel++;
    h.forca = 1 + REGRAS.porNivel * (h.nivel - 1);
    const antes = h.vidaMax;
    h.vidaMax = Math.round(heroiPorId(h.tipo).vida * h.forca);
    if (!h.morto && h.vida > 0) h.vida += h.vidaMax - antes;
    avisar(mundo, { e: 'nivel', id: h.id, dono, x: h.x, z: h.z, n: h.nivel });
  }
}

// `serve`: de quem pode ser o nexus
const nexoMaisPerto = (mundo, h, serve) => { let melhor = mundo.nexoDe(h.dono); for (const c of mundo.nexoEm) if (c && serve(c.dono) && c.pronto === 1 && dist(c, h) < dist(melhor, h)) melhor = c; return melhor; };
const velocidadeDe = (h, j) => heroiPorId(h.tipo).velocidade * (1 + POR_NIVEL.passo * j.evo.passo) * (h.lento > 0 ? 0.6 : 1) * (h.furia > 0 ? 1.15 : 1) * (h.gelo > 0 || h.preso > 0 ? 0 : 1);

function bater(mundo, h, f) {
  const alvo = inimigoPerto(mundo, h.dono, h.x, h.z, f.alcance) ?? predioPerto(mundo, h.dono, h.x, h.z, f.alcance, true) ?? coisaPerto(mundo, h.dono, h.x, h.z, Math.min(f.alcance, 7));
  if (!alvo) return false;
  h.espera = f.ritmo / (h.furia > 0 ? 2 : 1);
  h.golpe = mundo.tempo;
  h.coleta = 0;
  if (!h.andando) h.rumo = Math.atan2(alvo.z - h.z, alvo.x - h.x);
  const dano = f.dano * h.forca * (f.tiro ? 1 : doAlto(mundo, h, alvo));
  if (f.tiro) atirar(mundo, h, alvo, f.tiro, dano, { area: f.area, predio: f.predio });
  else {
    // corpo a corpo bate em arco: pega também quem está colado no alvo
    ferir(mundo, alvo, dano, h, f);
    if (alvo.classe !== 'c') ferirArea(mundo, alvo.x, alvo.z, 1.2, dano * 0.4, h, { predio: 0 });
  }
  return true;
}

// parado ao lado de árvore ou pedra, colhe devagar: dá para recomeçar mesmo sem nada no bolso
function colher(mundo, h, j, dt) {
  if (h.andando) { h.coleta = 0; return; }
  const { grade, tiles } = mundo.mapa;
  const i = grade.em(h.x, h.z);
  for (const k of [i, ...grade.vizinhos[i]]) {
    if (k < 0 || (tiles[k] !== ARVORE && tiles[k] !== PEDRA) || mundo.predioEm[k]) continue;
    if (Math.hypot(grade.X[k] - h.x, grade.Z[k] - h.z) > mundo.solidos[k] + 1.5) continue;
    h.rumo = Math.atan2(grade.Z[k] - h.z, grade.X[k] - h.x);
    h.coleta += dt;
    if (h.coleta >= 0.8) {
      h.coleta = 0;
      h.golpe = mundo.tempo;
      const r = tiles[k] === ARVORE ? 'm' : 'p';
      j.rec[r] += 2;
      avisar(mundo, { e: 'colheu', para: j.id, r, n: 2, x: grade.X[k], z: grade.Z[k] });
    }
    return;
  }
}

function cumprirTarefa(mundo, h, j) {
  const { grade } = mundo.mapa;
  const { i, tipo } = h.tarefa;
  const p = { x: grade.X[i], z: grade.Z[i] };
  if (dist(h, p) <= REGRAS.alcanceObraTiles * 3.46) {
    h.tarefa = null;
    construir(mundo, j, tipo, i);
    return null;
  }
  const v = seguir(mundo, h, p);
  const d = dist(h, v) || 1;
  return { x: (v.x - h.x) / d, z: (v.z - h.z) / d };
}

export function passoHeroi(mundo, j, dt) {
  const { h } = j;
  const f = heroiPorId(h.tipo);
  for (let n = 0; n < 3; n++) h.recargas[n] = Math.max(0, h.recargas[n] - dt);
  if (h.morto) {
    const nexo = nexoMaisPerto(mundo, h, (dono) => dono === j.id);
    j.volta = nexo.i;
    h.morto -= dt;
    if (h.morto <= 0) {
      Object.assign(h, { morto: 0, vida: h.vidaMax, gelo: 0, preso: 0, lento: 0, escudo: 0, furia: 0, giro: 0, intocavel: 2, tarefa: null, ultimo: 0 });
      porEmCasa(mundo, h, nexo);
      avisar(mundo, { e: 'renasceu', id: h.id, x: h.x, z: h.z, dono: j.id });
    }
    return;
  }
  for (const c of ['escudo', 'gelo', 'preso', 'lento', 'furia', 'giro', 'intocavel']) h[c] = Math.max(0, h[c] - dt);
  h.espera -= dt;
  let { x, z } = j.entrada;
  const forca = Math.hypot(x, z);
  if (forca > 0.15) h.tarefa = null; // mexeu no direcional: desiste da obra
  else { x = z = 0; if (h.tarefa) { const v = cumprirTarefa(mundo, h, j); if (v) ({ x, z } = v); } }
  const n = Math.hypot(x, z);
  h.andando = n > 0 && h.gelo <= 0 && h.preso <= 0;
  if (h.andando) {
    const k = velocidadeDe(h, j) * Math.min(1, n) / n;
    h.rumo = Math.atan2(z, x);
    deslocar(h, x * k, z * k, dt, mundo.mapa, mundo.solidos);
  }
  const i = mundo.mapa.grade.em(h.x, h.z);
  const doTime = (dono) => mundo.aliados(dono, j.id);
  if (dist(h, nexoMaisPerto(mundo, h, doTime)) < 9) h.vida = Math.min(h.vidaMax, h.vida + h.vidaMax * REGRAS.curaNoNexo * dt);
  else if (doTime(mundo.donoDoTile(i)) && mundo.tempo - h.ferido > 3) h.vida = Math.min(h.vidaMax, h.vida + h.vidaMax * REGRAS.curaEmCasa * dt);
  if (h.gelo > 0) { h.giro = 0; return; }
  if (h.giro > 0) {
    h.golpe = mundo.tempo;
    h.giroEm -= dt;
    if (h.giroEm <= 0) { h.giroEm += 0.25; ferirArea(mundo, h.x, h.z, f.habilidades[0].raio, 12 * h.giroForca, h, { predio: 0.8 }); }
    return;
  }
  if (h.espera <= 0 && !bater(mundo, h, f)) {
    if (mundo.tempo - h.golpe > 1 || h.coleta >= 0) colher(mundo, h, j, dt);
  }
}

export function matarHeroi(mundo, j) {
  const { h } = j;
  h.vida = 0;
  h.morto = Math.min(REGRAS.renasceMax, REGRAS.renasce + (mundo.tempo / 60) * REGRAS.renasceMin);
  h.tarefa = null;
  j.numeros.mortes++;
  avisar(mundo, { e: 'morte', c: 'h', tipo: h.tipo, x: h.x, z: h.z, dono: j.id, por: h.ultimo });
  if (h.ultimo) { ganharXp(mundo, h.ultimo, REGRAS.xp.heroi); mundo.jogador(h.ultimo).numeros.herois++; }
}
