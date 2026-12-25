// A ilhota da tela inicial: o herói escolhido em cima de um pedacinho do tabuleiro.
import { CORES } from '../../nucleo/dados.js';
import { xDe, zDe } from '../../nucleo/hex.js';
import { Lote, THREE, juntar, peca, tubo } from './base.js';
import { CENARIO_3D } from './modelos-cenario.js';
import { criarFigura } from './modelos-herois.js';
import { PREDIOS_3D, TROPAS_3D } from './modelos.js';

const ESCALA = 1.45; // o herói é maior que as construções

export function criarVitrine(palco) {
  const { cena, camera } = palco;
  const grupo = new THREE.Group();
  cena.add(grupo);
  const lote = (geo, n, o) => new Lote(grupo, geo, n, { time: true, tracar: 0.05, ...o });
  const tile = lote(juntar([peca(tubo(1.84, 1.98, 0.22, 6), '#ff00ff', { y: -0.11 }), peca(tubo(1.98, 1.7, 1.5, 6), '#c98d5a', { y: -0.95 })]), 19, { tracar: 0 });
  const arvore = lote(CENARIO_3D.redonda(), 4);
  const pinho = lote(CENARIO_3D.pinho(), 3);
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
      figura.pular(0.45);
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
      for (let k = 0; k < 3; k++) { const a = t * 0.35 + k * 0.22; const p = Math.abs(Math.sin(t * 7 + k)); m.soldado.por(Math.sin(a) * 4.4, p * 0.25, -2.6 - Math.cos(a) * 0.5, { rumo: Math.cos(a) > 0 ? 0 : 3.14, tinta: CORES[0], sy: 0.95 + p * 0.1 }); }
      m.soldado.fim();
      if (figura) {
        figura.raiz.rotation.y = -1.25 + Math.sin(t * 0.5) * 0.35;
        figura.raiz.scale.setScalar(ESCALA * (0.6 + 0.4 * entrou));
        figura.animar(dt, t, 0);
        if (Math.random() < dt * 0.35) figura.bater();
      }
      // em pé o herói fica acima dos botões; deitado, à esquerda deles
      const l = innerWidth;
      const a = innerHeight;
      const largo = l > a;
      const alto = figura ? figura.altura * ESCALA : 4;
      const quanto = largo ? 0.56 : Math.min(0.4, (a - 370) / a); // da altura da tela
      const d = alto / quanto / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.setViewOffset(l, a, largo ? l * 0.215 : 0, largo ? -a * 0.05 : a * 0.12, l, a);
      const sobe = largo ? 0.5 : 0.34; // deitado, o horizonte apareceria
      camera.position.set(Math.sin(t * 0.12) * 1.6, alto * 0.5 + d * sobe, d * Math.sqrt(1 - sobe * sobe));
      camera.lookAt(0, alto * 0.5, 0);
    },
    sair() { grupo.visible = false; camera.clearViewOffset(); },
  };
}
