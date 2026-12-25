// Quem fere quem: procurar alvo, tirar vida, projétil e zona no chão.
import { REGRAS } from './dados.js';

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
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
    if (e.dono === dono) return;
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
    if (!c || c.dono === dono || c.vida <= 0 || (c.classe === 'b' && (!bandeiras || !c.dono))) return;
    const d = Math.hypot(c.x - x, c.z - z) - c.raio;
    if (d < menor) { menor = d; melhor = c; }
  });
  return melhor;
}

export function ferir(mundo, alvo, dano, autor, { predio = 1, lento = 0, gelo = 0 } = {}) {
  if (alvo.vida <= 0 || alvo.dono === autor.dono || alvo.morto) return;
  if (alvo.classe === 'b' && !alvo.dono) return;
  let d = dano;
  if (alvo.classe === 'c' || alvo.classe === 'b') {
    d *= predio;
    if (mundo.tempo > REGRAS.horaFinal) d *= 1 + (mundo.tempo - REGRAS.horaFinal) / 75;
    alvo.ferido = mundo.tempo;
    if (alvo.tipo === 'nexo') avisarAtaque(mundo, alvo);
  } else {
    if (alvo.escudo > 0) d *= 0.4;
    if (alvo.intocavel > 0) return;
    if (lento) alvo.lento = Math.max(alvo.lento, lento);
    if (gelo) alvo.gelo = Math.max(alvo.gelo, alvo.classe === 'h' ? gelo * 0.6 : gelo);
    alvo.ferido = mundo.tempo;
  }
  alvo.vida -= d;
  alvo.ultimo = autor.dono;
}

function avisarAtaque(mundo, nexo) {
  if (mundo.tempo - (nexo.alarme ?? -99) < 12) return;
  nexo.alarme = mundo.tempo;
  avisar(mundo, { e: 'alarme', para: nexo.dono, x: nexo.x, z: nexo.z });
}

export function ferirArea(mundo, x, z, raio, dano, autor, opcoes = {}) {
  moveisPerto(mundo, x, z, raio, (e) => ferir(mundo, e, dano, autor, opcoes));
  const i = mundo.mapa.grade.em(x, z);
  if (i < 0) return;
  mundo.mapa.grade.emVolta(i, Math.ceil(raio / 3) + 1, (k) => {
    const c = mundo.predioEm[k];
    if (c && Math.hypot(c.x - x, c.z - z) <= raio + c.raio) ferir(mundo, c, dano, autor, opcoes);
  });
}

// projétil teleguiado: a regra só espera a hora de chegar; o voo é desenhado na tela
const VOO = { flecha: 26, flechona: 40, magia: 18, bomba: 13, pedra: 14, gelo: 20 };
export function atirar(mundo, autor, alvo, tiro, dano, { area = 0, predio = 1, lento = 0 } = {}) {
  const t = Math.max(0.08, dist(autor, alvo) / VOO[tiro]);
  mundo.voando.push({ alvo, x: alvo.x, z: alvo.z, t, tiro, dano, dono: autor.dono, area, predio, lento });
  avisar(mundo, { e: 'tiro', tiro, x: autor.x, z: autor.z, a: autor.id, x2: alvo.x, z2: alvo.z, id: alvo.id, t, y: autor.classe === 'c' ? 1 : 0 });
}

export function passoProjeteis(mundo, dt) {
  const { voando } = mundo;
  let n = 0;
  for (const p of voando) {
    if (p.alvo.vida > 0) { p.x = p.alvo.x; p.z = p.alvo.z; }
    p.t -= dt;
    if (p.t > 0) { voando[n++] = p; continue; }
    if (p.area) {
      ferirArea(mundo, p.x, p.z, p.area, p.dano, p, p);
      avisar(mundo, { e: 'boom', x: p.x, z: p.z, r: p.area, tipo: p.tiro });
    } else ferir(mundo, p.alvo, p.dano, p, p);
  }
  voando.length = n;
}

// zonas que ferem por um tempo (chuva de flechas, chão em chamas)
export function criarZona(mundo, z) {
  mundo.zonas.push({ proximo: 0, ...z });
  avisar(mundo, { e: 'zona', tipo: z.tipo, x: z.x, z: z.z, r: z.raio, t: z.resta });
}
export function passoZonas(mundo, dt) {
  mundo.zonas = mundo.zonas.filter((z) => {
    z.resta -= dt;
    z.proximo -= dt;
    if (z.proximo <= 0) { z.proximo += z.cada; ferirArea(mundo, z.x, z.z, z.raio, z.dano, z, { predio: z.predio ?? 0.5 }); }
    return z.resta > 0;
  });
  mundo.minas = mundo.minas.filter((m) => {
    if ((m.arma -= dt) > 0 || !inimigoPerto(mundo, m.dono, m.x, m.z, 1.6)) return true;
    ferirArea(mundo, m.x, m.z, 3.6, m.dano, m, { predio: 1 });
    avisar(mundo, { e: 'boom', x: m.x, z: m.z, r: 3.6, tipo: 'bombao' });
    return false;
  });
}
