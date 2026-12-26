// Quem fere quem: procurar alvo, tirar vida, projétil e zona no chão.
import { DIFICULDADES, POR_NIVEL, REGRAS } from './dados.js';
import { MOITA } from './mapa.js';

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// de cima para baixo o golpe pesa mais
export const doAlto = (mundo, a, b) => { const { grade, niveis } = mundo.mapa; return niveis[grade.em(a.x, a.z)] > niveis[grade.em(b.x, b.z)] ? REGRAS.doAlto : 1; };
export const avisar = (mundo, evento) => mundo.eventos.push(evento);

// os móveis de cada tile, refeito a cada passo
export function repartirCelas(mundo) {
  for (const i of mundo.ocupadas) mundo.celas[i].length = 0;
  mundo.ocupadas.length = 0;
  const por = (e) => {
    const i = mundo.mapa.grade.em(e.x, e.z);
    if (i < 0) return;
    const c = (mundo.celas[i] ??= []);
    if (!c.length) mundo.ocupadas.push(i);
    c.push(e);
  };
  for (const j of mundo.jogadores) if (!j.fora && !j.h.morto) por(j.h);
  for (const u of mundo.tropas) if (u.vida > 0) por(u);
}

export function moveisPerto(mundo, x, z, raio, fn) {
  const i = mundo.mapa.grade.em(x, z);
  if (i < 0) return;
  mundo.mapa.grade.emVolta(i, Math.ceil(raio / 3) + 1, (k) => {
    const c = mundo.celas[k];
    if (c) for (const e of c) if (e.vida > 0 && Math.hypot(e.x - x, e.z - z) <= raio + e.raio) fn(e);
  });
}

export function inimigoPerto(mundo, dono, x, z, raio) {
  let melhor = null;
  let menor = Infinity;
  moveisPerto(mundo, x, z, raio, (e) => {
    if (e.oculto || mundo.aliados(e.dono, dono)) return;
    const d = Math.hypot(e.x - x, e.z - z) - e.raio;
    if (d < menor) { menor = d; melhor = e; }
  });
  return melhor;
}

// construção, nexus ou (se `bandeiras`) bandeira rival mais perto
export function predioPerto(mundo, dono, x, z, raio, bandeiras = false) {
  const i = mundo.mapa.grade.em(x, z);
  if (i < 0) return null;
  let melhor = null;
  let menor = raio;
  mundo.mapa.grade.emVolta(i, Math.ceil(raio / 3) + 1, (k) => {
    const c = mundo.predioEm[k];
    if (!c || c.vida <= 0 || mundo.aliados(c.dono, dono) || (c.classe === 'b' && (!bandeiras || !c.dono))) return;
    const d = Math.hypot(c.x - x, c.z - z) - c.raio;
    if (d < menor) { menor = d; melhor = c; }
  });
  return melhor;
}

// caixote ao alcance; barril só interessa com um rival do lado
export function coisaPerto(mundo, dono, x, z, raio) {
  const i = mundo.mapa.grade.em(x, z);
  if (i < 0) return null;
  let melhor = null;
  let menor = raio;
  mundo.mapa.grade.emVolta(i, Math.ceil(raio / 3) + 1, (k) => {
    const c = mundo.coisaEm[k];
    if (!c || c.tipo === 'bau' || c.vida <= 0) return;
    const d = Math.hypot(c.x - x, c.z - z) - c.raio;
    if (d < menor && (c.tipo !== 'barril' || inimigoPerto(mundo, dono, c.x, c.z, 3.4))) { menor = d; melhor = c; }
  });
  return melhor;
}

// nexus de pé na área segura a bandeira dela: primeiro cai o nexus
export const protegida = (mundo, b) => { const c = mundo.nexoEm[mundo.mapa.regiao[b.i]]; return !!c && mundo.aliados(c.dono, b.dono) && c.pronto === 1 && mundo.tempo <= REGRAS.horaFinal; };

export function ferir(mundo, alvo, dano, autor, { predio = 1, lento = 0, gelo = 0, preso = 0 } = {}) {
  if (alvo.vida <= 0 || alvo.morto || mundo.aliados(alvo.dono, autor.dono)) return;
  if (alvo.classe === 'b' && !alvo.dono) return;
  if (alvo.classe === 'o') { if (alvo.tipo !== 'bau') { alvo.vida -= dano; alvo.ultimo = autor.dono; } return; }
  const evo = mundo.jogador(alvo.dono)?.evo;
  let d = dano * (1 + POR_NIVEL.garra * (mundo.jogador(autor.dono)?.evo.garra ?? 0));
  const { bot } = mundo.jogador(autor.dono) ?? {};
  if (bot) d *= DIFICULDADES[bot].dano;
  if (alvo.classe === 'c' || alvo.classe === 'b') {
    if (alvo.classe === 'b' && protegida(mundo, alvo)) return;
    d *= predio * (mundo.tempo > REGRAS.horaFinal ? 1 : 1 - POR_NIVEL.blindagem * (evo?.muralha ?? 0));
    if (mundo.tempo > REGRAS.horaFinal) d *= 1 + (mundo.tempo - REGRAS.horaFinal) / 40;
    alvo.ferido = mundo.tempo;
    if (alvo.tipo === 'nexo') avisarAtaque(mundo, alvo);
  } else {
    d *= 1 - POR_NIVEL.blindagem * (evo?.muralha ?? 0);
    if (alvo.escudo > 0) d *= 0.4;
    if (alvo.intocavel > 0) return;
    if (lento) alvo.lento = Math.max(alvo.lento, lento);
    if (gelo) alvo.gelo = Math.max(alvo.gelo, alvo.classe === 'h' ? gelo * 0.6 : gelo);
    // preso: os pés não saem do lugar, mas as mãos continuam livres
    if (preso) alvo.preso = Math.max(alvo.preso, alvo.classe === 'h' ? preso * 0.6 : preso);
    alvo.ferido = mundo.tempo;
  }
  alvo.vida -= d;
  alvo.ultimo = autor.dono;
}

function avisarAtaque(mundo, nexo) {
  if (mundo.tempo - (nexo.alarme ?? -99) < 12) return;
  nexo.alarme = mundo.tempo;
  for (const j of mundo.jogadores) if (mundo.aliados(j.id, nexo.dono)) avisar(mundo, { e: 'alarme', para: j.id, dono: nexo.dono, x: nexo.x, z: nexo.z });
}

export function ferirArea(mundo, x, z, raio, dano, autor, opcoes = {}) {
  moveisPerto(mundo, x, z, raio, (e) => ferir(mundo, e, dano, autor, opcoes));
  const i = mundo.mapa.grade.em(x, z);
  if (i < 0) return;
  mundo.mapa.grade.emVolta(i, Math.ceil(raio / 3) + 1, (k) => {
    const c = mundo.predioEm[k];
    if (c && Math.hypot(c.x - x, c.z - z) <= raio + c.raio) ferir(mundo, c, dano, autor, opcoes);
    const o = mundo.coisaEm[k];
    if (o && Math.hypot(o.x - x, o.z - z) <= raio + o.raio) ferir(mundo, o, dano, autor);
  });
}

// projétil teleguiado: a regra só espera a hora de chegar; o voo é desenhado na tela
const VOO = { flecha: 26, flechona: 40, magia: 18, bomba: 13, pedra: 14, gelo: 20, semente: 22 };
export function atirar(mundo, autor, alvo, tiro, dano, { area = 0, predio = 1, lento = 0 } = {}) {
  const t = Math.max(0.08, dist(autor, alvo) / VOO[tiro]);
  mundo.voando.push({ alvo, x0: autor.x, z0: autor.z, x: alvo.x, z: alvo.z, t, tiro, dano: dano * doAlto(mundo, autor, alvo), dono: autor.dono, area, predio, lento });
  avisar(mundo, { e: 'tiro', tiro, x: autor.x, z: autor.z, a: autor.id, x2: alvo.x, z2: alvo.z, id: alvo.id, t, y: autor.classe === 'c' ? 1 : 0, dono: autor.dono });
}

// a cúpula rival no caminho: cobre onde o tiro chega e não cobre de onde ele saiu
function aparado(mundo, p) {
  const dentro = (z, x, zz) => Math.hypot(z.x - x, z.z - zz) <= z.raio;
  return mundo.zonas.some((z) => z.abrigo && !mundo.aliados(z.dono, p.dono) && dentro(z, p.x, p.z) && !dentro(z, p.x0, p.z0));
}
export function passoProjeteis(mundo, dt) {
  const { voando } = mundo;
  let n = 0;
  for (const p of voando) {
    if (p.alvo.vida > 0) { p.x = p.alvo.x; p.z = p.alvo.z; }
    p.t -= dt;
    if (p.t > 0) { voando[n++] = p; continue; }
    if (aparado(mundo, p)) { avisar(mundo, { e: 'aparou', x: p.x, z: p.z }); continue; }
    if (p.area) {
      ferirArea(mundo, p.x, p.z, p.area, p.dano, p, p);
      avisar(mundo, { e: 'boom', x: p.x, z: p.z, r: p.area, tipo: p.tiro });
    } else ferir(mundo, p.alvo, p.dano, p, p);
  }
  voando.length = n;
}

// quem está na moita só aparece se bater ou se um rival chegar perto
export function esconder(mundo) {
  const { grade, tiles } = mundo.mapa;
  const some = (e) => {
    const i = grade.em(e.x, e.z);
    if (i < 0 || tiles[i] !== MOITA || mundo.predioEm[i] || mundo.tempo - e.golpe < 1.2) return false;
    let achado = false;
    moveisPerto(mundo, e.x, e.z, REGRAS.acharNaMoita, (o) => { if (!mundo.aliados(o.dono, e.dono)) achado = true; });
    return !achado;
  };
  for (const j of mundo.jogadores) j.h.oculto = !j.fora && !j.h.morto && some(j.h);
  for (const u of mundo.tropas) u.oculto = some(u);
}

// zonas que agem por um tempo: chuva de flechas, chão em chamas, círculo de cura; e o que cai do céu com aviso antes
export function criarZona(mundo, z) {
  mundo.zonas.push({ proximo: 0, ...z });
  avisar(mundo, { e: 'zona', tipo: z.tipo, x: z.x, z: z.z, r: z.raio, t: z.resta, dono: z.dono });
}
// `cai` segundos depois explode; `depois` é a zona que fica no lugar
export function criarQueda(mundo, { cai, de, ...z }) {
  mundo.zonas.push({ ...z, proximo: cai, resta: cai + 0.05, cada: 99, queda: true });
  avisar(mundo, { e: 'queda', tipo: z.tipo, x: de.x, z: de.z, x2: z.x, z2: z.z, r: z.raio, t: cai, dono: z.dono });
}
function agir(mundo, z) {
  if (z.abrigo) return;
  if (z.atira) { const alvo = inimigoPerto(mundo, z.dono, z.x, z.z, z.raio) ?? predioPerto(mundo, z.dono, z.x, z.z, z.raio, true); if (alvo) atirar(mundo, z, alvo, z.atira, z.dano, { predio: 0.6 }); return; }
  if (z.cura) { moveisPerto(mundo, z.x, z.z, z.raio, (e) => { if (mundo.aliados(e.dono, z.dono)) e.vida = Math.min(e.vidaMax, e.vida + (e.classe === 'h' ? z.cura : e.vidaMax * 0.12)); }); return; }
  ferirArea(mundo, z.x, z.z, z.raio, z.dano, z, { predio: z.predio ?? 0.5, lento: z.lento, gelo: z.gelo });
  if (!z.queda) return;
  avisar(mundo, { e: 'boom', x: z.x, z: z.z, r: z.raio, tipo: z.tipo });
  if (z.depois) criarZona(mundo, { dono: z.dono, x: z.x, z: z.z, ...z.depois });
}
export function passoZonas(mundo, dt) {
  const novas = mundo.zonas;
  mundo.zonas = [];
  const ficam = novas.filter((z) => {
    z.resta -= dt;
    z.proximo -= dt;
    if (z.proximo <= 0) { z.proximo += z.cada; agir(mundo, z); }
    return z.resta > 0;
  });
  mundo.zonas = ficam.concat(mundo.zonas);
  mundo.minas = mundo.minas.filter((m) => {
    if ((m.arma -= dt) > 0 || !inimigoPerto(mundo, m.dono, m.x, m.z, 1.6)) return true;
    ferirArea(mundo, m.x, m.z, 3.6, m.dano, m, { predio: 1, lento: 2 });
    avisar(mundo, { e: 'boom', x: m.x, z: m.z, r: 3.6, tipo: 'bombao' });
    return false;
  });
}
