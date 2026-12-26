// As bandeiras. Três jeitos de tomar uma: o herói fica no círculo, as tropas ficam no círculo, ou alguém a derruba de
// longe. `posse` vai de 0 a 1: 1 é firme na mão do dono; quem invade primeiro zera, depois enche para si.
import { avisar, moveisPerto, protegida } from './combate.js';
import { BANDEIRA, REGRAS } from './dados.js';
import { ganharXp } from './herois.js';

export function criarBandeira(mundo, i, n) {
  const { grade } = mundo.mapa;
  const b = {
    id: mundo.novoId(), classe: 'b', tipo: 'bandeira', n, dono: 0, i, x: grade.X[i], z: grade.Z[i], raio: BANDEIRA.raio, vida: BANDEIRA.vida, vidaMax: BANDEIRA.vida,
    posse: 0, tomando: 0, disputa: false, ferido: -99,
  };
  mundo.bandeiras.push(b);
  mundo.predioEm[i] = b;
  mundo.solidos[i] = BANDEIRA.raio;
}

export function perderBandeira(mundo, b, por) {
  const antes = b.dono;
  Object.assign(b, { dono: 0, posse: 0, tomando: 0, vida: b.vidaMax });
  mundo.donos[mundo.jogadores.length + b.n] = 0;
  avisar(mundo, { e: 'perdeu', dono: antes, por, x: b.x, z: b.z, n: b.n, geral: true });
}

const pesos = new Map();
export function passoBandeira(mundo, b, dt) {
  if (b.vida <= 0) { perderBandeira(mundo, b, b.ultimo); return; }
  if (mundo.tempo - b.ferido > 5) b.vida = Math.min(b.vidaMax, b.vida + BANDEIRA.regenera * dt);
  pesos.clear();
  moveisPerto(mundo, b.x, b.z, BANDEIRA.circulo, (e) => pesos.set(e.dono, (pesos.get(e.dono) ?? 0) + (e.classe === 'h' ? 1 : BANDEIRA.pesoTropa)));
  const [primeiro] = pesos.keys();
  b.disputa = [...pesos.keys()].some((id) => !mundo.aliados(id, primeiro));
  if (b.disputa) return; // com os dois lados no círculo, nada anda
  if (!pesos.size) {
    // ninguém: a posse volta sozinha ao que era
    if (b.dono) b.posse = Math.min(1, b.posse + dt / 12);
    else { b.posse = Math.max(0, b.posse - dt / 8); if (!b.posse) b.tomando = 0; }
    return;
  }
  // o time soma forças; a bandeira fica com quem pesa mais e, no empate, com quem tem menos bandeiras
  let quem = 0;
  let peso = 0;
  const tem = (id) => mundo.bandeiras.reduce((n, o) => n + (o.dono === id ? 1 : 0), 0);
  for (const [id, p] of pesos) { peso += p; if (!quem || p > pesos.get(quem) || (p === pesos.get(quem) && tem(id) < tem(quem))) quem = id; }
  const ritmo = Math.min(BANDEIRA.pesoMax, peso) * dt;
  if (mundo.aliados(b.dono, quem)) { b.posse = Math.min(1, b.posse + ritmo / 4); return; }
  if (b.dono) {
    if (protegida(mundo, b)) return;
    b.posse -= ritmo / BANDEIRA.inimiga;
    b.tomando = quem;
    if (b.posse <= 0) { perderBandeira(mundo, b, quem); b.tomando = quem; }
    return;
  }
  if (!mundo.aliados(b.tomando, quem)) { b.posse -= ritmo / 3; if (b.posse <= 0) { b.posse = 0; b.tomando = quem; } return; }
  b.tomando = quem;
  b.posse += ritmo / BANDEIRA.neutra;
  if (b.posse < 1) return;
  Object.assign(b, { dono: quem, posse: 1, tomando: 0, vida: b.vidaMax });
  mundo.donos[mundo.jogadores.length + b.n] = quem;
  mundo.jogador(quem).numeros.bandeiras++;
  for (const id of pesos.keys()) ganharXp(mundo, id, REGRAS.xp.bandeira);
  avisar(mundo, { e: 'tomou', dono: quem, x: b.x, z: b.z, n: b.n, geral: true });
}
