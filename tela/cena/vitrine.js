// A ilhota da tela inicial: o herói escolhido em cima de um pedacinho do tabuleiro.
import { CORES } from '../../nucleo/dados.js';
import { xDe, zDe } from '../../nucleo/hex.js';
import { Lote, THREE, bola, cone, juntar, peca, tubo } from './base.js';
import { criarFigura } from './modelos-herois.js';
import { PREDIOS_3D, TROPAS_3D } from './modelos.js';

export function criarVitrine(palco) {
  const { cena, camera } = palco;
  const grupo = new THREE.Group();
  cena.add(grupo);
  const lote = (geo, n, o) => new Lote(grupo, geo, n, { time: true, tracar: 0.05, ...o });
  const tile = lote(juntar([peca(tubo(1.84, 1.98, 0.22, 6), '#ff00ff', { y: -0.11 }), peca(tubo(1.98, 1.7, 1.5, 6), '#c98d5a', { y: -0.95 })]), 19, { tracar: 0 });
  const arvore = lote(juntar([peca(tubo(0.2, 0.28, 1, 7), '#9a5f34', { y: 0.5 }), peca(bola(0.95, 10), '#3fae3f', { y: 1.65 }), peca(bola(0.6, 9), '#5fd052', { x: 0.4, y: 2.05, z: 0.4 })]), 4);
  const pinho = lote(juntar([peca(tubo(0.18, 0.26, 0.8, 7), '#8a5230', { y: 0.4 }), peca(cone(1.05, 1.3, 8), '#2f9455', { y: 1.25 }), peca(cone(0.75, 1.15, 8), '#38a861', { y: 2.1 })]), 3);
  const modelo = (n) => lote((PREDIOS_3D[n] ?? TROPAS_3D[n])(), 4);
  const nomes = ['quartel', 'torre', 'mastro', 'pano', 'soldado', 'horta', 'cenoura'];
  const m = Object.fromEntries(nomes.map((n) => [n, modelo(n)]));
  let figura = null;
  let quem = '';
  let entrou = 1;

  const TILES = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1], [2, -1], [-2, 1], [1, -2], [0, -2], [2, -2], [-2, 0], [-1, -1]];
  return {
    mostrar(sim) { grupo.visible = sim; },
    escolher(id) {
      if (id === quem) return;
      if (figura) { grupo.remove(figura.raiz); figura.raiz.traverse((o) => o.geometry?.dispose()); }
      quem = id;
      figura = criarFigura(id, CORES[['espada', 'arco', 'mago', 'bomba'].indexOf(id)] ?? CORES[0]);
      grupo.add(figura.raiz);
      figura.pular(1);
      figura.rodopiar();
      entrou = 0;
    },
    atualizar(dt, t) {
      entrou = Math.min(1, entrou + dt * 3);
      tile.comecar();
      TILES.forEach(([q, r], k) => tile.por(xDe(q, r), Math.sin(t * 1.1 + k) * 0.05, zDe(q, r), { tinta: k === 0 ? '#f0dcae' : k % 4 === 2 ? '#d9a066' : ['#8fd94f', '#84d047', '#9be25a'][k % 3] }));
      tile.fim();
      const em = (l, q, r, o) => { l.comecar(); l.por(xDe(q, r), 0, zDe(q, r), o); l.fim(); };
      arvore.comecar(); for (const [q, r] of [[-1, 0], [0, -2]]) arvore.por(xDe(q, r), 0, zDe(q, r), { rumo: q + 1, rola: Math.sin(t * 1.4 + q) * 0.03 }); arvore.fim();
      pinho.comecar(); for (const [q, r] of [[-1, -1], [2, -2]]) pinho.por(xDe(q, r), 0, zDe(q, r), { rola: Math.sin(t * 1.2 + q) * 0.03 }); pinho.fim();
      em(m.quartel, 1, -2, { rumo: 1.57, tinta: CORES[0] });
      em(m.torre, -2, 0, { tinta: CORES[1] });
      em(m.mastro, 1, -1, {});
      m.pano.comecar(); m.pano.por(xDe(1, -1), 3.6, zDe(1, -1), { rumo: Math.sin(t * 2.2) * 0.3, tinta: CORES[2] }); m.pano.fim();
      em(m.horta, -1, 1, { rumo: 1.57, tinta: CORES[4] });
      em(m.cenoura, -1, 1, { rumo: 1.57, sx: 1, sz: 1, sy: 0.6 + Math.sin(t) * 0.35 });
      m.soldado.comecar();
      for (let k = 0; k < 3; k++) { const a = t * 0.5 + k * 0.5; const p = Math.abs(Math.sin(t * 7 + k)); m.soldado.por(Math.cos(a) * 3.3, p * 0.25, Math.sin(a) * 3.3, { rumo: a + 1.57, tinta: CORES[0], sy: 0.95 + p * 0.1 }); }
      m.soldado.fim();
      if (figura) {
        figura.raiz.rotation.y = -1.25 + Math.sin(t * 0.5) * 0.35;
        figura.raiz.scale.setScalar(1.45 * (0.6 + 0.4 * entrou));
        figura.animar(dt, t, 0);
        if (Math.random() < dt * 0.35) figura.bater();
      }
      // o painel cobre um lado: a ilhota fica no meio do que sobra
      const l = innerWidth;
      const a = innerHeight;
      const largo = l > a * 1.05;
      camera.setViewOffset(l, a, largo ? Math.min(230, l * 0.21) : 0, largo ? 0 : a * 0.31, l, a);
      const d = largo ? 17 : 27;
      camera.position.set(Math.sin(t * 0.12) * 2.5, d * 0.5, d * 0.88);
      camera.lookAt(0, 1.5, 0);
    },
    sair() { grupo.visible = false; camera.clearViewOffset(); },
  };
}
