// Evoluir: uma barra por tipo de construção, por habilidade e por ganho do nexus. A mesma linha aparece na tela Evoluir e
// na folha de cada construção.
import { CONSTRUCOES, GANHOS, LINHAS, ORDEM_LINHAS, POR_NIVEL, RECURSOS, REGRAS, alcanceTorre, custoLinha, danoTorre, intervaloTreino, lerEvolucao, maxTropas, nivelPedido, ritmoTorre, tempoLinha } from '../../nucleo/dados.js';
import { el, escrever, redondo, segmento } from './comum.js';
import { icone } from './icones.js';
import { miniatura } from './miniaturas.js';

const virgula = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
const EFEITOS = {
  quantidade: ['Tropas', (t, nv) => maxTropas(t, nv)],
  frequencia: ['Treina em', (t, nv) => `${virgula(intervaloTreino(t, nv))} s`],
  forca: ['Vida e dano', (_, nv) => `+${nv[2] * 25}%`],
  dano: ['Dano', (t, nv) => Math.round(danoTorre(t, nv))],
  cadencia: ['Atira a cada', (t, nv) => `${virgula(ritmoTorre(t, nv))} s`],
  alcance: ['Alcance', (t, nv) => `${alcanceTorre(t, nv)} tiles`],
  producao: ['Produção', (_, nv) => `+${nv[0] * 40}%`],
};
const ABAS = [['obras', 'Construções'], ['heroi', 'Herói'], ['nexo', 'Nexus']];

export function criarLinhas({ partida, cor, ficha, som, evoluir }) {
  const meu = () => partida.vista.eu;
  function ganho(id, n) {
    const l = LINHAS[id];
    if (l.grupo === 'nexo') return l.texto;
    if (l.grupo === 'heroi') {
      const recarga = (k) => virgula(ficha.habilidades[l.hab].recarga * (1 - POR_NIVEL.habRecarga * k));
      return n >= l.max ? `Força +${Math.round(POR_NIVEL.habForca * n * 100)}%, recarga ${recarga(n)} s` : `Força +${Math.round(POR_NIVEL.habForca * (n + 1) * 100)}%, recarga ${recarga(n + 1)} s`;
    }
    const nv = [0, 0, 0];
    l.passos.slice(0, n).forEach((q) => { nv[q]++; });
    if (n >= l.max) return 'Evolução completa';
    const [nome, ler] = EFEITOS[GANHOS[CONSTRUCOES[id].familia][l.passos[n]]];
    const depois = nv.map((x, q) => x + (q === l.passos[n] ? 1 : 0));
    return `${nome} ${ler(id, nv)} → ${ler(id, depois)}`;
  }

  // `solta`: sem o desenho e o nome, para dentro da folha da própria construção
  return function linha(id, { solta = false } = {}) {
    const l = LINHAS[id];
    const frase = el('small');
    const casas = Array.from({ length: l.max }, () => el('u', {}, el('i')));
    const fazer = el('button', { type: 'button', class: 'botao mata', onclick: tentar });
    const nome = l.grupo === 'heroi' ? ficha.habilidades[l.hab].nome : l.nome;
    const no = el('div', { class: `evolui${solta ? ' solta' : ''}` }, !solta && el('span', { class: 'quadrinho' }, l.grupo === 'obras' ? miniatura(id, cor, 42) : icone(l.grupo === 'heroi' ? ficha.habilidades[l.hab].id : id, 34)),
      el('div', { class: 'dizeres' }, !solta && el('b', {}, nome), frase, el('div', { class: 'degraus', role: 'progressbar', 'aria-label': `Evolução de ${nome}`, 'aria-valuemax': String(l.max) }, casas)), fazer);
    let pintado = '';
    const estadoDe = () => {
      const n = lerEvolucao(meu().evo)[id];
      const anda = meu().anda.find(([k]) => k === id)?.[1] ?? -1;
      const custo = n < l.max ? custoLinha(id, n) : {};
      return { n, anda, custo, falta: Object.keys(custo).find((r) => meu()[r] < custo[r]), pede: n < l.max && meu().nivel < nivelPedido(id, n) ? nivelPedido(id, n) : 0 };
    };
    function tentar() {
      const e = estadoDe();
      if (e.n >= l.max || e.anda >= 0) return;
      if (e.falta || e.pede) { fazer.classList.remove('treme'); void fazer.offsetWidth; fazer.classList.add('treme'); som.aviso('nao'); return; }
      evoluir(id);
    }
    no.atualizar = () => {
      const e = estadoDe();
      if (e.anda >= 0) { casas[e.n].firstChild.style.transform = `scaleX(${e.anda})`; }
      const resta = e.anda >= 0 ? Math.ceil((1 - e.anda) * tempoLinha(e.n)) : 0;
      const texto = JSON.stringify([e.n, resta, e.falta, e.pede]);
      if (texto === pintado) return;
      pintado = texto;
      escrever(frase, ganho(id, e.n));
      casas.forEach((c, k) => { c.className = k < e.n ? 'sim' : k === e.n && e.anda >= 0 ? 'anda' : ''; if (!c.className) c.firstChild.style.transform = 'scaleX(0)'; });
      casas[0].parentElement.setAttribute('aria-valuenow', String(e.n));
      const parado = e.n >= l.max || e.anda >= 0 || !!e.falta || !!e.pede;
      fazer.setAttribute('aria-disabled', parado);
      if (e.n >= l.max) fazer.replaceChildren('Máximo');
      else if (e.anda >= 0) fazer.replaceChildren(icone('relogio', 18), `${resta} s`);
      else if (e.pede) fazer.replaceChildren(icone('cadeado', 18), `Nível ${e.pede}`);
      else fazer.replaceChildren(el('span', {}, 'Evoluir'), el('span', { class: 'preco' }, Object.keys(RECURSOS).filter((r) => e.custo[r]).map((r) => el('span', { class: meu()[r] < e.custo[r] ? 'caro' : '' }, icone(r, 13), String(e.custo[r])))));
      fazer.setAttribute('aria-label', e.n >= l.max ? `${nome}: máximo` : `Evoluir ${nome}`);
    };
    return no;
  };
}

export function criarEvolucao(raiz, { partida, eu, linha, ao }) {
  let aba = '';
  let linhas = [];
  let topo = null;
  const tenho = () => { const n = {}; for (const c of partida.vista.predios.values()) if (c.dono === eu) n[c.tipo] = (n[c.tipo] ?? 0) + 1; return n; };

  function heroi() {
    const nivel = el('b');
    const pontos = el('small');
    const barra = el('i');
    const no = el('div', { class: 'evolui topo' }, el('div', { class: 'dizeres' }, nivel, el('div', { class: 'barra xp' }, barra), pontos));
    no.atualizar = () => {
      const { nivel: n, xp } = partida.vista.eu;
      const cheio = n >= REGRAS.nivelMax;
      escrever(nivel, n > 1 ? `Nível ${n}: +${Math.round((n - 1) * REGRAS.porNivel * 100)}% de vida e dano` : 'Nível 1');
      escrever(pontos, cheio ? 'Nível máximo!' : `Faltam ${Math.ceil(REGRAS.xpNivel * n - xp)} pontos. Vença rivais, tome bandeiras e derrube construções: a tropa também conta.`);
      barra.style.transform = `scaleX(${cheio ? 1 : xp / (REGRAS.xpNivel * n)})`;
    };
    return no;
  }
  function abrirAba(qual) {
    aba = qual;
    const n = tenho();
    // o que já está no mapa vem primeiro
    const ids = ORDEM_LINHAS.filter((id) => LINHAS[id].grupo === aba).sort((a, b) => (n[b] ? 1 : 0) - (n[a] ? 1 : 0));
    linhas = ids.map((id) => linha(id));
    topo = aba === 'heroi' ? heroi() : null;
    const abas = segmento(ABAS, aba, (v) => { if (v !== aba) { ao.tocou(); abrirAba(v); } }, 'O que evoluir');
    const frase = { obras: 'Vale para todas do mesmo tipo, as de agora e as próximas.', nexo: 'Vale para seu herói, suas tropas e todos os seus nexus.' }[aba];
    raiz.replaceChildren(abas, el('div', { class: 'rolo' }, frase && el('p', { class: 'apoio' }, frase), topo, linhas), redondo('fechar', 'Fechar', () => ao.fechar(), 'fecha'));
    atualizar();
  }
  function atualizar() { if (aba) { topo?.atualizar(); for (const l of linhas) l.atualizar(); } }
  return {
    get aberta() { return aba !== ''; },
    abrir(qual = 'obras') { raiz.hidden = false; abrirAba(qual); },
    fechar() { aba = ''; linhas = []; topo = null; raiz.hidden = true; raiz.replaceChildren(); },
    atualizar,
    // quantas linhas dá para pagar agora, só do que a pessoa usa
    prontas() {
      const m = partida.vista.eu;
      const evo = lerEvolucao(m.evo);
      const n = tenho();
      return ORDEM_LINHAS.filter((id) => evo[id] < LINHAS[id].max && (LINHAS[id].grupo !== 'obras' || n[id]) && !m.anda.some(([k]) => k === id) && m.nivel >= nivelPedido(id, evo[id]) && Object.entries(custoLinha(id, evo[id])).every(([r, q]) => m[r] >= q)).length;
    },
  };
}
