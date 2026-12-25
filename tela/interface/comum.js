// Montar HTML sem innerHTML: nome de jogador vem da rede e nunca vira marcação.
import { icone } from './icones.js';

export function el(tag, props = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || (v === false && !k.startsWith('aria-'))) continue;
    if (k.startsWith('on')) no.addEventListener(k.slice(2), v);
    else if (k === 'class') no.className = v;
    else if (k === 'style') for (const [n, x] of Object.entries(v)) no.style.setProperty(n, x);
    else if (k in no && k !== 'list') no[k] = v;
    else no.setAttribute(k, v);
  }
  no.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return no;
}
export const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const botao = (classe, fn, ...dentro) => el('button', { type: 'button', class: `botao ${classe}`, onclick: fn }, ...dentro);
export const redondo = (nome, rotulo, fn, classe = '') => el('button', { type: 'button', class: `redondo ${classe}`, 'aria-label': rotulo, title: rotulo, onclick: fn }, icone(nome, 24));
export const girando = () => el('span', { class: 'girando', 'aria-label': 'Carregando' }, el('i'), el('i'), el('i'));
// muda o texto só quando ele muda, para não refazer a tela à toa
export const escrever = (no, texto) => { const s = String(texto); if (no.textContent !== s) no.textContent = s; };

// o que não tem volta pede dois toques: o primeiro vira a pergunta, que some em 3 segundos
export function emDoisPassos(b, pergunta, fn, aoPerguntar) {
  let normal = null;
  let prazo = 0;
  const voltar = () => { if (!normal) return; clearTimeout(prazo); b.replaceChildren(...normal); b.classList.remove('confirma'); normal = null; };
  b.addEventListener('click', () => {
    if (normal) { voltar(); fn(); return; }
    normal = [...b.childNodes];
    b.replaceChildren(el('span', {}, typeof pergunta === 'function' ? pergunta() : pergunta));
    b.classList.add('confirma');
    aoPerguntar?.();
    prazo = setTimeout(voltar, 3000);
  });
  return b;
}

// uma escolha entre poucas; `marcar` atualiza sem refazer nada
export function segmento(opcoes, atual, escolher, rotulo) {
  const botoes = new Map(opcoes.map(([id, nome]) => [id, el('button', { type: 'button', onclick: () => { if (botoes.get(id).getAttribute('aria-disabled') !== 'true') escolher(id); } }, nome)]));
  const no = el('div', { class: 'segmento', role: 'group', 'aria-label': rotulo }, [...botoes.values()]);
  no.marcar = (id, travado = () => false) => { for (const [k, b] of botoes) { b.setAttribute('aria-pressed', k === id); const t = travado(k); if ((b.getAttribute('aria-disabled') === 'true') !== t) { b.setAttribute('aria-disabled', t); b.querySelector('svg')?.remove(); if (t) b.prepend(icone('cadeado', 16)); } } };
  no.marcar(atual);
  return no;
}
