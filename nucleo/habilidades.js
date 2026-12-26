// O que cada habilidade faz. A ficha (nome, recarga, alcance, jeito de mirar) está em dados.js, na lista de cada herói.
// Quem joga pode mirar à mão (o comando traz o ponto) ou só tocar: aí a mira procura o rival mais perto.
import { avisar, criarQueda, criarZona, dist, ferir, ferirArea, inimigoPerto, moveisPerto, predioPerto } from './combate.js';
import { POR_NIVEL, heroiPorId } from './dados.js';
import { fechado } from './mapa.js';
import { deslocar, soltar } from './movimento.js';

function mirar(mundo, h, f, pedido) {
  const { alcance } = f;
  let dx;
  let dz;
  if (pedido) { dx = pedido.x; dz = pedido.z; } else if (f.mira === 'salto' && f.auto !== 'rival') { dx = Math.cos(h.rumo) * alcance; dz = Math.sin(h.rumo) * alcance; } else if (f.auto === 'eu') { dx = dz = 0; } else {
    const alvo = inimigoPerto(mundo, h.dono, h.x, h.z, alcance) ?? predioPerto(mundo, h.dono, h.x, h.z, alcance, true);
    if (alvo) { dx = alvo.x - h.x; dz = alvo.z - h.z; } else { const k = f.auto === 'pe' ? 0 : alcance * 0.6; dx = Math.cos(h.rumo) * k; dz = Math.sin(h.rumo) * k; }
  }
  const d = Math.hypot(dx, dz);
  if (d > alcance) { dx *= alcance / d; dz *= alcance / d; }
  return { x: h.x + dx, z: h.z + dz, d: Math.min(d, alcance), rumo: d > 0.05 ? Math.atan2(dz, dx) : h.rumo };
}
const empurrar = (mundo, e, rumo, quanto) => { for (let n = 0; n < 4; n++) deslocar(e, Math.cos(rumo) * quanto, Math.sin(rumo) * quanto, 0.25, mundo.mapa, mundo.solidos); };
// voa por cima de tudo; se cairia na água ou fora do mapa, desce antes
function voar(mundo, h, m) {
  const { grade, tiles } = mundo.mapa;
  h.intocavel = 0.6;
  h.rumo = m.rumo;
  let { d } = m;
  for (; d > 0; d -= 0.8) { const i = grade.em(h.x + Math.cos(m.rumo) * d, h.z + Math.sin(m.rumo) * d); if (i >= 0 && !fechado(tiles[i])) break; }
  if (d > 0) { h.x += Math.cos(m.rumo) * d; h.z += Math.sin(m.rumo) * d; }
  soltar(h, mundo.mapa, mundo.solidos);
}
// chama `fn` uma vez para cada rival móvel dentro da faixa que sai do herói
function naFaixa(mundo, h, m, ficha, fn) {
  const pegos = new Set();
  for (let d = 0.6; d <= ficha.alcance; d += 1.2) moveisPerto(mundo, h.x + Math.cos(m.rumo) * d, h.z + Math.sin(m.rumo) * d, ficha.largura, (e) => { if (!mundo.aliados(e.dono, h.dono)) pegos.add(e); });
  pegos.forEach(fn);
}

const FAZER = {
  // ---- Bravo
  giro(mundo, h, f) { h.giro = 1.7; h.giroEm = 0; h.giroForca = f; },
  investida(mundo, h, f, m, ficha) {
    const feridos = new Set();
    h.rumo = m.rumo;
    for (let andou = 0; andou < ficha.alcance; andou += 1) {
      empurrar(mundo, h, m.rumo, 1);
      moveisPerto(mundo, h.x, h.z, ficha.largura, (e) => {
        if (mundo.aliados(e.dono, h.dono)) return;
        if (!feridos.has(e)) { feridos.add(e); ferir(mundo, e, 42 * f, h, { lento: 1.5 }); }
        if (e.vida > 0) empurrar(mundo, e, m.rumo, 1); // leva junto quem pegou
      });
      const p = predioPerto(mundo, h.dono, h.x, h.z, 1, true);
      if (p && !feridos.has(p)) { feridos.add(p); ferir(mundo, p, 60 * f, h); }
    }
    ferirArea(mundo, h.x, h.z, 2.2, 14 * f, h, { predio: 0 });
    soltar(h, mundo.mapa, mundo.solidos);
  },
  escudo(mundo, h, f, m, ficha) { moveisPerto(mundo, h.x, h.z, ficha.raio, (e) => { if (mundo.aliados(e.dono, h.dono)) { e.escudo = 5 * ficha.dura; e.furia = Math.max(e.furia, e.escudo); } }); h.escudo = 5 * ficha.dura; h.furia = Math.max(h.furia, h.escudo); },
  // ---- Faísca
  chuva(mundo, h, f, m, ficha) { criarZona(mundo, { tipo: 'chuva', dono: h.dono, x: m.x, z: m.z, raio: ficha.raio, resta: 3, cada: 0.5, dano: 13 * f, lento: 0.8 }); },
  rolar(mundo, h, f, m, ficha) {
    h.intocavel = 0.45; h.furia = Math.max(h.furia, 3.2 * ficha.dura); h.rumo = m.rumo;
    for (let andou = 0; andou < m.d; andou += 1) empurrar(mundo, h, m.rumo, Math.min(1, m.d - andou));
    soltar(h, mundo.mapa, mundo.solidos);
  },
  flechona(mundo, h, f, m, ficha) {
    const c = Math.cos(m.rumo);
    const s = Math.sin(m.rumo);
    const feridos = new Set();
    const pegar = (e, k) => { if (!feridos.has(e)) { feridos.add(e); ferir(mundo, e, 78 * f, h, k); } };
    h.rumo = m.rumo;
    for (let d = 1.2; d <= ficha.alcance; d += 1.2) {
      const p = { x: h.x + c * d, z: h.z + s * d };
      moveisPerto(mundo, p.x, p.z, ficha.largura, (e) => pegar(e, { gelo: 0.7 }));
      const k = mundo.mapa.grade.em(p.x, p.z);
      if (k < 0) continue;
      for (const b of [mundo.predioEm[k], mundo.coisaEm[k]]) if (b && dist(b, p) < b.raio + ficha.largura) pegar(b, { predio: 0.7 });
    }
  },
  // ---- Orion
  fogo(mundo, h, f, m, ficha) {
    criarQueda(mundo, { tipo: 'fogo', dono: h.dono, de: h, x: m.x, z: m.z, raio: ficha.raio, cai: 0.6, dano: 60 * f, predio: 0.9, depois: { tipo: 'fogo', raio: ficha.raio * 0.85, resta: 3, cada: 0.5, dano: 7 * f } });
  },
  gelo(mundo, h, f, m, ficha) {
    ferirArea(mundo, m.x, m.z, ficha.raio, 18 * f, h, { gelo: 2 * ficha.dura, lento: 3.5, predio: 0.3 });
    avisar(mundo, { e: 'boom', x: m.x, z: m.z, r: ficha.raio, tipo: 'prisao' });
  },
  cura(mundo, h, f, m, ficha) { criarZona(mundo, { tipo: 'cura', dono: h.dono, x: m.x, z: m.z, raio: ficha.raio, resta: 5, cada: 0.5, cura: 11 * f }); },
  // ---- Pavio
  bombao(mundo, h, f, m, ficha) { criarQueda(mundo, { tipo: 'bombao', dono: h.dono, de: h, x: m.x, z: m.z, raio: ficha.raio, cai: 0.7, dano: 74 * f, predio: 2 }); },
  mina(mundo, h, f, m) {
    const minhas = mundo.minas.filter((o) => o.dono === h.dono);
    if (minhas.length >= 4) mundo.minas.splice(mundo.minas.indexOf(minhas[0]), 1);
    const p = { id: h.id, x: m.x, z: m.z };
    if (mundo.mapa.grade.em(p.x, p.z) < 0) { p.x = h.x; p.z = h.z; }
    soltar(p, mundo.mapa, mundo.solidos);
    mundo.minas.push({ id: mundo.novoId(), dono: h.dono, x: p.x, z: p.z, arma: 0.8, dano: 66 * f });
  },
  foguete(mundo, h, f, m, ficha) {
    const estourar = () => { ferirArea(mundo, h.x, h.z, ficha.raio, 34 * f, h, { predio: 1.2, lento: 1.5 }); avisar(mundo, { e: 'boom', x: h.x, z: h.z, r: ficha.raio, tipo: 'bombao' }); };
    estourar();
    voar(mundo, h, m);
    estourar();
  },
  // ---- Bigorna
  ima(mundo, h, f, m, ficha) {
    h.rumo = m.rumo;
    naFaixa(mundo, h, m, ficha, (e) => {
      ferir(mundo, e, 26 * f, h, { lento: 1.5 });
      if (e.vida <= 0 || e.intocavel > 0) return;
      for (let n = 0; n < 14 && dist(e, h) > 2.4; n++) empurrar(mundo, e, Math.atan2(h.z - e.z, h.x - e.x), Math.min(1, dist(e, h) - 2.2));
      soltar(e, mundo.mapa, mundo.solidos);
    });
  },
  cupula(mundo, h, f, m, ficha) { criarZona(mundo, { tipo: 'cupula', dono: h.dono, x: h.x, z: h.z, raio: ficha.raio, resta: 5 * ficha.dura, cada: 99, abrigo: true }); },
  marretada(mundo, h, f, m, ficha) {
    voar(mundo, h, m);
    ferirArea(mundo, h.x, h.z, ficha.raio, 48 * f, h, { predio: 1.3, gelo: 1, lento: 2 });
    avisar(mundo, { e: 'boom', x: h.x, z: h.z, r: ficha.raio, tipo: 'marreta' });
  },
  // ---- Jade
  flor(mundo, h, f, m, ficha) {
    const p = { id: h.id, x: m.x, z: m.z };
    if (mundo.mapa.grade.em(p.x, p.z) < 0) { p.x = h.x; p.z = h.z; }
    soltar(p, mundo.mapa, mundo.solidos);
    criarZona(mundo, { tipo: 'flor', dono: h.dono, x: p.x, z: p.z, raio: ficha.raio, resta: 8 * ficha.dura, proximo: 0.5, cada: 0.6, dano: 13 * f, atira: 'semente' });
  },
  cipo(mundo, h, f, m, ficha) { h.rumo = m.rumo; naFaixa(mundo, h, m, ficha, (e) => { ferir(mundo, e, 34 * f, h, { preso: 1.8 * ficha.dura, lento: 3 }); }); },
  cogumelo(mundo, h, f, m, ficha) {
    criarZona(mundo, { tipo: 'polen', dono: h.dono, x: h.x, z: h.z, raio: ficha.raio, resta: 4, cada: 0.5, dano: 9 * f, lento: 0.8, predio: 0.3 });
    voar(mundo, h, m);
  },
};

// `mira`: ponto pedido, em unidades do mundo a partir do herói; sem ele, automática
export function usarHabilidade(mundo, h, n, mira = null) {
  const ficha = heroiPorId(h.tipo).habilidades[n];
  if (!ficha || h.morto || h.gelo > 0 || h.recargas[n] > 0) return false;
  const m = mirar(mundo, h, ficha, mira);
  const antes = { x: h.x, z: h.z };
  h.golpe = mundo.tempo;
  const nv = mundo.jogador(h.dono).evo[`hab${n}`];
  FAZER[ficha.id](mundo, h, h.forca * (1 + POR_NIVEL.habForca * nv), m, { ...ficha, dura: 1 + 0.12 * nv });
  h.recargas[n] = ficha.recarga * (1 - POR_NIVEL.habRecarga * nv);
  avisar(mundo, { e: 'hab', id: h.id, dono: h.dono, hab: ficha.id, x: antes.x, z: antes.z, x2: h.x, z2: h.z, mx: m.x, mz: m.z, rumo: m.rumo });
  return true;
}
