// Sorteio com semente (mulberry32): a mesma semente dá sempre a mesma partida.
export function criarSorte(semente) {
  let a = semente >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.entre = (x, y) => x + f() * (y - x);
  f.de = (lista) => lista[Math.floor(f() * lista.length)];
  return f;
}

// ruído suave em duas dimensões, de 0 a 1
export function criarRuido(sorte) {
  const N = 64;
  const v = Float32Array.from({ length: N * N }, () => sorte());
  const em = (x, y) => v[(((y % N) + N) % N) * N + (((x % N) + N) % N)];
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = s(x - xi);
    const fy = s(y - yi);
    const a = em(xi, yi) * (1 - fx) + em(xi + 1, yi) * fx;
    const b = em(xi, yi + 1) * (1 - fx) + em(xi + 1, yi + 1) * fx;
    return a * (1 - fy) + b * fy;
  };
}
