// Desenha a partida a partir da vista (nucleo/vista.js). Não sabe se ela veio da simulação daqui ou da rede.
import { BANDEIRA, COISAS, CONSTRUCOES, POR_NIVEL, lerEvolucao, RAIO_PREDIO, NEXO, alcanceTorre, heroiPorId, mesmoTime } from '../../nucleo/dados.js';
import { PASSO } from '../../nucleo/hex.js';
import { MOITA, NOME_TILE, RAIO_SOLIDO } from '../../nucleo/mapa.js';
import { deslocar } from '../../nucleo/movimento.js';
import { BIT, tipoDaTropa } from '../../nucleo/vista.js';
import { AGUA, DEGRAU, criarAltura } from './altura.js';
import { Lote, THREE, peca } from './base.js';
import { criarEfeitos } from './efeitos.js';
import { criarMira } from './mira.js';
import { CENARIO_3D } from './modelos-cenario.js';
import { criarFigura } from './modelos-herois.js';
import { MOVEIS, PREDIOS_3D, TROPAS_3D } from './modelos.js';
import { criarTerreno } from './terreno.js';

const MEIO = Math.PI / 2;
const chapado = (extra) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra });

export function criarPartida(palco, visor, mar, { mapa, jogadores, eu, som }) {
  const { cena, camera } = palco;
  const { grade } = mapa;
  const cores = jogadores.map((j) => j.cor);
  const altura = criarAltura(mapa);
  const terreno = criarTerreno(cena, mapa, altura);
  const efeitos = criarEfeitos(cena, camera, cores, altura);
  const grupo = new THREE.Group();
  cena.add(grupo);
  mar.medida(grade.R * 3 + 2.4);

  const predios3d = {};
  for (const [n, fazer] of Object.entries(PREDIOS_3D)) predios3d[n] = new Lote(grupo, fazer(), n === 'nexo' || n === 'cristal' ? 24 : n === 'mastro' || n === 'pano' ? 40 : 130, { comNevoa: true, time: true, tracar: 0.05, borda: 0.3, recebe: true });
  const coisas3d = {};
  for (const n of ['caixote', 'barril', 'bau', 'tampa']) coisas3d[n] = new Lote(grupo, CENARIO_3D[n](), n === 'caixote' ? 130 : 60, { comNevoa: n === 'caixote' || n === 'barril', tracar: 0.05, borda: 0.3 });
  const mira = criarMira(grupo);
  const tropas3d = {};
  for (const [n, fazer] of Object.entries(TROPAS_3D)) tropas3d[n] = new Lote(grupo, fazer(), 220, { time: true, tracar: 0.045, borda: 0.4 });
  const sombras = new Lote(grupo, peca(new THREE.CircleGeometry(1, 18), '#1d3a2a', { rx: -MEIO }), 700, { material: chapado({ transparent: true, opacity: 0.26, depthWrite: false }) });
  const barras = new Lote(grupo, peca(new THREE.PlaneGeometry(1, 1), '#ffffff'), 900, { material: chapado({ depthTest: false }) });
  barras.malha.renderOrder = 5;
  const pontos = new Lote(grupo, peca(new THREE.SphereGeometry(0.17, 7, 5), '#ffffff'), 700, { material: chapado() });
  const marca = new THREE.Mesh(peca(new THREE.RingGeometry(1.62, 1.9, 6, 1, MEIO), '#ffffff', { rx: -MEIO }), chapado({ transparent: true, opacity: 0.95, depthTest: false }));
  marca.renderOrder = 3; marca.visible = false;
  grupo.add(marca);
  const roda = new THREE.Mesh(peca(new THREE.RingGeometry(0.985, 1, 72), '#ffffff', { rx: -MEIO }), chapado({ transparent: true, opacity: 0.9, depthTest: false }));
  roda.renderOrder = 3; roda.visible = false;
  grupo.add(roda);

  const herois = new Map(); // id do jogador -> figura e posição na tela
  const tropas = new Map();
  const solidos = Float32Array.from(mapa.tiles, (t) => RAIO_SOLIDO[t]);
  let vista = null;
  let versao = -1;
  let chegou = 0;
  let intervalo = 0.06;
  let explorado = new Uint8Array(grade.total);
  let assinatura = '';
  let mirando = null; // { ficha, x, z, cancela }
  let fantasma = null; // { tipo, i }: o que vai ser construído
  let aoFerir = null;
  const canos = new Map(); // para onde aponta o que mira
  const mexidas = new Map();
  let selecionado = -1;
  let alcanceDe = null;
  let ordens = [];
  let direcao = { x: 0, z: 0 };
  let atraso = 0; // segundos de ida e volta; 0 = a simulação roda aqui
  const trilha = []; // por onde o herói adiantado passou, para comparar com o que a rede diz

  const donoDoTile = (i) => {
    const r = mapa.regiao[i];
    if (r < 0) return 0;
    if (r < mapa.nexos) return vista.fora.includes(r + 1) ? 0 : r + 1;
    return vista.bandeiras.get(r - mapa.nexos)?.dono ?? 0;
  };

  // fumaça, faísca e o que mais uma construção viva solta
  const FUMACA = { oficina: [-0.72, 2.5, -0.45], quartel: null };

  function novaFigura(id, x, z) {
    const f = criarFigura(jogadores[id - 1].heroi, cores[id - 1]);
    grupo.add(f.raiz);
    const h = { id, f, x, z, ax: x, az: z, vx: 0, vz: 0, resta: 0, rumo: 0, alvoRumo: 0, vida: 1, bits: 0, nivel: 1, visto: 0, corre: 0 };
    herois.set(id, h);
    return h;
  }
  const mirar = (o, x, z) => {
    if (Math.hypot(x - o.x, z - o.z) > 9) { o.x = x; o.z = z; }
    o.ax = x; o.az = z; o.vx = (x - o.x) / intervalo; o.vz = (z - o.z) / intervalo; o.resta = intervalo;
  };
  const andar = (o, dt) => { const k = Math.min(dt, o.resta); o.x += o.vx * k; o.z += o.vz * k; o.resta -= k; };
  const girar = (o, dt) => { let d = (o.alvoRumo - o.rumo) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; o.rumo += d * Math.min(1, dt * 14); };

  function corrigir(h, x, z) {
    // compara com onde o herói estava quando o servidor o viu assim
    const quando = performance.now() / 1000 - atraso - 0.05;
    let antes = trilha[0] ?? h;
    for (const p of trilha) { if (p.t > quando) break; antes = p; }
    const ex = x - antes.x;
    const ez = z - antes.z;
    const longe = Math.hypot(ex, ez) > 3.2;
    const k = longe ? 1 : 0.22;
    h.x += ex * k; h.z += ez * k;
    for (const p of trilha) { p.x += ex * k; p.z += ez * k; }
    if (longe) trilha.length = 0;
  }

  function receber(nova) {
    const agora = performance.now() / 1000;
    if (chegou) intervalo += (Math.min(0.3, Math.max(0.04, (agora - chegou) * 1.12)) - intervalo) * 0.2;
    chegou = agora;
    vista = nova;
    for (const [, id, x, z, rumo, vida, bits, nivel, pv, pvMax] of nova.h) {
      const h = herois.get(id) ?? novaFigura(id, x, z);
      if (!h.visto) { h.x = x; h.z = z; }
      if (id === eu && atraso && h.visto) corrigir(h, x, z); else mirar(h, x, z);
      if (h.visto && pv < h.pv) { h.dor = 0.16; aoFerir?.(id, x, z, h.pv - pv); } else if (h.visto && pv > h.pv + 14) aoFerir?.(id, x, z, h.pv - pv);
      if ((bits & BIT.batendo) && !(h.bits & BIT.batendo)) { h.f.bater(); const { heroi } = jogadores[id - 1]; if (!heroiPorId(heroi).tiro) efeitos.corte(x + Math.cos(rumo) * 0.6, z + Math.sin(rumo) * 0.6, heroi === 'forja' ? 3 : 2.7, rumo, heroi === 'forja' ? '#ffe27a' : '#ffffff'); som?.golpe(jogadores[id - 1].heroi, x, z); }
      Object.assign(h, { alvoRumo: rumo, vida, bits, nivel, pv, pvMax, visto: agora });
    }
    for (const h of herois.values()) if (h.visto !== agora) h.visto = 0;
    for (const [id, tipo, dono, x, z, rumo, vida, bits] of nova.u) {
      let u = tropas.get(id);
      if (!u) { u = { id, tipo: tipoDaTropa(tipo), dono, x, z, rumo, fase: Math.random() * 6, vida: 1, bits: 0, nasce: 0, golpe: 0, dor: 0 }; tropas.set(id, u); }
      mirar(u, x, z);
      if (vida < u.vida - 0.005) u.dor = 0.14;
      if ((bits & BIT.batendo) && !(u.bits & BIT.batendo)) { u.golpe = 1; som?.tropa(u.tipo, x, z); }
      Object.assign(u, { alvoRumo: rumo, vida, bits, visto: agora });
    }
    for (const [id, u] of tropas) if (u.visto !== agora) tropas.delete(id);
    if (nova.versao !== versao) {
      versao = nova.versao;
      for (const i of grade.validos) if (nova.visivel[i]) explorado[i] = 1;
      terreno.novaVisao(nova.visivel, explorado);
      let s = '';
      for (const [i, c] of nova.predios) s += `${i}${c.dono},`;
      for (const b of nova.bandeiras.values()) s += `${b.n}:${b.dono},`;
      for (const [i, c] of nova.coisas) s += `${i}${c.tipo[1]},`;
      s += nova.fora.join();
      if (s !== assinatura) {
        assinatura = s;
        solidos.set(Float32Array.from(mapa.tiles, (t) => RAIO_SOLIDO[t]));
        for (const [i, c] of nova.predios) solidos[i] = c.tipo === 'nexo' ? raioDoNexo(i) : RAIO_PREDIO;
        for (const [i, c] of nova.coisas) solidos[i] = COISAS[c.tipo].raio;
        for (let k = mapa.nexos; k < mapa.bases.length; k++) solidos[mapa.bases[k]] = BANDEIRA.raio;
        terreno.ocupar((i) => vista.predios.has(i));
        terreno.cercar(donoDoTile, cores);
      }
    }
    for (const e of nova.ev) reagir(e);
  }

  const corDe = (id) => cores[id - 1] ?? '#ffffff';
  const perto = (x, z) => Math.hypot(x - visor.foco.x, z - visor.foco.z);
  const REACOES = {
    tiro(e) {
      const alvo = () => { const u = tropas.get(e.id); if (u) return u; for (const h of herois.values()) if (h.visto && h.hid === e.id) return h; return null; };
      const casa = e.y && vista.predios.get(grade.em(e.x, e.z));
      if (casa) canos.set(casa.id, Math.atan2(e.z2 - e.z, e.x2 - e.x));
      if (!e.a) efeitos.apontar(e.x, e.z, Math.atan2(e.z2 - e.z, e.x2 - e.x));
      efeitos.tiro(e.tiro, e, { x: e.x2, z: e.z2 }, e.t, alvo, e.dono, e.y ? 2.4 : e.a ? 1.1 : 1.9);
      som?.tiro(e.tiro, e.x, e.z);
    },
    queda(e) { efeitos.aviso(e.x2, e.z2, e.r, e.t, mesmoTime(jogadores, e.dono, eu)); if (e.tipo === 'fogo') efeitos.meteoro(e.x2, e.z2, e.t); else efeitos.tiro('bombao', e, { x: e.x2, z: e.z2 }, e.t, null, e.dono); },
    quebrou(e) { efeitos.estourar(e.x, e.z, { n: 16, cor: ['#e0a35c', '#a86b38', '#f2c98a'], forma: 'lascas', forca: 7, tam: 0.4, vida: 0.7, sobe: 7, peso: 18 }); efeitos.clarao(e.x, e.z, 1.6, '#ffe27a'); efeitos.poeira(e.x, e.z, 8); som?.estouro('pedra', e.x, e.z); },
    saque(e) { efeitos.estourar(e.x, e.z, { n: e.tipo === 'bau' ? 26 : 8, cor: e.g.vida ? ['#5ff09a', '#ffffff'] : ['#ffd23f', '#fff3b0'], estrela: !e.g.vida, forma: e.g.vida && e.tipo !== 'bau' ? 'cruzes' : 'estrelas', forca: 5, tam: 0.42, vida: 0.9, sobe: 9 }); },
    bau(e) { efeitos.coluna(e.x, e.z, 1.4, '#ffd23f', 1.6, 16); efeitos.anel(e.x, e.z, 5, '#ffd23f', 0.8); },
    tesouro(e) { efeitos.coluna(e.x, e.z, 1.8, '#ffd23f', 0.9, 14); efeitos.clarao(e.x, e.z, 3, '#ffd23f'); efeitos.anel(e.x, e.z, 6, '#ffd23f', 0.6); },
    boom(e) { efeitos.explodir(e.x, e.z, e.r, e.tipo); if (e.r > 3 && perto(e.x, e.z) < 26) visor.tremer(0.35); som?.estouro(e.tipo, e.x, e.z); },
    zona(e) { efeitos.zona(e.tipo, e.x, e.z, e.r, e.t, e.dono); },
    aparou(e) { efeitos.clarao(e.x, e.z, 1.1, '#8ff0ff', 1.6, 0.16); efeitos.estourar(e.x, e.z, { n: 4, cor: ['#ffffff', '#8ff0ff'], y: 1.6, forma: 'lascas', forca: 4, tam: 0.2, vida: 0.35 }); som?.aparou(e.x, e.z); },
    morte(e) {
      if (e.c === 'h') {
        efeitos.estourar(e.x, e.z, { n: 22, cor: ['#ffffff', '#ffd23f', corDe(e.dono)], estrela: true, forca: 9, tam: 0.6, vida: 1, sobe: 10 });
        efeitos.clarao(e.x, e.z, 3.2, corDe(e.dono)); efeitos.coluna(e.x, e.z, 1, corDe(e.dono), 0.8, 11);
        efeitos.anel(e.x, e.z, 5, corDe(e.dono), 0.5);
        if (e.dono === eu) visor.tremer(0.6);
      } else { efeitos.estourar(e.x, e.z, { n: 6, cor: ['#ffffff', corDe(e.dono)], forca: 3.4, tam: 0.3, vida: 0.45, sobe: 4 }); efeitos.estourar(e.x, e.z, { n: 2, cor: '#ffd23f', estrela: true, forca: 3, tam: 0.35 }); }
    },
    renasceu(e) { efeitos.coluna(e.x, e.z, 1.5, corDe(e.dono), 0.8, 12); efeitos.anel(e.x, e.z, 4, corDe(e.dono), 0.6); efeitos.estourar(e.x, e.z, { n: 14, cor: ['#ffffff', '#ffd23f'], estrela: true, forca: 5, tam: 0.4, sobe: 8 }); herois.get(e.dono)?.f.pular(); },
    nivel(e) { efeitos.coluna(e.x, e.z, 1.4, '#ffd23f', 0.9, 10); efeitos.anel(e.x, e.z, 4.5, '#ffd23f', 0.7); efeitos.estourar(e.x, e.z, { n: 16, cor: ['#ffd23f', '#fff3b0'], estrela: true, forca: 5, tam: 0.45, vida: 0.9, sobe: 9 }); herois.get(e.dono)?.f.rodopiar(); },
    obra(e) { efeitos.poeira(e.x, e.z, 12); },
    pronto(e) { efeitos.clarao(e.x, e.z, 2.2, '#ffd23f', 1.4); efeitos.anel(e.x, e.z, 3, '#ffffff', 0.45); efeitos.estourar(e.x, e.z, { n: 10, cor: ['#ffd23f', corDe(e.dono)], estrela: true, y: 1.6, forca: 5, tam: 0.38, sobe: 6 }); },
    melhorou(e) { efeitos.anel(e.x, e.z, 3, '#ffd23f', 0.5); efeitos.estourar(e.x, e.z, { n: 12, cor: '#ffd23f', estrela: true, y: 1.5, forca: 4, tam: 0.4, sobe: 8 }); },
    nasceu(e) { efeitos.poeira(e.x, e.z + 1.2, 5); },
    caiu(e) { efeitos.explodir(e.x, e.z, e.tipo === 'nexo' ? 9 : 3.4, 'bomba'); efeitos.estourar(e.x, e.z, { n: e.tipo === 'nexo' ? 40 : 12, cor: ['#b87a45', '#b9c2d3', corDe(e.dono)], forca: 7, tam: 0.42, vida: 1, sobe: 9 }); if (perto(e.x, e.z) < 30) visor.tremer(e.tipo === 'nexo' ? 1 : 0.4); },
    tomou(e) { efeitos.coluna(e.x, e.z, 2.4, corDe(e.dono), 1.1, 16); efeitos.anel(e.x, e.z, 13, corDe(e.dono), 1); efeitos.estourar(e.x, e.z, { n: 26, cor: [corDe(e.dono), '#ffffff', '#ffd23f'], estrela: true, y: 3, forca: 9, tam: 0.5, vida: 1.1, sobe: 9 }); },
    perdeu(e) { efeitos.estourar(e.x, e.z, { n: 14, cor: ['#ffffff', corDe(e.dono)], y: 3, forca: 5, vida: 0.8 }); },
    hab(e) {
      const h = herois.get(e.dono);
      const cor = corDe(e.dono);
      h?.f.lancar();
      const rastro = (tons, forma = 'bolas') => { for (let k = 0; k <= 10; k++) efeitos.soltar({ x: e.x + ((e.x2 - e.x) * k) / 10, y: 0.7, z: e.z + ((e.z2 - e.z) * k) / 10, cor: tons[k % tons.length], forma, tam: 0.55, vida: 0.3 + k * 0.03 }); };
      if (e.hab === 'giro') efeitos.anel(e.x, e.z, 4.4, '#ffffff', 0.3, 1);
      else if (e.hab === 'investida') { rastro(['#ffffff', cor]); efeitos.corte(e.x2, e.z2, 3.2, e.rumo, '#ffffff', 1.1, 0.28); efeitos.clarao(e.x2, e.z2, 2.2, cor); efeitos.poeira(e.x, e.z, 10); visor.tremer(perto(e.x2, e.z2) < 20 ? 0.25 : 0); } else if (e.hab === 'escudo') {
        for (const [r, c, d] of [[9, '#ffd23f', 0.5], [8, '#ffffff', 0.35], [6, cor, 0.6]]) efeitos.anel(e.x, e.z, r, c, d, 1);
        efeitos.coluna(e.x, e.z, 1.6, '#ffd23f', 0.6, 8); h?.f.pular(0.5);
      } else if (e.hab === 'rolar') { rastro(['#8ff0ff', '#ffffff'], 'lascas'); efeitos.raio(e.x, e.z, e.x2, e.z2, '#ffe27a', 0.7, 0.3, 0.8); h?.f.rodopiar(); } else if (e.hab === 'flechona') {
        const x = e.x + Math.cos(e.rumo) * 24; const z = e.z + Math.sin(e.rumo) * 24;
        for (const v of [0.24, 0.36]) efeitos.raio(e.x, e.z, x, z, '#ffd91f', 1.2, v, 1.6);
        efeitos.clarao(e.x + Math.cos(e.rumo) * 1.4, e.z + Math.sin(e.rumo) * 1.4, 2, '#ffd91f', 1.2);
        for (let d = 3; d < 24; d += 3) efeitos.estourar(e.x + Math.cos(e.rumo) * d, e.z + Math.sin(e.rumo) * d, { n: 2, cor: ['#ffe27a', '#8ff0ff'], forma: 'lascas', forca: 4, tam: 0.22, vida: 0.4, sobe: 4 });
        if (perto(e.x, e.z) < 20) visor.tremer(0.3);
      } else if (e.hab === 'foguete') { rastro(['#ffb52b', '#ff5a2b', '#6b5a78']); h?.f.pular(1); } else if (e.hab === 'mina') efeitos.tiro('mina', e, { x: e.mx, z: e.mz }, 0.3, null, e.dono);
      else if (e.hab === 'ima') {
        for (const k of [-1, 0, 1]) { const a = e.rumo + k * 0.14; efeitos.raio(e.x + Math.cos(a) * 13, e.z + Math.sin(a) * 13, e.x, e.z, k ? '#ff6b6b' : '#8ff0ff', 1.1, 0.34, 1.1); }
        for (let d = 2; d < 13; d += 1.2) efeitos.soltar({ x: e.x + Math.cos(e.rumo) * d, y: 1, z: e.z + Math.sin(e.rumo) * d, cor: d % 2 < 1 ? '#ffffff' : '#c3cde4', forma: 'lascas', tam: 0.3, vida: 0.4, vx: -Math.cos(e.rumo) * 14, vz: -Math.sin(e.rumo) * 14 });
        efeitos.clarao(e.x + Math.cos(e.rumo) * 1.5, e.z + Math.sin(e.rumo) * 1.5, 1.7, '#ff6b6b', 1.2);
      } else if (e.hab === 'cupula') { efeitos.anel(e.x, e.z, 6.5, '#ffffff', 0.4, 1); efeitos.clarao(e.x, e.z, 2, cor, 1.6); } else if (e.hab === 'marretada') { rastro(['#ffe27a', '#ffffff']); h?.f.pular(0.6); } else if (e.hab === 'flor') { efeitos.poeira(e.mx, e.mz, 8, '#b08a5a'); efeitos.estourar(e.mx, e.mz, { n: 10, cor: ['#6fdc4a', '#ff9acb', '#ffffff'], forma: 'lascas', forca: 4, tam: 0.3, vida: 0.6, sobe: 7 }); } else if (e.hab === 'cipo') efeitos.brotar(e.x, e.z, e.rumo, 14);
      else if (e.hab === 'cogumelo') { rastro(['#ff9acb', '#ffffff', '#b8f56a']); efeitos.anel(e.x, e.z, 3, '#f0b8ff', 0.35); h?.f.pular(1); }
      else if (e.hab === 'fogo' || e.hab === 'cura' || e.hab === 'gelo') efeitos.clarao(e.x, e.z, 1.3, e.hab === 'fogo' ? '#ff8a2b' : e.hab === 'cura' ? '#5ff09a' : '#5fd0ff', 2.4);
      som?.habilidade(e.hab, e.x, e.z);
    },
  };
  function reagir(e) { REACOES[e.e]?.(e); }

  const barra = (x, y, z, l, vida, cor, alto = 0.2) => {
    const q = camera.quaternion;
    const v = barraV.set(1, 0, 0).applyQuaternion(q);
    barras.por(x, y, z, { quat: q, sx: l + 0.14, sy: alto + 0.14, tinta: '#2a1a3a' });
    if (vida > 0) barras.por(x - v.x * l * (1 - vida) * 0.5, y, z - v.z * l * (1 - vida) * 0.5, { quat: q, sx: l * vida, sy: alto, tinta: cor });
  };
  const raioDoNexo = (i) => (mapa.bases.indexOf(i) >= 0 ? NEXO.raio : NEXO.raioExtra);
  const barraV = new THREE.Vector3();
  const corVida = (dono, v) => (dono === eu ? (v > 0.35 ? '#4be06a' : '#ffb52b') : mesmoTime(jogadores, dono, eu) ? '#4fc8ff' : '#ff4b4b');

  function desenharPredios(dt, t) {
    for (const l of Object.values(predios3d)) l.comecar();
    for (const [i, c] of vista.predios) {
      const x = grade.X[i];
      const z = grade.Z[i];
      const vejo = vista.visivel[i];
      const y = altura.doTile(i);
      const tinta = cores[c.dono - 1];
      if (c.tipo === 'nexo') {
        const k = raioDoNexo(i) === NEXO.raio ? 1 : 0.66;
        const obra = c.pronto < 1;
        predios3d.nexo.por(x, y, z, { tinta, s: 1.1 * k, sy: 1.1 * k * (0.25 + c.pronto * 0.75), rumo: MEIO, ...(c.ruindo && { rola: Math.sin(t * 22) * 0.04 }) });
        if (obra) { predios3d.andaime.por(x, y, z, { rumo: MEIO }); if (vejo) barra(x, y + 4.4, z, 2.4, c.pronto, '#ffd23f', 0.24); continue; }
        predios3d.cristal.por(x, y + (3.3 + Math.sin(t * 1.6) * 0.22) * k, z, { rumo: t * 0.8, tinta, s: 0.95 * k });
        // muralha: blocos em volta, mais altos a cada nível; torreta: canos que giram com o cristal
        for (let q = 0; q < (c.nv[1] ? 6 : 0); q++) { const a = q * 1.047 + 0.52; predios3d.bloco.por(x + Math.cos(a) * 2.5 * k, y, z + Math.sin(a) * 2.5 * k, { rumo: a, tinta, s: k, sy: k * (0.6 + c.nv[1] * 0.3) }); }
        for (let q = 0; q < c.nv[0]; q++) { const a = t * 0.8 + (q * 6.283) / c.nv[0]; predios3d.torreta.por(x + Math.cos(a) * 1.5 * k, y + 3.1 * k, z + Math.sin(a) * 1.5 * k, { rumo: a, tinta, s: k }); }
        if (c.vida < 1 && vejo) barra(x, y + 6.4 * k, z, 4 * k, c.vida, corVida(c.dono, c.vida), 0.36);
        continue;
      }
      const o = { tinta, rumo: MEIO, s: 1.06 };
      if (c.pronto < 1) { o.sy = 0.25 + c.pronto * 0.75; predios3d.andaime.por(x, y, z, { rumo: MEIO }); if (vejo) barra(x, y + 3.4, z, 2, c.pronto, '#ffd23f', 0.2); } else if (vejo && CONSTRUCOES[c.tipo].familia === 'mina') { const p = Math.sin(t * 5 + i) * 0.018; o.sy = 1.06 + p; o.sx = o.sz = 1.06 - p; }
      if (c.ruindo) { o.rola = Math.sin(t * 22) * 0.04; o.brilho = '#5a4a5e'; o.forca = 0.35; if (Math.random() < dt * 5) efeitos.poeira(x, z, 2, '#8d8da5'); }
      predios3d[c.tipo].por(x, y, z, o);
      for (const m of MOVEIS[c.tipo] ?? []) {
        const p = { tinta, brilho: o.brilho, forca: o.forca, s: 1.06, rumo: MEIO, rola: o.rola };
        const [ox, oy, oz] = m.onde;
        const vivo = vejo && c.pronto === 1;
        let sobe = 0;
        if (m.jeito === 'roda') p.tomba = vivo ? t * 7 : 0;
        else if (m.jeito === 'gira') p.rola = vivo ? t * 1.6 : 0;
        else if (m.jeito === 'boia') { p.rumo = t * 0.9; sobe = vivo ? Math.sin(t * 2 + i) * 0.12 : 0; } else {
          // sem tiro recente, passeia o olhar
          const quer = canos.get(c.id) ?? MEIO + Math.sin(t * 0.4 + i) * 0.8;
          const g = canos.get(-c.id) ?? MEIO; let d = (quer - g) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832;
          canos.set(-c.id, g + d * Math.min(1, dt * 9)); p.rumo = g + d * Math.min(1, dt * 9);
        }
        predios3d[m.peca].por(x - oz * 1.06, y + (oy + sobe) * (o.sy ?? 1.06), z + ox * 1.06, p);
      }
      const ganhos = c.nv[0] + c.nv[1] + c.nv[2];
      if (ganhos > 0) predios3d.ganho1.por(x, y, z, { tinta });
      if (ganhos > (CONSTRUCOES[c.tipo].familia === 'mina' ? 2 : 3)) predios3d.ganho2.por(x, y, z, { tinta });
      if (vejo && c.pronto === 1 && !c.ruindo && FUMACA[c.tipo] && Math.random() < dt * 2.2) { const [fx, fy, fz] = FUMACA[c.tipo]; efeitos.fumaca(x - fz, y + fy, z + fx); }
      if (vejo && c.vida < 0.45 && c.pronto === 1 && Math.random() < dt * 4) efeitos.fumaca(x, y + 1.8, z, 1, '#5a4a6e', 0.45);
      if (c.tipo === 'horta' && c.pronto === 1) { const k = vejo ? ((t + i * 0.37) % CONSTRUCOES.horta.colheita) / CONSTRUCOES.horta.colheita : 0.5; predios3d.cenoura.por(x, y - 0.15 + k * 0.2, z, { rumo: MEIO, sy: 0.25 + k * 0.85, sx: 1, sz: 1 }); }
      if (c.vida < 0.99 && c.pronto === 1 && vejo) barra(x, y + (c.tipo === 'mirante' ? 6 : 3.7), z, 2, c.vida, corVida(c.dono, c.vida));
      const estrelas = c.nv[0] + c.nv[1] + c.nv[2];
      for (let k = 0; k < estrelas; k++) pontos.por(x + (k - (estrelas - 1) / 2) * 0.36, y + 0.3, z + 1.75, { tinta: '#ffd23f', s: 0.85 });
      if (c.fome) pontos.por(x, y + 4 + Math.sin(t * 6) * 0.15, z, { tinta: '#ff8a2b', s: 2 });
    }
    for (let n = 0; n < mapa.bases.length - mapa.nexos; n++) {
      const i = mapa.bases[mapa.nexos + n];
      if (!explorado[i]) continue;
      const b = vista.bandeiras.get(n);
      const x = grade.X[i];
      const z = grade.Z[i];
      const tinta = b?.dono ? cores[b.dono - 1] : '#ffffff';
      const y = altura.doTile(i);
      const sobe = b ? 1.9 + (b.dono ? b.posse : b.posse * 0.9) * 1.75 : 3.6;
      predios3d.mastro.por(x, y, z);
      predios3d.pano.por(x + 0.1, y + sobe, z, { rumo: Math.sin(t * 2.4 + n) * 0.28 + 0.15, tinta: b?.dono ? tinta : b?.tomando ? cores[b.tomando - 1] : '#ffffff', sz: 1 + Math.sin(t * 5 + n) * 0.5 });
      if (!b || !vista.visivel[i]) continue;
      // bolinhas em volta: o relógio da captura
      const total = 24;
      const cheias = Math.round(b.posse * total);
      for (let k = 0; k < total; k++) {
        const a = (k / total) * 6.2832 - MEIO;
        const acesa = k < cheias;
        const pisca = b.disputa ? 1 + Math.sin(t * 14) * 0.4 : 1;
        pontos.por(x + Math.cos(a) * BANDEIRA.circulo, efeitos.chao(x + Math.cos(a) * BANDEIRA.circulo, z + Math.sin(a) * BANDEIRA.circulo) + 0.18, z + Math.sin(a) * BANDEIRA.circulo, { tinta: acesa ? (b.dono ? tinta : cores[b.tomando - 1] ?? '#ffffff') : '#ffffff', s: (acesa ? 1.25 : 0.7) * pisca });
      }
      if (b.vida < 0.99 && b.dono) barra(x, y + 5.4, z, 2.4, b.vida, corVida(b.dono, b.vida));
    }
    if (fantasma && !vista.predios.has(fantasma.i)) {
      const o = { tinta: cores[eu - 1], rumo: MEIO, s: (1.04 + Math.sin(t * 5) * 0.02) * (fantasma.tipo === 'nexo' ? 0.7 : 1), brilho: '#ffffff', forca: 0.38 + Math.sin(t * 5) * 0.1 };
      const x = grade.X[fantasma.i]; const y = altura.doTile(fantasma.i); const z = grade.Z[fantasma.i];
      predios3d[fantasma.tipo].por(x, y, z, o);
      for (const m of MOVEIS[fantasma.tipo] ?? []) predios3d[m.peca].por(x - m.onde[2] * 1.06, y + m.onde[1] * 1.06, z + m.onde[0] * 1.06, o);
    }
    for (const l of Object.values(predios3d)) l.fim();
  }

  function desenharCoisas(dt, t) {
    for (const l of Object.values(coisas3d)) l.comecar();
    for (const [i, c] of vista.coisas) {
      const x = grade.X[i]; const y = altura.doTile(i); const z = grade.Z[i];
      const treme = vista.visivel[i] && c.vida < 1 && c.tipo !== 'bau' ? Math.sin(t * 40) * 0.02 : 0;
      if (c.tipo !== 'bau') { coisas3d[c.tipo].por(x, y, z, { rumo: (i * 1.7) % 6.28, rola: treme, s: 1.02 }); if (c.tipo === 'barril' && Math.random() < dt * 5 && vista.visivel[i]) efeitos.soltar({ x: x + 0.1, y: 1.85, z, cor: '#ffb52b', tam: 0.13, vida: 0.4, vy: 1.4 }); continue; }
      const pula = Math.max(0, Math.sin(t * 2.2 + i)) ** 8;
      const rumo = MEIO + Math.sin(t * 24) * 0.05 * pula;
      const s = 1.12 + pula * 0.06;
      coisas3d.bau.por(x, y, z, { rumo, s });
      const abre = Math.min(1, c.abre) * 1.5 + pula * 0.12;
      coisas3d.tampa.por(x, y + 0.84 * s, z - 0.6 * s, { rumo, s, tomba: -abre });
      efeitos.colunas.por(x, y, z, { sx: 0.95 + Math.sin(t * 3) * 0.08, sz: 0.95 + Math.sin(t * 3) * 0.08, sy: 7.5, tinta: '#ffd23f' });
      efeitos.aneis.por(x, y + 0.12, z, { s: 1.5 + ((t * 0.8) % 1) * 1.8, tinta: '#ffd23f' });
      if (Math.random() < dt * 6) efeitos.soltar({ x: x + Math.random() * 2 - 1, y: 0.6, z: z + Math.random() * 2 - 1, cor: '#fff3b0', tam: 0.24, vida: 0.9, vy: 2, forma: 'estrelas' });
      if (c.abre > 0 && vista.visivel[i]) barra(x, y + 2.9, z, 2.2, c.abre, '#ffd23f', 0.28);
    }
    for (const l of Object.values(coisas3d)) l.fim();
  }

  // o caminho do quartel até onde a tropa foi mandada
  function tracejar(o, t) {
    if (o.de === undefined || o.de === o.i) return;
    const dx = grade.X[o.i] - grade.X[o.de]; const dz = grade.Z[o.i] - grade.Z[o.de];
    const n = Math.min(40, Math.floor(Math.hypot(dx, dz) / 1.6));
    for (let k = 0; k < n; k++) { const f = (k + ((t * 1.6) % 1)) / n; const x = grade.X[o.de] + dx * f; const z = grade.Z[o.de] + dz * f; pontos.por(x, efeitos.chao(x, z) + 0.5, z, { tinta: o.modo === 'atacar' ? '#ff6b6b' : '#38c6f4', s: 1.5 }); }
  }

  // quem anda dentro da moita faz as folhas mexerem
  function remexer(e, anda) { const i = grade.em(e.x, e.z); if (i >= 0 && mapa.tiles[i] === MOITA) mexidas.set(i, anda ? 1 : 0.15); }

  function desenharTropas(dt, t) {
    for (const l of Object.values(tropas3d)) l.comecar();
    for (const u of tropas.values()) {
      andar(u, dt); girar(u, dt);
      u.nasce = Math.min(1, u.nasce + dt * 4);
      u.golpe = Math.max(0, u.golpe - dt * 5);
      u.dor = Math.max(0, u.dor - dt);
      const gelo = u.bits & BIT.gelo;
      const anda = (u.bits & BIT.andando) && !gelo;
      const p = anda ? Math.abs(Math.sin(t * 11 + u.fase)) : 0;
      const g = Math.sin(u.golpe * Math.PI);
      const s = 0.95 * (1 - (1 - u.nasce) ** 3);
      const maquina = u.tipo === 'catapulta';
      const y = efeitos.chao(u.x, u.z);
      remexer(u, anda);
      tropas3d[u.tipo].por(u.x + Math.cos(u.rumo) * g * 0.35, y + (maquina ? 0 : p * 0.3), u.z + Math.sin(u.rumo) * g * 0.35, {
        rumo: u.rumo, tomba: maquina ? -g * 0.18 : g * 0.35, rola: anda && !maquina ? Math.sin(t * 11 + u.fase) * 0.1 : 0, sx: s * (1.04 - p * 0.08), sz: s * (1.04 - p * 0.08), sy: s * (0.95 + p * 0.1),
        tinta: cores[u.dono - 1], brilho: u.dor > 0 ? '#ffffff' : gelo ? '#8fe8ff' : u.bits & BIT.oculto ? '#3f9a4a' : u.bits & BIT.escudo ? '#ffe27a' : '#8fc8ff', forca: u.dor > 0 ? 0.7 : gelo ? 0.6 : u.bits & BIT.oculto ? 0.25 : u.bits & BIT.escudo ? 0.3 : u.bits & BIT.lento ? 0.3 : 0,
      });
      if (!palco.comSombra) sombras.por(u.x, y + 0.05, u.z, { s: maquina || u.tipo === 'javali' ? 0.85 : 0.5 });
      if (u.vida < 0.99) barra(u.x, y + (maquina || u.tipo === 'javali' ? 2.7 : 2.15), u.z, 1, u.vida, corVida(u.dono, u.vida), 0.13);
    }
    for (const l of Object.values(tropas3d)) l.fim();
  }

  function desenharHerois(dt, t) {
    for (const h of herois.values()) {
      h.f.raiz.visible = !!h.visto;
      if (!h.visto) continue;
      const gelo = !!(h.bits & BIT.gelo);
      const meu = h.id === eu;
      let anda = h.bits & BIT.andando ? 1 : 0;
      if (meu && atraso) {
        const n = Math.hypot(direcao.x, direcao.z);
        if (n > 0.15 && !gelo && !(h.bits & BIT.preso) && vista.eu.morto === 0) {
          const v = heroiPorId(jogadores[eu - 1].heroi).velocidade * (1 + POR_NIVEL.passo * lerEvolucao(vista.eu.evo).passo) * (h.bits & BIT.lento ? 0.6 : 1) * (h.bits & BIT.furia ? 1.15 : 1) * (Math.min(1, n) / n);
          deslocar(h, direcao.x * v, direcao.z * v, dt, mapa, solidos);
          h.alvoRumo = Math.atan2(direcao.z, direcao.x);
          anda = 1;
        } else if (vista.eu.tarefa >= 0) { h.x += (h.ax - h.x) * Math.min(1, dt * 9); h.z += (h.az - h.z) * Math.min(1, dt * 9); }
        trilha.push({ t: performance.now() / 1000, x: h.x, z: h.z });
        while (trilha.length > 120) trilha.shift();
      } else andar(h, dt);
      girar(h, dt);
      h.y = efeitos.chao(h.x, h.z);
      remexer(h, anda);
      h.f.raiz.position.set(h.x, h.y, h.z);
      h.f.raiz.rotation.y = -h.rumo;
      h.f.animar(dt, t, anda, gelo, !!(h.bits & BIT.giro));
      h.dor = Math.max(0, (h.dor ?? 0) - dt);
      h.f.raiz.scale.setScalar(h.f.tamanho * (1 + (h.dor > 0 ? 0.08 : 0)));
      if (anda && Math.random() < dt * 7) efeitos.poeira(h.x, h.z, 1);
      if (h.bits & BIT.furia && Math.random() < dt * 20) efeitos.soltar({ x: h.x, y: 1.2, z: h.z, cor: '#ffb52b', tam: 0.3, vida: 0.45, vy: 3 });
      if (h.bits & BIT.escudo) for (const k of [0, 1]) efeitos.aneis.por(h.x, h.y + 0.5 + ((t * 1.3 + k * 0.5) % 1) * 2, h.z, { s: 1.35, tinta: k ? '#ffffff' : '#ffd23f' });
      if (h.bits & BIT.giro) { if ((h.corta = (h.corta ?? 0) - dt) <= 0) { h.corta = 0.09; efeitos.corte(h.x, h.z, 4.1, t * 17, Math.random() < 0.5 ? '#ffffff' : corDe(h.id), 0.9 + Math.random() * 0.5, 0.2); efeitos.poeira(h.x + Math.cos(t * 17) * 3, h.z + Math.sin(t * 17) * 3, 2); } }
      if (gelo && Math.random() < dt * 14) efeitos.soltar({ x: h.x + Math.random() - 0.5, y: 1.5, z: h.z + Math.random() - 0.5, cor: '#c9f5ff', tam: 0.2, vida: 0.5 });
      if (!palco.comSombra) sombras.por(h.x, h.y + 0.06, h.z, { s: 0.8 });
      efeitos.aneis.por(h.x, h.y + 0.1, h.z, { s: 1.2, tinta: meu ? '#ffffff' : corDe(h.id) });
      if (meu) efeitos.aneis.por(h.x, h.y + 0.09, h.z, { s: 1.38 + Math.sin(t * 3) * 0.04, tinta: h.bits & BIT.oculto ? '#5fe070' : corDe(h.id) });
      barra(h.x, h.y + h.f.altura + 0.45, h.z, 2.3, h.vida, corVida(h.id, h.vida), 0.24);
    }
  }

  return {
    receber,
    terreno,
    get vista() { return vista; },
    donoDoTile,
    explorado: () => explorado,
    // quem volta para a partida traz o que já tinha explorado
    lembrar(e) { explorado = Uint8Array.from(e); },
    herois,
    heroi: () => herois.get(eu),
    definirAtraso(s) { atraso = s; },
    definirDirecao(d) { direcao = d; },
    selecionar(i, alcance = null) { selecionado = i; alcanceDe = alcance; if (i < 0) fantasma = null; },
    projetar(tipo, i) { fantasma = tipo ? { tipo, i } : null; },
    mirar(m) { mirando = m; },
    ferimentos(fn) { aoFerir = fn; },
    altura: (x, z) => efeitos.chao(x, z),
    // o tile embaixo do dedo: construção, bandeira e baú contam pelo corpo, o resto pelo chão na altura certa
    tileNaTela(px, py) {
      let melhor = -1;
      let menor = 26;
      const testar = (i, h) => { const p = palco.naTela(grade.X[i], altura.doTile(i) + h, grade.Z[i]); const d = Math.hypot(p.x - px, p.y - py); if (!p.atras && d < menor) { menor = d; melhor = i; } };
      for (const [i, c] of vista.predios) testar(i, c.tipo === 'nexo' ? 1.8 : 1.1);
      for (let n = mapa.nexos; n < mapa.bases.length; n++) if (explorado[mapa.bases[n]]) testar(mapa.bases[n], 1.4);
      for (const [i] of vista.coisas) testar(i, 0.7);
      if (melhor >= 0) return melhor;
      for (const y of [2 * DEGRAU, DEGRAU, 0, AGUA]) { const p = palco.noChao(px, py, y); const i = p ? grade.em(p.x, p.z) : -1; if (i >= 0 && Math.abs(altura.doTile(i) - y) < 0.01) return i; }
      const p = palco.noChao(px, py);
      return p ? grade.em(p.x, p.z) : -1;
    },
    marcarOrdens(lista) { ordens = lista; },
    sinalizar(i, cor) { efeitos.anel(grade.X[i], grade.Z[i], 0.6, cor, 0.7, 4); efeitos.anel(grade.X[i], grade.Z[i], 0.4, '#ffffff', 0.5, 3); },
    atualizar(dt, t) {
      if (!vista) return;
      // o id do herói no mundo, para achar o alvo de um tiro
      for (const l of vista.h) { const h = herois.get(l[1]); if (h) h.hid = l[0]; }
      barras.comecar(); sombras.comecar(); pontos.comecar(); mexidas.clear();
      efeitos.atualizar(dt, t);
      // os anéis dos heróis entram no mesmo lote, por isso ele fecha de novo no fim
      desenharPredios(dt, t);
      desenharCoisas(dt, t);
      desenharTropas(dt, t);
      desenharHerois(dt, t);
      for (const [x, z] of vista.minas) { const y = efeitos.chao(x, z); pontos.por(x, y + 0.15, z, { tinta: '#34344a', s: 2.2 }); efeitos.aneis.por(x, y + 0.1, z, { s: 1.6, tinta: '#ff6b6b' }); pontos.por(x, y + 0.5, z, { tinta: Math.sin(t * 8) > 0 ? '#ff4b4b' : '#ffd23f', s: 0.8 }); }
      for (const o of ordens) { const y = altura.doTile(o.i); tracejar(o, t); pontos.por(grade.X[o.i], y + 2.4 + Math.sin(t * 5) * 0.4, grade.Z[o.i], { tinta: o.modo === 'atacar' ? '#ff4b4b' : '#2f8fff', s: 4.5 }); efeitos.aneis.por(grade.X[o.i], y + 0.2, grade.Z[o.i], { s: 2.2 + Math.sin(t * 5) * 0.2, tinta: o.modo === 'atacar' ? '#ff4b4b' : '#2f8fff' }); }
      const obra = vista.eu.tarefa;
      if (obra >= 0) pontos.por(grade.X[obra], altura.doTile(obra) + 1.6 + Math.sin(t * 6) * 0.3, grade.Z[obra], { tinta: '#ffd23f', s: 2 });
      efeitos.fechar(); barras.fim(); sombras.fim(); pontos.fim();
      terreno.olhar(visor.foco.x, visor.foco.z, visor.alcance);
      terreno.atualizar(dt, t);
      const meu = herois.get(eu);
      terreno.moitar(t, mexidas, meu?.visto ? grade.em(meu.x, meu.z) : -1);
      if (mirando && meu?.visto) mira.mostrar(meu, meu.y ?? 0, mirando.ficha, mirando, mirando.cancela, t); else mira.esconder();
      marca.visible = selecionado >= 0;
      if (selecionado >= 0) { marca.position.set(grade.X[selecionado], altura.doTile(selecionado) + 0.12, grade.Z[selecionado]); marca.scale.setScalar(1 + Math.sin(t * 6) * 0.04); }
      roda.visible = selecionado >= 0 && !!alcanceDe;
      if (roda.visible) { roda.position.set(grade.X[selecionado], altura.doTile(selecionado) + 0.14, grade.Z[selecionado]); roda.scale.setScalar(alcanceDe * PASSO); }
    },
    alcance: (tipo, nv = [0, 0, 0]) => (CONSTRUCOES[tipo]?.familia === 'torre' ? alcanceTorre(tipo, nv) : null),
    tipoTile: (i) => NOME_TILE[mapa.tiles[i]],
    desfazer() {
      terreno.desfazer();
      for (const g of [grupo, efeitos.grupo]) { cena.remove(g); g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (!o.isMesh) return; o.geometry.dispose(); }); }
    },
  };
}
