// O que cada habilidade faz. A ficha (nome, recarga, texto) está em dados.js, na lista de cada herói.
import { avisar, criarZona, ferir, ferirArea, inimigoPerto, moveisPerto, predioPerto } from './combate.js';
import { heroiPorId } from './dados.js';
import { deslocar, soltar } from './movimento.js';

// a mira é automática: o inimigo mais perto no alcance; sem ninguém, para a frente
function mirar(mundo, h, alcance) {
  const alvo = inimigoPerto(mundo, h.dono, h.x, h.z, alcance) ?? predioPerto(mundo, h.dono, h.x, h.z, alcance, true);
  if (alvo) return { x: alvo.x, z: alvo.z, rumo: Math.atan2(alvo.z - h.z, alvo.x - h.x), alvo };
  return { x: h.x + Math.cos(h.rumo) * alcance * 0.6, z: h.z + Math.sin(h.rumo) * alcance * 0.6, rumo: h.rumo, alvo: null };
}
function voar(mundo, h, distancia, rumo) {
  for (let n = 0; n < 12; n++) deslocar(h, Math.cos(rumo) * distancia, Math.sin(rumo) * distancia, 1 / 12, mundo.mapa, mundo.solidos);
  soltar(h, mundo.mapa, mundo.solidos);
}
const amigos = (mundo, h, raio, fn) => moveisPerto(mundo, h.x, h.z, raio, (e) => { if (e.dono === h.dono) fn(e); });

const FAZER = {
  giro(mundo, h, f) { ferirArea(mundo, h.x, h.z, 4.4, 46 * f, h, { predio: 0.8 }); },
  investida(mundo, h, f) {
    const { rumo } = mirar(mundo, h, 9);
    const feridos = new Set();
    h.rumo = rumo;
    for (let n = 0; n < 6; n++) {
      voar(mundo, h, 1.5, rumo);
      moveisPerto(mundo, h.x, h.z, 1.6, (e) => { if (!feridos.has(e)) { feridos.add(e); ferir(mundo, e, 38 * f, h, { lento: 1.5 }); } });
    }
    const p = predioPerto(mundo, h.dono, h.x, h.z, 2, true);
    if (p) ferir(mundo, p, 50 * f, h);
  },
  escudo(mundo, h) { amigos(mundo, h, 8, (e) => { e.escudo = 4.5; }); h.escudo = 4.5; },
  chuva(mundo, h, f) {
    const m = mirar(mundo, h, 15);
    criarZona(mundo, { tipo: 'chuva', dono: h.dono, x: m.x, z: m.z, raio: 4.2, resta: 3, cada: 0.5, dano: 13 * f });
  },
  rolar(mundo, h) { h.intocavel = 0.45; h.furia = 3.2; voar(mundo, h, 7.5, h.rumo); },
  flechona(mundo, h, f) {
    const { rumo } = mirar(mundo, h, 20);
    const c = Math.cos(rumo);
    const s = Math.sin(rumo);
    const feridos = new Set();
    h.rumo = rumo;
    for (let d = 1.5; d <= 24; d += 1.5) {
      const p = { x: h.x + c * d, z: h.z + s * d };
      moveisPerto(mundo, p.x, p.z, 1.1, (e) => { if (!feridos.has(e)) { feridos.add(e); ferir(mundo, e, 80 * f, h); } });
      const k = mundo.mapa.grade.em(p.x, p.z);
      const b = k >= 0 && mundo.predioEm[k];
      if (b && !feridos.has(b)) { feridos.add(b); ferir(mundo, b, 80 * f, h, { predio: 0.7 }); }
    }
  },
  fogo(mundo, h, f) {
    const m = mirar(mundo, h, 14);
    ferirArea(mundo, m.x, m.z, 3.4, 48 * f, h, { predio: 0.9 });
    avisar(mundo, { e: 'boom', x: m.x, z: m.z, r: 3.4, tipo: 'fogo' });
    criarZona(mundo, { tipo: 'fogo', dono: h.dono, x: m.x, z: m.z, raio: 3, resta: 3, cada: 0.5, dano: 7 * f });
  },
  gelo(mundo, h, f) { ferirArea(mundo, h.x, h.z, 7, 16 * f, h, { gelo: 2, lento: 3.5, predio: 0.3 }); },
  cura(mundo, h, f) { amigos(mundo, h, 9, (e) => { e.vida = Math.min(e.vidaMax, e.vida + (e === h ? 90 * f : e.vidaMax * 0.6)); }); },
  bombao(mundo, h, f) {
    const m = mirar(mundo, h, 13);
    mundo.zonas.push({ tipo: 'bombao', dono: h.dono, x: m.x, z: m.z, raio: 4.6, resta: 0.7, proximo: 0.65, cada: 9, dano: 72 * f, predio: 2 });
    avisar(mundo, { e: 'bombao', x: h.x, z: h.z, x2: m.x, z2: m.z, r: 4.6, t: 0.65 });
  },
  mina(mundo, h, f) {
    const minhas = mundo.minas.filter((m) => m.dono === h.dono);
    if (minhas.length >= 4) mundo.minas.splice(mundo.minas.indexOf(minhas[0]), 1);
    mundo.minas.push({ id: mundo.novoId(), dono: h.dono, x: h.x, z: h.z, arma: 0.8, dano: 62 * f });
  },
  foguete(mundo, h, f) {
    ferirArea(mundo, h.x, h.z, 3.8, 42 * f, h, { predio: 1.2, lento: 1.5 });
    avisar(mundo, { e: 'boom', x: h.x, z: h.z, r: 3.8, tipo: 'bombao' });
    h.intocavel = 0.5;
    voar(mundo, h, 10, h.rumo);
  },
};

export function usarHabilidade(mundo, h, n) {
  const ficha = heroiPorId(h.tipo).habilidades[n];
  if (!ficha || h.morto || h.gelo > 0 || h.recargas[n] > 0) return false;
  const antes = { x: h.x, z: h.z };
  FAZER[ficha.id](mundo, h, h.forca);
  h.recargas[n] = ficha.recarga;
  avisar(mundo, { e: 'hab', id: h.id, hab: ficha.id, x: antes.x, z: antes.z, x2: h.x, z2: h.z, rumo: h.rumo });
  return true;
}
