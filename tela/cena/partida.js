// Desenha a partida a partir da vista (nucleo/vista.js). Não sabe se ela veio da simulação daqui ou da rede.
import { BANDEIRA, CONSTRUCOES, CORES, RAIO_PREDIO, NEXO, alcanceTorre, heroiPorId } from '../../nucleo/dados.js';
import { PASSO } from '../../nucleo/hex.js';
import { NOME_TILE, RAIO_SOLIDO } from '../../nucleo/mapa.js';
import { deslocar } from '../../nucleo/movimento.js';
import { BIT, tipoDaTropa } from '../../nucleo/vista.js';
import { Lote, THREE, peca } from './base.js';
import { criarEfeitos } from './efeitos.js';
import { criarFigura } from './modelos-herois.js';
import { PREDIOS_3D, TROPAS_3D } from './modelos.js';
import { criarTerreno } from './terreno.js';

const MEIO = Math.PI / 2;
const chapado = (extra) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra });

export function criarPartida(palco, visor, mar, { mapa, jogadores, eu, som }) {
  const { cena, camera } = palco;
  const { grade } = mapa;
  const cores = jogadores.map((_, k) => CORES[k]);
  const terreno = criarTerreno(cena, mapa);
  const efeitos = criarEfeitos(cena, camera, cores);
  const grupo = new THREE.Group();
  cena.add(grupo);
  mar.medida(grade.R * 3 + 2.4);

  const predios3d = {};
  for (const [n, fazer] of Object.entries(PREDIOS_3D)) predios3d[n] = new Lote(grupo, fazer(), n === 'nexo' || n === 'cristal' ? 6 : n === 'mastro' || n === 'pano' ? 40 : 130, { comNevoa: true, time: true, tracar: 0.055 });
  const tropas3d = {};
  for (const [n, fazer] of Object.entries(TROPAS_3D)) tropas3d[n] = new Lote(grupo, fazer(), 220, { time: true, tracar: 0.045 });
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
    for (const [, id, x, z, rumo, vida, bits, nivel] of nova.h) {
      const h = herois.get(id) ?? novaFigura(id, x, z);
      if (!h.visto) { h.x = x; h.z = z; }
      if (id === eu && atraso && h.visto) corrigir(h, x, z); else mirar(h, x, z);
      if (vida < h.vida - 0.005) h.dor = 0.16;
      if ((bits & BIT.batendo) && !(h.bits & BIT.batendo)) { h.f.bater(); som?.golpe(jogadores[id - 1].heroi, x, z); }
      Object.assign(h, { alvoRumo: rumo, vida, bits, nivel, visto: agora });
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
      s += nova.fora.join();
      if (s !== assinatura) {
        assinatura = s;
        solidos.set(Float32Array.from(mapa.tiles, (t) => RAIO_SOLIDO[t]));
        for (const [i, c] of nova.predios) solidos[i] = c.tipo === 'nexo' ? NEXO.raio : RAIO_PREDIO;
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
      const dono = tropas.get(e.a)?.dono ?? vista.h.find((h) => h[0] === e.a)?.[1] ?? vista.predios.get(grade.em(e.x, e.z))?.dono ?? 1;
      efeitos.tiro(e.tiro, e, { x: e.x2, z: e.z2 }, e.t, alvo, dono, e.y ? 2.4 : 1.1);
      som?.tiro(e.tiro, e.x, e.z);
    },
    bombao(e) { efeitos.tiro('bombao', e, { x: e.x2, z: e.z2 }, e.t, null, 1); efeitos.anel(e.x2, e.z2, e.r, '#ff5a2b', e.t, e.r * 0.9); setTimeout(() => REACOES.boom({ x: e.x2, z: e.z2, r: e.r, tipo: 'bombao' }), e.t * 1000); },
    boom(e) { efeitos.explodir(e.x, e.z, e.r, e.tipo); if (e.r > 3 && perto(e.x, e.z) < 26) visor.tremer(0.35); som?.estouro(e.tipo, e.x, e.z); },
    zona(e) { efeitos.zona(e.tipo, e.x, e.z, e.r, e.t); },
    morte(e) {
      if (e.c === 'h') {
        efeitos.estourar(e.x, e.z, { n: 22, cor: ['#ffffff', '#ffd23f', corDe(e.dono)], estrela: true, forca: 9, tam: 0.6, vida: 1, sobe: 10 });
        efeitos.anel(e.x, e.z, 5, corDe(e.dono), 0.5);
        if (e.dono === eu) visor.tremer(0.6);
      } else { efeitos.estourar(e.x, e.z, { n: 6, cor: ['#ffffff', corDe(e.dono)], forca: 3.4, tam: 0.3, vida: 0.45, sobe: 4 }); efeitos.estourar(e.x, e.z, { n: 2, cor: '#ffd23f', estrela: true, forca: 3, tam: 0.35 }); }
    },
    renasceu(e) { efeitos.anel(e.x, e.z, 4, corDe(e.dono), 0.6); efeitos.estourar(e.x, e.z, { n: 14, cor: ['#ffffff', '#ffd23f'], estrela: true, forca: 5, tam: 0.4, sobe: 8 }); herois.get(e.dono)?.f.pular(); },
    nivel(e) { efeitos.anel(e.x, e.z, 4.5, '#ffd23f', 0.7); efeitos.estourar(e.x, e.z, { n: 16, cor: ['#ffd23f', '#fff3b0'], estrela: true, forca: 5, tam: 0.45, vida: 0.9, sobe: 9 }); herois.get(e.dono)?.f.rodopiar(); },
    obra(e) { efeitos.poeira(e.x, e.z, 12); },
    pronto(e) { efeitos.anel(e.x, e.z, 3, '#ffffff', 0.45); efeitos.estourar(e.x, e.z, { n: 10, cor: ['#ffd23f', corDe(e.dono)], estrela: true, y: 1.6, forca: 5, tam: 0.38, sobe: 6 }); },
    melhorou(e) { efeitos.anel(e.x, e.z, 3, '#ffd23f', 0.5); efeitos.estourar(e.x, e.z, { n: 12, cor: '#ffd23f', estrela: true, y: 1.5, forca: 4, tam: 0.4, sobe: 8 }); },
    nasceu(e) { efeitos.poeira(e.x, e.z + 1.2, 5); },
    caiu(e) { efeitos.explodir(e.x, e.z, e.tipo === 'nexo' ? 9 : 3.4, 'bomba'); efeitos.estourar(e.x, e.z, { n: e.tipo === 'nexo' ? 40 : 12, cor: ['#b87a45', '#b9c2d3', corDe(e.dono)], forca: 7, tam: 0.42, vida: 1, sobe: 9 }); if (perto(e.x, e.z) < 30) visor.tremer(e.tipo === 'nexo' ? 1 : 0.4); },
    tomou(e) { efeitos.anel(e.x, e.z, 13, corDe(e.dono), 1); efeitos.estourar(e.x, e.z, { n: 26, cor: [corDe(e.dono), '#ffffff', '#ffd23f'], estrela: true, y: 3, forca: 9, tam: 0.5, vida: 1.1, sobe: 9 }); },
    perdeu(e) { efeitos.estourar(e.x, e.z, { n: 14, cor: ['#ffffff', corDe(e.dono)], y: 3, forca: 5, vida: 0.8 }); },
    hab(e) {
      const h = [...herois.values()].find((o) => o.hid === e.id);
      const dono = h?.id ?? 1;
      h?.f.bater();
      const linha = (cor) => { for (let k = 0; k <= 8; k++) efeitos.soltar({ x: e.x + ((e.x2 - e.x) * k) / 8, y: 0.6, z: e.z + ((e.z2 - e.z) * k) / 8, cor, tam: 0.5, vida: 0.3 + k * 0.03 }); };
      if (e.hab === 'giro') { h?.f.rodopiar(); efeitos.anel(e.x, e.z, 4.6, '#ffffff', 0.35, 1); efeitos.anel(e.x, e.z, 4, corDe(dono), 0.45, 1, 0.8); }
      else if (e.hab === 'investida') linha('#ffffff');
      else if (e.hab === 'rolar') { linha('#fff3dc'); h?.f.rodopiar(); }
      else if (e.hab === 'foguete') { linha('#ffb52b'); h?.f.pular(1); }
      else if (e.hab === 'escudo') { efeitos.anel(e.x, e.z, 8, '#7fe3ff', 0.5); efeitos.anel(e.x, e.z, 8, '#ffffff', 0.7); }
      else if (e.hab === 'gelo') { efeitos.anel(e.x, e.z, 7, '#a9efff', 0.45); efeitos.estourar(e.x, e.z, { n: 30, cor: ['#ffffff', '#a9efff', '#5fd0ff'], forca: 13, tam: 0.4, vida: 0.5, sobe: 2 }); }
      else if (e.hab === 'cura') { efeitos.anel(e.x, e.z, 9, '#ff8fc7', 0.6); efeitos.estourar(e.x, e.z, { n: 22, cor: ['#ff8fc7', '#ffffff'], estrela: true, forca: 8, tam: 0.4, vida: 0.9, sobe: 7, peso: 3 }); }
      else if (e.hab === 'flechona') efeitos.tiro('flechona', e, { x: e.x + Math.cos(e.rumo) * 24, z: e.z + Math.sin(e.rumo) * 24 }, 0.45, null, dono, 1);
      else if (e.hab === 'mina') efeitos.poeira(e.x, e.z, 6);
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
  const barraV = new THREE.Vector3();
  const corVida = (dono, v) => (dono === eu ? (v > 0.35 ? '#4be06a' : '#ffb52b') : '#ff4b4b');

  function desenharPredios(dt, t) {
    for (const l of Object.values(predios3d)) l.comecar();
    for (const [i, c] of vista.predios) {
      const x = grade.X[i];
      const z = grade.Z[i];
      const vejo = vista.visivel[i];
      const tinta = cores[c.dono - 1];
      if (c.tipo === 'nexo') {
        predios3d.nexo.por(x, 0, z, { tinta, s: 1.1 });
        predios3d.cristal.por(x, 3.3 + Math.sin(t * 1.6) * 0.22, z, { rumo: t * 0.8, tinta, s: 0.95 });
        if (c.vida < 1 && vejo) barra(x, 6.4, z, 4, c.vida, corVida(c.dono, c.vida), 0.36);
        continue;
      }
      const o = { tinta, rumo: MEIO, s: 1.06 };
      if (c.pronto < 1) { o.sy = 0.25 + c.pronto * 0.75; predios3d.andaime.por(x, 0, z); if (vejo) barra(x, 3.2, z, 2, c.pronto, '#ffd23f', 0.2); } else if (vejo && CONSTRUCOES[c.tipo].familia === 'mina') { const p = Math.sin(t * 5 + i) * 0.018; o.sy = 1.06 + p; o.sx = o.sz = 1.06 - p; }
      if (c.ruindo) { o.rola = Math.sin(t * 22) * 0.04; o.brilho = '#5a4a5e'; o.forca = 0.35; if (Math.random() < dt * 5) efeitos.poeira(x, z, 2, '#8d8da5'); }
      predios3d[c.tipo].por(x, 0, z, o);
      if (c.tipo === 'horta' && c.pronto === 1) { const k = vejo ? ((t + i * 0.37) % CONSTRUCOES.horta.colheita) / CONSTRUCOES.horta.colheita : 0.5; predios3d.cenoura.por(x, -0.15 + k * 0.2, z, { rumo: MEIO, sy: 0.25 + k * 0.85, sx: 1, sz: 1 }); }
      if (c.vida < 0.99 && c.pronto === 1 && vejo) barra(x, 3.3, z, 2, c.vida, corVida(c.dono, c.vida));
      const estrelas = c.nv[0] + c.nv[1] + c.nv[2];
      for (let k = 0; k < estrelas; k++) pontos.por(x + (k - (estrelas - 1) / 2) * 0.36, 0.3, z + 1.45, { tinta: '#ffd23f', s: 0.85 });
      if (c.fome) pontos.por(x, 3.9 + Math.sin(t * 6) * 0.15, z, { tinta: '#ff8a2b', s: 2 });
    }
    for (let n = 0; n < mapa.bases.length - mapa.nexos; n++) {
      const i = mapa.bases[mapa.nexos + n];
      if (!explorado[i]) continue;
      const b = vista.bandeiras.get(n);
      const x = grade.X[i];
      const z = grade.Z[i];
      const tinta = b?.dono ? cores[b.dono - 1] : '#ffffff';
      const altura = b ? 1.9 + (b.dono ? b.posse : b.posse * 0.9) * 1.75 : 3.6;
      predios3d.mastro.por(x, 0, z);
      predios3d.pano.por(x + 0.1, altura, z, { rumo: Math.sin(t * 2.4 + n) * 0.28 + 0.15, tinta: b?.dono ? tinta : b?.tomando ? cores[b.tomando - 1] : '#ffffff', sz: 1 + Math.sin(t * 5 + n) * 0.5 });
      if (!b || !vista.visivel[i]) continue;
      // bolinhas em volta: o relógio da captura
      const total = 24;
      const cheias = Math.round(b.posse * total);
      for (let k = 0; k < total; k++) {
        const a = (k / total) * 6.2832 - MEIO;
        const acesa = k < cheias;
        const pisca = b.disputa ? 1 + Math.sin(t * 14) * 0.4 : 1;
        pontos.por(x + Math.cos(a) * BANDEIRA.circulo, 0.16, z + Math.sin(a) * BANDEIRA.circulo, { tinta: acesa ? (b.dono ? tinta : cores[b.tomando - 1] ?? '#ffffff') : '#ffffff', s: (acesa ? 1.25 : 0.7) * pisca });
      }
      if (b.vida < 0.99 && b.dono) barra(x, 5.2, z, 2.4, b.vida, corVida(b.dono, b.vida));
    }
    for (const l of Object.values(predios3d)) l.fim();
  }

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
      tropas3d[u.tipo].por(u.x + Math.cos(u.rumo) * g * 0.35, maquina ? 0 : p * 0.3, u.z + Math.sin(u.rumo) * g * 0.35, {
        rumo: u.rumo, tomba: maquina ? -g * 0.18 : g * 0.35, rola: anda && !maquina ? Math.sin(t * 11 + u.fase) * 0.1 : 0, sx: s * (1.04 - p * 0.08), sz: s * (1.04 - p * 0.08), sy: s * (0.95 + p * 0.1),
        tinta: cores[u.dono - 1], brilho: u.dor > 0 ? '#ffffff' : gelo ? '#8fe8ff' : u.bits & BIT.escudo ? '#ffe27a' : '#8fc8ff', forca: u.dor > 0 ? 0.7 : gelo ? 0.6 : u.bits & BIT.escudo ? 0.3 : u.bits & BIT.lento ? 0.3 : 0,
      });
      sombras.por(u.x, 0.05, u.z, { s: maquina || u.tipo === 'javali' ? 0.85 : 0.5 });
      if (u.vida < 0.99) barra(u.x, maquina || u.tipo === 'javali' ? 2.7 : 2.15, u.z, 1, u.vida, corVida(u.dono, u.vida), 0.13);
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
        if (n > 0.15 && !gelo && vista.eu.morto === 0) {
          const v = heroiPorId(jogadores[eu - 1].heroi).velocidade * (h.bits & BIT.lento ? 0.6 : 1) * (h.bits & BIT.furia ? 1.15 : 1) * (Math.min(1, n) / n);
          deslocar(h, direcao.x * v, direcao.z * v, dt, mapa, solidos);
          h.alvoRumo = Math.atan2(direcao.z, direcao.x);
          anda = 1;
        } else if (vista.eu.tarefa >= 0) { h.x += (h.ax - h.x) * Math.min(1, dt * 9); h.z += (h.az - h.z) * Math.min(1, dt * 9); }
        trilha.push({ t: performance.now() / 1000, x: h.x, z: h.z });
        while (trilha.length > 120) trilha.shift();
      } else andar(h, dt);
      girar(h, dt);
      h.f.raiz.position.set(h.x, 0, h.z);
      h.f.raiz.rotation.y = -h.rumo;
      h.f.animar(dt, t, anda, gelo);
      h.dor = Math.max(0, (h.dor ?? 0) - dt);
      h.f.raiz.scale.setScalar(1.12 * (1 + (h.dor > 0 ? 0.08 : 0)));
      if (anda && Math.random() < dt * 7) efeitos.poeira(h.x, h.z, 1);
      if (h.bits & BIT.furia && Math.random() < dt * 20) efeitos.soltar({ x: h.x, y: 1.2, z: h.z, cor: '#ffb52b', tam: 0.25, vida: 0.4, vy: 2 });
      if (h.bits & BIT.escudo) efeitos.aneis.por(h.x, 0.9 + Math.sin(t * 6) * 0.3, h.z, { s: 1.3, tinta: '#7fe3ff' });
      if (gelo && Math.random() < dt * 14) efeitos.soltar({ x: h.x + Math.random() - 0.5, y: 1.5, z: h.z + Math.random() - 0.5, cor: '#c9f5ff', tam: 0.2, vida: 0.5 });
      sombras.por(h.x, 0.06, h.z, { s: 0.8 });
      if (meu) efeitos.aneis.por(h.x, 0.09, h.z, { s: 1.15, tinta: '#ffffff' });
      barra(h.x, 3.75, h.z, 2.1, h.vida, corVida(h.id, h.vida), 0.24);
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
    selecionar(i, alcance = null) { selecionado = i; alcanceDe = alcance; },
    marcarOrdens(lista) { ordens = lista; },
    sinalizar(i, cor) { efeitos.anel(grade.X[i], grade.Z[i], 0.6, cor, 0.7, 4); efeitos.anel(grade.X[i], grade.Z[i], 0.4, '#ffffff', 0.5, 3); },
    atualizar(dt, t) {
      if (!vista) return;
      // o id do herói no mundo, para achar o alvo de um tiro
      for (const l of vista.h) { const h = herois.get(l[1]); if (h) h.hid = l[0]; }
      barras.comecar(); sombras.comecar(); pontos.comecar();
      efeitos.atualizar(dt, t);
      // os anéis dos heróis entram no mesmo lote, por isso ele fecha de novo no fim
      desenharPredios(dt, t);
      desenharTropas(dt, t);
      desenharHerois(dt, t);
      for (const [x, z] of vista.minas) { pontos.por(x, 0.15, z, { tinta: '#34344a', s: 2.2 }); pontos.por(x, 0.5, z, { tinta: Math.sin(t * 8) > 0 ? '#ff4b4b' : '#ffd23f', s: 0.8 }); }
      for (const o of ordens) { pontos.por(grade.X[o.i], 2.4 + Math.sin(t * 5) * 0.4, grade.Z[o.i], { tinta: o.modo === 'atacar' ? '#ff4b4b' : '#2f8fff', s: 4.5 }); efeitos.aneis.por(grade.X[o.i], 0.2, grade.Z[o.i], { s: 2.2 + Math.sin(t * 5) * 0.2, tinta: o.modo === 'atacar' ? '#ff4b4b' : '#2f8fff' }); }
      const obra = vista.eu.tarefa;
      if (obra >= 0) pontos.por(grade.X[obra], 1.6 + Math.sin(t * 6) * 0.3, grade.Z[obra], { tinta: '#ffd23f', s: 2 });
      efeitos.aneis.fim(); barras.fim(); sombras.fim(); pontos.fim();
      terreno.olhar(visor.foco.x, visor.foco.z, visor.alcance);
      terreno.atualizar(dt, t);
      marca.visible = selecionado >= 0;
      if (selecionado >= 0) { marca.position.set(grade.X[selecionado], 0.12, grade.Z[selecionado]); marca.scale.setScalar(1 + Math.sin(t * 6) * 0.04); }
      roda.visible = selecionado >= 0 && !!alcanceDe;
      if (roda.visible) { roda.position.set(grade.X[selecionado], 0.14, grade.Z[selecionado]); roda.scale.setScalar(alcanceDe * PASSO); }
    },
    alcance: (tipo, nv = [0, 0, 0]) => (CONSTRUCOES[tipo]?.familia === 'torre' ? alcanceTorre(tipo, nv) : null),
    tipoTile: (i) => NOME_TILE[mapa.tiles[i]],
    desfazer() {
      terreno.desfazer();
      for (const g of [grupo, efeitos.grupo]) { cena.remove(g); g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (!o.isMesh) return; o.geometry.dispose(); }); }
    },
  };
}
