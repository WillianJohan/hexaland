// As telas fora da partida: entrada, ajuste, amigos, sala, ajuda, pausa e fim. A tela é montada uma vez; depois só muda o
// que mudou, para nada pular embaixo do dedo.
import { CORES, DIFICULDADES, HEROIS, TAMANHOS, TIMES, heroiPorId, mesmoTime, temTimes } from '../../nucleo/dados.js';
import { botao, el, emDoisPassos, escrever, girando, redondo, relogio, segmento } from './comum.js';
import { icone, mapinha } from './icones.js';
import { miniatura } from './miniaturas.js';

const HEXAS = { pequeno: 7, medio: 13, grande: 19 };
const MODOS = [['todos', 'Cada um por si'], ['times', 'Times']];
const contra = (tamanho) => { const n = TAMANHOS[tamanho].vagas / 2; return `${n}x${n}`; };
const LETRAS = 5; // do código da sala
const limpar = (texto) => (texto.match(/[?&]sala=([a-z0-9]+)/i)?.[1] ?? texto).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LETRAS);
const DICAS = ['O baú dourado aparece no mapa de todo mundo. Corra!', 'De cima do morro seu golpe dói mais.', 'Na moita ninguém te vê, a não ser de perto.', 'Horta na terra rende quase o dobro.', 'Barril perto do rival? Acerte o barril.', 'Arraste o botão da habilidade para mirar.', 'Perdeu a bandeira? O que você fez ali desaba.'];
const PAGINAS = [
  ['Andar e bater', 'Arraste o dedo para andar. O herói bate sozinho em quem está perto.', (cor) => [miniatura('espada', cor, 150, { corpo: true }), icone('toque', 56)]],
  ['Construir', 'Toque num pedaço do seu terreno e escolha o que fazer ali.', (cor) => [miniatura('serraria', cor, 110), miniatura('quartel', cor, 130), miniatura('torre', cor, 120)]],
  ['Comida', 'Toda tropa come ao nascer. Sem horta, o quartel para.', (cor) => [miniatura('horta', cor, 130), icone('direita', 34), miniatura('soldado', cor, 100)]],
  ['Bandeiras', 'Fique no círculo até encher. O terreno em volta vira seu.', (cor) => [miniatura('mastro', cor, 150)]],
  ['Tropas', 'No botão Tropas você escolhe onde elas atacam ou defendem.', (cor) => [miniatura('soldado', cor, 96), miniatura('arqueiro', cor, 96), icone('atacar', 60)]],
  ['Evoluir', 'Gaste recursos no botão Evoluir. Uma torre evolui, todas iguais a ela evoluem.', (cor) => [miniatura('torre', cor, 96), icone('evoluir', 60), miniatura('torre', cor, 130)]],
  ['Mais nexus', 'Tomou uma bandeira? Erga outro nexus ali. Você só sai quando o último cair.', (cor) => [miniatura('nexo', cor, 150)]],
  ['Times', 'No modo Times, aliado não se machuca, vocês veem o mapa juntos e o time vence junto.', (cor) => [miniatura('espada', cor, 110, { corpo: true }), miniatura('arco', TIMES[0].cores[1], 110, { corpo: true })]],
  ['Achados', 'Quebre caixotes, abra baús e use moitas e morros a seu favor.', (cor) => [miniatura('caixote', cor, 90), miniatura('bau', cor, 130), miniatura('moita', cor, 90)]],
];

export function criarTelas(raiz, { som, ler, guardar, ao }) {
  let sala = null; // { s, pintar }
  let entrada = null; // { carregar, erro }
  let link = '';
  let rascunho = '';
  let aoVoltar = null; // o que o Esc faz
  const toque = (fn) => (...a) => { som.aviso('toque'); fn(...a); };
  const mostrar = (classe, ...nos) => { sala = entrada = aoVoltar = null; raiz.className = classe; raiz.replaceChildren(...nos.filter(Boolean)); };
  const meuHeroi = () => heroiPorId(ler('heroi', 'espada')) ?? HEROIS[0];
  const corDoHeroi = (h) => CORES[HEROIS.indexOf(h)];
  // times só cabem em mapa de 4 vagas para cima
  const ajuste = () => { const modo = ler('jogo', 'todos'); const tamanho = ler('tamanho', 'pequeno'); return { modo, tamanho: modo === 'times' && TAMANHOS[tamanho].vagas < 4 ? 'medio' : tamanho, dificuldade: ler('dificuldade', 'facil') }; };

  // uma folha por cima da tela; tocar fora fecha
  function folha(classe, titulo, fechar, ...dentro) {
    const sair = () => { fundo.classList.add('sai'); som.aviso('fechar'); setTimeout(() => fundo.remove(), 120); fechar?.(); };
    const fundo = el('div', { class: 'fundo', onclick: (e) => { if (e.target === fundo) sair(); } }, el('section', { class: `folha-menu ${classe}`, role: 'dialog', 'aria-label': titulo }, el('header', {}, el('h2', {}, titulo), redondo('fechar', 'Fechar', sair)), ...dentro));
    fundo.sair = sair;
    raiz.append(fundo);
    som.aviso('abrir');
    return fundo;
  }

  function botaoSom() {
    const desenho = () => icone(som.ligado.musica || som.ligado.efeitos ? 'som' : 'mudo', 24);
    const b = redondo('som', 'Som', () => { som.alternar(); b.replaceChildren(desenho()); });
    b.replaceChildren(desenho());
    return b;
  }

  // ---- como joga
  function deslizar(no, fn) {
    let x0 = null;
    no.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    no.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) fn(e.clientX < x0 ? 1 : -1); x0 = null; });
    no.addEventListener('pointercancel', () => { x0 = null; });
  }
  function ajuda() {
    let k = 0;
    const cor = corDoHeroi(meuHeroi());
    const cena = el('div', { class: 'cena' });
    const titulo = el('h3');
    const texto = el('p');
    const pontos = el('div', { class: 'pontos' }, PAGINAS.map(() => el('i')));
    const proximo = botao('sol', toque(() => { if (k === PAGINAS.length - 1) f.sair(); else ir(k + 1); }));
    const antes = redondo('esquerda', 'Anterior', toque(() => ir(k - 1)));
    const ir = (n) => {
      k = Math.max(0, Math.min(PAGINAS.length - 1, n));
      const [t, d, fazer] = PAGINAS[k];
      titulo.textContent = t; texto.textContent = d;
      cena.replaceChildren(...fazer(cor));
      [...pontos.children].forEach((p, i) => p.classList.toggle('sim', i === k));
      proximo.textContent = k === PAGINAS.length - 1 ? 'Entendi' : 'Próximo';
      antes.disabled = k === 0;
    };
    const f = folha('ajuda', 'Como joga', null, el('div', { class: 'pagina' }, cena, titulo, texto), pontos, el('footer', {}, antes, proximo));
    deslizar(f.querySelector('.pagina'), (d) => ir(k + d));
    ir(0);
  }

  // ---- entrada
  function ajustar(aoMudar) {
    const frase = el('p', { class: 'apoio' });
    const mapas = el('div', { class: 'mapas' }, Object.entries(TAMANHOS).map(([id, t]) => el('button', { type: 'button', class: 'cartao', 'data-id': id, onclick: toque(() => { guardar('tamanho', id); pintar(); }) }, mapinha(HEXAS[id]), el('b', {}, t.nome), el('small', {}, `${t.vagas} jogadores`))));
    const modos = segmento(MODOS, ajuste().modo, toque((id) => { guardar('jogo', id); pintar(); }), 'Modo de jogo');
    const rivais = segmento(Object.entries(DIFICULDADES).map(([id, d]) => [id, d.nome]), ajuste().dificuldade, toque((id) => { guardar('dificuldade', id); pintar(); }), 'Força dos rivais');
    const pintar = () => {
      const { modo, tamanho, dificuldade } = ajuste();
      const times = modo === 'times';
      for (const b of mapas.children) {
        b.setAttribute('aria-pressed', b.dataset.id === tamanho);
        b.disabled = times && TAMANHOS[b.dataset.id].vagas < 4;
        escrever(b.lastChild, times && !b.disabled ? contra(b.dataset.id) : `${TAMANHOS[b.dataset.id].vagas} jogadores`);
      }
      modos.marcar(modo);
      rivais.marcar(dificuldade);
      const n = TAMANHOS[tamanho].vagas - 1;
      frase.textContent = times ? `Você e ${n > 3 ? '2 aliados' : '1 aliado'} contra ${(n + 1) / 2} rivais.` : n > 1 ? `${n} rivais, cada um por si.` : 'Você contra 1 rival.';
      aoMudar();
    };
    const f = folha('ajuste', 'Sua partida', null, modos, el('div', { class: 'lados' }, mapas, el('div', {}, rivais, frase)), botao('sol grande', toque(() => { f.remove(); jogar(); }), icone('continuar', 26), 'Jogar'));
    pintar();
  }

  function comAmigos() {
    const casas = Array.from({ length: LETRAS }, () => el('i'));
    const campo = el('input', { type: 'text', value: rascunho, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, 'aria-label': 'Código da sala', oninput: () => { rascunho = campo.value = limpar(campo.value); pintar(); if (rascunho.length === LETRAS) ir(); }, onfocus: () => pintar(), onblur: () => pintar() });
    const pintar = () => casas.forEach((c, k) => { c.textContent = campo.value[k] ?? ''; c.classList.toggle('aqui', document.activeElement === campo && k === Math.min(LETRAS - 1, campo.value.length)); });
    const ir = () => { if (campo.value.length < LETRAS) { campo.focus(); som.aviso('nao'); return; } campo.blur(); f.remove(); solta(); entrar(campo.value); };
    const vv = globalThis.visualViewport;
    const subir = () => f.style.setProperty('--teclado', `${Math.max(0, innerHeight - vv.height - vv.offsetTop)}px`);
    const solta = () => { vv?.removeEventListener('resize', subir); vv?.removeEventListener('scroll', subir); };
    const criar = toque(() => { f.remove(); solta(); entrada.carregar('Abrindo a sala'); ao.criar({ ...ajuste(), bots: ler('bots', true), emRede: true }); });
    const f = folha('amigos', 'Com amigos', solta,
      el('div', { class: 'lados' },
        botao('sol grande', criar, icone('amigos', 28), 'Criar sala'),
        el('div', {}, el('p', { class: 'apoio' }, 'Ou entre com o código que te mandaram'), el('form', { class: 'codigo', onsubmit: (e) => { e.preventDefault(); ir(); } }, el('label', { class: 'casas' }, casas, campo), el('button', { class: 'botao mar' }, 'Entrar')))));
    vv?.addEventListener('resize', subir); vv?.addEventListener('scroll', subir);
    pintar();
  }

  const jogar = () => { entrada.carregar('Montando o mapa'); ao.criar({ ...ajuste(), bots: true, emRede: false }); };
  const entrar = (codigo) => { entrada.carregar(`Entrando na sala ${codigo}`, true); ao.entrar(codigo); };

  function telaEntrada({ aviso = '', codigo = '' } = {}) {
    if (codigo) link = codigo;
    const nome = el('input', { type: 'text', maxLength: 14, placeholder: 'Seu nome', value: ler('nome', ''), autocomplete: 'off', enterKeyHint: 'done', 'aria-label': 'Seu nome', oninput: () => guardar('nome', nome.value.trim()), onkeydown: (e) => { if (e.key === 'Enter') nome.blur(); } });
    const retrato = el('span', { class: 'retrato' });
    const quem = el('div', { class: 'quem' }, el('b'), el('small'));
    const pontos = el('div', { class: 'pontos' }, HEROIS.map(() => el('i')));
    const poderes = el('div', { class: 'poderes' });
    const balao = el('div', { class: 'balao', hidden: true });
    const acoes = el('div', { class: 'acoes' });
    const erro = el('div', { class: 'erro', hidden: true, role: 'alert' });
    const configuracao = el('span');
    const pintarAjuste = () => { const a = ajuste(); configuracao.textContent = `${a.modo === 'times' ? contra(a.tamanho) : TAMANHOS[a.tamanho].nome} · ${DIFICULDADES[a.dificuldade].nome}`; };

    function explicar(e, a) {
      som.aviso('toque');
      const mesmo = !balao.hidden && balao.dataset.id === a.id;
      balao.hidden = mesmo;
      balao.dataset.id = a.id;
      balao.replaceChildren(el('b', {}, a.nome), el('span', {}, a.texto), el('small', {}, `Volta em ${a.recarga} s`));
      e.stopPropagation();
    }
    function pintar() {
      const h = meuHeroi();
      retrato.replaceChildren(miniatura(h.id, corDoHeroi(h), 36));
      quem.children[0].textContent = h.nome;
      quem.children[1].textContent = h.titulo;
      [...pontos.children].forEach((p, k) => p.classList.toggle('sim', HEROIS[k] === h));
      balao.hidden = true;
      poderes.replaceChildren(...h.habilidades.map((a) => el('button', { type: 'button', class: 'cartao', onclick: (e) => explicar(e, a) }, icone(a.id, 34), el('small', {}, a.nome))));
    }
    const trocar = (d) => { const h = HEROIS[(HEROIS.indexOf(meuHeroi()) + d + HEROIS.length) % HEROIS.length]; som.aviso('toque'); guardar('heroi', h.id); ao.heroi(h.id); pintar(); };

    function normal(repetir) {
      quadro.classList.remove('ocupada');
      const principal = link
        ? botao('mar grande', toque(() => entrar(link)), icone('amigos', 28), repetir ? 'Tentar de novo' : `Entrar na sala ${link}`)
        : botao('sol grande jogar', toque(jogar), icone('continuar', 28), 'Jogar');
      const sozinho = () => { link = ''; history.replaceState(null, '', location.pathname); erro.hidden = true; normal(); };
      acoes.replaceChildren(principal, link
        ? botao('noite', toque(sozinho), 'Jogar sozinho')
        : el('div', { class: 'dupla' }, botao('noite', toque(comAmigos), icone('amigos', 24), 'Com amigos'), botao('noite', toque(() => ajustar(pintarAjuste)), icone('ajustes', 22), configuracao)));
    }
    const palco = el('div', { class: 'palco' }, redondo('esquerda', 'Herói anterior', () => trocar(-1), 'seta'), redondo('direita', 'Próximo herói', () => trocar(1), 'seta'));
    const quadro = el('div', { class: 'entrada', onclick: () => { balao.hidden = true; } },
      el('div', { class: 'alto' }, el('label', { class: 'ficha' }, retrato, nome, icone('editar', 20)), el('div', { class: 'par' }, redondo('ajuda', 'Como joga', ajuda), botaoSom())),
      el('h1', { class: 'titulo' }, 'Hexaland'), palco,
      el('div', { class: 'base' }, el('div', { class: 'linha-heroi' }, quem, pontos), erro, el('div', { class: 'caixa-poderes' }, balao, poderes), acoes));
    deslizar(palco, trocar);
    mostrar('na-entrada', quadro);
    pintar(); pintarAjuste(); normal(!!aviso);
    entrada = {
      carregar(texto, cancela) {
        erro.hidden = true;
        quadro.classList.add('ocupada');
        acoes.replaceChildren(el('button', { type: 'button', class: 'botao sol grande', disabled: true, 'aria-label': texto }, girando(), texto), cancela ? botao('noite', toque(() => { ao.desistir(); normal(); }), 'Cancelar') : el('span', { class: 'vao' }));
      },
      erro(texto) { erro.replaceChildren(icone('alerta', 24), el('span', {}, texto)); erro.hidden = false; som.aviso('nao'); normal(true); },
    };
    if (aviso) entrada.erro(aviso);
  }

  // ---- sala
  function telaSala(s) {
    if (sala?.s === s) { sala.pintar(); return; }
    link = rascunho = '';
    if (location.search) history.replaceState(null, '', location.pathname);
    const endereco = `${location.origin}${location.pathname}?sala=${s.codigo}`;
    const rotulo = el('span', {}, 'Convidar');
    const dizer = (t) => { rotulo.textContent = t; setTimeout(() => { rotulo.textContent = 'Convidar'; }, 2200); };
    const mandar = async () => {
      som.aviso('toque');
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Hexaland', text: 'Bora jogar Hexaland?', url: endereco });
        else { await navigator.clipboard.writeText(endereco); dizer('Link copiado'); }
      } catch (e) { if (e?.name !== 'AbortError') dizer('Mande o código'); }
    };
    const convidar = botao('sol', mandar, icone('convidar', 22), rotulo);
    const dica = el('small', {}, 'Código da sala');
    const copiar = async () => {
      som.aviso('toque');
      try { await navigator.clipboard.writeText(s.codigo); dica.textContent = 'Copiado!'; setTimeout(() => { dica.textContent = 'Código da sala'; }, 1600); } catch { /* sem permissão de copiar: o código está na tela */ }
    };
    const codigo = el('button', { type: 'button', class: 'letras', 'aria-label': `Código ${s.codigo}, toque para copiar`, onclick: copiar }, dica, el('b', {}, s.codigo));
    const vagas = el('ul', { class: 'vagas' });
    const placa = el('div', { class: 'placa' }, TIMES.map((t) => el('b', { style: { '--cor': t.cores[0] } }, t.nome)));
    const antes = []; // o que cada vaga mostrava
    const escolherHeroi = (id) => { guardar('heroi', id); s.configurar({ heroi: id }); ao.heroi(id); pintar(); };
    const retratos = el('div', { class: 'herois' }, HEROIS.map((h) => el('button', { type: 'button', class: 'cartao', 'data-id': h.id, 'aria-label': h.nome, onclick: toque(() => escolherHeroi(h.id)) }, miniatura(h.id, corDoHeroi(h), 52), el('small', {}, h.nome))));
    const modo = s.anfitriao && segmento(MODOS, s.modo, toque((v) => { guardar('jogo', v); s.configurar({ modo: v }); }), 'Modo de jogo');
    const mapa = s.anfitriao && segmento(Object.entries(TAMANHOS).map(([id, t]) => [id, `${t.nome} ${t.vagas}`]), s.tamanho, toque((v) => { guardar('tamanho', v); s.configurar({ tamanho: v }); }), 'Tamanho do mapa');
    const mudarBots = (v) => { guardar('bots', v !== 'sem'); if (v !== 'sem') guardar('dificuldade', v); s.configurar(v === 'sem' ? { bots: false } : { bots: true, dificuldade: v }); };
    const bots = s.anfitriao && segmento([['sem', 'Sem bots'], ...Object.entries(DIFICULDADES).map(([id, d]) => [id, d.nome])], '', toque(mudarBots), 'Bots nas vagas livres');
    const resumo = el('p', { class: 'apoio' });
    const espera = el('p', { class: 'espera' });
    const comecar = botao('sol grande', toque(() => { comecar.disabled = true; comecar.replaceChildren(girando(), 'Montando o mapa'); ao.comecar(); }), icone('bandeira', 28), 'Começar');
    const sair = el('button', { type: 'button', class: 'redondo', 'aria-label': 'Sair da sala' }, icone('sair', 24));
    const deixar = () => { som.aviso('fechar'); ao.sair(); };
    emDoisPassos(sair, 'Sair?', deixar, () => { if (s.lista.length < 2) deixar(); });

    // os lugares na ordem da tela: nos times, a coluna da esquerda é um time e a da direita é o outro
    function lugares() {
      const minha = s.anfitriao ? 0 : s.naSala;
      const gente = s.lista.map((p, n) => ({ ...p, n, eu: n === minha }));
      if (s.modo !== 'times') return Array.from({ length: s.vagas }, (_, k) => ({ p: gente[k], cor: CORES[k] }));
      const meu = gente[minha]?.time;
      const lados = [1, 2].map((t) => gente.filter((p) => p.time === t));
      const cheio = (t) => lados[t - 1].length >= s.vagas / 2;
      return Array.from({ length: s.vagas }, (_, k) => {
        const time = (k % 2) + 1;
        const p = lados[time - 1][k >> 1];
        const troca = p ? (s.anfitriao || (p.eu && !cheio(3 - time)) ? p.n : undefined) : time !== meu ? minha : undefined;
        return { p, cor: TIMES[time - 1].cores[k >> 1], troca };
      });
    }
    function fazerVaga({ p, cor, troca }, chegou) {
      const comBot = s.bots || s.modo === 'times';
      const muda = troca !== undefined;
      const h = p && heroiPorId(p.heroi);
      const dentro = p
        ? [el('span', { class: 'retrato' }, miniatura(p.heroi, cor, 44)), el('div', {}, el('b', {}, p.nome), el('small', { class: p.eu ? 'eu' : '' }, p.perdido ? 'Caiu…' : p.eu ? `Você · ${h.nome}` : h.nome)), muda ? icone('trocar', 22) : p.dono && icone('coroa', 22)]
        : [el('span', { class: 'retrato' }, comBot && icone('robo', 26)), el('div', {}, el('b', {}, comBot ? 'Bot' : 'Livre'), el('small', {}, muda ? 'Vir para cá' : comBot ? 'Dá lugar a gente' : 'Esperando'))];
      const classe = `vaga${p ? '' : ' livre'}${chegou ? ' chegou' : ''}`;
      const no = muda ? el('button', { type: 'button', class: classe, 'aria-label': p ? `Trocar ${p.nome} de time` : 'Ir para este time', onclick: toque(() => s.configurar({ trocar: troca })) }, ...dentro) : el('div', { class: classe }, ...dentro);
      return el('li', { style: { '--cor': cor } }, no);
    }
    let gente = 0;
    function pintar() {
      const times = s.modo === 'times';
      const casas = lugares();
      placa.hidden = !times;
      while (vagas.childElementCount > casas.length) { vagas.lastChild.remove(); antes.pop(); }
      casas.forEach((c, k) => {
        const agora = `${times}|${c.cor}|${c.troca}|${c.p ? `${c.p.nome}|${c.p.heroi}|${c.p.perdido}|${c.p.eu}` : `livre ${s.bots}`}`;
        if (antes[k] === agora) return;
        const li = fazerVaga(c, !!c.p && s.lista.length > gente && gente > 0 && c.p.n === s.lista.length - 1);
        if (vagas.children[k]) vagas.children[k].replaceWith(li); else vagas.append(li);
        antes[k] = agora;
      });
      if (gente && s.lista.length > gente) som.aviso('entrou');
      gente = s.lista.length;
      const h = meuHeroi();
      for (const b of retratos.children) b.setAttribute('aria-pressed', b.dataset.id === h.id);
      convidar.classList.toggle('sol', s.lista.length < 2);
      convidar.classList.toggle('noite', s.lista.length > 1);
      if (mapa) mapa.marcar(s.tamanho, (id) => TAMANHOS[id].vagas < Math.max(s.lista.length, times ? 4 : 0));
      if (modo) modo.marcar(s.modo);
      if (bots) bots.marcar(s.bots || times ? s.dificuldade : 'sem', (id) => times && id === 'sem');
      escrever(resumo, `${times ? `Times ${contra(s.tamanho)}` : 'Cada um por si'} · mapa ${TAMANHOS[s.tamanho].nome.toLowerCase()} · ${s.bots || times ? `bots no ${DIFICULDADES[s.dificuldade].nome.toLowerCase()}` : 'sem bots'}`);
      escrever(espera, `Esperando ${s.lista[0]?.nome ?? 'o dono'} começar`);
    }
    mostrar('na-sala', el('div', { class: 'sala' }, el('header', {}, sair, modo || el('h2', {}, 'Sala')),
      el('div', { class: 'metade' }, el('div', { class: 'convite' }, codigo, convidar), placa, vagas),
      el('div', { class: 'metade' }, retratos, mapa, bots, !s.anfitriao && resumo, s.anfitriao ? comecar : espera)));
    sala = { s, pintar };
    pintar();
  }

  // ---- por cima da partida
  function interruptor(nome, desenho, rotulo) {
    const b = el('button', { type: 'button', class: 'interruptor', role: 'switch', 'aria-checked': som.ligado[nome], onclick: () => { b.setAttribute('aria-checked', som.alternar(nome)); som.aviso('toque'); } }, icone(desenho, 26), el('span', {}, rotulo), el('i'));
    return b;
  }
  function telaPausa({ podePausar }, voltar, desistir) {
    const sair = botao('noite', () => {}, icone('sair', 24), 'Sair');
    emDoisPassos(sair, 'Sair e perder?', desistir, () => som.aviso('toque'));
    mostrar('sobre', el('section', { class: 'cartaz pausa' }, el('h2', {}, podePausar ? 'Pausa' : 'Menu'), !podePausar && el('p', { class: 'apoio' }, 'O jogo continua enquanto você está aqui.'),
      botao('sol grande', toque(voltar), icone('continuar', 26), 'Continuar'),
      el('div', { class: 'duas' }, interruptor('musica', 'musica', 'Música'), interruptor('efeitos', 'som', 'Efeitos')),
      el('div', { class: 'duas' }, botao('noite', toque(ajuda), icone('ajuda', 24), 'Como joga'), sair)));
    aoVoltar = voltar;
  }
  function telaFim(fim, jogadores, eu, s) {
    const ganhou = (id) => fim.vencedores.includes(id);
    const venci = ganhou(eu);
    const times = temTimes(jogadores);
    const v = jogadores[fim.vencedores[0] - 1];
    const dono = v && (times ? `O ${TIMES[v.time - 1].nome}` : v.nome);
    const ordem = [...fim.numeros].sort((a, b) => ganhou(b.id) - ganhou(a.id) || b.derrubou - a.derrubou);
    const colunas = [['bandeira', 'Bandeiras', 'bandeiras'], ['atacar', 'Vencidas', 'abates'], ['dano', 'Prédios', 'derrubou'], ['tropas', 'Tropas', 'tropas']];
    const principal = s.anfitriao
      ? botao('sol grande', toque(() => ao.denovo()), icone(s.emRede ? 'amigos' : 'repetir', 26), s.emRede ? 'Voltar para a sala' : 'Jogar de novo')
      : el('p', { class: 'espera' }, `Esperando ${s.lista[0]?.nome ?? 'o dono'}`);
    const pe = el('div', { class: 'acoes' }, principal, botao('noite', toque(() => ao.sair()), icone('inicio', 24), 'Início'));
    // quem estava batendo na tela no fim da partida não aperta nada sem querer
    pe.inert = true;
    setTimeout(() => { pe.inert = false; }, 600);
    mostrar(`sobre fim ${venci ? 'venceu' : 'perdeu'}`, el('div', { class: 'final' },
      el('div', { class: 'heroi-final' }, el('h1', { class: 'titulo' }, venci ? 'Vitória!' : 'Quase!'), miniatura(jogadores[eu - 1].heroi, jogadores[eu - 1].cor, 190, { corpo: true }), el('p', {}, venci ? `O mapa é todo ${times ? 'do seu time' : 'seu'}, em ${relogio(fim.tempo)}.` : `${dono ?? 'Ninguém'} ficou com o mapa, em ${relogio(fim.tempo)}.`)),
      el('div', { class: 'metade' }, el('table', {}, el('thead', {}, el('tr', {}, el('th'), colunas.map(([i, t]) => el('th', {}, icone(i, 18), el('small', {}, t))))), el('tbody', {}, ordem.map((n) => el('tr', { class: n.id === eu ? 'eu' : '', style: { '--cor': jogadores[n.id - 1].cor } }, el('td', {}, el('i'), jogadores[n.id - 1].nome), colunas.map(([, , campo]) => el('td', {}, n[campo])))))), pe)));
  }

  return {
    entrada: telaEntrada, sala: telaSala, pausa: telaPausa, fim: telaFim,
    // a entrada pode ter saído de cena enquanto a rede respondia
    erro(texto) { if (entrada) entrada.erro(texto); else telaEntrada({ aviso: texto }); },
    fechar() { mostrar(''); },
    aberta: () => raiz.childElementCount > 0,
    voltar() {
      const f = [...raiz.querySelectorAll('.fundo')].pop();
      if (f) { f.sair(); return true; }
      aoVoltar?.();
      return !!aoVoltar;
    },
    cartao(s) {
      const dica = DICAS[Math.floor(Math.random() * DICAS.length)];
      const times = temTimes(s.jogadores);
      const meu = (k) => mesmoTime(s.jogadores, k + 1, s.eu);
      return el('div', { class: 'cartao-fase' }, el('h1', { class: 'titulo' }, times ? 'Gelo contra Fogo!' : s.jogadores.length > 2 ? 'Cada um por si!' : 'Valendo!'),
        el('ul', times ? { class: 'times', style: { '--n': s.jogadores.length / 2 } } : {}, s.jogadores.map((j, k) => el('li', { style: { '--cor': j.cor, '--i': k } }, el('span', { class: 'retrato' }, miniatura(j.heroi, j.cor, 56)), el('div', {}, el('b', {}, j.nome), el('small', { class: k + 1 === s.eu ? 'eu' : '' }, k + 1 === s.eu ? 'Você' : times && meu(k) ? (j.bot ? 'Aliado · bot' : 'Aliado') : j.bot ? 'Bot' : heroiPorId(j.heroi).nome))))),
        el('p', {}, dica), el('small', { class: 'pular' }, 'Toque para pular'));
    },
  };
}
