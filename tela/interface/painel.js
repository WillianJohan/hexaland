// O painel da partida: recursos, vida, habilidades, folha do tile escolhido e o modo de comandar as tropas.
import { BANDEIRA, CONSTRUCOES, CORES, NIVEL_TRILHA, ORDEM_CONSTRUCOES, RECURSOS, TAMANHOS, TRILHAS, TROPAS, alcanceTorre, custoMelhoria, heroiPorId, maxTropas, podePagar } from '../../nucleo/dados.js';
import { criarMinimapa } from './minimapa.js';
import { el, relogio } from './comum.js';

const NAO = { recursos: 'Faltam recursos', ocupado: 'Já tem coisa aí', terreno: 'Esse terreno não é seu', chao: 'Isso não vai nesse chão', invalido: 'Aí não dá' };

export function criarPainel(raiz, { som, ler, guardar, sessao, partida, visor, ao }) {
  const { eu, jogadores, mapa } = sessao;
  const heroi = heroiPorId(jogadores[eu - 1].heroi);
  const { grade } = mapa;
  let tile = -1;
  let comando = null; // { ids: Set, modo }
  let folhaTexto = '';
  const v = () => partida.vista;
  const t = (texto = '', props = {}) => el('span', props, texto);

  // ---- peças fixas
  const vida = el('i'); const vidaTexto = t(); const xp = el('i'); const nivel = el('b', { class: 'nivel' });
  const rec = {}; const pilulas = Object.entries(RECURSOS).map(([r, f]) => el('div', { class: 'pilula', title: f.nome }, el('em', {}, f.icone), (rec[r] = t('0'))));
  const pop = t('0'); const tempo = el('b', { class: 'tempo' });
  const mini = el('canvas', { class: 'mini', 'aria-label': 'Mapa' });
  const habs = heroi.habilidades.map((h, n) => { const falta = el('span'); const b = el('button', { type: 'button', class: 'hab', title: `${h.nome}: ${h.texto}`, 'aria-label': h.nome, onpointerdown: (e) => { e.preventDefault(); ao.habilidade(n); } }, el('em', {}, h.icone), el('small', {}, h.nome), falta, el('kbd', {}, n + 1)); return { b, falta, pronta: true }; });
  const bTropas = el('button', { type: 'button', class: 'acao tropas', onclick: () => P.comandar() }, el('em', {}, '⚔️'), el('small', {}, 'Tropas'), el('kbd', {}, 'T'));
  const bObra = el('button', { type: 'button', class: 'acao obra', onclick: () => ao.construirAqui() }, el('em', {}, '🔨'), el('small', {}, 'Construir'), el('kbd', {}, 'B'));
  const pausa = el('button', { type: 'button', class: 'redondo pausa', 'aria-label': 'Pausa', onclick: () => ao.pausa() });
  const folha = el('section', { class: 'folha', hidden: true });
  const avisos = el('div', { class: 'avisos', 'aria-live': 'polite' });
  const meta = el('div', { class: 'meta', hidden: true });
  const morto = el('div', { class: 'morto', hidden: true });
  const direcional = el('div', { class: 'direcional', hidden: true }, el('i'));
  const nomes = el('div', { class: 'nomes' });
  const barraComando = el('section', { class: 'comando', hidden: true });
  raiz.replaceChildren(nomes, el('div', { class: 'topo' },
    el('div', { class: 'cartao-heroi' }, el('div', { class: 'retrato', style: { '--cor': CORES[eu - 1] } }, heroi.icone, nivel), el('div', { class: 'barras' }, el('div', { class: 'barra vida' }, vida, vidaTexto), el('div', { class: 'barra xp' }, xp))),
    el('div', { class: 'recursos' }, pilulas, el('div', { class: 'pilula', title: 'Tropas' }, el('em', {}, '🪖'), pop)),
    el('div', { class: 'canto' }, el('div', { class: 'linha' }, tempo, pausa), mini)),
  avisos, meta, morto, el('div', { class: 'acoes-esq' }, bTropas, bObra), el('div', { class: 'habs' }, habs.map((h) => h.b)), folha, barraComando, direcional);
  const minimapa = criarMinimapa(mini, mapa, (x, z) => { if (!comando) P.comandar(); visor.irPara(x, z); });

  // ---- avisos curtos
  function avisar(texto, tom = '', dura = 2600) {
    if ([...avisos.children].some((n) => n.textContent === texto)) return;
    const no = el('div', { class: `aviso ${tom}` }, texto);
    avisos.append(no);
    while (avisos.childElementCount > 2) avisos.firstChild.remove();
    setTimeout(() => { no.classList.add('sai'); setTimeout(() => no.remove(), 250); }, dura);
  }
  function subir(texto, x, z) {
    const p = partida.naTela(x, 2.6, z);
    if (p.atras || nomes.querySelectorAll('.sobe').length > 9) return;
    const no = el('b', { class: 'sobe', style: { left: `${p.x}px`, top: `${p.y}px` } }, texto);
    nomes.append(no);
    setTimeout(() => no.remove(), 900);
  }

  // ---- folha do tile
  const custo = (c, r = v().eu) => el('span', { class: 'custo' }, Object.keys(RECURSOS).filter((k) => c[k]).map((k) => el('span', { class: r[k] < c[k] ? 'falta' : '' }, `${RECURSOS[k].icone}${c[k]}`)));
  const cabeca = (icone, nome, detalhe, cor) => el('header', {}, el('i', { style: { '--cor': cor ?? '#fff0cc' } }, icone), el('div', {}, el('b', {}, nome), el('small', {}, detalhe)), el('button', { type: 'button', class: 'redondo', 'aria-label': 'Fechar', onclick: () => { som.aviso('fechar'); P.escolher(-1); } }, '✕'));
  const dono = (d) => (d ? (d === eu ? 'Seu' : jogadores[d - 1].nome) : 'Sem dono');

  function folhaVazia(i) {
    const tipo = partida.tipoTile(i);
    const nomesTile = { arvore: ['🌳', 'Árvore'], pedra: ['🪨', 'Pedra'], terra: ['🟫', 'Terra'], grama: ['🌱', 'Grama'], praca: ['🏛️', 'Praça do nexus'] };
    const [ic, nome] = nomesTile[tipo] ?? ['❔', 'Tile'];
    const d = partida.donoDoTile(i);
    if (tipo === 'praca') return [cabeca(ic, nome, 'Aqui não se constrói')];
    if (d !== eu) return [cabeca(ic, nome, d ? `Terreno de ${jogadores[d - 1].nome}` : 'Terreno sem dono', d && CORES[d - 1]), el('p', {}, mapa.regiao[i] >= mapa.nexos ? 'Tome a bandeira desta área para construir aqui.' : 'Fora do alcance de qualquer bandeira.')];
    const lista = ORDEM_CONSTRUCOES.filter((k) => CONSTRUCOES[k].em.includes(tipo));
    return [cabeca(ic, nome, tipo === 'terra' ? 'Terra boa: horta rende quase o dobro' : 'Escolha o que construir', CORES[eu - 1]), el('div', { class: 'loja' }, lista.map((k) => { const f = CONSTRUCOES[k]; return el('button', { type: 'button', class: podePagar(v().eu, f.custo) ? 'item' : 'item caro', onpointerenter: () => partida.selecionar(i, partida.alcance(k)), onclick: () => ao.construir(k, i) }, el('i', {}, f.icone), el('div', {}, el('b', {}, f.nome), el('small', {}, f.texto), custo(f.custo))); }))];
  }
  function folhaPredio(c) {
    const f = CONSTRUCOES[c.tipo];
    const cor = CORES[c.dono - 1];
    const pv = `vida ${Math.round(c.vida * 100)}%`;
    if (c.tipo === 'nexo') return [cabeca('💎', c.dono === eu ? 'Seu nexus' : `Nexus de ${jogadores[c.dono - 1].nome}`, `${pv} · atira em quem chega perto`, cor), el('p', {}, c.dono === eu ? 'Se ele cair, acabou. Perto dele seu herói se cura rápido.' : 'Derrube para tirar esse rival do jogo.')];
    if (c.dono !== eu) return [cabeca(f.icone, f.nome, `${dono(c.dono)} · ${v().visivel[c.i] ? pv : 'última notícia'}`, cor), el('p', {}, f.texto)];
    if (c.pronto < 1) return [cabeca(f.icone, f.nome, `Em obra: ${Math.round(c.pronto * 100)}%`, cor)];
    const extra = f.familia === 'quartel' ? `${c.n}/${maxTropas(c.tipo, c.nv)} ${TROPAS[f.tropa].nome.toLowerCase()}s · ${c.fome ? 'sem comida!' : c.modo === 'atacar' ? 'atacando' : 'defendendo'}` : f.familia === 'torre' ? `alcance ${alcanceTorre(c.tipo, c.nv)} tiles · ${pv}` : pv;
    const trilhas = TRILHAS[f.familia];
    return [cabeca(f.icone, f.nome, c.ruindo ? 'Desabando! Retome a bandeira' : extra, cor),
      f.familia === 'quartel' && el('div', { class: 'dupla' }, el('button', { type: 'button', class: 'secundario vermelho', onclick: () => P.comandar([c.id], 'atacar') }, '⚔️ Atacar…'), el('button', { type: 'button', class: 'secundario azul', onclick: () => P.comandar([c.id], 'defender') }, '🛡️ Defender…')),
      el('div', { class: 'trilhas' }, trilhas.map((l, n) => { const cheio = c.nv[n] >= NIVEL_TRILHA; const preco = custoMelhoria(c.tipo, c.nv[n]); return el('button', { type: 'button', class: cheio ? 'trilha cheio' : podePagar(v().eu, preco) ? 'trilha' : 'trilha caro', disabled: cheio, onclick: () => ao.melhorar(c.id, n) }, el('i', {}, l.icone), el('b', {}, l.nome), el('small', {}, l.texto), el('span', { class: 'bolinhas' }, [0, 1, 2].map((k) => el('u', { class: k < c.nv[n] ? 'sim' : '' }))), cheio ? el('span', { class: 'custo' }, 'máximo') : custo(preco)); })),
      el('button', { type: 'button', class: 'demolir', onclick: () => { ao.demolir(c.id); P.escolher(-1); } }, '🧹 Demolir e pegar metade de volta')];
  }
  function folhaBandeira(b, i) {
    const n = mapa.regiao[i] - mapa.nexos;
    const d = b?.dono ?? 0;
    const texto = d === eu ? 'Mantenha gente por perto: se ela cair, o que você construiu aqui desaba.' : d ? `Fique no círculo para tomar (herói sozinho: ${BANDEIRA.inimiga + BANDEIRA.neutra} s; com tropa é mais rápido) ou derrube de longe.` : `Fique no círculo por ${BANDEIRA.neutra} segundos para tomar esta área.`;
    return [cabeca('🚩', `Bandeira ${n + 1}`, b?.disputa ? 'Em disputa!' : dono(d), d && CORES[d - 1]), el('p', {}, texto)];
  }
  function pintarFolha(forcar) {
    if (tile < 0 || comando) { folha.hidden = true; folhaTexto = ''; return; }
    const c = v().predios.get(tile);
    const bandeira = partida.tipoTile(tile) === 'mastro';
    const b = bandeira && v().bandeiras.get(mapa.regiao[tile] - mapa.nexos);
    const r = v().eu;
    // só remonta quando algo que aparece mudou, para o toque não cair num botão trocado
    const paga = ORDEM_CONSTRUCOES.map((k) => (podePagar(r, CONSTRUCOES[k].custo) ? 1 : 0)).join('') + (c?.nv ? [0, 1, 2].map((n) => (podePagar(r, custoMelhoria(c.tipo === 'nexo' ? 'torre' : c.tipo, c.nv[n])) ? 1 : 0)).join('') : '');
    const texto = JSON.stringify([tile, c, b && [b.dono, b.disputa], paga, partida.donoDoTile(tile)]);
    if (!forcar && texto === folhaTexto) return;
    folhaTexto = texto;
    const nova = folha.hidden;
    const rolou = folha.querySelector('.loja')?.scrollLeft ?? 0;
    folha.replaceChildren(...(c ? folhaPredio(c) : bandeira ? folhaBandeira(b, tile) : folhaVazia(tile)).filter(Boolean));
    folha.hidden = false;
    const loja = folha.querySelector('.loja');
    if (loja && !nova) loja.scrollLeft = rolou;
    if (c || bandeira) partida.selecionar(tile, c && c.tipo !== 'nexo' ? partida.alcance(c.tipo, c.nv) : null);
  }

  // ---- comando das tropas
  const quarteis = () => [...v().predios.values()].filter((c) => c.dono === eu && c.n !== undefined && c.pronto === 1);
  let comandoTexto = '';
  function pintarComando() {
    if (!comando) return;
    const q = quarteis();
    const texto = JSON.stringify([q.map((c) => [c.id, c.n, c.modo, c.nv]), [...comando.ids], comando.modo]);
    partida.marcarOrdens(q.filter((c) => comando.ids.has(c.id)).map((c) => ({ i: c.alvo, modo: c.modo })));
    if (texto === comandoTexto) return;
    comandoTexto = texto;
    const todos = q.length > 0 && q.every((c) => comando.ids.has(c.id));
    const modo = (id, rotulo) => el('button', { type: 'button', class: `secundario ${id === 'atacar' ? 'vermelho' : 'azul'} ${comando.modo === id ? 'ativo' : ''}`, onclick: () => { comando.modo = id; som.aviso('toque'); pintarComando(); } }, rotulo);
    barraComando.replaceChildren(
      el('p', {}, q.length ? (comando.ids.size ? (comando.modo === 'atacar' ? 'Toque no mapa: onde atacar?' : 'Toque no mapa: o que defender?') : 'Escolha pelo menos um quartel') : 'Você ainda não tem quartel. Construa um no seu terreno.'),
      q.length > 0 && el('div', { class: 'fichas' }, el('button', { type: 'button', class: todos ? 'ficha ativa' : 'ficha', onclick: () => { comando.ids = new Set(todos ? [] : q.map((c) => c.id)); som.aviso('toque'); pintarComando(); } }, 'Todos'), q.map((c) => el('button', { type: 'button', class: comando.ids.has(c.id) ? 'ficha ativa' : 'ficha', onclick: () => { if (!comando.ids.delete(c.id)) comando.ids.add(c.id); som.aviso('toque'); pintarComando(); } }, `${TROPAS[CONSTRUCOES[c.tipo].tropa].icone} ${c.n}/${maxTropas(c.tipo, c.nv)} ${c.modo === 'atacar' ? '⚔️' : '🛡️'}`))),
      el('div', { class: 'dupla tripla' }, q.length > 0 && modo('atacar', '⚔️ Atacar'), q.length > 0 && modo('defender', '🛡️ Defender'), el('button', { type: 'button', class: 'secundario', onclick: () => P.sairDoComando() }, '↩️ Herói')),
    );
  }

  // ---- primeiros passos
  const PASSOS = [
    [(q) => q.serraria, '🪓 Toque numa árvore do seu terreno e faça uma serraria'],
    [(q) => q.horta, '🥕 Toque num tile de terra e faça uma horta: tropa precisa comer'],
    [(q) => q.quartel, '🏰 Faça um quartel para treinar soldados'],
    [(q) => q.bandeira, '🚩 Ache uma bandeira e fique no círculo até tomar'],
    [(q) => q.ataque, '⚔️ Abra Tropas e mande atacar o rival'],
  ];
  let aprendeu = ler('aprendeu', false);
  function pintarMeta() {
    if (aprendeu) { meta.hidden = true; return; }
    const q = {};
    for (const c of v().predios.values()) if (c.dono === eu) { q[c.tipo] = true; if (c.modo === 'atacar') q.ataque = true; }
    for (const b of v().bandeiras.values()) if (b.dono === eu) q.bandeira = true;
    const k = PASSOS.findIndex(([feito]) => !feito(q));
    if (k < 0) { aprendeu = true; guardar('aprendeu', true); avisar('Agora é com você! Derrube o nexus rival', 'ouro', 4000); return; }
    const texto = PASSOS[k][1];
    if (meta.dataset.k !== String(k)) { meta.dataset.k = k; meta.replaceChildren(el('small', {}, `${k + 1} de ${PASSOS.length}`), t(texto), el('button', { type: 'button', 'aria-label': 'Dispensar dicas', onclick: () => { aprendeu = true; guardar('aprendeu', true); meta.hidden = true; } }, '✕')); }
    meta.hidden = !!comando || tile >= 0;
  }

  const etiquetas = new Map();
  function pintarNomes() {
    for (const h of partida.herois.values()) {
      let no = etiquetas.get(h.id);
      if (!no) { no = el('span', { class: 'nome', style: { '--cor': CORES[h.id - 1] } }, jogadores[h.id - 1].nome); etiquetas.set(h.id, no); nomes.append(no); }
      const p = h.visto && partida.naTela(h.x, 4.3, h.z);
      no.hidden = !p || p.atras;
      if (!no.hidden) no.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
    }
  }

  let ultima = 0;
  const P = {
    avisar, subir,
    get comando() { return comando; },
    get tile() { return tile; },
    escolher(i) { tile = i; partida.selecionar(i); if (i >= 0) som.aviso('abrir'); pintarFolha(true); },
    comandar(ids, modo) {
      const q = quarteis();
      comando = { ids: new Set(ids ?? q.map((c) => c.id)), modo: modo ?? 'atacar' };
      comandoTexto = '';
      tile = -1; partida.selecionar(-1); pintarFolha(true);
      visor.modoLivre(true);
      raiz.classList.add('comandando');
      barraComando.hidden = false;
      som.aviso('abrir');
      pintarComando();
    },
    sairDoComando() { if (!comando) return; comando = null; visor.modoLivre(false); raiz.classList.remove('comandando'); barraComando.hidden = true; partida.marcarOrdens([]); som.aviso('fechar'); },
    direcional(d) { direcional.hidden = !d; if (d) { direcional.style.transform = `translate(${d.x0}px, ${d.y0}px)`; direcional.firstChild.style.transform = `translate(${d.x - d.x0}px, ${d.y - d.y0}px)`; } },
    evento(e) {
      if (e.e === 'nao') { som.aviso('nao'); avisar(NAO[e.motivo] ?? 'Não deu', 'perigo', 1500); } else if (e.e === 'rendeu' || e.e === 'colheu') { subir(`+${e.n} ${RECURSOS[e.r].icone}`, e.x, e.z); som.aviso(e.e, 0.12); } else if (e.e === 'tomou') {
        if (e.dono === eu) { som.aviso('tomou'); avisar('🚩 Bandeira sua! O terreno em volta também', 'ouro'); } else avisar(`🚩 ${jogadores[e.dono - 1].nome} tomou uma bandeira`);
      } else if (e.e === 'perdeu') { if (e.dono === eu) { som.aviso('perdeu'); avisar('Você perdeu uma bandeira!', 'perigo', 3500); } } else if (e.e === 'alarme') { som.aviso('alarme'); avisar('💎 Seu nexus está sendo atacado!', 'perigo', 3500); } else if (e.e === 'eliminado') {
        if (e.dono === eu) avisar('Seu nexus caiu. Agora você assiste', 'perigo', 5000); else avisar(`${jogadores[e.dono - 1].nome} está fora do jogo`, 'ouro', 4000);
      } else if (e.e === 'nivel' && e.dono === eu) { som.aviso('nivel'); avisar(`Nível ${e.n}! Mais vida e mais dano`, 'ouro'); } else if (e.e === 'morte' && e.c === 'h' && e.dono === eu) som.aviso('morri'); else if (e.e === 'renasceu' && e.dono === eu) som.aviso('renasci'); else if (e.dono === eu && ['obra', 'pronto', 'melhorou'].includes(e.e)) som.aviso(e.e);
    },
    quadro(agora) {
      if (!v()) return;
      pintarNomes();
      const { eu: m, t: tt } = v();
      habs.forEach((h, n) => {
        const falta = m.rec[n];
        const total = heroi.habilidades[n].recarga;
        h.b.style.setProperty('--falta', falta / total);
        h.falta.textContent = falta > 0 ? Math.ceil(falta) : '';
        if ((falta <= 0) !== h.pronta) { h.pronta = falta <= 0; h.b.classList.toggle('gasta', !h.pronta); if (h.pronta) { h.b.classList.add('voltou'); setTimeout(() => h.b.classList.remove('voltou'), 400); } }
      });
      vida.style.transform = `scaleX(${m.vida / m.vidaMax})`;
      vida.parentElement.classList.toggle('critica', m.vida / m.vidaMax < 0.3);
      if (agora - ultima < 0.2) return;
      ultima = agora;
      vidaTexto.textContent = `${m.vida} / ${m.vidaMax}`;
      xp.style.transform = `scaleX(${m.nivel >= 10 ? 1 : m.xp / (45 * m.nivel)})`;
      nivel.textContent = m.nivel;
      for (const r of Object.keys(RECURSOS)) rec[r].textContent = m[r];
      pop.textContent = `${m.pop}/${TAMANHOS[mapa.tamanho].popMax}`;
      tempo.textContent = relogio(tt);
      morto.hidden = m.morto === 0;
      if (m.morto > 0) morto.replaceChildren(el('b', {}, Math.ceil(m.morto)), t('voltando para casa…'));
      if (m.morto < 0) morto.replaceChildren(t('👀 Assistindo. Use Tropas para voar pelo mapa'));
      pintarFolha(false);
      pintarComando();
      pintarMeta();
      minimapa.pintar(partida, eu, visor.foco);
    },
    fechar() { raiz.replaceChildren(); raiz.className = ''; },
  };
  raiz.className = 'jogando';
  return P;
}
