// As tropas pensam sozinhas: enxergam até VISAO_TROPA tiles, brigam com o que veem e obedecem à ordem do quartel delas
// (defender uma área ou atacar um ponto).
import { atirar, avisar, dist, doAlto, ferir, inimigoPerto, predioPerto } from './combate.js';
import { POR_NIVEL, REGRAS, TROPAS, VISAO_TROPA, forcaTropa } from './dados.js';
import { PASSO } from './hex.js';
import { deslocar, soltar } from './movimento.js';
import { seguir } from './rota.js';

const VISTA = VISAO_TROPA * PASSO;
const COLEIRA = 6 * PASSO; // quem defende não persegue além disto

export function criarTropa(mundo, casa) {
  const { tropa } = mundo.fichaDe(casa);
  const f = TROPAS[tropa];
  const k = forcaTropa(casa.nv);
  const a = mundo.sorte() * Math.PI * 2;
  const u = {
    id: mundo.novoId(), classe: 'u', tipo: tropa, dono: casa.dono, casa, x: casa.x + Math.cos(a) * 1.7, z: casa.z + Math.sin(a) * 1.7, rumo: a, raio: 0.45,
    vida: f.vida * k, vidaMax: f.vida * k, dano: f.dano * k, espera: 0, olhar: mundo.sorte() * 0.4, alvo: null,
    escudo: 0, gelo: 0, preso: 0, lento: 0, furia: 0, oculto: false, intocavel: 0, ferido: -99, golpe: -99, canto: mundo.sorte() * Math.PI * 2, longe: 0.8 + mundo.sorte() * 3.2, partiu: false, andando: false,
  };
  soltar(u, mundo.mapa, mundo.solidos);
  mundo.tropas.push(u);
  return u;
}

function escolherAlvo(mundo, u, f, ordem) {
  const perto = inimigoPerto(mundo, u.dono, u.x, u.z, VISTA);
  const predio = predioPerto(mundo, u.dono, u.x, u.z, Math.max(3.4 * PASSO, f.alcance), !!f.cerco);
  let alvo = f.cerco ? predio ?? perto : perto ?? predio;
  // herói ou tropa encostado vale mais que uma torre longe, mesmo para a catapulta
  if (f.cerco && perto && dist(u, perto) < 4) alvo = perto;
  if (alvo && ordem.modo === 'defender' && Math.hypot(alvo.x - ordem.x, alvo.z - ordem.z) > COLEIRA) return null;
  return alvo;
}

// reforço de ataque espera juntar um grupinho perto do quartel
function podePartir(mundo, u) {
  if (u.partiu) return true;
  const { casa } = u;
  const esperando = casa.tropas.filter((t) => !t.partiu);
  if (esperando.length >= Math.min(REGRAS.grupo, mundo.maxDe(casa))) for (const t of esperando) t.partiu = true;
  return u.partiu;
}

export function passoTropa(mundo, u, dt) {
  const f = TROPAS[u.tipo];
  for (const c of ['escudo', 'gelo', 'preso', 'lento', 'furia']) u[c] = Math.max(0, u[c] - dt);
  u.andando = false;
  if (u.gelo > 0) return;
  u.espera -= dt;
  u.olhar -= dt;
  const { ordem } = u.casa;
  if (u.olhar <= 0) {
    u.olhar = 0.35 + mundo.sorte() * 0.15;
    u.alvo = escolherAlvo(mundo, u, f, ordem);
    if (!u.alvo && mundo.tempo - u.ferido > 4 && mundo.aliados(mundo.donoDoTile(mundo.mapa.grade.em(u.x, u.z)), u.dono)) u.vida = Math.min(u.vidaMax, u.vida + u.vidaMax * REGRAS.curaEmCasa * 0.4);
  }
  let vx = 0;
  let vz = 0;
  const ir = (p) => { const v = seguir(mundo, u, p); const d = dist(u, v) || 1; vx = (v.x - u.x) / d; vz = (v.z - u.z) / d; };
  if (u.alvo && (u.alvo.vida <= 0 || mundo.aliados(u.alvo.dono, u.dono) || u.alvo.oculto)) u.alvo = null;
  if (u.alvo) {
    const { alvo } = u;
    const dx = alvo.x - u.x;
    const dz = alvo.z - u.z;
    const d = Math.hypot(dx, dz) || 0.01;
    u.rumo = Math.atan2(dz, dx);
    if (d - alvo.raio <= f.alcance) {
      if (u.espera <= 0) {
        u.espera = f.ritmo / (u.furia > 0 ? 1.5 : 1);
        u.golpe = mundo.tempo;
        if (f.tiro) atirar(mundo, u, alvo, f.tiro, u.dano, { predio: f.predio, area: f.area });
        else ferir(mundo, alvo, u.dano * doAlto(mundo, u, alvo), u, { predio: f.predio });
      }
    } else ir(alvo);
  } else {
    const indo = ordem.modo === 'atacar' && podePartir(mundo, u);
    const meta = indo || ordem.modo === 'defender' ? ordem : u.casa;
    const p = { x: meta.x + Math.cos(u.canto) * u.longe, z: meta.z + Math.sin(u.canto) * u.longe };
    if (dist(u, p) > 0.7) { ir(p); u.rumo = Math.atan2(vz, vx); }
  }
  // espaço entre companheiros, sem empurrão brusco
  const i = mundo.mapa.grade.em(u.x, u.z);
  const cela = i >= 0 && mundo.celas[i];
  if (cela) {
    for (const o of cela) {
      if (o === u) continue;
      const dx = u.x - o.x;
      const dz = u.z - o.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.95) { const k = (0.95 - d) * 0.9 / (d || 0.1); vx += (d ? dx : Math.cos(u.canto)) * k; vz += (d ? dz : Math.sin(u.canto)) * k; }
    }
  }
  const n = Math.hypot(vx, vz);
  if (n < 0.08) return;
  u.andando = n > 0.4 && u.preso <= 0;
  const v = f.velocidade * (1 + POR_NIVEL.passo * mundo.jogador(u.dono).evo.passo) * (u.preso > 0 ? 0 : u.lento > 0 ? 0.55 : 1) / Math.max(1, n);
  deslocar(u, vx * v, vz * v, dt, mundo.mapa, mundo.solidos);
}

export function morrerTropa(mundo, u) {
  const k = u.casa.tropas.indexOf(u);
  if (k >= 0) u.casa.tropas.splice(k, 1);
  avisar(mundo, { e: 'morte', c: 'u', tipo: u.tipo, x: u.x, z: u.z, dono: u.dono });
}
