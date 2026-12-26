// Modelagem por campo de distância: formas que se fundem numa superfície só (surface nets), com a cor cortada na linha
// exata em vez de serrilhar, e os enfeites assentados em cima dela por raio. A frente é +x.
import { THREE } from '../base.js';

const { max, min, abs, hypot, sqrt } = Math;

// ---- formas: { d(x,y,z), a: canto menor, b: canto maior }
const forma = (d, a, b) => ({ d, a, b });
export const bola = ([cx, cy, cz], r) => forma((x, y, z) => hypot(x - cx, y - cy, z - cz) - r, [cx - r, cy - r, cz - r], [cx + r, cy + r, cz + r]);
export function ovo([cx, cy, cz], [rx, ry, rz]) {
  return forma((x, y, z) => {
    const px = (x - cx) / rx;
    const py = (y - cy) / ry;
    const pz = (z - cz) / rz;
    const k0 = sqrt(px * px + py * py + pz * pz);
    const k1 = hypot(px / rx, py / ry, pz / rz);
    return k1 < 1e-9 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  }, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz]);
}
// cápsula com um raio em cada ponta
export function osso(p, q, r1, r2 = r1) {
  const bx = q[0] - p[0];
  const by = q[1] - p[1];
  const bz = q[2] - p[2];
  const l2 = bx * bx + by * by + bz * bz;
  const rr = r1 - r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  return forma((x, y, z) => {
    const px = x - p[0];
    const py = y - p[1];
    const pz = z - p[2];
    const yy = px * bx + py * by + pz * bz;
    const zz = yy - l2;
    const vx = px * l2 - bx * yy;
    const vy = py * l2 - by * yy;
    const vz = pz * l2 - bz * yy;
    const x2 = vx * vx + vy * vy + vz * vz;
    const y2 = yy * yy * l2;
    const z2 = zz * zz * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  }, [0, 1, 2].map((i) => min(p[i] - r1, q[i] - r2)), [0, 1, 2].map((i) => max(p[i] + r1, q[i] + r2)));
}
// corrente de ossos: [[x,y,z,r], ...]
export const corrente = (pontos, k = 0.03) => uniao(k, ...pontos.slice(1).map((q, i) => osso(pontos[i].slice(0, 3), q.slice(0, 3), pontos[i][3], q[3])));
// caixa de meias-medidas com canto r
export function caixa([cx, cy, cz], [hx, hy, hz], r = 0.05) {
  return forma((x, y, z) => {
    const qx = abs(x - cx) - hx + r;
    const qy = abs(y - cy) - hy + r;
    const qz = abs(z - cz) - hz + r;
    return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
  }, [cx - hx, cy - hy, cz - hz], [cx + hx, cy + hy, cz + hz]);
}
// sólido de volta a partir do perfil [raio, altura], de baixo para cima; sx e sz achatam
export function volta([cx, cy, cz], perfil, { sx = 1, sz = 1, quina = 0 } = {}) {
  const pts = [[0, perfil[0][1]], ...perfil, [0, perfil[perfil.length - 1][1]]];
  const R = max(...perfil.map((p) => p[0])) + quina;
  const esc = min(sx, sz);
  return forma((x, y, z) => {
    const r = hypot((x - cx) / sx, (z - cz) / sz);
    const h = y - cy;
    let d = Infinity;
    let dentro = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[j];
      // o eixo não é parede
      if (ax === 0 && bx === 0) { if ((ay > h) !== (by > h) && r < 0) dentro = !dentro; continue; }
      const ex = bx - ax;
      const ey = by - ay;
      const t = max(0, min(1, ((r - ax) * ex + (h - ay) * ey) / (ex * ex + ey * ey || 1)));
      d = min(d, hypot(r - ax - ex * t, h - ay - ey * t));
      if ((ay > h) !== (by > h) && r < ax + ((h - ay) / ey) * ex) dentro = !dentro;
    }
    return (dentro ? -d : d) * esc - quina;
  }, [cx - R * sx, cy + min(...perfil.map((p) => p[1])) - quina, cz - R * sz], [cx + R * sx, cy + max(...perfil.map((p) => p[1])) + quina, cz + R * sz]);
}
// põe a forma no lugar, girada (Euler XYZ)
export function em(f, [tx, ty, tz] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
  const e = m.elements;
  const cantos = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < 8; i++) cantos.push(v.set((i & 1 ? f.b : f.a)[0], (i & 2 ? f.b : f.a)[1], (i & 4 ? f.b : f.a)[2]).applyMatrix4(m).toArray());
  return forma((x, y, z) => {
    const px = x - tx;
    const py = y - ty;
    const pz = z - tz;
    return f.d(e[0] * px + e[1] * py + e[2] * pz, e[4] * px + e[5] * py + e[6] * pz, e[8] * px + e[9] * py + e[10] * pz);
  }, [0, 1, 2].map((i) => min(...cantos.map((c) => c[i])) + [tx, ty, tz][i]), [0, 1, 2].map((i) => max(...cantos.map((c) => c[i])) + [tx, ty, tz][i]));
}
const mole = (a, b, k) => {
  if (k <= 0) return min(a, b);
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
export function uniao(k, ...fs) {
  return forma((x, y, z) => {
    let d = fs[0].d(x, y, z);
    for (let i = 1; i < fs.length; i++) d = mole(d, fs[i].d(x, y, z), k);
    return d;
  }, [0, 1, 2].map((i) => min(...fs.map((f) => f.a[i])) - k / 4), [0, 1, 2].map((i) => max(...fs.map((f) => f.b[i])) + k / 4));
}
// tira de `f` o que está dentro de `g`
export const corte = (k, f, g) => forma((x, y, z) => -mole(-f.d(x, y, z), g.d(x, y, z), k), f.a, f.b);
export const cruza = (k, f, g) => forma((x, y, z) => -mole(-f.d(x, y, z), -g.d(x, y, z), k), f.a.map((v, i) => max(v, g.a[i])), f.b.map((v, i) => min(v, g.b[i])));

// ---- cor: > 1 acende
export const tom = (cor, k = 1) => new THREE.Color(cor).multiplyScalar(k);

function gradiente(f, x, y, z) {
  const e = 0.004;
  const nx = f.d(x + e, y, z) - f.d(x - e, y, z);
  const ny = f.d(x, y + e, z) - f.d(x, y - e, z);
  const nz = f.d(x, y, z + e) - f.d(x, y, z - e);
  const l = hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
function projetar(f, p) {
  const d = f.d(p[0], p[1], p[2]);
  const n = gradiente(f, p[0], p[1], p[2]);
  const q = [p[0] - n[0] * d, p[1] - n[1] * d, p[2] - n[2] * d];
  return { p: q, n };
}

// ---- a malha: `tintas` é [[regiao(x,y,z) < 0, cor], ...], a última ganha. Para listra, [linha(x,y,z), cor, meia largura]:
// os triângulos são cortados nas duas beiras, e nenhum pula por cima dela
// `h` é o tamanho da célula pedido pela peça; a folga vale para todas e segura o total de triângulos
const FOLGA = 1.76;
export function malha(f, cor, { h = 0.065, tintas = [] } = {}) {
  h *= FOLGA;
  const a = f.a.map((v) => v - h * 1.5);
  const n = f.b.map((v, i) => Math.ceil((v + h * 1.5 - a[i]) / h) + 1);
  const [nx, ny, nz] = n;
  const passo = [1, nx, nx * ny];
  const campo = new Float32Array(nx * ny * nz);
  // blocos longe da superfície não precisam ser medidos ponto a ponto
  const B = 4;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const meio = f.d(a[0] + (i + 1.5) * h, a[1] + (j + 1.5) * h, a[2] + (k + 1.5) * h);
    const longe = abs(meio) > h * 4.2;
    for (let w = k; w < min(k + B, nz); w++) for (let v = j; v < min(j + B, ny); v++) for (let u = i; u < min(i + B, nx); u++) {
      campo[u + v * nx + w * passo[2]] = longe ? meio : f.d(a[0] + u * h, a[1] + v * h, a[2] + w * h) || 1e-7;
    }
  }
  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const verts = [];
  const canto = [0, 1, passo[1], 1 + passo[1], passo[2], 1 + passo[2], passo[1] + passo[2], 1 + passo[1] + passo[2]];
  const arestas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const val = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const base = i + j * nx + k * passo[2];
    let mascara = 0;
    for (let c = 0; c < 8; c++) { val[c] = campo[base + canto[c]]; if (val[c] < 0) mascara |= 1 << c; }
    if (mascara === 0 || mascara === 255) continue;
    let sx = 0;
    let sy = 0;
    let sz = 0;
    let q = 0;
    for (const [u, v] of arestas) {
      if ((val[u] < 0) === (val[v] < 0)) continue;
      const t = val[u] / (val[u] - val[v]);
      sx += (u & 1) + ((v & 1) - (u & 1)) * t;
      sy += ((u >> 1) & 1) + (((v >> 1) & 1) - ((u >> 1) & 1)) * t;
      sz += (u >> 2) + ((v >> 2) - (u >> 2)) * t;
      q++;
    }
    vert[base] = verts.length;
    verts.push(projetar(f, [a[0] + (i + sx / q) * h, a[1] + (j + sy / q) * h, a[2] + (k + sz / q) * h]));
  }
  const faces = [];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const base = i + j * nx + k * passo[2];
    const dentro = campo[base] < 0;
    for (let e = 0; e < 3; e++) {
      if ((campo[base + passo[e]] < 0) === dentro) continue;
      const b = passo[(e + 1) % 3];
      const c = passo[(e + 2) % 3];
      const q = [vert[base - b - c], vert[base - c], vert[base], vert[base - b]];
      if (q.some((v) => v < 0)) continue;
      if (!dentro) q.reverse();
      const [A, B1, C, D] = q;
      // corta pela diagonal mais curta: menos quina
      if (dist2(verts[A], verts[C]) < dist2(verts[B1], verts[D])) faces.push([A, B1, C], [A, C, D]);
      else faces.push([A, B1, D], [B1, C, D]);
    }
  }
  let tris = enxugar(f, verts, faces, h * 2.7).map(([a1, b1, c1]) => [verts[a1], verts[b1], verts[c1], cor]);
  for (const [regiao, tinta, meia] of tintas) {
    if (meia === undefined) { tris = pintarRegiao(f, tris, regiao, tinta); continue; }
    for (const beira of [-meia, meia]) tris = pintarRegiao(f, tris, (x, y, z) => regiao(x, y, z) - beira, null);
    const centro = (t, i) => (t[0].p[i] + t[1].p[i] + t[2].p[i]) / 3;
    tris = tris.map((t) => (Math.abs(regiao(centro(t, 0), centro(t, 1), centro(t, 2))) < meia ? [t[0], t[1], t[2], tinta] : t));
  }
  return geometria(tris);
}
const dist2 = (u, v) => (u.p[0] - v.p[0]) ** 2 + (u.p[1] - v.p[1]) ** 2 + (u.p[2] - v.p[2]) ** 2;

// onde a superfície é quase plana, junta vértices vizinhos: menos triângulos sem mudar o desenho
function enxugar(f, verts, faces, maior) {
  const vivas = faces.map(() => true);
  const de = verts.map(() => new Set());
  faces.forEach((t, i) => { for (const v of t) de[v].add(i); });
  const normalDe = (a, b, c) => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  const vizinhos = (v) => { const r = new Set(); for (const i of de[v]) for (const w of faces[i]) if (w !== v) r.add(w); return r; };
  for (const limite of [0.975, 0.955, 0.93]) {
    const lista = [];
    faces.forEach((t, i) => {
      if (!vivas[i]) return;
      for (let k = 0; k < 3; k++) {
        const u = t[k];
        const v = t[(k + 1) % 3];
        if (u > v) continue;
        const a = verts[u].n;
        const b = verts[v].n;
        const cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const d = dist2(verts[u], verts[v]);
        if (cos > limite && d < maior * maior) lista.push([d * (1.02 - cos), u, v]);
      }
    });
    lista.sort((x, y) => x[0] - y[0]);
    const preso = new Set();
    for (const [, u, v] of lista) {
      if (preso.has(u) || preso.has(v)) continue;
      const vu = vizinhos(u);
      const vv = vizinhos(v);
      let comuns = 0;
      for (const w of vu) if (vv.has(w)) comuns++;
      if (comuns !== 2) continue;
      const meio = projetar(f, [(verts[u].p[0] + verts[v].p[0]) / 2, (verts[u].p[1] + verts[v].p[1]) / 2, (verts[u].p[2] + verts[v].p[2]) / 2]);
      let serve = true;
      for (const w of [u, v]) {
        for (const i of de[w]) {
          const t = faces[i];
          if (t.includes(u) && t.includes(v)) continue;
          const antes = normalDe(verts[t[0]].p, verts[t[1]].p, verts[t[2]].p);
          const p = t.map((x) => (x === w ? meio.p : verts[x].p));
          const depois = normalDe(p[0], p[1], p[2]);
          const cos = (antes[0] * depois[0] + antes[1] * depois[1] + antes[2] * depois[2]) / (hypot(...antes) * hypot(...depois) || 1);
          if (cos < 0.8 || dist2({ p: meio.p }, verts[t.find((x) => x !== w)]) > maior * maior * 1.4) { serve = false; break; }
        }
        if (!serve) break;
      }
      if (!serve) continue;
      for (const w of vu) preso.add(w);
      for (const w of vv) preso.add(w);
      verts[u] = meio;
      for (const i of de[v]) {
        const t = faces[i];
        if (t.includes(u)) { vivas[i] = false; for (const x of t) if (x !== v) de[x].delete(i); }
        else { t[t.indexOf(v)] = u; de[u].add(i); }
      }
      de[v].clear();
    }
  }
  return faces.filter((_, i) => vivas[i]);
}

function pintarRegiao(f, tris, regiao, tinta) {
  const fora = [];
  const val = new Map();
  const v = (s) => {
    let r = val.get(s);
    if (r === undefined) { r = regiao(s.p[0], s.p[1], s.p[2]) || 1e-7; val.set(s, r); }
    return r;
  };
  const meio = (s, t) => {
    // sempre na mesma ordem, para os dois triângulos da aresta acharem o mesmo ponto
    if (s.p[0] > t.p[0] || (s.p[0] === t.p[0] && s.p[1] > t.p[1])) [s, t] = [t, s];
    let lo = 0;
    let hi = 1;
    const dentro = v(s) < 0;
    let k = 0.5;
    for (let i = 0; i < 7; i++) {
      k = (lo + hi) / 2;
      const r = regiao(s.p[0] + (t.p[0] - s.p[0]) * k, s.p[1] + (t.p[1] - s.p[1]) * k, s.p[2] + (t.p[2] - s.p[2]) * k);
      if ((r < 0) === dentro) lo = k;
      else hi = k;
    }
    return projetar(f, [s.p[0] + (t.p[0] - s.p[0]) * k, s.p[1] + (t.p[1] - s.p[1]) * k, s.p[2] + (t.p[2] - s.p[2]) * k]);
  };
  for (const tri of tris) {
    const s = [v(tri[0]) < 0, v(tri[1]) < 0, v(tri[2]) < 0];
    const q = s[0] + s[1] + s[2];
    if (q === 3) fora.push([tri[0], tri[1], tri[2], tinta ?? tri[3]]);
    else if (q === 0) fora.push(tri);
    else {
      const i = s.indexOf(q === 1); // o vértice sozinho
      const A = tri[i];
      const B = tri[(i + 1) % 3];
      const C = tri[(i + 2) % 3];
      const AB = meio(A, B);
      const AC = meio(A, C);
      const so = q === 1 ? tinta ?? tri[3] : tri[3];
      const resto = q === 1 ? tri[3] : tinta ?? tri[3];
      fora.push([A, AB, AC, so], [AB, B, C, resto], [AB, C, AC, resto]);
    }
  }
  return fora;
}

function geometria(tris) {
  const pos = new Float32Array(tris.length * 9);
  const nor = new Float32Array(tris.length * 9);
  const cores = new Float32Array(tris.length * 9);
  const cache = new Map();
  let o = 0;
  for (const t of tris) {
    let c = cache.get(t[3]);
    if (!c) { c = new THREE.Color(t[3]).toArray(); cache.set(t[3], c); }
    for (let i = 0; i < 3; i++, o += 3) {
      pos.set(t[i].p, o);
      nor.set(t[i].n, o);
      cores.set(c, o);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return g;
}

// ---- enfeites assentados
// primeiro toque do raio na forma
export function raio(f, o, d) {
  let t = 0;
  for (let i = 0; i < 120; i++) {
    const x = o[0] + d[0] * t;
    const y = o[1] + d[1] * t;
    const z = o[2] + d[2] * t;
    const v = f.d(x, y, z);
    if (v < 0.0008) return { p: [x, y, z], n: gradiente(f, x, y, z) };
    t += max(v * 0.8, 0.001);
    if (t > 6) break;
  }
  return null;
}
// ponto da frente da forma em (z, y), afastado `alto` da superfície
export function frente(f, z, y, alto = 0) {
  const r = raio(f, [f.b[0] + 0.3, y, z], [-1, 0, 0]) ?? projetar(f, [f.b[0], y, z]);
  return { p: r.p.map((v, i) => v + r.n[i] * alto), n: r.n };
}
export const costas = (f, z, y, alto = 0) => {
  const r = raio(f, [f.a[0] - 0.3, y, z], [1, 0, 0]) ?? projetar(f, [f.a[0], y, z]);
  return { p: r.p.map((v, i) => v + r.n[i] * alto), n: r.n };
};
// malha em grade sobre linhas de vértices {p, n}, virada para o lado das normais
function grade(linhas, cor) {
  const tris = [];
  const junta = (A, B, C) => {
    const u = [B.p[0] - A.p[0], B.p[1] - A.p[1], B.p[2] - A.p[2]];
    const v = [C.p[0] - A.p[0], C.p[1] - A.p[1], C.p[2] - A.p[2]];
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (hypot(...c) < 1e-9) return;
    const vira = c[0] * (A.n[0] + B.n[0] + C.n[0]) + c[1] * (A.n[1] + B.n[1] + C.n[1]) + c[2] * (A.n[2] + B.n[2] + C.n[2]) < 0;
    tris.push(vira ? [A, C, B, cor] : [A, B, C, cor]);
  };
  for (let i = 0; i + 1 < linhas.length; i++) for (let j = 0; j + 1 < linhas[i].length; j++) {
    junta(linhas[i][j], linhas[i + 1][j], linhas[i + 1][j + 1]);
    junta(linhas[i][j], linhas[i + 1][j + 1], linhas[i][j + 1]);
  }
  return geometria(tris);
}
// decalque entre duas curvas y(z), de z0 a z1, colado na frente (ou nas costas)
export function adesivo(f, z0, z1, baixo, cima, cor, alto = 0.012, { n = 10, m = 2, atras = false } = {}) {
  const linhas = [];
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((1 - Math.cos((i / n) * Math.PI)) / 2) * (z1 - z0);
    const a = baixo(z);
    const b = max(a, cima(z));
    linhas.push(Array.from({ length: m + 1 }, (_, j) => (atras ? costas : frente)(f, z, a + ((b - a) * j) / m, alto)));
  }
  return grade(linhas, cor);
}
// elipse colada; `teto(z)` é a pálpebra
export function disco(f, z, y, rz, ry, cor, alto, { teto, ...resto } = {}) {
  const meia = (w) => ry * sqrt(max(0, 1 - ((w - z) / rz) ** 2));
  const cima = (w) => (teto ? min(y + meia(w), teto(w)) : y + meia(w));
  return adesivo(f, z - rz, z + rz, (w) => min(y - meia(w), cima(w)), cima, cor, alto, resto);
}
// tubo liso por pontos 3D; r é número, lista ou função de 0..1
export function fio(pontos, r, cor, { lados = 7, n = pontos.length * 3, reto = false, fecha = false } = {}) {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)), fecha, reto ? 'catmullrom' : 'centripetal', reto ? 0 : 0.5);
  const raioEm = typeof r === 'function' ? r : Array.isArray(r) ? (t) => { const k = min(r.length - 2, Math.floor(t * (r.length - 1))); const q = t * (r.length - 1) - k; return r[k] + (r[k + 1] - r[k]) * q; } : () => r;
  const quadros = curva.computeFrenetFrames(n, fecha);
  const linhas = [];
  const anel = (i, esc, recua) => {
    const t = i / n;
    const c = curva.getPointAt(t);
    const T = quadros.tangents[i];
    const rr = max(raioEm(t), 0.001);
    return Array.from({ length: lados + 1 }, (_, j) => {
      const a = (j / lados) * Math.PI * 2;
      const nn = quadros.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(quadros.binormals[i], Math.sin(a));
      const p = c.clone().addScaledVector(nn, rr * esc).addScaledVector(T, rr * recua);
      const normal = nn.clone().multiplyScalar(esc).addScaledVector(T, recua).normalize();
      return { p: p.toArray(), n: normal.toArray() };
    });
  };
  if (!fecha) linhas.push(anel(0, 0.02, -1), anel(0, 0.72, -0.7));
  for (let i = 0; i <= n; i++) linhas.push(anel(i, 1, 0));
  if (!fecha) linhas.push(anel(n, 0.72, 0.7), anel(n, 0.02, 1));
  return grade(linhas, cor);
}
// risco grosso desenhado em [z, y] sobre a frente
export const risco = (f, pontos, r, cor, alto = 0.012, op = {}) => fio(pontos.map(([z, y]) => frente(f, z, y, alto).p), r, cor, { lados: 4, n: pontos.length * 2, ...op });
// cinta em volta da forma, na altura y(ângulo)
export function cinta(f, y, largura, grossura, cor, { n = 24, de = 0, ate = Math.PI * 2, eixo = [0, 0] } = {}) {
  const alt = typeof y === 'function' ? y : () => y;
  const perfil = [[-0.5, -0.02], [-0.42, 1], [0.42, 1], [0.5, -0.02]];
  const colunas = Array.from({ length: n + 1 }, (_, i) => {
    const a = de + ((ate - de) * i) / n;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return perfil.map(([v, e], k) => {
      const h = alt(a) + v * largura;
      const r = raio(f, [eixo[0] + c * 3, h, eixo[1] + s * 3], [-c, 0, -s]) ?? { p: [eixo[0], h, eixo[1]], n: [c, 0, s] };
      const lado = k === 0 ? -1 : k === 3 ? 1 : 0;
      const nn = new THREE.Vector3(r.n[0], r.n[1] + lado * 0.7, r.n[2]).normalize().toArray();
      return { p: r.p.map((q, m) => q + r.n[m] * e * grossura), n: nn };
    });
  });
  return grade(colunas, cor);
}
// leva uma peça comum (feita em pé, olhando +x) para um ponto da superfície
export function assentar(geo, { p, n }, giro = 0) {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...n));
  geo.rotateX(giro);
  geo.applyQuaternion(q);
  geo.translate(...p);
  return geo;
}
