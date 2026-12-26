// O comando das tropas: escolher quem vai, atacar ou defender, e tocar no mapa. Depois da ordem a câmera volta sozinha.
import { CONSTRUCOES, TROPAS } from '../../nucleo/dados.js';
import { botao, el } from './comum.js';
import { icone } from './icones.js';
import { miniatura } from './miniaturas.js';

const VOLTA = 1.2; // segundos entre a ordem e a volta ao herói
const TIPOS = Object.keys(TROPAS);
const tropaDe = (c) => CONSTRUCOES[c.tipo].tropa;

export function criarComando(raiz, { som, ler, guardar, sessao, partida, visor, ao }) {
  const { eu, jogadores } = sessao;
  const cor = jogadores[eu - 1].cor;
  let aberto = null; // { ids, modo, volta }
  let pintado = '';
  const quarteis = () => [...partida.vista.predios.values()].filter((c) => c.dono === eu && c.n !== undefined && c.pronto === 1);

  function ligar(lista) {
    const todos = lista.every((c) => aberto.ids.has(c.id));
    for (const c of lista) if (todos) aberto.ids.delete(c.id); else aberto.ids.add(c.id);
    som.aviso('toque');
    pintar();
  }
  function pintar() {
    if (!aberto) return;
    const q = quarteis();
    partida.marcarOrdens(q.filter((c) => aberto.ids.has(c.id)).map((c) => ({ i: c.alvo, de: c.i, modo: c.modo })));
    const agora = JSON.stringify([q.map((c) => [c.id, c.n]), [...aberto.ids], aberto.modo, aberto.volta > 0]);
    if (agora === pintado) return;
    pintado = agora;
    const voltar = botao(aberto.volta > 0 ? 'noite voltando' : 'noite', () => ao.sair(), icone('voltar', 24), 'Voltar');
    if (!q.length) {
      raiz.replaceChildren(el('p', { class: 'apoio' }, 'Faça um quartel para ter tropas.'), el('div', { class: 'linha-modo' }, botao('mata', () => ao.fazerQuartel(), icone('construir', 24), 'Construir quartel'), voltar));
      return;
    }
    const ficha = (lista, desenho, rotulo) => {
      const ligados = lista.filter((c) => aberto.ids.has(c.id));
      return el('button', { type: 'button', class: 'cartao tropa', disabled: !lista.length, 'aria-label': rotulo, 'aria-pressed': lista.length > 0 && ligados.length === lista.length, onclick: () => ligar(lista) }, desenho, el('b', {}, lista !== q && ligados.length && ligados.length < lista.length ? `${ligados.length}/${lista.length}` : String((lista === q ? ligados : lista).reduce((s, c) => s + c.n, 0))));
    };
    const modo = (id, nome) => el('button', { type: 'button', class: id, 'aria-pressed': aberto.modo === id, onclick: () => { aberto.modo = id; guardar('modo', id); som.aviso('toque'); ao.modo(id); pintar(); } }, icone(id, 24), nome);
    raiz.replaceChildren(
      el('div', { class: 'fichas' }, ficha(q, icone('tropas', 30), 'Todas as tropas'), TIPOS.map((t) => ficha(q.filter((c) => tropaDe(c) === t), miniatura(t, cor, 32), TROPAS[t].nome))),
      el('div', { class: 'linha-modo' }, el('div', { class: 'segmento modos', role: 'group' }, modo('atacar', 'Atacar'), modo('defender', 'Defender')), voltar),
    );
  }

  return {
    get modo() { return aberto?.modo ?? ''; },
    get temGente() { return !!aberto?.ids.size; },
    quarteis,
    abrir(ids, modo) {
      aberto = { ids: new Set(ids ?? quarteis().map((c) => c.id)), modo: modo ?? ler('modo', 'atacar'), volta: 0 };
      pintado = '';
      raiz.hidden = false;
      visor.modoLivre(true);
      pintar();
    },
    fechar() { if (!aberto) return; aberto = null; raiz.hidden = true; visor.modoLivre(false); partida.marcarOrdens([]); },
    // tocar no próprio quartel escolhe só ele ou o tira; em qualquer outro lugar é a ordem
    tocar(i) {
      aberto.volta = 0;
      const c = partida.vista.predios.get(i);
      if (c?.dono === eu && c.n !== undefined && aberto.modo === 'atacar') { ligar([c]); return null; }
      if (i < 0 || !aberto.ids.size) { som.aviso('nao'); return null; }
      aberto.volta = VOLTA;
      pintar();
      return { ids: [...aberto.ids], modo: aberto.modo };
    },
    ficar() { if (aberto?.volta > 0) { aberto.volta = 0; pintar(); } },
    atualizar(dt) {
      if (!aberto) return;
      if (aberto.volta > 0 && (aberto.volta -= dt) <= 0) { ao.sair(); return; }
      pintar();
    },
  };
}
