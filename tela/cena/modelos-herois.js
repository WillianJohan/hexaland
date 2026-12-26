// Os heróis: esqueleto de ombro, cotovelo, quadril e joelho, e a animação. A forma de cada um está em `herois/`.
// A frente é +x; `cor` é a cor do jogador.
import { THREE, contorno, juntar, toon } from './base.js';
import bravo from './herois/bravo.js';
import faisca from './herois/faisca.js';
import orion from './herois/orion.js';
import pavio from './herois/pavio.js';
import bigorna from './herois/bigorna.js';
import jade from './herois/jade.js';

const RECEITAS = { espada: bravo, arco: faisca, mago: orion, bomba: pavio, forja: bigorna, planta: jade };
export const FORMAS = Object.keys(RECEITAS);

let material = null;
const prontos = new Map();

// cada parte vira uma malha; só o que é sólido ganha contorno, o que é colado por cima não
function assar(parte, espessura = 0.038) {
  const s = juntar(parte.s);
  return { g: parte.e?.length ? juntar([s, ...parte.e]) : s, traco: parte.semTraco ? null : contorno(s, espessura) };
}

function preparar(tipo, cor) {
  const chave = `${tipo}${cor}`;
  if (prontos.has(chave)) return prontos.get(chave);
  const f = RECEITAS[tipo](cor);
  const punho = (l) => (f.arma && f.arma.lado === l ? f.arma.punho + Math.PI / 2 : f.punhoLivre ?? 1.2);
  const lados = (fn) => ({ d: assar(fn(1, punho(1))), e: assar(fn(-1, punho(-1))) });
  const p = {
    f,
    tronco: assar(f.tronco),
    cabeca: assar(f.cabeca),
    braco: lados(f.braco),
    antebraco: lados(f.antebraco),
    coxa: f.perna && lados(f.perna.coxa),
    canela: f.perna && lados(f.perna.canela),
    arma: assar(f.arma, 0.03),
    extras: (f.extras ?? []).map((x) => ({ ...x, malha: assar(x, x.traco ?? 0.03) })),
  };
  prontos.set(chave, p);
  return p;
}

function montar({ g, traco }, pai, x = 0, y = 0, z = 0) {
  material ??= toon({ borda: 0.55 });
  const grupo = new THREE.Group();
  const malha = new THREE.Mesh(g, material);
  malha.castShadow = true;
  grupo.add(malha);
  if (traco) grupo.add(new THREE.Mesh(traco.geometry, traco.material));
  grupo.position.set(x, y, z);
  pai?.add(grupo);
  return grupo;
}

const suave = (t) => t * t * (3 - 2 * t);
const CANAIS = ['bz', 'bc', 'bx', 'ez', 'ec', 'ex', 'tz', 'ty', 'aw', 'dx', 'dy', 'hz'];
// quadros-chave [instante 0..1, {canal: valor}]; começa e termina em zero
function quadro(lista, t, soma) {
  let ta = 0;
  let a = {};
  let tb = 1;
  let b = {};
  for (const [quando, v] of lista) {
    if (quando <= t) { ta = quando; a = v; } else { tb = quando; b = v; break; }
  }
  const k = suave(Math.min(1, (t - ta) / (tb - ta || 1)));
  for (const c of CANAIS) soma[c] += (a[c] ?? 0) * (1 - k) + (b[c] ?? 0) * k;
}

export function criarFigura(tipo, cor) {
  const p = preparar(tipo, cor);
  const { f } = p;
  const raiz = new THREE.Group();
  const corpo = new THREE.Group();
  raiz.add(corpo);
  const tronco = montar(p.tronco, corpo);
  const cabeca = montar(p.cabeca, tronco, 0, f.cabeca.y, 0);
  const [oy, oz] = f.ombro;
  const braco = (chave, l) => {
    const ombro = montar(p.braco[chave], tronco, 0, oy, oz * l);
    ombro.scale.z = l; // o braço esquerdo é o espelho
    const cotovelo = montar(p.antebraco[chave], ombro, 0, -f.umero, 0);
    return { ombro, cotovelo };
  };
  const d = braco('d', 1);
  const e = braco('e', -1);
  const pernas = p.coxa ? [['d', 1], ['e', -1]].map(([chave, l]) => {
    const quadril = montar(p.coxa[chave], corpo, 0, 0.02, f.passada * l);
    quadril.scale.z = l;
    const joelho = montar(p.canela[chave], quadril, 0, -f.coxa, 0);
    return { quadril, joelho };
  }) : [];
  const dono = f.arma.lado > 0 ? d : e;
  const arma = montar(p.arma, dono.cotovelo, 0, -f.mao, 0);
  // a arma deita para fora (`tomba`) em torno do x do corpo, não do antebraço já dobrado, já descontado o braço aberto
  const repouso = f.arma.lado > 0 ? f.descanso.d : f.descanso.e;
  const dobrado = repouso.z + repouso.c;
  const EIXO_Z = new THREE.Vector3(0, 0, 1);
  const deitada = new THREE.Quaternion().setFromAxisAngle(EIXO_Z, -dobrado).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), repouso.x + (f.arma.tomba ?? 0)));
  const punhoQ = new THREE.Quaternion();
  const virar = (mais) => arma.quaternion.copy(deitada).multiply(punhoQ.setFromAxisAngle(EIXO_Z, dobrado + f.arma.punho + mais));
  virar(0);
  const extras = p.extras.map((x) => {
    const pai = { corpo, tronco, cabeca, arma, punhoD: d.cotovelo, punhoE: e.cotovelo }[x.pai ?? 'tronco'];
    return { ...x, no: montar(x.malha, pai, ...(x.onde ?? [0, 0, 0])) };
  });

  const { d: rd, e: re } = f.descanso;
  let passo = 0;
  let mexe = 0;
  let golpe = 1;
  let conjura = 1;
  let pulo = 0;
  let giro = 0;
  const agora = Object.fromEntries(CANAIS.map((c) => [c, 0]));
  const alvo = { ...agora };
  return {
    raiz, tamanho: f.tamanho, altura: f.altura,
    bater() { golpe = 0; },
    pular(forca = 1) { pulo = forca; },
    rodopiar() { giro = 1; },
    lancar() { conjura = 0; },
    // andando 0..1; tudo o que balança sai daqui
    animar(dt, t, andando, gelo = false, girando = false) {
      if (gelo) return;
      mexe += (andando - mexe) * Math.min(1, dt * 12);
      passo += dt * 12.5 * (0.35 + mexe * 0.65);
      golpe = Math.min(1, golpe + dt / f.dur);
      conjura = Math.min(1, conjura + dt / 0.6);
      pulo = Math.max(0, pulo - dt * 2.4);
      giro = Math.max(0, giro - dt * 2.2);
      for (const c of CANAIS) alvo[c] = 0;
      if (golpe < 1) quadro(f.golpe, golpe, alvo);
      if (conjura < 1) quadro(f.conjura, conjura, alvo);
      // persegue o alvo: um golpe que interrompe outro não dá tranco
      const k = Math.min(1, dt * 34);
      for (const c of CANAIS) agora[c] += (alvo[c] - agora[c]) * k;

      const s = Math.sin(passo);
      const co = Math.cos(passo);
      const respira = Math.sin(t * 2.6) * (1 - mexe);
      const corre = f.flutua ? 0 : mexe;
      // parado o joelho cede um pouco e volta: é o peso
      const cede = f.flutua ? 0 : (0.1 + respira * 0.045) * (1 - mexe);
      pernas.forEach(({ quadril, joelho }, i) => {
        const fase = i ? -s : s;
        const dobra = Math.max(0, i ? -co : co) * 1.5 + 0.12;
        quadril.rotation.z = cede + (fase * 0.8 + 0.12) * corre;
        joelho.rotation.z = -2 * cede - dobra * corre;
        quadril.rotation.x = (i ? 1 : -1) * 0.07 * (1 - mexe);
      });
      const solta = girando ? 1 : 0;
      const bate = f.flutua ? 0.25 : f.balanco ?? 0.75;
      d.ombro.rotation.z = rd.z + agora.bz - s * bate * mexe * (f.arma.lado > 0 ? 0.45 : 1) + respira * 0.04;
      d.cotovelo.rotation.z = rd.c + agora.bc + (f.arma.lado > 0 ? 0.1 : 0.55) * corre;
      d.ombro.rotation.x = -(rd.x + agora.bx + respira * 0.03 + solta * 1.1);
      e.ombro.rotation.z = re.z + agora.ez + s * bate * mexe * (f.arma.lado < 0 ? 0.45 : 1) + respira * 0.04;
      e.cotovelo.rotation.z = re.c + agora.ec + (f.arma.lado < 0 ? 0.1 : 0.55) * corre;
      e.ombro.rotation.x = re.x + agora.ex + respira * 0.03 + solta * 1.1;
      virar(agora.aw);
      f.arma.anda?.(arma, t, mexe, { golpe, conjura });

      const boia = f.flutua ? Math.sin(t * 2.4) * 0.1 : Math.abs(co) * 0.13 * mexe - (1 - Math.cos(cede)) * f.quadril;
      corpo.position.set(agora.dx, f.quadril + boia + agora.dy + Math.sin(pulo * Math.PI) * 1.7, 0);
      corpo.rotation.z = (f.flutua ? -0.26 : -0.15) * mexe + agora.tz;
      corpo.rotation.y = agora.ty + s * 0.1 * corre + giro * Math.PI * 4 + (girando ? t * 17 : 0);
      tronco.scale.set(1 + respira * 0.012, 1 + respira * 0.016, 1 + respira * 0.012);
      cabeca.rotation.y = -agora.ty * 0.55 - s * 0.08 * corre;
      cabeca.rotation.x = s * 0.04 * mexe + Math.sin(t * 1.1) * 0.035 * (1 - mexe);
      cabeca.rotation.z = -agora.tz * 0.5 + agora.hz + 0.08 * corre + respira * 0.025;
      for (const x of extras) x.anda?.(x.no, t, mexe, { golpe, conjura, agora, dt });
    },
  };
}
