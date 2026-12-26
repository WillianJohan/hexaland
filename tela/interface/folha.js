// A folha do tile escolhido: o que dá para fazer ali. É montada quando o assunto muda; o resto (preço que falta, vida,
// obra andando) se atualiza no lugar, para o botão nunca trocar embaixo do dedo.
import { BANDEIRA, COISAS, CONSTRUCOES, ORDEM_CONSTRUCOES, RECURSOS, REGRAS, maxTropas, mesmoTime, podePagar } from '../../nucleo/dados.js';
import { botao, el, emDoisPassos, escrever, redondo } from './comum.js';
import { icone } from './icones.js';
import { miniatura } from './miniaturas.js';

const PARADOS = {
  praca: ['nexo', 'Praça do nexus', 'Aqui não se constrói.'],
  rochedo: ['rochedo', 'Paredão', 'Ninguém passa. Dê a volta.'],
  lago: ['agua', 'Lago', 'Não dá para passar nem construir.'],
};

export function criarFolha(raiz, { som, ler, guardar, sessao, partida, visor, linhaEvolucao, ao }) {
  const { eu, jogadores, mapa } = sessao;
  const cor = jogadores[eu - 1].cor;
  const amigo = (id) => mesmoTime(jogadores, id, eu);
  let tile = -1;
  let chave = '';
  let vivo = null; // atualiza a parte que muda
  let escolhida = '';
  let pressionada = false;
  let someEm = 0;
  const v = () => partida.vista;
  const meu = () => v().eu;

  raiz.addEventListener('pointerdown', () => { pressionada = true; });
  const soltou = () => setTimeout(() => { pressionada = false; }, 0);
  addEventListener('pointerup', soltou);
  addEventListener('pointercancel', soltou);

  const tremer = (no) => { no.classList.remove('treme'); void no.offsetWidth; no.classList.add('treme'); som.aviso('nao'); };
  const falta = (custo) => Object.keys(RECURSOS).map((r) => [r, Math.ceil((custo[r] ?? 0) - meu()[r])]).filter(([, n]) => n > 0);
  function preco(custo) {
    const partes = Object.keys(RECURSOS).filter((r) => custo[r]).map((r) => [r, el('span', {}, icone(r, 14), String(custo[r]))]);
    const no = el('span', { class: 'preco' }, partes.map(([, p]) => p));
    no.conferir = () => { for (const [r, p] of partes) p.classList.toggle('caro', meu()[r] < custo[r]); };
    return no;
  }
  const linha = (desenho, nome, frase, ...resto) => el('div', { class: 'linha-a' }, el('span', { class: 'quadrinho' }, desenho), el('div', { class: 'dizeres' }, el('b', {}, nome), el('small', {}, frase)), ...resto);
  const barra = (classe) => { const i = el('i'); const no = el('div', { class: `barra ${classe}` }, i); no.medir = (k) => { i.style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; }; return no; };

  // ---- construir
  function loja(i, tipo) {
    const lista = ORDEM_CONSTRUCOES.filter((k) => CONSTRUCOES[k].em.includes(tipo) && (k !== 'nexo' || v().t < REGRAS.horaFinal && ![...v().predios.values()].some((p) => p.tipo === 'nexo' && mapa.regiao[p.i] === mapa.regiao[i])));
    if (!lista.includes(escolhida)) { const ultima = ler('ultimaObra', ''); escolhida = lista.includes(ultima) && podePagar(meu(), CONSTRUCOES[ultima].custo) ? ultima : lista[0]; }
    const quadrinho = el('span', { class: 'quadrinho' });
    const nome = el('b');
    const frase = el('small');
    const fazer = botao('mata', () => construir(), '');
    const cartoes = new Map(lista.length < 2 ? [] : lista.map((k) => {
      const f = CONSTRUCOES[k];
      const p = preco(f.custo);
      const b = el('button', { type: 'button', class: k === 'nexo' ? 'cartao obra larga' : 'cartao obra', title: f.nome, 'aria-label': f.nome, onclick: () => { if (escolhida === k) { construir(); return; } escolhida = k; som.aviso('toque'); mudar(); } }, miniatura(k, cor, 40), el('b', {}, f.curto ?? f.nome), p, k === 'horta' && tipo === 'terra' && el('em', {}, 'x1,8'));
      b.preco = p;
      return [k, b];
    }));
    let mostrado = '';
    function construir() {
      if (meu().morto || falta(CONSTRUCOES[escolhida].custo).length) { tremer(cartoes.get(escolhida) ?? fazer); return; }
      guardar('ultimaObra', escolhida);
      ao.construir(escolhida, i);
    }
    function mudar() {
      const f = CONSTRUCOES[escolhida];
      quadrinho.replaceChildren(miniatura(escolhida, cor, 44));
      nome.textContent = f.nome;
      frase.textContent = cartoes.size ? f.texto : `${f.texto.split('. ')[0]}. Ou bata nela para colher já.`;
      for (const [k, b] of cartoes) b.setAttribute('aria-pressed', k === escolhida);
      partida.selecionar(i, partida.alcance(escolhida));
      mostrado = '';
      atualizar();
    }
    function atualizar() {
      for (const b of cartoes.values()) b.preco.conferir();
      const f = CONSTRUCOES[escolhida];
      const [quanto] = falta(f.custo);
      const estado = meu().morto > 0 ? `m${Math.ceil(meu().morto)}` : quanto ? `f${quanto}` : `ok${escolhida}`;
      if (estado === mostrado) return;
      mostrado = estado;
      fazer.setAttribute('aria-disabled', estado[0] !== 'o');
      if (estado[0] === 'm') fazer.replaceChildren(`Volta em ${Math.ceil(meu().morto)} s`);
      else if (quanto) fazer.replaceChildren(`Faltam ${quanto[1]}`, icone(quanto[0], 20));
      else if (cartoes.size) fazer.replaceChildren('Construir');
      else { const p = preco(f.custo); fazer.replaceChildren('Construir', p); }
    }
    vivo = atualizar;
    mudar();
    return [el('div', { class: 'linha-a' }, quadrinho, el('div', { class: 'dizeres' }, nome, frase), fazer), cartoes.size > 0 && el('div', { class: 'grade' }, [...cartoes.values()])];
  }

  function folhaVazia(i) {
    const tipo = partida.tipoTile(i);
    const coisa = v().coisas.get(i);
    if (coisa) return [linha(miniatura(coisa.tipo, cor, 44), COISAS[coisa.tipo].nome, COISAS[coisa.tipo].texto)];
    if (PARADOS[tipo]) { someEm = 2.5; const [m, nome, frase] = PARADOS[tipo]; return [linha(miniatura(m, cor, 44), nome, frase)]; }
    if (partida.donoDoTile(i) === eu) return loja(i, tipo);
    const r = mapa.regiao[i];
    if (r < 0) { someEm = 2.5; return [linha(icone('bandeira', 34), 'Terra de ninguém', 'Longe de qualquer bandeira: aqui não se constrói.')]; }
    const d = partida.donoDoTile(i);
    const base = mapa.bases[r];
    const f = linha(icone(r < mapa.nexos ? 'nexo' : 'bandeira', 34), d ? `Terreno de ${jogadores[d - 1].nome}` : 'Terreno livre', r < mapa.nexos && !d ? `A casa de ${jogadores[r].nome} caiu.` : amigo(d) ? 'É do seu time: aqui você se cura, mas só constrói no que é seu.' : r < mapa.nexos ? 'É a casa de um rival.' : 'Tome a bandeira desta área para construir aqui.', botao('noite', () => ao.espiar(mapa.grade.X[base], mapa.grade.Z[base]), icone('ver', 22), 'Mostrar'));
    if (d) f.style.setProperty('--dono', jogadores[d - 1].cor);
    return [f];
  }

  // ---- o que já está de pé
  function deOutro(c) {
    const vida = barra(amigo(c.dono) ? 'vida' : 'vida rival');
    const texto = el('small');
    vivo = (p) => { vida.medir(p.vida); escrever(texto, v().visivel[p.i] ? `Vida ${Math.round(p.vida * 100)}%` : 'Última notícia'); };
    const nome = c.tipo === 'nexo' ? `Nexus de ${jogadores[c.dono - 1].nome}` : CONSTRUCOES[c.tipo].nome;
    if (amigo(c.dono)) return [linha(miniatura(c.tipo, jogadores[c.dono - 1].cor, 44), nome, c.tipo === 'nexo' ? 'É do seu time. Perto dele você se cura.' : `De ${jogadores[c.dono - 1].nome}, do seu time.`), el('div', { class: 'medida' }, vida, texto)];
    return [linha(miniatura(c.tipo, jogadores[c.dono - 1].cor, 44), nome, c.tipo === 'nexo' ? 'O rival só sai do jogo quando o último nexus dele cai.' : `De ${jogadores[c.dono - 1].nome}.`, botao('coral', () => ao.atacar(c.i), icone('atacar', 24), 'Atacar')), el('div', { class: 'medida' }, vida, texto)];
  }
  function meuNexo() {
    const vida = barra('vida');
    const texto = el('small');
    vivo = (p) => { vida.medir(p.vida); escrever(texto, `Vida ${Math.round(p.vida * 100)}%`); };
    const outros = [...v().predios.values()].filter((p) => p.dono === eu && p.tipo === 'nexo' && p.pronto === 1).length > 1;
    return [linha(miniatura('nexo', cor, 44), 'Seu nexus', outros ? 'Perto dele você se cura. Enquanto um estiver de pé, você joga.' : 'Se ele cair, acabou. Perto dele você se cura.', botao('mata', () => ao.evoluir('nexo'), icone('evoluir', 22), 'Evoluir')), el('div', { class: 'medida' }, vida, texto)];
  }
  function emObra(c) {
    const f = CONSTRUCOES[c.tipo];
    const anda = barra('obra');
    const texto = el('small');
    vivo = (p) => { anda.medir(p.pronto); escrever(texto, `Fica pronta em ${Math.ceil((1 - p.pronto) * f.obra)} s`); };
    return [linha(miniatura(c.tipo, cor, 44), f.nome, 'Em obra', c.tipo !== 'nexo' && demolir(c)), el('div', { class: 'medida' }, anda, texto)];
  }
  function caindo(c) {
    const base = mapa.bases[mapa.regiao[c.i]];
    const vida = barra('vida rival');
    const texto = el('small');
    vivo = (p) => { vida.medir(p.vida); escrever(texto, `Cai em ${Math.ceil(p.vida / REGRAS.ruina)} s`); };
    raiz.classList.add('perigo');
    return [linha(miniatura(c.tipo, cor, 44), CONSTRUCOES[c.tipo].nome, 'Desabando! Retome a bandeira para salvar.', botao('noite', () => ao.espiar(mapa.grade.X[base], mapa.grade.Z[base]), icone('ver', 22), 'Mostrar')), el('div', { class: 'medida' }, vida, texto)];
  }
  function demolir(c) {
    const b = el('button', { type: 'button', class: 'redondo demolir', 'aria-label': 'Demolir' }, icone('demolir', 24));
    const volta = () => { const { custo } = CONSTRUCOES[c.tipo]; const vida = v().predios.get(c.i)?.vida ?? 1; return Object.keys(custo).reduce((s, r) => s + Math.round(custo[r] * REGRAS.devolve * vida), 0); };
    return emDoisPassos(b, () => `Demolir? +${volta()}`, () => ao.demolir(c.id), () => som.aviso('toque'));
  }
  function minha(c) {
    const f = CONSTRUCOES[c.tipo];
    const estado = el('small');
    const evolui = linhaEvolucao(c.tipo, { solta: true });
    vivo = (q) => {
      evolui.atualizar();
      escrever(estado, f.familia === 'quartel' ? (q.fome ? 'Sem comida! Faça uma horta.' : `${q.n} de ${maxTropas(q.tipo, q.nv)} · ${q.modo === 'atacar' ? 'atacando' : 'defendendo'}`) : `Vida ${Math.round(q.vida * 100)}%`);
      estado.classList.toggle('caro', !!q.fome);
    };
    const cabeca = linha(miniatura(c.tipo, cor, 44), f.nome, '', demolir(c));
    cabeca.querySelector('.dizeres small').replaceWith(estado);
    return [cabeca, evolui,
      f.familia === 'quartel' && el('div', { class: 'duas' }, botao('coral', () => ao.comandar([c.id], 'atacar'), miniatura(f.tropa, cor, 30), 'Atacar'), botao('mar', () => ao.comandar([c.id], 'defender'), icone('defender', 22), 'Defender'))];
  }
  function folhaBandeira(i) {
    const n = mapa.regiao[i] - mapa.nexos;
    const posse = barra('posse');
    const texto = el('small');
    const nome = el('b');
    const frase = el('small');
    const f = linha(icone('bandeira', 34), '', '');
    f.querySelector('.dizeres').replaceChildren(nome, frase);
    vivo = () => {
      const b = v().bandeiras.get(n);
      const d = b?.dono ?? 0;
      const tomando = amigo(b?.tomando ?? 0);
      const guarda = v().t <= REGRAS.horaFinal && d && !amigo(d) && [...v().predios.values()].some((p) => p.tipo === 'nexo' && mesmoTime(jogadores, p.dono, d) && p.pronto === 1 && mapa.regiao[p.i] === mapa.regiao[i]);
      const resta = d && !amigo(d) ? (b.posse * BANDEIRA.inimiga) + BANDEIRA.neutra : (1 - (tomando ? b.posse : 0)) * BANDEIRA.neutra;
      f.style.setProperty('--dono', d ? jogadores[d - 1].cor : '#ffffff');
      posse.style.setProperty('--cor', jogadores[(d || b?.tomando || eu) - 1].cor);
      posse.medir(b?.posse ?? 0);
      posse.classList.toggle('disputa', !!b?.disputa);
      escrever(nome, d === eu ? 'Bandeira sua' : d ? `Bandeira de ${jogadores[d - 1].nome}` : 'Bandeira livre');
      escrever(frase, guarda ? 'Tem um nexus aqui. Derrube o nexus primeiro.' : d === eu ? 'Se ela cair, o que você fez aqui desaba.' : amigo(d) ? 'É do seu time. Fique por perto para segurar.' : 'Fique no círculo para tomar. Com tropa junto é mais rápido.');
      escrever(texto, b?.disputa ? 'Em disputa!' : amigo(d) ? `${Math.round(b.posse * 100)}% firme` : `${Math.ceil(resta)} s no círculo`);
    };
    return [f, el('div', { class: 'medida' }, posse, texto)];
  }

  function montar(i, c) {
    raiz.classList.remove('perigo');
    vivo = null;
    someEm = 0;
    if (!c) return partida.tipoTile(i) === 'mastro' ? folhaBandeira(i) : folhaVazia(i);
    if (c.dono !== eu) return deOutro(c);
    if (c.tipo === 'nexo' && c.pronto === 1 && !c.ruindo) return meuNexo();
    if (c.ruindo) return caindo(c);
    return c.pronto < 1 ? emObra(c) : minha(c);
  }

  // o tile escolhido não pode ficar embaixo da folha
  function mostrarTile() {
    const { grade } = mapa;
    const p = partida.naTela(grade.X[tile], partida.altura(grade.X[tile], grade.Z[tile]) + 1, grade.Z[tile]);
    const k = visor.porPixel(innerHeight);
    const caixa = raiz.getBoundingClientRect();
    const x = p.x + visor.desvio.x / k;
    const y = p.y + (visor.desvio.z * 0.8) / k;
    if (caixa.width > innerWidth * 0.7) visor.desviar(0, Math.max(0, (y - (caixa.top - 104)) * k) / 0.8);
    else visor.desviar(Math.min(0, (x - (caixa.right + 90)) * k), 0);
  }

  function pintar() {
    if (tile < 0) return;
    const c = v().predios.get(tile);
    const nova = JSON.stringify([tile, c && [c.id, c.pronto < 1, !!c.ruindo, c.nv], partida.donoDoTile(tile), v().coisas.has(tile)]);
    if (nova !== chave) {
      if (pressionada && chave) return;
      chave = nova;
      if (!c || c.dono !== eu) partida.selecionar(tile);
      const nos = montar(tile, c).filter(Boolean);
      if (c) partida.selecionar(tile, c.tipo !== 'nexo' ? partida.alcance(c.tipo, c.nv) : null);
      raiz.replaceChildren(...nos, redondo('fechar', 'Fechar', () => { som.aviso('fechar'); ao.fechar(); }, 'fecha'));
    }
    vivo?.(c);
  }

  return {
    get tile() { return tile; },
    // o que aparece em pé no mapa antes de existir
    projeto: () => (tile >= 0 && raiz.querySelector('.botao.mata') ? escolhida : ''),
    abrir(i, obra) {
      const estava = tile >= 0;
      tile = i;
      chave = '';
      escolhida = obra ?? '';
      if (i < 0) { raiz.hidden = true; raiz.replaceChildren(); partida.selecionar(-1); visor.desviar(); return; }
      raiz.hidden = false;
      raiz.classList.toggle('parada', estava);
      pintar();
      mostrarTile();
    },
    atualizar(dt) {
      if (tile < 0) return;
      if (someEm > 0 && (someEm -= dt) <= 0) { ao.fechar(); return; }
      pintar();
    },
    desfazer() { removeEventListener('pointerup', soltou); removeEventListener('pointercancel', soltou); },
  };
}
