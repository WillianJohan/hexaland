// Andar sem atravessar árvore, pedra e construção. Cada obstáculo é um círculo menor que o tile, então sempre sobra um
// corredor entre dois deles: ninguém precisa de rota, basta deslizar. O convidado da rede usa a mesma conta para
// adiantar o próprio herói.
import { fechado } from './mapa.js';

export const CORPO = 0.42;

export function deslocar(e, vx, vz, dt, mapa, solidos) {
  const { grade } = mapa;
  let x = e.x + vx * dt;
  let z = e.z + vz * dt;
  const i = grade.em(x, z);
  if (i >= 0) {
    for (let n = -1; n < 6; n++) {
      const k = n < 0 ? i : grade.vizinhos[i][n];
      if (k < 0 || !solidos[k]) continue;
      const dx = x - grade.X[k];
      const dz = z - grade.Z[k];
      const minimo = solidos[k] + CORPO;
      const d2 = dx * dx + dz * dz;
      if (d2 >= minimo * minimo) continue;
      const d = Math.sqrt(d2) || 0.001;
      // de frente para o meio do obstáculo não há para onde deslizar: escolhe um lado
      const frente = (vx * dx + vz * dz) / (d * (Math.hypot(vx, vz) || 1));
      const lado = frente < -0.8 ? (e.id % 2 ? 1 : -1) * Math.hypot(vx, vz) * dt * 0.7 : 0;
      x = grade.X[k] + (dx / d) * minimo - (dz / d) * lado;
      z = grade.Z[k] + (dz / d) * minimo + (dx / d) * lado;
    }
  }
  if (grade.em(x, z) >= 0) { e.x = x; e.z = z; return; }
  if (grade.em(x, e.z) >= 0) { e.x = x; return; }
  if (grade.em(e.x, z) >= 0) e.z = z;
}

// ponto livre mais perto: para nascer, saltar e renascer sem cair dentro de nada
export function soltar(e, mapa, solidos) {
  const { grade, tiles } = mapa;
  const i = grade.em(e.x, e.z);
  if (i >= 0 && fechado(tiles[i])) {
    let melhor = -1;
    grade.emVolta(i, 5, (k) => { if (melhor < 0 && !fechado(tiles[k])) melhor = k; });
    if (melhor >= 0) { e.x += (grade.X[melhor] - e.x) * 0.9; e.z += (grade.Z[melhor] - e.z) * 0.9; }
  }
  for (let n = 0; n < 8; n++) deslocar(e, 0, 0, 0, mapa, solidos);
}
