// A vista em formato de viagem: só vai o que mudou desde o último envio. `criarEmissor` fica com quem roda a partida,
// um por convidado; `criarReceptor` remonta do outro lado a mesma vista que a tela já sabe ler.
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALOR = Object.fromEntries([...LETRAS].map((c, k) => [c, k]));

export function empacotarBits(v, validos) {
  let s = '';
  for (let k = 0; k < validos.length; k += 6) {
    let n = 0;
    for (let b = 0; b < 6; b++) if (v[validos[k + b]]) n |= 1 << b;
    s += LETRAS[n];
  }
  return s;
}
export function abrirBits(s, validos, saida) {
  for (let k = 0; k < validos.length; k++) saida[validos[k]] = (VALOR[s[Math.floor(k / 6)]] >> (k % 6)) & 1;
  return saida;
}

export function criarEmissor(validos) {
  const predios = new Map(); // tile -> texto da última linha enviada
  const bandeiras = new Map();
  const coisas = new Map();
  let versao = -1;
  let fora = '';
  return (v) => {
    const p = { t: v.t, eu: v.eu, h: v.h, u: v.u };
    if (v.minas.length) p.minas = v.minas;
    if (v.ev.length) p.ev = v.ev;
    if (v.fim) p.fim = v.fim;
    if (String(v.fora) !== fora) { fora = String(v.fora); p.fora = v.fora; }
    if (v.versao === versao) return p;
    versao = v.versao;
    p.n = versao;
    p.vis = empacotarBits(v.visivel, validos);
    const mudou = (linhas, enviadas) => {
      const saida = [];
      for (const [k, l] of linhas) { const s = JSON.stringify(l); if (enviadas.get(k) !== s) { enviadas.set(k, s); saida.push(l); } }
      return saida;
    };
    const c = mudou(v.predios, predios);
    if (c.length) p.c = c;
    const b = mudou(v.bandeiras, bandeiras);
    if (b.length) p.b = b;
    const o = mudou(v.coisas, coisas);
    if (o.length) p.o = o;
    const semCoisa = [...coisas.keys()].filter((i) => !v.coisas.has(i));
    if (semCoisa.length) { p.y = semCoisa; for (const i of semCoisa) coisas.delete(i); }
    const sumiu = [...predios.keys()].filter((i) => !v.predios.has(i));
    if (sumiu.length) { p.x = sumiu; for (const i of sumiu) predios.delete(i); }
    return p;
  };
}

export function criarReceptor(validos, total) {
  const vista = { predios: new Map(), bandeiras: new Map(), coisas: new Map(), visivel: new Uint8Array(total), versao: -1, fora: [] };
  return (p) => {
    if (p.vis) { abrirBits(p.vis, validos, vista.visivel); vista.versao = p.n; }
    for (const i of p.x ?? []) vista.predios.delete(i);
    for (const l of p.c ?? []) vista.predios.set(l.i, l);
    for (const l of p.b ?? []) vista.bandeiras.set(l.n, l);
    for (const i of p.y ?? []) vista.coisas.delete(i);
    for (const l of p.o ?? []) vista.coisas.set(l.i, l);
    if (p.fora) vista.fora = p.fora;
    return { ...vista, t: p.t, eu: p.eu, h: p.h, u: p.u, minas: p.minas ?? [], ev: p.ev ?? [], fim: p.fim ?? null };
  };
}
