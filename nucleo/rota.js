// Contornar lago e paredão. Árvore e construção são círculos folgados e se resolvem deslizando; o que fecha tiles inteiros
// precisa de rota. Um campo por destino diz quanto falta de cada tile até lá, e serve a todo mundo que vai para o mesmo lugar.
import { fechado } from './mapa.js';

const GUARDA = 48;
const LIVRE = 1;
const CHEIO = 4; // tile com árvore ou construção: dá para passar raspando, mas a volta costuma valer mais

function campo(mundo, destino) {
  const { rotas } = mundo;
  if (rotas.versao !== mundo.versaoChao) { rotas.campos.clear(); rotas.versao = mundo.versaoChao; }
  let c = rotas.campos.get(destino);
  if (c) return c;
  if (rotas.campos.size >= GUARDA) rotas.campos.delete(rotas.campos.keys().next().value);
  const { grade, tiles } = mundo.mapa;
  c = new Uint16Array(grade.total).fill(65535);
  c[destino] = 0;
  const baldes = [[destino]];
  for (let d = 0; d < baldes.length; d++) {
    for (const i of baldes[d] ?? []) {
      if (c[i] !== d) continue;
      for (const v of grade.vizinhos[i]) {
        if (v < 0 || fechado(tiles[v])) continue;
        const n = d + (mundo.solidos[v] > 0.7 ? CHEIO : LIVRE);
        if (n < c[v]) { c[v] = n; (baldes[n] ??= []).push(v); }
      }
    }
  }
  rotas.campos.set(destino, c);
  return c;
}

export function caminhoLivre({ grade, tiles }, a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.ceil(d / 0.8);
  for (let k = 1; k < n; k++) {
    const i = grade.em(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n);
    if (i < 0 || fechado(tiles[i])) return false;
  }
  return true;
}

// o ponto para onde andar agora se quero chegar em `alvo`
export function proximoPonto(mundo, e, alvo) {
  const { grade } = mundo.mapa;
  if (Math.hypot(alvo.x - e.x, alvo.z - e.z) < 3 || caminhoLivre(mundo.mapa, e, alvo)) return alvo;
  const fim = grade.em(alvo.x, alvo.z);
  let i = grade.em(e.x, e.z);
  if (fim < 0 || i < 0) return alvo;
  const c = campo(mundo, fim);
  let ponto = null;
  for (let n = 0; n < 6; n++) {
    let melhor = i;
    for (const v of grade.vizinhos[i]) if (v >= 0 && c[v] < c[melhor]) melhor = v;
    if (melhor === i) break;
    const p = { x: grade.X[melhor], z: grade.Z[melhor] };
    if (ponto && !caminhoLivre(mundo.mapa, e, p)) break;
    ponto = p;
    i = melhor;
  }
  return ponto ?? alvo;
}

// o mesmo, guardando a resposta por um instante: tropa não precisa repensar a cada passo
export function seguir(mundo, e, alvo) {
  const { via } = e;
  if (via && mundo.tempo < via.ate && Math.hypot(via.x - e.x, via.z - e.z) > 1 && Math.hypot(alvo.x - via.ax, alvo.z - via.az) < 3 && !via.direto) return via;
  const p = proximoPonto(mundo, e, alvo);
  e.via = { x: p.x, z: p.z, ax: alvo.x, az: alvo.z, ate: mundo.tempo + 0.5, direto: p === alvo };
  return e.via;
}
