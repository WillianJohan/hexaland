// O que há para achar e quebrar pelo mapa: caixote solta recurso ou vida, barril explode, baú é o tesouro que todos veem
// no mapa e disputam.
import { avisar, dist, ferirArea, moveisPerto } from './combate.js';
import { COISAS, TESOURO } from './dados.js';
import { ganharXp } from './herois.js';
import { GRAMA, TERRA } from './mapa.js';
import { soltar } from './movimento.js';

export function criarCoisa(mundo, tipo, i) {
  const { grade } = mundo.mapa;
  const f = COISAS[tipo];
  const c = { id: mundo.novoId(), classe: 'o', tipo, dono: 0, i, x: grade.X[i], z: grade.Z[i], raio: f.raio, vida: f.vida, vidaMax: f.vida, abre: 0, ferido: -99, ultimo: 0 };
  mundo.coisas.push(c);
  mundo.coisaEm[i] = c;
  mundo.solidos[i] = f.raio;
  mundo.versaoChao++;
  for (const e of [...mundo.jogadores.map((j) => j.h), ...mundo.tropas]) if (e && dist(e, c) < 2) soltar(e, mundo.mapa, mundo.solidos);
  return c;
}
function tirar(mundo, c) {
  c.vida = 0;
  mundo.coisaEm[c.i] = null;
  mundo.solidos[c.i] = 0;
  mundo.versaoChao++;
}

function dar(mundo, c, id, ganho, xp) {
  const j = mundo.jogador(id);
  if (!j || j.fora) return;
  for (const r of ['m', 'p', 'c']) j.rec[r] += ganho[r] ?? 0;
  if (ganho.vida && !j.h.morto) j.h.vida = Math.min(j.h.vidaMax, j.h.vida + j.h.vidaMax * ganho.vida);
  j.numeros.achados++;
  ganharXp(mundo, id, xp);
  avisar(mundo, { e: 'saque', tipo: c.tipo, dono: id, x: c.x, z: c.z, g: ganho });
}
function quebrar(mundo, c) {
  tirar(mundo, c);
  if (c.tipo === 'barril') {
    const { area, dano } = COISAS.barril;
    ferirArea(mundo, c.x, c.z, area, dano, { dono: c.ultimo }, { predio: 1, lento: 1 });
    avisar(mundo, { e: 'boom', x: c.x, z: c.z, r: area, tipo: 'barril' });
    return;
  }
  avisar(mundo, { e: 'quebrou', x: c.x, z: c.z, tipo: c.tipo });
  const s = mundo.sorte();
  const n = 14 + Math.floor(mundo.sorte() * 9);
  dar(mundo, c, c.ultimo, s < 0.3 ? { vida: 0.35 } : { [s < 0.6 ? 'm' : s < 0.82 ? 'c' : 'p']: n }, 5);
}

function abrir(mundo, c, dt) {
  const quem = new Set();
  moveisPerto(mundo, c.x, c.z, TESOURO.perto, (e) => { if (e.classe === 'h') quem.add(e.dono); });
  const [id] = quem; // o primeiro do time a encostar fica com ele
  if (!quem.size || [...quem].some((o) => !mundo.aliados(o, id))) { if (!quem.size) c.abre = Math.max(0, c.abre - dt / 3); return; }
  c.abre += dt / TESOURO.segundos;
  if (c.abre < 1) return;
  tirar(mundo, c);
  mundo.jogador(id).h.furia = TESOURO.furia;
  dar(mundo, c, id, { ...TESOURO.ganho, vida: 1 }, TESOURO.xp);
  avisar(mundo, { e: 'tesouro', dono: id, x: c.x, z: c.z, geral: true });
}

// lugar justo: longe de construção e com distância parecida para quem ainda joga
function lugar(mundo) {
  const { grade, tiles } = mundo.mapa;
  const vivos = mundo.jogadores.filter((j) => !j.fora);
  let melhor = -1;
  let nota = Infinity;
  for (let n = 0; n < 40; n++) {
    const i = mundo.sorte.de(grade.validos);
    if ((tiles[i] !== GRAMA && tiles[i] !== TERRA) || mundo.predioEm[i] || mundo.coisaEm[i] || mundo.donoDoTile(i)) continue;
    const perto = new Map(); // de cada time, o nexus mais próximo
    for (const j of vivos) perto.set(j.time, Math.min(perto.get(j.time) ?? Infinity, dist({ x: grade.X[i], z: grade.Z[i] }, mundo.nexoDe(j.id))));
    const d = [...perto.values()].sort((a, b) => a - b);
    if (d[0] < 24 || mundo.coisas.some((c) => c.tipo === 'bau' && grade.dist(c.i, i) < 6)) continue;
    const k = d[1] === undefined ? 0 : d[1] - d[0];
    if (k < nota) { nota = k; melhor = i; }
  }
  return melhor;
}

export function passoCoisas(mundo, dt) {
  for (const c of [...mundo.coisas]) { if (c.tipo === 'bau') abrir(mundo, c, dt); else if (c.vida <= 0) quebrar(mundo, c); }
  if (mundo.coisas.some((c) => c.vida <= 0 && !mundo.coisaEm[c.i])) mundo.coisas = mundo.coisas.filter((c) => mundo.coisaEm[c.i] === c);
  if (mundo.tempo < mundo.proximoBau) return;
  mundo.proximoBau = mundo.tempo + TESOURO.cada;
  if (mundo.coisas.filter((c) => c.tipo === 'bau').length >= Math.max(2, mundo.jogadores.length - 1)) return;
  const i = lugar(mundo);
  if (i < 0) return;
  const c = criarCoisa(mundo, 'bau', i);
  avisar(mundo, { e: 'bau', x: c.x, z: c.z, geral: true });
}
