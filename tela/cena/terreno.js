// O tabuleiro: tiles, mato, árvores e pedras, as nuvens do que não se explorou e a cerquinha de cada território.
import { PASSO } from '../../nucleo/hex.js';
import { ARVORE, GRAMA, LAGO, MOITA, PEDRA, PRACA, ROCHEDO, TERRA } from '../../nucleo/mapa.js';
import { criarSorte } from '../../nucleo/sorte.js';
import { AGUA } from './altura.js';
import { Lote, THREE, juntar, nevoa, peca, tubo } from './base.js';
import { CENARIO_3D } from './modelos-cenario.js';

// quanto mais alto o tile, mais claro: o degrau se lê de relance mesmo de cima
const VERDES = [['#8ccb5c', '#85c556'], ['#a4d667', '#9dd061'], ['#c0e27a', '#b8dc73']];
const TERRAS = [['#e6bf84', '#dfb67b'], ['#efcd97', '#e9c58d'], ['#f7dcae', '#f1d4a4']];

export function criarTerreno(cena, mapa, altura) {
  const { grade, tiles, niveis } = mapa;
  const grupo = new THREE.Group();
  cena.add(grupo);
  const n = grade.validos.length;
  const quantos = (t) => Math.max(1, grade.validos.filter((i) => tiles[i] === t).length);
  const novo = (nome, max, o) => new Lote(grupo, CENARIO_3D[nome](), max, { comNevoa: true, recebe: true, ...o });
  const chao = novo('tile', n, { time: true, sombra: true });
  const agua = novo('agua', quantos(LAGO));
  const beiras = novo('beira', quantos(LAGO) * 6);
  const brilhos = novo('brilho', quantos(LAGO) * 2);
  const vitorias = novo('vitoria', quantos(LAGO));
  const redondas = novo('redonda', quantos(ARVORE), { tracar: 0.05 });
  const pinhos = novo('pinho', quantos(ARVORE), { tracar: 0.05 });
  const pedras = novo('pedra', quantos(PEDRA), { tracar: 0.05 });
  const rochedos = novo('rochedo', quantos(ROCHEDO), { tracar: 0.06 });
  const moitas = novo('moita', quantos(MOITA), { tracar: 0.045 });
  const tufos = novo('tufo', n);
  const flores = novo('flor', n, { time: true });
  const cerca = new Lote(grupo, juntar([peca(tubo(0.09, 0.09, 1.86, 5), '#ffffff', { rx: Math.PI / 2, y: 0.1 })]), n * 3, { comNevoa: true });
  const nuvens = new Lote(grupo, CENARIO_3D.nuvem(), n, { material: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#7fa6cf', emissiveIntensity: 0.35 }) });

  // a mesma semente de enfeite em todo aparelho
  const enfeite = new Float32Array(grade.total);
  const sorte = criarSorte(n * 7 + tiles[grade.validos[9]]);
  for (const i of grade.validos) enfeite[i] = sorte();

  for (const l of [chao, tufos, flores, agua, vitorias]) l.comecar();
  const lagos = grade.validos.filter((i) => tiles[i] === LAGO);
  for (const i of grade.validos) {
    const e = enfeite[i];
    const k = e > 0.5 ? 1 : 0;
    const y = altura.doTile(i);
    if (tiles[i] === LAGO) { agua.por(grade.X[i], AGUA, grade.Z[i]); if (e > 0.62) vitorias.por(grade.X[i] + e - 0.5, AGUA + 0.05, grade.Z[i] - e + 0.4, { rumo: e * 9, s: 0.8 + e * 0.5 }); continue; }
    const cor = tiles[i] === TERRA ? TERRAS[niveis[i]][k] : tiles[i] === PRACA ? '#f3deb0' : tiles[i] === PEDRA ? '#c9cf9f' : tiles[i] === ROCHEDO ? '#d98f68' : tiles[i] === MOITA ? '#5fb04c' : VERDES[niveis[i]][k];
    chao.por(grade.X[i], y, grade.Z[i], { tinta: cor });
    if (tiles[i] !== GRAMA) continue;
    const a = e * 40;
    if (e < 0.55) tufos.por(grade.X[i] + Math.cos(a) * 1.1, y, grade.Z[i] + Math.sin(a) * 1.1, { rumo: a, s: 0.9 + e * 0.5 });
    if (e > 0.8) flores.por(grade.X[i] - Math.cos(a) * 0.9, y, grade.Z[i] - Math.sin(a * 1.3) * 0.9, { tinta: ['#ff8fc7', '#ffffff', '#b79bff'][Math.floor(e * 100) % 3], s: 1.1 });
  }
  for (const l of [chao, tufos, flores, agua, vitorias]) l.fim();

  function ondular(t) {
    beiras.comecar(); brilhos.comecar();
    for (const i of lagos) {
      if (longe(i)) continue;
      grade.vizinhos[i].forEach((v, k) => {
        if (v >= 0 && tiles[v] === LAGO) return;
        const a = (k * Math.PI) / 3;
        const d = PASSO * (0.455 + Math.sin(t * 1.7 + i + k) * 0.018);
        beiras.por(grade.X[i] + Math.cos(a) * d, AGUA + 0.03, grade.Z[i] + Math.sin(a) * d, { rumo: a });
      });
      for (const l of [0, 1]) { const f = (t * 0.35 + enfeite[i] * 5 + l * 0.5) % 1; brilhos.por(grade.X[i] - 0.7 + f * 1.1 + l * 0.3, AGUA + 0.04, grade.Z[i] - 0.6 + l * 1.1, { s: Math.sin(f * Math.PI) }); }
    }
    beiras.fim(); brilhos.fim();
  }

  // só desenha o que está perto de onde a câmera olha
  const olho = { x: 0, z: 0, raio: 45 };
  const longe = (i, folga = 0) => Math.hypot(grade.X[i] - olho.x, grade.Z[i] - olho.z) > olho.raio + folga;
  let ocupado = () => false;
  function plantas() {
    for (const l of [redondas, pinhos, pedras, rochedos]) l.comecar();
    for (const i of grade.validos) {
      const t = tiles[i];
      if ((t !== ARVORE && t !== PEDRA && t !== ROCHEDO) || longe(i, 8) || ocupado(i)) continue;
      const e = enfeite[i];
      const o = { rumo: e * 6.28, s: 0.92 + e * 0.28 };
      const x = grade.X[i];
      const z = grade.Z[i];
      const y = altura.doTile(i);
      if (t === ARVORE) (e < 0.6 ? redondas : pinhos).por(x, y, z, o);
      else if (t === PEDRA) pedras.por(x, y, z, o);
      else rochedos.por(x, y - 0.05, z, { rumo: Math.floor(e * 6) * (Math.PI / 3), sy: 0.8 + e * 0.5 });
    }
    for (const l of [redondas, pinhos, pedras, rochedos]) l.fim();
  }
  plantas();
  const tilesMoita = grade.validos.filter((i) => tiles[i] === MOITA);
  // `mexidas`: tile -> quanto alguém remexe ali; `aberta`: a moita onde o próprio herói está, que baixa para ele aparecer
  function moitar(t, mexidas, aberta) {
    moitas.comecar();
    for (const i of tilesMoita) {
      if (longe(i, 4) || ocupado(i)) continue;
      const e = enfeite[i];
      const m = mexidas.get(i) ?? 0;
      moitas.por(grade.X[i], altura.doTile(i), grade.Z[i], { rumo: e * 6.28, sx: 1.02, sz: 1.02, sy: (0.92 + e * 0.22) * (i === aberta ? 0.5 : 1), rola: Math.sin(t * 1.6 + e * 9) * 0.035 + Math.sin(t * 17 + e) * 0.07 * m, tomba: Math.sin(t * 15) * 0.06 * m });
    }
    moitas.fim();
  }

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
      nuvens.por(grade.X[i], altura.doTile(i) + 1.5 + e * 0.9 + Math.sin(t * 0.8 + e * 30) * 0.12 + (1 - s) * 1.5, grade.Z[i], { rumo: e * 6.28, s: s * (0.95 + e * 0.35) });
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
        cerca.por(grade.X[i] + Math.cos(a) * PASSO * 0.47, altura.doTile(i), grade.Z[i] + Math.sin(a) * PASSO * 0.47, { rumo: a, tinta: cores[d - 1] });
      });
    }
    cerca.fim();
  }

  return {
    grupo, cercar, moitar,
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
      ondular(t);
    },
    desfazer() {
      cena.remove(grupo);
      grupo.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); if (o.isInstancedMesh) o.dispose(); });
      textura.dispose();
    },
  };
}
