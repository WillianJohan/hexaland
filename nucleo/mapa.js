// O mapa procedural: chão, relevo, lagos, rochedos, moitas e o que há para achar. Os lados dos jogadores saem equilibrados porque cada
// nexus recebe o mesmo enxoval de recursos por perto.
import { REGRAS, TAMANHOS } from './dados.js';
import { criarGrade, hexDe } from './hex.js';
import { criarRuido, criarSorte } from './sorte.js';

export const FORA = 0;
export const GRAMA = 1;
export const TERRA = 2;
export const ARVORE = 3;
export const PEDRA = 4;
export const PRACA = 5; // em volta do nexus: não se constrói
export const MASTRO = 6; // tile da bandeira
export const ROCHEDO = 7; // paredão: ninguém passa
export const LAGO = 8; // ninguém passa, mas tiro passa
export const MOITA = 9; // esconde quem está dentro
export const NOME_TILE = ['fora', 'grama', 'terra', 'arvore', 'pedra', 'praca', 'mastro', 'rochedo', 'lago', 'moita'];
export const RAIO_SOLIDO = [0, 0, 0, 0.95, 1.15, 0, 0, 1.55, 1.55, 0];
export const fechado = (t) => t === ROCHEDO || t === LAGO || t === FORA;
const NIVEIS = 2;

// monta o que se calcula a partir dos tiles; o convidado da rede usa isto com os tiles que recebeu
export function montarMapa({ tamanho, tiles, niveis, bases, nexos }) {
  const grade = criarGrade(TAMANHOS[tamanho].raio);
  // de que base é cada tile: a mais perto cujo raio alcança
  const regiao = new Int8Array(grade.total).fill(-1);
  const dist = new Float32Array(grade.total).fill(99);
  bases.forEach((b, k) => grade.emVolta(b, k < nexos ? REGRAS.raioNexoTiles : REGRAS.raioBandeiraTiles, (i) => {
    // empate fica com quem veio antes; o nexus nunca perde terreno para uma bandeira
    const d = grade.dist(b, i) - (k < nexos ? 10 : 0);
    if (d < dist[i]) { dist[i] = d; regiao[i] = k; }
  }));
  return { tamanho, tiles, niveis, bases, nexos, grade, regiao, area: bases.map((_, k) => grade.validos.filter((i) => regiao[i] === k)) };
}

export function gerarMapa({ tamanho, semente, jogadores }) {
  const sorte = criarSorte(semente);
  const { raio } = TAMANHOS[tamanho];
  const grade = criarGrade(raio);
  const tiles = new Uint8Array(grade.total);
  const chao = criarRuido(sorte);
  const mata = criarRuido(sorte);
  const rocha = criarRuido(sorte);
  for (const i of grade.validos) {
    const x = grade.X[i] / 3.46;
    const z = grade.Z[i] / 3.46;
    tiles[i] = chao(x / 3.4 + 9, z / 3.4) > 0.6 ? TERRA : GRAMA;
    if (mata(x / 2.6, z / 2.6 + 20) * 0.75 + sorte() * 0.25 > 0.62) tiles[i] = ARVORE;
    else if (rocha(x / 2.2 + 40, z / 2.2) * 0.7 + sorte() * 0.3 > 0.69) tiles[i] = PEDRA;
  }

  const giro = sorte() * Math.PI * 2;
  const noAngulo = (a, tilesDoMeio) => {
    const h = hexDe(Math.cos(a) * tilesDoMeio * 3.46, Math.sin(a) * tilesDoMeio * 3.46);
    return grade.indice(h.q, h.r);
  };
  const nexos = [];
  const bases = [];
  const longe = raio * 0.72;
  for (let k = 0; k < jogadores; k++) nexos.push(noAngulo(giro + (k / jogadores) * Math.PI * 2, longe));
  bases.push(...nexos);
  // uma bandeira a caminho do meio para cada um, uma no centro e uma entre cada dupla de vizinhos
  const folga = REGRAS.raioBandeiraTiles * 2 - 1;
  const tentar = (i, minimo = folga) => {
    if (i >= 0 && grade.vizinhos[i].every((v) => v >= 0) && bases.every((b, k) => grade.dist(b, i) >= (k < jogadores ? Math.min(minimo, 7) : minimo))) bases.push(i);
  };
  tentar(noAngulo(0, 0));
  for (let k = 0; k < jogadores; k++) tentar(noAngulo(giro + ((k + 0.5) / jogadores) * Math.PI * 2, raio * 0.68));
  for (let k = 0; k < jogadores; k++) tentar(noAngulo(giro + ((k + 0.12) / jogadores) * Math.PI * 2, longe - 7.5), 5);
  // o que sobrou de vazio ganha bandeira também
  for (let n = 0; n < 260; n++) tentar(sorte.de(grade.validos), 8);

  for (let k = 0; k < bases.length; k++) {
    const b = bases[k];
    if (k >= jogadores) {
      for (const v of grade.vizinhos[b]) if (tiles[v] === ARVORE || tiles[v] === PEDRA) tiles[v] = GRAMA;
      tiles[b] = MASTRO;
      continue;
    }
    // enxoval: o mesmo para todos, em posições sorteadas
    const perto = [];
    grade.emVolta(b, REGRAS.raioNexoTiles, (i) => { if (grade.dist(b, i) >= 2) perto.push(i); });
    for (const i of perto) tiles[i] = GRAMA;
    for (let n = perto.length - 1; n > 0; n--) { const m = Math.floor(sorte() * (n + 1)); [perto[n], perto[m]] = [perto[m], perto[n]]; }
    const enxoval = [[ARVORE, 10], [PEDRA, 5], [TERRA, 14]];
    let n = 0;
    for (const [tipo, quantos] of enxoval) for (let q = 0; q < quantos && n < perto.length; q++) tiles[perto[n++]] = tipo;
    grade.emVolta(b, 1, (i) => { tiles[i] = PRACA; });
  }
  const niveis = moldar(grade, tiles, bases, jogadores, sorte);
  const mapa = montarMapa({ tamanho, tiles, niveis, bases, nexos: jogadores });
  mapa.coisas = espalhar(grade, tiles, bases, jogadores, sorte);
  return mapa;
}

// ---- relevo e obstáculos
const longeDasBases = (grade, bases, jogadores, nexo, bandeira) => (i) => bases.every((b, k) => grade.dist(b, i) > (k < jogadores ? nexo : bandeira));

// um degrau por vez: assim todo morro se sobe andando, sem rampa
function suavizar(grade, niveis) {
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const i of grade.validos) for (const v of grade.vizinhos[i]) if (v >= 0 && niveis[i] > niveis[v] + 1) { niveis[i] = niveis[v] + 1; mudou = true; }
  }
}
export function tudoLigado(grade, tiles) {
  const abertos = grade.validos.filter((i) => !fechado(tiles[i]));
  const visto = new Uint8Array(grade.total);
  const fila = [abertos[0]];
  visto[abertos[0]] = 1;
  for (let n = 0; n < fila.length; n++) for (const v of grade.vizinhos[fila[n]]) if (v >= 0 && !visto[v] && !fechado(tiles[v])) { visto[v] = 1; fila.push(v); }
  return fila.length === abertos.length;
}
function moldar(grade, tiles, bases, jogadores, sorte) {
  const n = grade.validos.length;
  const niveis = new Uint8Array(grade.total);
  const morro = criarRuido(sorte);
  const livre = longeDasBases(grade, bases, jogadores, REGRAS.raioNexoTiles + 1, 2);
  const soChao = (i) => livre(i) && (tiles[i] === GRAMA || tiles[i] === TERRA);
  // mancha compacta: cresce para onde encosta em mais tiles dela mesma, para não virar armadilha em U
  const manchar = (tipo, tamanho, pode) => {
    const inicio = sorte.de(grade.validos);
    if (!pode(inicio)) return;
    const mancha = [inicio];
    while (mancha.length < tamanho) {
      let melhor = -1;
      let nota = -1;
      for (const m of mancha) for (const v of grade.vizinhos[m]) {
        if (v < 0 || mancha.includes(v) || !pode(v)) continue;
        const k = grade.vizinhos[v].filter((w) => mancha.includes(w)).length + sorte();
        if (k > nota) { nota = k; melhor = v; }
      }
      if (melhor < 0) break;
      mancha.push(melhor);
    }
    const antes = mancha.map((i) => tiles[i]);
    for (const i of mancha) tiles[i] = tipo;
    if (fechado(tipo) && !tudoLigado(grade, tiles)) mancha.forEach((i, k) => { tiles[i] = antes[k]; });
  };
  const quaseTudo = (i) => livre(i) && !fechado(tiles[i]) && tiles[i] !== MASTRO;
  for (let k = 0; k < n / 75; k++) manchar(LAGO, 3 + Math.floor(sorte() * 5), quaseTudo);
  for (let k = 0; k < n / 30; k++) manchar(ROCHEDO, 1 + Math.floor(sorte() * 3), quaseTudo);
  for (let k = 0; k < n / 34; k++) manchar(MOITA, 2 + Math.floor(sorte() * 4), soChao);

  for (const i of grade.validos) {
    const v = morro(grade.X[i] / 17 + 60, grade.Z[i] / 17 + 7);
    niveis[i] = v > 0.7 ? NIVEIS : v > 0.54 ? 1 : 0;
    if (tiles[i] === LAGO) niveis[i] = 0;
  }
  // a base é plana para todos, e a bandeira fica num platô
  for (let k = 0; k < jogadores; k++) grade.emVolta(bases[k], REGRAS.raioNexoTiles, (i) => { niveis[i] = 0; });
  suavizar(grade, niveis);
  for (let k = jogadores; k < bases.length; k++) {
    let menor = NIVEIS;
    grade.emVolta(bases[k], 1, (i) => { menor = Math.min(menor, niveis[i]); });
    grade.emVolta(bases[k], 1, (i) => { niveis[i] = menor; });
  }
  suavizar(grade, niveis);
  return niveis;
}
// caixotes, barris e os primeiros baús: [tipo, tile]
function espalhar(grade, tiles, bases, jogadores, sorte) {
  const n = grade.validos.length;
  const saida = [];
  const usados = new Set();
  const pode = longeDasBases(grade, bases, jogadores, REGRAS.raioNexoTiles, 2);
  const por = (tipo, quantos) => {
    for (let k = 0, t = 0; k < quantos && t < quantos * 30; t++) {
      const i = sorte.de(grade.validos);
      if (usados.has(i) || !pode(i) || (tiles[i] !== GRAMA && tiles[i] !== TERRA)) continue;
      usados.add(i); saida.push([tipo, i]); k++;
    }
  };
  por('caixote', Math.round(n / 28));
  por('barril', Math.round(n / 70));
  return saida;
}
