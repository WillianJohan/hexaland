// Tudo o que é passageiro: projéteis, clarões, estilhaços, fumaça, raios, cortes, gelo, anéis e zonas. Tudo em lotes, sem
// criar nada por quadro. Um golpe forte tem sempre a mesma leitura: clarão branco no miolo, cor na borda, estilhaço e
// marca no chão.
import { Lote, THREE, TIME, bloco, bola, caixa, cone, juntar, peca, pedrinha, placa, tubo } from './base.js';

const MEIO = Math.PI / 2;
const TIROS = {
  flecha: { arco: 1.0, rastro: '#c9f7ff', fazer: () => juntar([peca(tubo(0.05, 0.05, 1.1, 5), '#7b4a2c', { rz: -MEIO }), peca(cone(0.15, 0.34, 6), '#8ff0ff', { x: 0.68, rz: -MEIO }), peca(caixa(0.3, 0.26, 0.04), TIME, { x: -0.46 }), peca(caixa(0.3, 0.04, 0.26), TIME, { x: -0.46 })]) },
  flechona: { arco: 0.6, rastro: '#ffe27a', fazer: () => juntar([peca(tubo(0.09, 0.09, 1.9, 6), '#7b4a2c', { rz: -MEIO }), peca(cone(0.3, 0.65, 6), '#ffd23f', { x: 1.2, rz: -MEIO }), peca(caixa(0.5, 0.46, 0.06), TIME, { x: -0.8 }), peca(caixa(0.5, 0.06, 0.46), TIME, { x: -0.8 })]) },
  magia: { arco: 0.4, rastro: '#9ff4ff', fazer: () => juntar([peca(bola(0.34, 10), TIME), peca(new THREE.OctahedronGeometry(0.42), '#9ff4ff', { x: -0.1, sx: 1.5, sy: 0.7, sz: 0.7 }), peca(bola(0.2, 8), '#ffffff', { x: 0.16, y: 0.1 })]) },
  bomba: { arco: 3.6, gira: true, rastro: '#ffb52b', fazer: () => juntar([peca(bola(0.4, 12), '#363853'), peca(tubo(0.1, 0.12, 0.16, 7), '#8d92b8', { y: 0.42 }), peca(bola(0.13, 6), '#ffb52b', { y: 0.6 }), peca(bola(0.1, 6), '#ffffff', { x: 0.22, y: 0.2, z: 0.2 })]) },
  bombao: { arco: 5.5, gira: true, rastro: '#ff7a2b', escala: 2.4, de: 'bomba' },
  meteoro: { reto: true, rastro: '#ff8a2b', escala: 1.5, fazer: () => juntar([peca(pedrinha(0.75), '#7a3b3f'), peca(pedrinha(0.62), '#ffb52b', { x: 0.24, y: -0.24 }), peca(pedrinha(0.34), '#fff3b0', { x: 0.5, y: -0.5 }), ...[0, 1, 2].map((k) => peca(cone(0.42 - k * 0.1, 1.5 + k * 0.5, 6), ['#ff5a2b', '#ff9a2b', '#ffe27a'][k], { x: -0.7 - k * 0.25, y: 0.7 + k * 0.25, rz: 0.785 }))]) },
  mina: { arco: 3, gira: true, escala: 0.9, de: 'bomba' },
  pedra: { arco: 5.5, gira: true, rastro: '#d9b08a', fazer: () => juntar([peca(pedrinha(0.46), '#98a3b8')]) },
  semente: { arco: 0.7, gira: true, rastro: '#b8f56a', fazer: () => juntar([peca(bola(0.26, 9), '#7a4a2c', { sx: 1.35 }), peca(bola(0.2, 8), '#ffd23f', { x: 0.14, y: 0.05, sx: 1.2 }), peca(new THREE.OctahedronGeometry(0.26), '#6fdc4a', { x: -0.38, y: 0.12, sx: 1.3, sy: 0.35, rz: 0.4 })]) },
  gelo: { arco: 0.8, gira: true, rastro: '#c9f5ff', fazer: () => juntar([peca(new THREE.OctahedronGeometry(0.36), '#7fe3ff', { sy: 1.6 }), peca(new THREE.OctahedronGeometry(0.18), '#ffffff', { x: 0.1, y: 0.1, sy: 1.6 })]) },
};
const PALETAS = {
  marreta: ['#ffffff', '#ffe27a', '#ff9a2b'],
  gelo: ['#ffffff', '#a9efff', '#5fd0ff'], prisao: ['#ffffff', '#a9efff', '#5fd0ff'], magia: ['#ffffff', '#b9f4ff', '#b06bff'], pedra: ['#e9c49a', '#b9c2d3', '#ffffff'], barril: ['#fff3b0', '#ffb52b', '#ff3d3d', '#5a4a6e'],
  outro: ['#fff3b0', '#ffb52b', '#ff5a2b', '#5a4a6e'],
};
const estrela = () => { const p = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.42 : 1; const a = (k / 10) * Math.PI * 2 + MEIO; return [Math.cos(a) * r, Math.sin(a) * r]; }); const s = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))); return peca(new THREE.ShapeGeometry(s), '#ffffff'); };
// clarão: estrela de pontas desiguais, sempre de frente para a câmera
const explosao = () => { const n = 9; const p = Array.from({ length: n * 2 }, (_, k) => { const r = k % 2 ? 0.5 : 0.82 + ((k * 5) % 7) * 0.045; const a = (k / (n * 2)) * 6.2832; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }); return peca(new THREE.ShapeGeometry(new THREE.Shape(p)), '#ffffff'); };
const meiaLua = () => { const p = []; for (let k = 0; k <= 16; k++) { const a = -1.5 + (k / 16) * 3; p.push(new THREE.Vector2(Math.cos(a), Math.sin(a))); } for (let k = 16; k >= 0; k--) { const a = -1.5 + (k / 16) * 3; const r = 0.62 + Math.abs(a) * 0.25; p.push(new THREE.Vector2(Math.cos(a) * Math.min(r, 0.99), Math.sin(a) * Math.min(r, 0.99))); } return peca(new THREE.ShapeGeometry(new THREE.Shape(p)), '#ffffff', { rx: -MEIO }); };
const cruz = () => juntar([peca(bloco(0.34, 1, 0.24, 0.08, 1), '#ffffff'), peca(bloco(1, 0.34, 0.24, 0.08, 1), '#ffffff')]);
const chapado = (extra = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra });
const claro = (opacity) => chapado({ transparent: true, opacity, depthWrite: false });

export function criarEfeitos(cena, camera, cores, altura = { em: () => 0 }) {
  const grupo = new THREE.Group();
  cena.add(grupo);
  const chao = (x, z) => Math.max(-0.4, altura.em(x, z));
  // área grande em terreno de degrau: usa o ponto mais alto, para não sumir embaixo do morro
  const topo = (x, z, r) => { let m = chao(x, z); if (r > 1.5) for (let k = 0; k < 6; k++) m = Math.max(m, chao(x + Math.cos(k * 1.047) * r * 0.7, z + Math.sin(k * 1.047) * r * 0.7)); return m; };
  const lotes = {};
  for (const [n, f] of Object.entries(TIROS)) if (f.fazer) lotes[n] = new Lote(grupo, f.fazer(), 160, { time: true, tracar: 0.05 });
  const lote = (geo, max, material, o = {}) => new Lote(grupo, geo, max, { material, ...o });
  const L = {
    bolas: lote(peca(new THREE.IcosahedronGeometry(1, 1), '#ffffff'), 700, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.2 })),
    lascas: lote(peca(new THREE.TetrahedronGeometry(1), '#ffffff', { sx: 0.6, sz: 0.5, sy: 1.3 }), 400, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.15 })),
    estrelas: lote(estrela(), 260, chapado()),
    cruzes: lote(cruz(), 80, chapado()),
    claroes: lote(explosao(), 60, chapado()),
    luas: lote(meiaLua(), 60, claro(0.92)),
    aneis: lote(peca(new THREE.RingGeometry(0.88, 1, 44), '#ffffff', { rx: -MEIO }), 90, claro(0.9)),
    manchas: lote(peca(new THREE.CircleGeometry(1, 32), '#ffffff', { rx: -MEIO }), 60, claro(0.3)),
    queimados: lote(peca(new THREE.CircleGeometry(1, 14), '#ffffff', { rx: -MEIO }), 40, claro(0.35)),
    colunas: lote(peca(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), '#ffffff', { y: 0.5 }), 30, claro(0.32)),
    riscos: lote(peca(caixa(1, 0.16, 0.16), '#ffffff', { x: 0.5 }), 260, chapado()),
    cristais: lote(juntar([peca(new THREE.OctahedronGeometry(0.42), '#a9efff', { y: 0.55, sy: 2.4 }), peca(new THREE.OctahedronGeometry(0.28), '#e2fbff', { x: 0.42, y: 0.3, sy: 2, rz: -0.4 }), peca(new THREE.OctahedronGeometry(0.24), '#6fd6ff', { x: -0.34, y: 0.26, z: 0.2, sy: 2, rz: 0.45 })]), 120, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3aa8e0', emissiveIntensity: 0.35, flatShading: true }), { tracar: 0.04 }),
  };

  Object.assign(L, {
    cupulas: lote(peca(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, MEIO), '#ffffff'), 12, claro(0.2)),
    // a armação da cúpula: aros que fazem a bolha parecer sólida sem esconder quem está dentro
    aros: lote(juntar([0, 1, 2].map((k) => peca(new THREE.TorusGeometry(1, 0.012, 5, 40, Math.PI), '#ffffff', { ry: (k * Math.PI) / 3 }))), 12, claro(0.75)),
    raizes: lote(juntar([peca(new THREE.TorusGeometry(0.42, 0.12, 6, 12, Math.PI), '#5a9a35', {}), peca(cone(0.12, 0.42, 5), '#7cc84a', { x: 0.42, y: 0.2, rz: -0.5 }), peca(cone(0.1, 0.34, 5), '#7cc84a', { x: -0.1, y: 0.56, rz: 0.4 }), peca(bola(0.13, 6), '#ff8fc4', { x: -0.4, y: 0.24 })]), 160, new THREE.MeshLambertMaterial({ vertexColors: true }), { tracar: 0.05 }),
    flores: lote(juntar([
      peca(tubo(0.1, 0.16, 1.5, 7), '#4f9a34', { y: 0.75 }), ...[0, 1, 2, 3].map((k) => peca(bola(0.42, 8), '#6fc944', { x: Math.cos(k * MEIO + 0.7) * 0.5, z: Math.sin(k * MEIO + 0.7) * 0.5, y: 0.14, sy: 0.3 })),
      ...Array.from({ length: 8 }, (_, k) => peca(bola(0.27, 8), k % 2 ? '#ff74b8' : '#ff9acb', { x: 0.1, y: 1.75 + Math.sin(k * 0.785) * 0.52, z: Math.cos(k * 0.785) * 0.52, sx: 0.5 })),
      peca(bola(0.4, 12), '#ffd23f', { x: 0.16, y: 1.75, sx: 0.75 }), peca(tubo(0.17, 0.2, 0.34, 9), '#8a5632', { x: 0.52, y: 1.75, rz: -MEIO }),
    ]), 16, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.06 }), { tracar: 0.05 }),
  });
  const voando = [];
  const pedacos = [];
  const passageiros = []; // { l: lote, idade, vida, fn(k) -> posição e opções } — clarões, luas, colunas, riscos
  const zonas = [];
  const acaso = (a, b) => a + Math.random() * (b - a);
  const passar = (l, vida, fn, atraso = 0) => { if (passageiros.length < 420) passageiros.push({ l: L[l], vida, idade: -atraso, fn }); };
  const sai = (k) => 1 - (1 - k) ** 3;

  const e = {
    grupo,
    // p: { x, y, z, cor, tam, vida, vx, vy, vz, peso, forma }; y conta a partir do chão do lugar
    soltar(p) { if (pedacos.length < 1000) { const h = p.solto ? 0 : chao(p.x, p.z); pedacos.push({ idade: 0, vx: 0, vy: 0, vz: 0, peso: 0, giro: acaso(0, 6), forma: 'bolas', ...p, y: p.y + h, chao: h }); } },
    estourar(x, z, { n = 10, cor = '#ffffff', y = 0.8, forca = 5, tam = 0.25, vida = 0.55, estrela: est = false, forma = est ? 'estrelas' : 'bolas', sobe = 4, peso = 12 } = {}) {
      const tons = Array.isArray(cor) ? cor : [cor];
      for (let k = 0; k < n; k++) {
        const a = acaso(0, 6.283);
        const v = acaso(0.4, 1) * forca;
        e.soltar({ x, y, z, cor: tons[k % tons.length], tam: tam * acaso(0.6, 1.3), vida: vida * acaso(0.7, 1.3), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: acaso(0.3, 1) * sobe, peso, forma });
      }
    },
    poeira(x, z, n = 5, cor = '#fff3dc') { e.estourar(x, z, { n, cor, y: 0.15, forca: 2.2, tam: 0.26, vida: 0.45, sobe: 1.4, peso: 0 }); },
    fumaca(x, y, z, n = 1, cor = '#e9e4f2', tam = 0.35) { for (let k = 0; k < n; k++) e.soltar({ x: x + acaso(-0.1, 0.1), y, z: z + acaso(-0.1, 0.1), cor, tam: tam * acaso(0.7, 1.2), vida: acaso(0.9, 1.5), vx: acaso(0.1, 0.5), vy: acaso(0.8, 1.4), solto: true }); },
    anel(x, z, raio, cor = '#ffffff', vida = 0.4, de = 0.2, y = 0.15) { const h = topo(x, z, raio) + y; passar('aneis', vida, (k) => [x, h, z, { s: de + (raio - de) * sai(k), tinta: cor }]); },
    // miolo branco e borda de cor: o quadro que o olho pega
    clarao(x, z, r, cor = '#ffb52b', y = 0.9, vida = 0.22) {
      const h = chao(x, z) + y;
      const giro = acaso(0, 6);
      const q = () => new THREE.Quaternion().copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(FRENTE, giro));
      passar('claroes', vida, (k) => [x, h, z, { s: r * (0.55 + 0.6 * sai(k)) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1), tinta: cor, quat: q() }]);
      const d = new THREE.Vector3(0, 0, 0.35).applyQuaternion(camera.quaternion);
      passar('claroes', vida * 0.75, (k) => [x + d.x, h + d.y, z + d.z, { s: r * 0.62 * (0.7 + 0.4 * sai(k)) * (k > 0.5 ? 1 - (k - 0.5) / 0.5 : 1), tinta: '#ffffff', quat: q() }]);
    },
    // meia-lua do golpe de espada
    corte(x, z, r, rumo, cor = '#ffffff', y = 1.1, vida = 0.2) {
      const h = chao(x, z) + y;
      passar('luas', vida, (k) => [x, h, z, { sx: r * (0.8 + 0.25 * k), sz: r * (0.8 + 0.25 * k) * (1 - k * 0.5), rumo: rumo - 0.9 + 1.8 * sai(k), tinta: cor }]);
    },
    coluna(x, z, r, cor, vida = 0.7, alto = 9) { const h = chao(x, z); passar('colunas', vida, (k) => [x, h, z, { sx: r * (1 - k * k), sz: r * (1 - k * k), sy: alto * sai(Math.min(1, k * 2)), tinta: cor }]); },
    // raio em zigue-zague entre dois pontos
    raio(x0, z0, x1, z1, cor = '#8ff0ff', y = 1.2, vida = 0.28, grosso = 1) {
      const n = Math.max(3, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6));
      for (const [c, g] of [[cor, 1.7], ['#ffffff', 0.8]]) {
        let px = x0; let pz = z0; let py = chao(x0, z0) + y;
        const nx = -(z1 - z0) / (n * 1.6); const nz = (x1 - x0) / (n * 1.6);
        for (let k = 1; k <= n; k++) {
          const s = k === n ? 0 : (k % 2 ? 1 : -1) * acaso(0.2, 0.7);
          const qx = x0 + ((x1 - x0) * k) / n + nx * s; const qz = z0 + ((z1 - z0) * k) / n + nz * s; const qy = chao(qx, qz) + y + acaso(-0.25, 0.25);
          const a = { x: px, y: py, z: pz, l: Math.hypot(qx - px, qy - py, qz - pz) + 0.1, rumo: Math.atan2(qz - pz, qx - px), tomba: -Math.asin((qy - py) / Math.max(0.1, Math.hypot(qx - px, qy - py, qz - pz))) };
          passar('riscos', vida, (f) => [a.x, a.y, a.z, { rumo: a.rumo, tomba: a.tomba, sx: a.l, sy: g * grosso * (1 - f * f), sz: g * grosso * (1 - f * f), tinta: c }], (k / n) * 0.05);
          px = qx; py = qy; pz = qz;
        }
      }
    },
    gelar(x, z, raio, vida = 1.9) {
      for (let k = 0; k < 11; k++) {
        const a = acaso(0, 6.283); const r = Math.sqrt(k / 11) * raio * 0.95; const px = x + Math.cos(a) * r; const pz = z + Math.sin(a) * r;
        const h = chao(px, pz); const s = acaso(0.7, 1.25); const g = acaso(0, 6);
        passar('cristais', vida * acaso(0.8, 1.05), (f) => [px, h - 0.1, pz, { rumo: g, s: s * (f < 0.08 ? f / 0.08 : f > 0.85 ? (1 - f) / 0.15 : 1) }], (r / raio) * 0.12);
      }
    },
    queimar(x, z, r, cor = '#2a1a2e', vida = 3.5) { const h = chao(x, z) + 0.05; const g = acaso(0, 6); passar('queimados', vida, (k) => [x, h, z, { rumo: g, s: r * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1), tinta: cor }]); },
    // raízes que brotam do chão ao longo de uma linha
    brotar(x, z, rumo, longe, vida = 1.7) {
      for (let d = 1; d < longe; d += 0.75) {
        const lado = acaso(-0.7, 0.7); const px = x + Math.cos(rumo) * d - Math.sin(rumo) * lado; const pz = z + Math.sin(rumo) * d + Math.cos(rumo) * lado;
        const h = chao(px, pz); const s = acaso(0.9, 1.5); const g = rumo + acaso(-0.7, 0.7);
        passar('raizes', vida, (k) => [px, h - 0.05, pz, { rumo: g, s: s * (k < 0.1 ? k / 0.1 : k > 0.8 ? (1 - k) / 0.2 : 1) }], d * 0.018);
      }
    },
    zona(tipo, x, z, raio, dura, dono) { zonas.push({ tipo, x, z, y: tipo === 'flor' ? chao(x, z) : topo(x, z, raio), raio, dura, resta: dura, cai: 0, rumo: 0, cor: cores[dono - 1] ?? '#ffffff' }); },
    // a flor vira para onde atirou
    apontar(x, z, rumo) { for (const o of zonas) if (o.tipo === 'flor' && Math.hypot(o.x - x, o.z - z) < 0.3) { o.rumo = rumo; o.coice = 1; } },
    // aviso no chão de onde algo vai cair
    aviso(x, z, raio, dura, meu) {
      const h = topo(x, z, raio) + 0.1; const cor = meu ? '#ffffff' : '#ff3d3d';
      passar('manchas', dura, (k) => [x, h, z, { s: raio * k, tinta: meu ? '#ffd23f' : '#ff3d3d' }]);
      passar('aneis', dura, (k) => [x, h + 0.03, z, { s: raio * (1 + Math.sin(k * 30) * 0.015), tinta: cor }]);
    },
    // `alvo` devolve a posição atual do alvo, se ele ainda estiver à vista
    tiro(tipo, de, ate, dura, alvo, dono, alto = 1) { voando.push({ tipo, x0: de.x, z0: de.z, y0: chao(de.x, de.z) + alto, x1: ate.x, z1: ate.z, t: 0, dura, alvo, cor: cores[dono - 1] ?? '#ffffff', px: de.x, py: alto, pz: de.z }); },
    meteoro(x, z, dura) { voando.push({ tipo: 'meteoro', x0: x - 7, z0: z - 1, y0: chao(x, z) + 17, x1: x, z1: z, t: 0, dura, cor: '#ffffff', px: x, py: 17, pz: z }); },
    explodir(x, z, raio, tipo) {
      const p = PALETAS[tipo] ?? PALETAS.outro;
      const k = raio / 3;
      e.clarao(x, z, raio * 1.05, p[1], 0.8, raio > 3 ? 0.28 : 0.2);
      e.anel(x, z, raio, p[1], 0.35, raio * 0.25);
      if (tipo === 'prisao') { e.gelar(x, z, raio); e.anel(x, z, raio * 1.05, '#ffffff', 0.55); e.estourar(x, z, { n: 22, cor: p, forma: 'lascas', forca: raio * 2.6, tam: 0.3, vida: 0.6, sobe: 6 }); return; }
      e.estourar(x, z, { n: Math.round(5 + 6 * k), cor: p.slice(0, 3), forca: raio * 2.2, tam: 0.38 * k + 0.1, vida: 0.45, sobe: 5, peso: 7 });
      e.estourar(x, z, { n: Math.round(4 + 6 * k), cor: tipo === 'gelo' ? p : [p[2], p[1], '#7a5a4a'], forma: 'lascas', forca: raio * 3, tam: 0.24, vida: 0.7, sobe: 8, peso: 18 });
      if (tipo === 'gelo' || tipo === 'magia') return;
      if (tipo === 'marreta') { for (let q = 0; q < 8; q++) e.raio(x, z, x + Math.cos(q * 0.785) * raio, z + Math.sin(q * 0.785) * raio, '#5a4a6e', 0.12, 0.7, 0.8); e.poeira(x, z, 16); }
      e.queimar(x, z, raio * 0.75);
      if (raio > 3) { e.anel(x, z, raio * 1.15, '#ffffff', 0.5, raio * 0.4); e.estourar(x, z, { n: 7, cor: ['#ffffff', '#ffd23f'], forca: raio * 2.8, tam: 0.42, vida: 0.6, estrela: true, sobe: 7 }); const h = chao(x, z); for (let q = 0; q < 6; q++) e.fumaca(x + acaso(-1, 1) * raio * 0.5, h + 0.5, z + acaso(-1, 1) * raio * 0.5, 1, q % 2 ? '#6b5a78' : '#8d7d9c', 0.7); }
    },
    atualizar(dt, t) {
      for (const l of Object.values(lotes)) l.comecar();
      for (const l of Object.values(L)) l.comecar();
      let n = 0;
      for (const p of voando) {
        p.t += dt;
        const k = Math.min(1, p.t / p.dura);
        const a = p.alvo?.();
        if (a) { p.x1 = a.x; p.z1 = a.z; }
        const f = TIROS[p.tipo];
        const x = p.x0 + (p.x1 - p.x0) * k;
        const z = p.z0 + (p.z1 - p.z0) * k;
        const fim = chao(p.x1, p.z1) + (f.reto ? 0 : 0.8);
        const y = p.y0 * (1 - k) + fim * k + (f.reto ? 0 : Math.sin(k * Math.PI) * f.arco * Math.min(1.3, p.dura + 0.35));
        const plano = Math.hypot(x - p.px, z - p.pz);
        lotes[f.de ?? p.tipo].por(x, y, z, f.reto ? { rumo: 0, s: f.escala, tomba: 0.35 } : { rumo: Math.atan2(p.z1 - p.z0, p.x1 - p.x0), tomba: f.gira ? -p.t * 9 : Math.atan2(p.py - y, plano || 0.01), tinta: p.cor, s: f.escala ?? 1 });
        if (f.rastro && Math.random() < dt * (f.escala ? 70 : 32)) e.soltar({ x, y, z, cor: f.reto ? ['#ffe27a', '#ff8a2b', '#ff5a2b'][Math.floor(Math.random() * 3)] : f.rastro, tam: 0.2 * (f.escala ?? 1) * (f.reto ? 1.6 : 1), vida: 0.35, solto: true });
        p.px = x; p.py = y; p.pz = z;
        if (k < 1) voando[n++] = p;
      }
      voando.length = n;

      n = 0;
      for (const z of zonas) {
        z.resta -= dt;
        const abre = Math.min(1, (z.dura - z.resta) * 5, z.resta * 5);
        if (z.tipo === 'flor') {
          z.coice = Math.max(0, (z.coice ?? 0) - dt * 6);
          L.flores.por(z.x, z.y, z.z, { rumo: z.rumo, sx: abre * (1.45 - z.coice * 0.25), sz: abre * 1.45, sy: abre * (1.45 + Math.sin(t * 5) * 0.03) });
          L.aneis.por(z.x, z.y + 0.1, z.z, { s: 1.2 * abre, tinta: z.cor });
          if (z.resta > 0) zonas[n++] = z;
          continue;
        }
        if (z.tipo === 'cupula') {
          const r = z.raio * abre;
          L.cupulas.por(z.x, z.y - 0.1, z.z, { s: r, tinta: z.cor }); L.aros.por(z.x, z.y - 0.1, z.z, { s: r, rumo: t * 0.35, tinta: '#ffffff' }); L.aneis.por(z.x, z.y + 0.1, z.z, { s: r, tinta: z.cor });
          if (z.resta > 0) zonas[n++] = z;
          continue;
        }
        if (z.tipo === 'polen') {
          L.manchas.por(z.x, z.y + 0.08, z.z, { s: z.raio * abre, tinta: '#c86bff' }); L.aneis.por(z.x, z.y + 0.1, z.z, { s: z.raio * abre, tinta: '#f0b8ff' });
          for (z.cai += dt * 16; z.cai > 1; z.cai--) { const a = acaso(0, 6.283); const r = Math.sqrt(Math.random()) * z.raio; e.soltar({ x: z.x + Math.cos(a) * r, y: 0.3, z: z.z + Math.sin(a) * r, cor: ['#d98bff', '#f6d0ff', '#b8f56a'][Math.floor(Math.random() * 3)], tam: acaso(0.2, 0.55), vida: 1, vy: 1.1 }); }
          if (z.resta > 0) zonas[n++] = z;
          continue;
        }
        const fogo = z.tipo === 'fogo'; const cura = z.tipo === 'cura';
        L.manchas.por(z.x, z.y + 0.08, z.z, { s: z.raio, tinta: fogo ? '#ff5a2b' : cura ? '#3fe08a' : '#3f8fff' });
        L.aneis.por(z.x, z.y + 0.1, z.z, { s: z.raio * (1 + Math.sin(t * 9) * 0.02), tinta: fogo ? '#ffb52b' : cura ? '#b8ffd2' : '#8ff0ff' });
        if (cura) L.aneis.por(z.x, z.y + 0.1, z.z, { s: z.raio * ((t * 0.7) % 1), tinta: '#ffffff' });
        z.cai += dt * (fogo ? 30 : cura ? 14 : 24);
        while (z.cai > 1) {
          z.cai--;
          const a = acaso(0, 6.283);
          const r = Math.sqrt(Math.random()) * z.raio;
          const x = z.x + Math.cos(a) * r;
          const zz = z.z + Math.sin(a) * r;
          if (fogo) e.soltar({ x, y: 0.2, z: zz, cor: ['#ffe27a', '#ffb52b', '#ff5a2b'][Math.floor(Math.random() * 3)], tam: acaso(0.25, 0.5), vida: 0.55, vy: 3.8 });
          else if (cura) e.soltar({ x, y: 0.3, z: zz, cor: Math.random() < 0.6 ? '#5ff09a' : '#ffffff', tam: 0.34, vida: 0.9, vy: 2.6, forma: 'cruzes' });
          else { const h = chao(x, zz); voando.push({ tipo: 'flecha', x0: x - 1.6, z0: zz - 1, y0: h + 10, x1: x, z1: zz, t: 0, dura: 0.26, cor: '#ffffff', px: x - 1.6, py: 10, pz: zz - 1 }); passar('claroes', 0.12, (k) => [x, h + 0.3, zz, { s: 0.5 * (1 - k), tinta: '#8ff0ff', quat: camera.quaternion }], 0.24); }
        }
        if (z.resta > 0) zonas[n++] = z;
      }
      zonas.length = n;

      n = 0;
      for (const p of pedacos) {
        p.idade += dt;
        const k = p.idade / p.vida;
        if (k >= 1) continue;
        p.vy -= p.peso * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.peso && p.y < p.chao + 0.1) { p.y = p.chao + 0.1; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
        const s = p.tam * (k < 0.15 ? k / 0.15 : 1 - ((k - 0.15) / 0.85) ** 2);
        if (p.forma === 'estrelas' || p.forma === 'cruzes') L[p.forma].por(p.x, p.y, p.z, { s, tinta: p.cor, quat: camera.quaternion });
        else L[p.forma].por(p.x, p.y, p.z, { s, tinta: p.cor, rumo: p.giro + (p.forma === 'lascas' ? p.idade * 11 : 0), tomba: p.forma === 'lascas' ? p.idade * 9 : 0 });
        pedacos[n++] = p;
      }
      pedacos.length = n;

      n = 0;
      for (const o of passageiros) {
        o.idade += dt;
        if (o.idade >= o.vida) continue;
        passageiros[n++] = o;
        if (o.idade < 0) continue;
        const [x, y, z, op] = o.fn(o.idade / o.vida);
        o.l.por(x, y, z, op);
      }
      passageiros.length = n;
      for (const l of Object.values(lotes)) l.fim();
      e.fechar();
    },
    // quem ainda põe anel ou mancha depois de `atualizar` chama isto no fim do quadro
    fechar() { for (const l of Object.values(L)) l.fim(); },
    aneis: L.aneis, manchas: L.manchas, colunas: L.colunas, chao,
  };
  return e;
}
const FRENTE = new THREE.Vector3(0, 0, 1);
