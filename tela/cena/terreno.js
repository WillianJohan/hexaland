// O tabuleiro: tiles, mato, árvores e pedras, as nuvens do que não se explorou e a cerquinha de cada território.
import { PASSO } from '../../nucleo/hex.js';
import { ARVORE, GRAMA, PEDRA, PRACA, TERRA } from '../../nucleo/mapa.js';
import { criarSorte } from '../../nucleo/sorte.js';
import { Lote, THREE, TIME, bola, cone, juntar, nevoa, peca, pedrinha, tubo } from './base.js';

const VERDES = ['#8fd94f', '#84d047', '#9be25a'];
const MARRONS = ['#d9a066', '#d0955a', '#e0aa72'];

const tile = () => juntar([
  peca(tubo(1.86, 2.0, 0.2, 6), TIME, { y: -0.1 }),
  peca(tubo(2.0, 1.94, 2.4, 6), '#c98d5a', { y: -1.42 }),
]);
const arvoreRedonda = () => juntar([
  peca(tubo(0.2, 0.28, 1, 7), '#9a5f34', { y: 0.5 }),
  peca(bola(0.95, 10), '#3fae3f', { y: 1.65, sy: 0.92 }), peca(bola(0.62, 9), '#56c94a', { x: 0.45, y: 1.95, z: 0.4 }), peca(bola(0.55, 9), '#6bd956', { x: -0.35, y: 2.25, z: 0.05 }),
  peca(bola(0.13, 6), '#ff5a4d', { x: 0.7, y: 1.5, z: 0.6 }), peca(bola(0.13, 6), '#ff5a4d', { x: -0.3, y: 1.6, z: 0.88 }),
]);
const pinheiro = () => juntar([
  peca(tubo(0.18, 0.26, 0.8, 7), '#8a5230', { y: 0.4 }),
  peca(cone(1.05, 1.3, 8), '#2f9455', { y: 1.25 }), peca(cone(0.82, 1.15, 8), '#38a861', { y: 2 }), peca(cone(0.55, 0.95, 8), '#4abf70', { y: 2.7 }),
]);
const pedra = () => juntar([
  peca(pedrinha(0.92), '#a9b4c6', { y: 0.55, sy: 0.95, ry: 0.4 }), peca(pedrinha(0.58), '#c3cddc', { x: 0.75, y: 0.35, z: 0.45, ry: 1 }), peca(pedrinha(0.48), '#93a0b5', { x: -0.7, y: 0.3, z: 0.5, rx: 0.5 }),
  peca(new THREE.OctahedronGeometry(0.2), '#7fe3ff', { x: 0.25, y: 1.2, z: 0.45, rz: 0.4 }),
]);
const tufo = () => juntar([-0.35, 0, 0.35].map((a, k) => peca(cone(0.09, 0.42, 4), k === 1 ? '#5fb834' : '#74c93f', { x: a * 0.45, y: 0.18, rz: -a })));
const flor = () => juntar([
  peca(tubo(0.03, 0.03, 0.3, 4), '#4fa52e', { y: 0.15 }), peca(bola(0.09, 6), '#ffd23f', { y: 0.36 }),
  ...[0, 1, 2, 3, 4].map((k) => peca(bola(0.085, 5), TIME, { x: Math.cos(k * 1.256) * 0.13, y: 0.34, z: Math.sin(k * 1.256) * 0.13 })),
]);

const nuvem = () => juntar([peca(bola(1.75, 8), '#ffffff', { sy: 0.6 }), peca(bola(1.1, 7), '#f3f9ff', { x: 1, y: 0.35, z: 0.5, sy: 0.7 })]);

export function criarTerreno(cena, mapa) {
  const { grade, tiles } = mapa;
  const grupo = new THREE.Group();
  cena.add(grupo);
  const n = grade.validos.length;
  const chao = new Lote(grupo, tile(), n, { comNevoa: true, time: true });
  const quantas = (t) => Math.max(1, grade.validos.filter((i) => tiles[i] === t).length);
  const redondas = new Lote(grupo, arvoreRedonda(), quantas(ARVORE), { comNevoa: true, tracar: 0.05 });
  const pinhos = new Lote(grupo, pinheiro(), quantas(ARVORE), { comNevoa: true, tracar: 0.05 });
  const pedras = new Lote(grupo, pedra(), quantas(PEDRA), { comNevoa: true, tracar: 0.05 });
  const tufos = new Lote(grupo, tufo(), n, { comNevoa: true });
  const flores = new Lote(grupo, flor(), n, { comNevoa: true, time: true });
  const cerca = new Lote(grupo, juntar([peca(tubo(0.09, 0.09, 1.86, 5), '#ffffff', { rx: Math.PI / 2, y: 0.12 })]), n * 3, { comNevoa: true });
  const nuvens = new Lote(grupo, nuvem(), n, { material: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#7fa6cf', emissiveIntensity: 0.35 }) });

  // a mesma semente de enfeite em todo aparelho
  const enfeite = new Float32Array(grade.total);
  const sorte = criarSorte(n * 7 + tiles[grade.validos[9]]);
  for (const i of grade.validos) enfeite[i] = sorte();

  chao.comecar(); tufos.comecar(); flores.comecar();
  for (const i of grade.validos) {
    const e = enfeite[i];
    const k = Math.floor(e * 2.99);
    const cor = tiles[i] === TERRA ? MARRONS[k] : tiles[i] === PRACA ? '#f0dcae' : tiles[i] === PEDRA ? '#b9cf8a' : VERDES[k];
    chao.por(grade.X[i], 0, grade.Z[i], { tinta: cor });
    if (tiles[i] !== GRAMA) continue;
    const a = e * 40;
    tufos.por(grade.X[i] + Math.cos(a) * 1.1, 0, grade.Z[i] + Math.sin(a) * 1.1, { rumo: a, s: 0.9 + e * 0.5 });
    if (e > 0.7) flores.por(grade.X[i] - Math.cos(a) * 0.9, 0, grade.Z[i] - Math.sin(a * 1.3) * 0.9, { tinta: ['#ff8fc7', '#ffffff', '#b79bff'][Math.floor(e * 100) % 3], s: 1.1 });
  }
  chao.fim(); tufos.fim(); flores.fim();

  // só desenha o que está perto de onde a câmera olha
  const olho = { x: 0, z: 0, raio: 45 };
  const longe = (i, folga = 0) => Math.hypot(grade.X[i] - olho.x, grade.Z[i] - olho.z) > olho.raio + folga;
  let ocupado = () => false;
  function plantas() {
    for (const l of [redondas, pinhos, pedras]) l.comecar();
    for (const i of grade.validos) {
      if ((tiles[i] !== ARVORE && tiles[i] !== PEDRA) || longe(i, 8) || ocupado(i)) continue;
      const e = enfeite[i];
      const o = { rumo: e * 6.28, s: 0.92 + e * 0.28 };
      const x = grade.X[i];
      const z = grade.Z[i];
      if (tiles[i] === ARVORE) (e < 0.6 ? redondas : pinhos).por(x, 0, z, o);
      else if (tiles[i] === PEDRA) pedras.por(x, 0, z, o);
    }
    for (const l of [redondas, pinhos, pedras]) l.fim();
  }
  plantas();

  // névoa: anda devagar até o valor certo, para a área abrir com graça
  const dados = new Uint8Array(grade.total * 2);
  const alvo = new Uint8Array(grade.total * 2);
  const textura = new THREE.DataTexture(dados, grade.lado, grade.lado, THREE.RGFormat);
  textura.minFilter = textura.magFilter = THREE.LinearFilter;
  textura.unpackAlignment = 1;
  nevoa.mapa.value = textura;
  nevoa.raio.value = grade.R;
  let mexendo = true;
  const abrir = new Float32Array(grade.total); // nuvem de cada tile: 0 inteira, 1 sumiu

  function pintarNuvens(t) {
    nuvens.comecar();
    for (const i of grade.validos) {
      const s = 1 - abrir[i];
      if (s <= 0.01 || longe(i)) continue;
      const e = enfeite[i];
      nuvens.por(grade.X[i], 1.5 + e * 0.9 + Math.sin(t * 0.8 + e * 30) * 0.12 + (1 - s) * 1.5, grade.Z[i], { rumo: e * 6.28, s: s * (0.95 + e * 0.35) });
    }
    nuvens.fim();
  }

  function cercar(donoDe, cores) {
    cerca.comecar();
    for (const i of grade.validos) {
      const d = donoDe(i);
      if (!d) continue;
      grade.vizinhos[i].forEach((v, k) => {
        if (v >= 0 && donoDe(v) === d) return;
        const a = (k * Math.PI) / 3; // os vizinhos estão em ordem de ângulo, de 60 em 60 graus
        cerca.por(grade.X[i] + Math.cos(a) * PASSO * 0.47, 0, grade.Z[i] + Math.sin(a) * PASSO * 0.47, { rumo: a, tinta: cores[d - 1] });
      });
    }
    cerca.fim();
  }

  return {
    grupo, cercar,
    ocupar(fn) { ocupado = fn; plantas(); },
    olhar(x, z, raio) {
      const mudou = raio !== olho.raio || Math.hypot(x - olho.px, z - olho.pz) > 7;
      Object.assign(olho, { x, z, raio });
      if (mudou || olho.px === undefined) { olho.px = x; olho.pz = z; plantas(); }
    },
    novaVisao(visivel, explorado) {
      for (const i of grade.validos) { alvo[i * 2] = explorado[i] ? 255 : 0; alvo[i * 2 + 1] = visivel[i] ? 255 : 0; }
      mexendo = true;
    },
    atualizar(dt, t) {
      if (mexendo) {
        mexendo = false;
        const passo = Math.max(1, Math.round(dt * 620));
        for (let k = 0; k < dados.length; k++) {
          const d = alvo[k] - dados[k];
          if (!d) continue;
          dados[k] += Math.abs(d) <= passo ? d : Math.sign(d) * passo;
          mexendo = true;
        }
        textura.needsUpdate = true;
        for (const i of grade.validos) abrir[i] = dados[i * 2] / 255;
      }
      pintarNuvens(t);
    },
    desfazer() {
      cena.remove(grupo);
      grupo.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); if (o.isInstancedMesh) o.dispose(); });
      textura.dispose();
    },
  };
}
