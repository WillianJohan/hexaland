// Tudo o que é passageiro: projéteis no ar, fagulhas, estrelas, anéis, zonas e números. Tudo em lotes, sem criar nada
// por quadro.
import { Lote, THREE, TIME, bola, caixa, cone, juntar, peca, pedrinha, tubo } from './base.js';

const MEIO = Math.PI / 2;
const TIROS = {
  flecha: { arco: 1.2, fazer: () => juntar([peca(tubo(0.05, 0.05, 1, 5), '#9a5a2c', { rz: -MEIO }), peca(cone(0.12, 0.28, 6), '#eef5ff', { x: 0.6, rz: -MEIO }), peca(caixa(0.26, 0.2, 0.04), TIME, { x: -0.42 }), peca(caixa(0.26, 0.04, 0.2), TIME, { x: -0.42 })]) },
  flechona: { arco: 0.6, fazer: () => juntar([peca(tubo(0.09, 0.09, 1.9, 6), '#9a5a2c', { rz: -MEIO }), peca(cone(0.26, 0.55, 6), '#ffd23f', { x: 1.15, rz: -MEIO }), peca(caixa(0.5, 0.42, 0.06), TIME, { x: -0.8 }), peca(caixa(0.5, 0.06, 0.42), TIME, { x: -0.8 })]) },
  magia: { arco: 0.4, rastro: '#c9a5ff', fazer: () => juntar([peca(bola(0.3, 10), TIME), peca(bola(0.17, 8), '#ffffff', { x: 0.12, y: 0.12 })]) },
  bomba: { arco: 3.6, gira: true, rastro: '#ffb52b', fazer: () => juntar([peca(bola(0.36, 12), '#34344a'), peca(tubo(0.09, 0.1, 0.16, 7), '#8d8da5', { y: 0.38 }), peca(bola(0.11, 6), '#ffb52b', { y: 0.54 }), peca(bola(0.1, 6), '#ffffff', { x: 0.2, y: 0.18, z: 0.18 })]) },
  bombao: { arco: 5, gira: true, rastro: '#ff7a2b', escala: 2.1, de: 'bomba' },
  pedra: { arco: 5.5, gira: true, fazer: () => juntar([peca(pedrinha(0.42), '#98a3b8')]) },
  gelo: { arco: 0.8, gira: true, rastro: '#c9f5ff', fazer: () => juntar([peca(new THREE.OctahedronGeometry(0.34), '#7fe3ff', { sy: 1.4 })]) },
};
const estrela = () => { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.42 : 1; const a = (k / 10) * Math.PI * 2 + MEIO; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.ShapeGeometry(s); return peca(g, '#ffffff'); };
const chapado = (extra = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra });

export function criarEfeitos(cena, camera, cores) {
  const grupo = new THREE.Group();
  cena.add(grupo);
  const lotes = {};
  for (const [n, f] of Object.entries(TIROS)) if (f.fazer) lotes[n] = new Lote(grupo, f.fazer(), 160, { time: true, tracar: 0.05 });
  const bolas = new Lote(grupo, peca(new THREE.IcosahedronGeometry(1, 1), '#ffffff'), 700, { material: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.18 }) });
  const estrelas = new Lote(grupo, estrela(), 260, { material: chapado() });
  const aneis = new Lote(grupo, peca(new THREE.RingGeometry(0.86, 1, 40), '#ffffff', { rx: -MEIO }), 60, { material: chapado({ transparent: true, opacity: 0.85, depthWrite: false }) });
  const manchas = new Lote(grupo, peca(new THREE.CircleGeometry(1, 28), '#ffffff', { rx: -MEIO }), 40, { material: chapado({ transparent: true, opacity: 0.33, depthWrite: false }) });

  const voando = [];
  const pedacos = [];
  const ondas = [];
  const zonas = [];
  const acaso = (a, b) => a + Math.random() * (b - a);

  const e = {
    grupo,
    // p: { x, y, z, cor, tam, vida, vx, vy, vz, peso, estrela }
    soltar(p) { if (pedacos.length < 900) pedacos.push({ idade: 0, vx: 0, vy: 0, vz: 0, peso: 0, giro: acaso(0, 6), cresce: 0, ...p }); },
    estourar(x, z, { n = 10, cor = '#ffffff', y = 0.8, forca = 5, tam = 0.25, vida = 0.55, estrela: est = false, sobe = 4, peso = 12 } = {}) {
      const tons = Array.isArray(cor) ? cor : [cor];
      for (let k = 0; k < n; k++) {
        const a = acaso(0, 6.283);
        const v = acaso(0.4, 1) * forca;
        e.soltar({ x, y, z, cor: tons[k % tons.length], tam: tam * acaso(0.6, 1.3), vida: vida * acaso(0.7, 1.3), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: acaso(0.3, 1) * sobe, peso, estrela: est });
      }
    },
    poeira(x, z, n = 5, cor = '#fff3dc') { e.estourar(x, z, { n, cor, y: 0.15, forca: 2.2, tam: 0.24, vida: 0.45, sobe: 1.4, peso: 0 }); },
    anel(x, z, raio, cor = '#ffffff', vida = 0.4, de = 0.2, y = 0.15) { ondas.push({ x, z, raio, cor, vida, idade: 0, de, y }); },
    zona(tipo, x, z, raio, dura) { zonas.push({ tipo, x, z, raio, resta: dura, cai: 0 }); },
    // `alvo` devolve a posição atual do alvo, se ele ainda estiver à vista
    tiro(tipo, de, ate, dura, alvo, dono, altura = 1) { voando.push({ tipo, x0: de.x, z0: de.z, y0: altura, x1: ate.x, z1: ate.z, t: 0, dura, alvo, cor: cores[dono - 1] ?? '#ffffff', px: de.x, py: altura, pz: de.z }); },
    explodir(x, z, raio, tipo) {
      const paleta = tipo === 'gelo' ? ['#ffffff', '#a9efff', '#5fd0ff'] : tipo === 'magia' ? ['#ffffff', '#d9b8ff', '#a35bff'] : tipo === 'pedra' ? ['#d9a066', '#b9c2d3', '#ffffff'] : ['#fff3b0', '#ffb52b', '#ff6a2b', '#6b5a78'];
      const k = raio / 3;
      e.anel(x, z, raio, paleta[1], 0.35, raio * 0.25);
      e.estourar(x, z, { n: Math.round(8 + 9 * k), cor: paleta, forca: raio * 2.4, tam: 0.42 * k + 0.1, vida: 0.5, sobe: 5, peso: 7 });
      if (raio > 3) e.estourar(x, z, { n: 7, cor: ['#ffffff', '#ffd23f'], forca: raio * 2.8, tam: 0.42, vida: 0.6, estrela: true, sobe: 7 });
    },
    atualizar(dt, t) {
      for (const l of Object.values(lotes)) l.comecar();
      bolas.comecar(); estrelas.comecar(); aneis.comecar(); manchas.comecar();
      let n = 0;
      for (const p of voando) {
        p.t += dt;
        const k = Math.min(1, p.t / p.dura);
        const a = p.alvo?.();
        if (a) { p.x1 = a.x; p.z1 = a.z; }
        const f = TIROS[p.tipo];
        const x = p.x0 + (p.x1 - p.x0) * k;
        const z = p.z0 + (p.z1 - p.z0) * k;
        const y = p.y0 * (1 - k) + 0.8 * k + Math.sin(k * Math.PI) * f.arco * Math.min(1.3, p.dura + 0.35);
        const plano = Math.hypot(x - p.px, z - p.pz);
        lotes[f.de ?? p.tipo].por(x, y, z, { rumo: Math.atan2(p.z1 - p.z0, p.x1 - p.x0), tomba: f.gira ? -p.t * 9 : Math.atan2(p.py - y, plano || 0.01), tinta: p.cor, s: f.escala ?? 1 });
        if (f.rastro && Math.random() < dt * 30) e.soltar({ x, y, z, cor: f.rastro, tam: 0.2 * (f.escala ?? 1), vida: 0.35 });
        p.px = x; p.py = y; p.pz = z;
        if (k < 1) voando[n++] = p;
      }
      voando.length = n;

      n = 0;
      for (const z of zonas) {
        z.resta -= dt;
        manchas.por(z.x, 0.08, z.z, { s: z.raio, tinta: z.tipo === 'fogo' ? '#ff6a2b' : '#4a7bff' });
        aneis.por(z.x, 0.1, z.z, { s: z.raio * (1 + Math.sin(t * 9) * 0.02), tinta: z.tipo === 'fogo' ? '#ffb52b' : '#ffffff' });
        z.cai += dt * (z.tipo === 'fogo' ? 26 : 22);
        while (z.cai > 1) {
          z.cai--;
          const a = acaso(0, 6.283);
          const r = Math.sqrt(Math.random()) * z.raio;
          const x = z.x + Math.cos(a) * r;
          const zz = z.z + Math.sin(a) * r;
          if (z.tipo === 'fogo') e.soltar({ x, y: 0.2, z: zz, cor: Math.random() < 0.5 ? '#ffb52b' : '#ff5a2b', tam: 0.34, vida: 0.5, vy: 3.4 });
          else voando.push({ tipo: 'flecha', x0: x - 1.6, z0: zz - 1, y0: 9, x1: x, z1: zz, t: 0, dura: 0.28, cor: '#ffffff', px: x - 1.6, py: 9, pz: zz - 1 });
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
        if (p.y < 0.1 && p.peso) { p.y = 0.1; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
        const s = p.tam * (k < 0.15 ? k / 0.15 : 1 - ((k - 0.15) / 0.85) ** 2);
        if (p.estrela) estrelas.por(p.x, p.y, p.z, { s, tinta: p.cor, quat: camera.quaternion });
        else bolas.por(p.x, p.y, p.z, { s, tinta: p.cor });
        pedacos[n++] = p;
      }
      pedacos.length = n;

      n = 0;
      for (const o of ondas) {
        o.idade += dt;
        const k = o.idade / o.vida;
        if (k >= 1) continue;
        aneis.por(o.x, o.y, o.z, { s: o.de + (o.raio - o.de) * (1 - (1 - k) ** 2), tinta: o.cor });
        ondas[n++] = o;
      }
      ondas.length = n;
      for (const l of Object.values(lotes)) l.fim();
      bolas.fim(); estrelas.fim(); aneis.fim(); manchas.fim();
    },
    aneis, manchas,
  };
  return e;
}
