// As telas fora da partida: entrada, preparo, sala, ajuda, pausa e fim.
import { CONSTRUCOES, CORES, DIFICULDADES, HEROIS, NOMES_CORES, TAMANHOS, TROPAS, heroiPorId } from '../../nucleo/dados.js';
import { el, relogio } from './comum.js';

const botao = (texto, fn, classe = 'principal', extra = {}) => el('button', { type: 'button', class: classe, onclick: fn, ...extra }, texto);

export function criarTelas(raiz, { som, ler, guardar, ao }) {
  const mostrar = (classe, ...nos) => { raiz.className = classe; raiz.replaceChildren(...nos); raiz.scrollTop = 0; };
  const toque = (fn) => (...a) => { som.aviso('toque'); fn(...a); };
  const botaoSom = () => { const b = el('button', { type: 'button', class: 'redondo', 'aria-label': 'Som', onclick: () => { b.textContent = som.alternar() ? '🔊' : '🔇'; } }, som.ligado ? '🔊' : '🔇'); return b; };

  function escolhas(titulo, opcoes, atual, escolher) {
    return el('div', { class: 'escolha' }, el('b', {}, titulo), el('div', { class: 'opcoes', style: { '--n': opcoes.length } }, opcoes.map(([id, nome, detalhe]) => el('button', { type: 'button', class: id === atual ? 'opcao ativa' : 'opcao', onclick: toque(() => escolher(id)) }, el('span', {}, nome), detalhe && el('small', {}, detalhe)))));
  }
  const opcoesTamanho = () => Object.entries(TAMANHOS).map(([id, t]) => [id, t.nome, `até ${t.vagas}`]);

  function seletorHeroi(aoMudar) {
    const caixa = el('div', { class: 'heroi' });
    const pintar = () => {
      const h = heroiPorId(ler('heroi', 'espada')) ?? HEROIS[0];
      const trocar = (d) => toque(() => { const k = (HEROIS.indexOf(h) + d + HEROIS.length) % HEROIS.length; guardar('heroi', HEROIS[k].id); pintar(); aoMudar(HEROIS[k].id); });
      caixa.replaceChildren(
        el('div', { class: 'seletor' }, botao('‹', trocar(-1), 'redondo', { 'aria-label': 'Herói anterior' }), el('div', {}, el('h2', {}, h.nome), el('small', {}, `${h.icone} ${h.titulo}`)), botao('›', trocar(1), 'redondo', { 'aria-label': 'Próximo herói' })),
        el('p', { class: 'frase' }, h.frase),
        el('ul', { class: 'poderes' }, h.habilidades.map((a) => el('li', {}, el('i', {}, a.icone), el('div', {}, el('b', {}, a.nome), el('small', {}, a.texto))))),
      );
    };
    pintar();
    return caixa;
  }

  const T = {
    entrada({ aviso = '', codigo = '' } = {}) {
      const nome = el('input', { type: 'text', maxLength: 14, placeholder: 'Seu nome', value: ler('nome', ''), autocomplete: 'off', 'aria-label': 'Seu nome', oninput: () => guardar('nome', nome.value.trim()) });
      const cod = el('input', { type: 'text', maxLength: 5, placeholder: 'CÓDIGO', value: codigo, autocomplete: 'off', autocapitalize: 'characters', class: 'codigo', 'aria-label': 'Código da sala', oninput: () => { cod.value = cod.value.toUpperCase(); } });
      const entrar = () => { if (cod.value.trim().length === 5) ao.entrar(cod.value.trim()); else { cod.focus(); som.aviso('nao'); } };
      mostrar('entrada', el('div', { class: 'vista-3d' }, botaoSom()), el('section', { class: 'quadro' },
        el('h1', { class: 'titulo' }, el('span', {}, 'Hexa'), el('span', {}, 'land')),
        aviso && el('p', { class: 'recado' }, aviso),
        nome,
        seletorHeroi((h) => ao.heroi(h)),
        codigo
          ? el('div', { class: 'acoes' }, botao(`🚪 Entrar na sala ${codigo}`, toque(entrar)), botao('Jogar outra coisa', toque(() => { history.replaceState(null, '', location.pathname); T.entrada(); }), 'secundario'))
          : el('div', { class: 'acoes' }, botao('🎮 Jogar', toque(() => T.preparo(false))), el('div', { class: 'dupla' }, botao('👥 Criar sala', toque(() => T.preparo(true)), 'secundario'), botao('❔ Como joga', toque(() => T.ajuda()), 'secundario')), el('form', { class: 'dupla entrar', onsubmit: (e) => { e.preventDefault(); entrar(); } }, cod, el('button', { class: 'secundario' }, '🚪 Entrar'))),
      ));
    },
    preparo(emRede) {
      const o = { tamanho: ler('tamanho', 'pequeno'), bots: ler('bots', true), dificuldade: ler('dificuldade', 'facil') };
      const muda = (k, v) => { guardar(k, v); T.preparo(emRede); };
      const comecar = botao(emRede ? '👥 Abrir a sala' : '🚩 Começar', toque(() => { comecar.disabled = true; comecar.textContent = 'Só um instante…'; ao.criar({ ...o, emRede }); }));
      mostrar('cheia', el('section', { class: 'pergaminho' }, el('h2', {}, emRede ? 'Nova sala' : 'Nova partida'),
        escolhas('Tamanho do mapa', opcoesTamanho(), o.tamanho, (v) => muda('tamanho', v)),
        escolhas('Bots', [[true, '🤖 Com bots', 'ocupam as vagas livres'], [false, '🚫 Sem bots', emRede ? 'só quem entrar' : 'só um rival']], o.bots, (v) => muda('bots', v)),
        escolhas('Força dos bots', Object.entries(DIFICULDADES).map(([id, d]) => [id, d.nome]), o.dificuldade, (v) => muda('dificuldade', v)),
        el('p', { class: 'suave' }, !o.bots ? 'Se ninguém aparecer, entra um bot para você não jogar sozinho.' : `Você contra ${TAMANHOS[o.tamanho].vagas - 1} ${TAMANHOS[o.tamanho].vagas > 2 ? 'rivais, cada um por si' : 'rival'}.`),
        el('div', { class: 'acoes' }, comecar, botao('Voltar', toque(() => T.entrada()), 'secundario'))));
    },
    sala(s) {
      const link = `${location.origin}${location.pathname}?sala=${s.codigo}`;
      const partilhar = botao('📨 Mandar o link', async () => {
        som.aviso('toque');
        try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Hexaland', text: 'Bora jogar Hexaland?', url: link }); else { await navigator.clipboard.writeText(link); partilhar.textContent = '✅ Link copiado'; } } catch { partilhar.textContent = link; }
      }, 'secundario');
      const vagas = Array.from({ length: s.vagas }, (_, k) => {
        const p = s.lista[k];
        const eu = p && k === (s.anfitriao ? 0 : s.naSala);
        const h = p && heroiPorId(p.heroi);
        return el('li', { class: p ? (eu ? 'cheia-vaga eu' : 'cheia-vaga') : 'vazia', style: { '--cor': CORES[k] } }, el('i', {}, p ? h.icone : s.bots ? '🤖' : '…'), el('span', {}, p ? p.nome : s.bots ? 'Bot' : 'Vaga livre'), el('small', {}, p ? (p.dono ? `${h.nome} · dono da sala` : p.perdido ? 'caiu…' : h.nome) : s.bots ? 'sai se alguém entrar' : 'esperando'));
      });
      const h = heroiPorId(ler('heroi', 'espada'));
      const trocar = (d) => toque(() => { const novo = HEROIS[(HEROIS.indexOf(h) + d + HEROIS.length) % HEROIS.length].id; guardar('heroi', novo); s.configurar({ heroi: novo }); ao.heroi(novo); T.sala(s); });
      const comecar = s.anfitriao && botao('🚩 Começar', toque(() => { comecar.disabled = true; ao.comecar(); }));
      mostrar('cheia', el('section', { class: 'pergaminho' }, el('small', {}, 'Código da sala'), el('div', { class: 'codigao' }, s.codigo), partilhar,
        el('ul', { class: 'vagas' }, vagas),
        el('div', { class: 'seletor' }, botao('‹', trocar(-1), 'redondo'), el('div', {}, el('b', {}, `${h.icone} ${h.nome}`), el('small', {}, h.titulo)), botao('›', trocar(1), 'redondo')),
        s.anfitriao && escolhas('Tamanho do mapa', opcoesTamanho(), s.tamanho, (v) => s.configurar({ tamanho: v })),
        s.anfitriao && escolhas('Vagas livres', [[true, '🤖 Viram bots'], [false, '🚫 Ficam vazias']], s.bots, (v) => s.configurar({ bots: v })),
        el('div', { class: 'acoes' }, comecar || el('p', { class: 'recado' }, `Mapa ${TAMANHOS[s.tamanho].nome.toLowerCase()}. Esperando ${s.lista[0]?.nome ?? 'o dono'} começar…`), botao('Sair da sala', toque(() => ao.sair()), 'secundario'))));
    },
    ajuda() {
      const linha = (i, t, d) => el('li', {}, el('i', {}, i), el('div', {}, el('b', {}, t), el('small', {}, d)));
      mostrar('cheia', el('section', { class: 'pergaminho ajuda' }, el('h2', {}, 'Como joga'), el('p', {}, 'Derrube o nexus dos outros antes que derrubem o seu.'),
        el('ul', { class: 'poderes' },
          linha('🕹️', 'Andar', 'Arraste o dedo em qualquer lugar, ou use WASD. O herói bate sozinho em quem chega perto.'),
          linha('🔨', 'Construir', 'Toque num tile do seu terreno. Árvore vira serraria, pedra vira pedreira e o resto aceita horta, quartel e torre.'),
          linha('🥕', 'Comida', 'Toda tropa come ao nascer. Sem horta, o quartel para.'),
          linha('🚩', 'Bandeiras', 'Fique no círculo até encher. Você ganha o terreno em volta e passa a enxergar tudo ali. Tropa também captura, e dá para derrubar de longe.'),
          linha('⚔️', 'Tropas', 'Elas brigam sozinhas. No botão Tropas você voa pelo mapa e diz onde atacar ou o que defender.'),
          linha('🌫️', 'Névoa', 'Nuvem: nunca visto. Cinza: já visto, mas pode ter mudado.')),
        el('p', { class: 'suave' }, `Tropas: ${Object.values(TROPAS).map((t) => `${t.icone} ${t.nome}`).join(', ')}. Torres: ${Object.values(CONSTRUCOES).filter((c) => c.familia === 'torre').map((c) => `${c.icone} ${c.nome}`).join(', ')}.`),
        el('div', { class: 'acoes' }, botao('Entendi', toque(() => T.entrada())))));
    },
    pausa({ podePausar }, voltar, desistir) {
      mostrar('cheia escura', el('section', { class: 'pergaminho' }, el('h2', {}, podePausar ? 'Pausa' : 'Menu'), !podePausar && el('p', { class: 'suave' }, 'Com mais gente na sala o jogo não para.'), el('div', { class: 'acoes' }, botao('▶️ Continuar', toque(voltar)), botao(som.ligado ? '🔊 Som ligado' : '🔇 Som desligado', (e) => { e.currentTarget.textContent = som.alternar() ? '🔊 Som ligado' : '🔇 Som desligado'; }, 'secundario'), botao('🏳️ Sair da partida', toque(desistir), 'secundario perigo'))));
    },
    fim(fim, jogadores, eu, s) {
      const venci = fim.vencedor === eu;
      const v = jogadores[fim.vencedor - 1];
      const ordem = [...fim.numeros].sort((a, b) => (b.id === fim.vencedor) - (a.id === fim.vencedor) || b.derrubou - a.derrubou);
      mostrar('cheia escura', el('section', { class: `pergaminho fim ${venci ? 'venceu' : ''}` }, el('div', { class: 'medalha' }, venci ? '🏆' : '💫'), el('h2', {}, venci ? 'Vitória!' : 'Não foi dessa vez'), el('p', {}, venci ? `O mapa é todo seu, em ${relogio(fim.tempo)}.` : `${v?.nome ?? 'Ninguém'} ficou com o mapa, em ${relogio(fim.tempo)}.`),
        el('div', { class: 'placar' }, el('table', {}, el('thead', {}, el('tr', {}, ['', '🚩', '⚔️', '💥', '🪖'].map((t, k) => el('th', { title: ['', 'Bandeiras tomadas', 'Tropas vencidas', 'Construções derrubadas', 'Tropas treinadas'][k] }, t)))), el('tbody', {}, ordem.map((n) => el('tr', { class: n.id === eu ? 'eu' : '', style: { '--cor': CORES[n.id - 1] } }, el('td', {}, el('i', {}), `${jogadores[n.id - 1].nome}`), [n.bandeiras, n.abates, n.derrubou, n.tropas].map((x) => el('td', {}, x))))))),
        el('div', { class: 'acoes' }, s.anfitriao ? botao(s.emRede ? '👥 Voltar para a sala' : '🔁 Jogar de novo', toque(() => ao.denovo())) : el('p', { class: 'recado' }, 'Esperando o dono da sala…'), botao('🏠 Início', toque(() => ao.sair()), 'secundario'))));
    },
    aviso(titulo, texto, rotulo, fn) { mostrar('cheia escura', el('section', { class: 'pergaminho' }, el('h2', {}, titulo), el('p', {}, texto), el('div', { class: 'acoes' }, botao(rotulo, toque(fn))))); },
    fechar() { mostrar(''); },
    aberta: () => raiz.childElementCount > 0,
  };
  T.cartao = (s) => el('div', { class: 'cartao-fase' }, el('div', { class: 'letreiro' }, el('small', {}, `Mapa ${TAMANHOS[s.tamanho].nome.toLowerCase()}`), el('h2', {}, s.jogadores.length > 2 ? 'Cada um por si!' : 'Valendo!')), el('ul', {}, s.jogadores.map((j, k) => el('li', { class: k + 1 === s.eu ? 'eu' : '', style: { '--cor': CORES[k], '--i': k } }, el('i', {}, heroiPorId(j.heroi).icone), el('span', {}, j.nome), el('small', {}, j.bot ? 'bot' : NOMES_CORES[k].toLowerCase())))));
  return T;
}
