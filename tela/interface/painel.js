// O painel da partida: topo, avisos, habilidades, folha do tile, comando das tropas, espera de quem morreu e quem assiste.
import { BIT } from '../../nucleo/vista.js';
import { LINHAS, ORDEM_CONSTRUCOES, RECURSOS, REGRAS, TAMANHOS, TROPAS, heroiPorId, mesmoTime } from '../../nucleo/dados.js';
import { criarComando } from './comando.js';
import { botao, el, emDoisPassos, escrever, redondo, relogio } from './comum.js';
import { criarEvolucao, criarLinhas } from './evolucao.js';
import { criarFaixa } from './faixa.js';
import { criarFolha } from './folha.js';
import { criarHabilidades } from './habilidades.js';
import { icone } from './icones.js';
import { criarMinimapa } from './minimapa.js';
import { aquecer, miniatura } from './miniaturas.js';

const NAO = { final: 'Na hora final não dá mais para erguer nexus', nivel: 'Seu herói precisa de mais nível', nexo: 'Esta área já tem um nexus', recursos: 'Faltam recursos', ocupado: 'Já tem coisa aí', terreno: 'Esse terreno não é seu', chao: 'Isso não vai nesse chão', invalido: 'Aí não dá' };
const ESPIA = 2; // segundos olhando o lugar do aviso
const SUBINDO = 14; // números no ar ao mesmo tempo

export function criarPainel(raiz, { som, ler, guardar, sessao, partida, visor, ao }) {
  const { eu, jogadores, mapa } = sessao;
  const { grade } = mapa;
  const ficha = heroiPorId(jogadores[eu - 1].heroi);
  const cor = jogadores[eu - 1].cor;
  const amigo = (id) => mesmoTime(jogadores, id, eu);
  const v = () => partida.vista;
  aquecer([...ORDEM_CONSTRUCOES, ...Object.keys(TROPAS)], cor);

  // ---- peças fixas
  const vida = el('i'); const vidaTexto = el('span'); const xp = el('i'); const nivel = el('b', { class: 'nivel' });
  const contas = {};
  const pilula = (id, nome) => { const n = el('span', {}, '0'); const no = el('div', { class: 'pilula', title: nome, 'aria-label': nome }, icone(id, 20), n); contas[id] = { no, n, valor: null }; return no; };
  const tempo = el('b', { class: 'tempo' });
  const mini = el('canvas', { class: 'mini', 'aria-label': 'Mapa' });
  const noFaixa = el('div', { class: 'faixa', hidden: true, 'aria-live': 'polite' });
  const noHabs = el('div', { class: 'habs' });
  const noFolha = el('section', { class: 'folha', hidden: true });
  const noEvolucao = el('section', { class: 'evolucao', hidden: true });
  const bEvoluir = el('button', { type: 'button', class: 'acao evoluir', onclick: () => P.evoluir() }, icone('evoluir', 30), el('small', {}, 'Evoluir'), el('kbd', {}, 'V'), el('i', { class: 'enche' }));
  const noComando = el('section', { class: 'comando', hidden: true });
  const acao = (id, nome, tecla, fn) => el('button', { type: 'button', class: 'acao', onclick: fn }, icone(id, 30), el('small', {}, nome), el('kbd', {}, tecla));
  const bConstruir = acao('construir', 'Construir', 'B', () => ao.construirAqui());
  const contagem = el('b');
  const morto = el('div', { class: 'morto', hidden: true }, el('div', { class: 'relogio-morte' }, contagem), el('span', {}, 'Você já volta'));
  const plateia = el('div', { class: 'plateia', hidden: true });
  const direcional = el('div', { class: 'direcional', hidden: true }, el('i'));
  const soltos = el('div', { class: 'soltos' }); // nomes e números por cima do mapa
  raiz.replaceChildren(soltos,
    el('div', { class: 'quem-sou' }, el('span', { class: 'retrato', style: { '--cor': cor } }, miniatura(ficha.id, cor, 46)), nivel, el('div', { class: 'barra vida' }, vida, vidaTexto), el('div', { class: 'barra xp' }, xp)),
    el('div', { class: 'recursos' }, Object.entries(RECURSOS).map(([r, f]) => pilula(r, f.nome)), pilula('tropas', 'Tropas')),
    tempo, redondo('pausa', 'Pausa', () => ao.pausa(), 'pausa'), mini, noFaixa, morto,
    el('div', { class: 'acoes-esq' }, bConstruir, acao('atacar', 'Tropas', 'T', () => P.comandar()), bEvoluir),
    noHabs, noFolha, noEvolucao, noComando, plateia, direcional);
  raiz.className = 'jogando';

  const faixa = criarFaixa(noFaixa, { ver: (x, z) => P.espiar(x, z) });
  const habs = criarHabilidades(noHabs, { fichas: ficha.habilidades, som, ler, guardar, partida, lancar: (n, mira) => ao.habilidade(n, mira) });
  const minimapa = criarMinimapa(mini, sessao, (x, z) => { if (v().eu.fora) { seguindo = 0; } else if (!comandando()) P.comandar(); visor.irPara(x, z); comando.ficar(); });
  const linhaEvolucao = criarLinhas({ partida, cor, ficha, som, evoluir: ao.evoluir });
  const evolucao = criarEvolucao(noEvolucao, { partida, eu, linha: linhaEvolucao, ao: { fechar: () => P.fecharEvolucao(), tocou: () => som.aviso('toque') } });
  const folha = criarFolha(noFolha, { som, ler, guardar, sessao, partida, visor, linhaEvolucao, ao: {
    construir(tipo, i) { obra = { tipo, i }; ao.construir(tipo, i); P.escolher(-1); },
    evoluir: (aba) => P.evoluir(aba),
    demolir(id) { ao.demolir(id); P.escolher(-1); },
    atacar(i) { const q = comando.quarteis(); if (!q.length) { som.aviso('nao'); avisar('Faça um quartel para ter tropas', { icone: 'tropas' }); return; } ao.ordem(q.map((c) => c.id), 'atacar', i); P.escolher(-1); },
    comandar: (ids, modo) => P.comandar(ids, modo),
    espiar: (x, z) => P.espiar(x, z),
    fechar: () => P.escolher(-1),
  } });
  const comando = criarComando(noComando, { som, ler, guardar, sessao, partida, visor, ao: {
    sair: () => P.sairDoComando(),
    modo: () => pintarModo(),
    fazerQuartel: () => { P.sairDoComando(); ao.construirAqui('quartel'); },
  } });
  const comandando = () => comando.modo !== '';
  let obra = null; // o que o herói está indo construir
  let indo = false;
  let espiando = 0;
  let seguindo = 0; // quem quem saiu do jogo acompanha

  const avisar = (texto, o = {}) => faixa.avisar({ texto, ...o });

  // ---- números que sobem
  function subir(x, y, z, classe, ...dentro) {
    const p = partida.naTela(x, y, z);
    if (p.atras || p.x < -20 || p.x > innerWidth + 20 || soltos.querySelectorAll('.sobe').length >= SUBINDO) return;
    const no = el('b', { class: `sobe ${classe}`, style: { left: `${p.x}px`, top: `${p.y}px` } }, ...dentro);
    soltos.append(no);
    setTimeout(() => no.remove(), 800);
  }
  const ganhou = (r, n, x, z) => {
    subir(x, partida.altura(x, z) + 2.6, z, 'ganho', `+${n}`, icone(r, 16));
    piscar(contas[r].no, 'ganha');
  };
  const piscar = (no, classe) => { no.classList.remove(classe); void no.offsetWidth; no.classList.add(classe); };
  partida.ferimentos((id, x, z, dano) => {
    const h = partida.herois.get(id);
    if (h) subir(x + Math.random() - 0.5, (h.y ?? 0) + h.f.altura, z, dano < 0 ? 'cura' : id === eu ? 'meu' : 'dano', `${dano < 0 ? '+' : ''}${Math.abs(Math.round(dano))}`);
  });

  const etiquetas = new Map();
  function pintarNomes() {
    for (const h of partida.herois.values()) {
      let no = etiquetas.get(h.id);
      if (!no) { no = el('span', { class: h.id !== eu && amigo(h.id) ? 'nome amigo' : 'nome', style: { '--cor': jogadores[h.id - 1].cor } }, jogadores[h.id - 1].nome); etiquetas.set(h.id, no); soltos.append(no); }
      const p = h.visto && partida.naTela(h.x, (h.y ?? 0) + h.f.altura + 0.95, h.z);
      no.hidden = !p || p.atras;
      if (!no.hidden) no.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
    }
  }

  // ---- primeiros passos: cada um some quando é feito
  const meuTile = (tipos) => {
    const h = partida.heroi();
    if (!h?.visto) return -1;
    let melhor = -1;
    let menor = Infinity;
    for (const i of grade.validos) { const d = Math.hypot(grade.X[i] - h.x, grade.Z[i] - h.z); if (d < menor && partida.donoDoTile(i) === eu && tipos.includes(partida.tipoTile(i)) && !v().predios.has(i) && !v().coisas.has(i)) { menor = d; melhor = i; } }
    return melhor;
  };
  const fazer = (tipos, tipo) => () => { const i = meuTile(tipos); if (i >= 0) P.escolher(i, tipo); };
  function bandeiraPerto() {
    const h = partida.heroi();
    const livres = mapa.bases.slice(mapa.nexos).filter((_, n) => !amigo(v().bandeiras.get(n)?.dono ?? 0));
    const [i] = livres.sort((a, b) => Math.hypot(grade.X[a] - h.x, grade.Z[a] - h.z) - Math.hypot(grade.X[b] - h.x, grade.Z[b] - h.z));
    if (i !== undefined) P.espiar(grade.X[i], grade.Z[i]);
  }
  const PASSOS = [
    ['serraria', 'construir', 'Toque numa árvore sua e faça uma serraria', fazer(['arvore'], 'serraria')],
    ['horta', 'c', 'Faça uma horta na terra: tropa precisa comer', fazer(['terra', 'grama'], 'horta')],
    ['quartel', 'tropas', 'Faça um quartel para treinar soldados', fazer(['grama', 'terra'], 'quartel')],
    ['evoluir', 'evoluir', 'Evolua um tipo de construção: vale para todas dele', () => P.evoluir()],
    ['bandeira', 'bandeira', 'Vá até uma bandeira e fique no círculo', bandeiraPerto],
    ['ataque', 'atacar', 'Abra Tropas e mande atacar o rival', () => P.comandar()],
  ];
  let aprendeu = ler('aprendeu', false);
  const formar = () => { aprendeu = true; guardar('aprendeu', true); faixa.definirMeta(null); };
  function pintarMeta() {
    if (aprendeu) return;
    const feito = new Set();
    for (const c of v().predios.values()) if (c.dono === eu) { feito.add(c.tipo); if (c.modo === 'atacar') feito.add('ataque'); }
    for (const b of v().bandeiras.values()) if (b.dono && amigo(b.dono)) feito.add('bandeira');
    if (v().eu.anda.length || /[1-9]/.test(v().eu.evo)) feito.add('evoluir');
    const k = PASSOS.findIndex(([id]) => !feito.has(id));
    if (k < 0) { formar(); avisar('Agora é com você! Derrube o nexus rival', { icone: 'nexo', tom: 'ouro', nivel: 3, dura: 4 }); return; }
    const [id, ic, texto, tocar] = PASSOS[k];
    faixa.definirMeta(comandando() || folha.tile >= 0 || v().eu.morto ? null : { chave: id, texto: `${k + 1}/${PASSOS.length} ${texto}`, icone: ic, tocar, dispensar: formar, rotulo: 'Dispensar dicas' });
  }

  // ---- comando, morte e plateia
  function pintarModo() {
    raiz.classList.toggle('atacando', comando.modo === 'atacar');
    raiz.classList.toggle('defendendo', comando.modo === 'defender');
    if (!comandando()) { faixa.tirar('comando'); return; }
    if (comando.quarteis().length) avisar(comando.modo === 'atacar' ? 'Toque onde atacar' : 'Toque onde defender', { chave: 'comando', icone: comando.modo, nivel: 2.5, dura: 9999 });
  }
  function assistir() {
    P.sairDoComando(); P.escolher(-1); P.fecharEvolucao();
    raiz.classList.add('assistindo');
    visor.modoLivre(true); visor.aproximar(0.62);
    // com o time ainda em jogo, só se acompanha quem é do time
    const emJogo = () => jogadores.map((_, k) => k + 1).filter((id) => !v().fora.includes(id));
    const vivos = () => { const l = emJogo(); const time = l.filter(amigo); return time.length ? time : l; };
    const quem = el('div', { class: 'quem-vejo' });
    const ir = (d) => { const l = vivos(); if (!l.length) return; seguindo = l[(l.indexOf(seguindo) + d + l.length) % l.length]; quem.replaceChildren(miniatura(jogadores[seguindo - 1].heroi, jogadores[seguindo - 1].cor, 44), el('b', {}, jogadores[seguindo - 1].nome)); som.aviso('toque'); };
    const sair = botao('noite', () => {}, 'Sair');
    emDoisPassos(sair, 'Sair?', () => ao.desistir(), () => som.aviso('toque'));
    plateia.replaceChildren(redondo('esquerda', 'Anterior', () => ir(-1)), quem, redondo('direita', 'Próximo', () => ir(1)), sair);
    plateia.hidden = false;
    seguindo = 0;
    ir(1);
  }

  const onde = (e) => ({ x: e.x, z: e.z });
  const vivoNoTime = () => jogadores.some((_, k) => k + 1 !== eu && amigo(k + 1) && !v().fora.includes(k + 1));
  const nomeDe = (id) => jogadores[id - 1]?.nome ?? 'Alguém';
  const EVENTOS = {
    nao(e) { som.aviso('nao'); avisar(NAO[e.motivo] ?? 'Não deu', { chave: 'nao', nivel: 3, dura: 1.6 }); },
    rendeu(e) { ganhou(e.r, e.n, e.x, e.z); som.aviso('rendeu', 0.12); },
    colheu(e) { ganhou(e.r, e.n, e.x, e.z); som.aviso('colheu', 0.12); },
    saque(e) {
      if (e.dono !== eu) return;
      som.aviso('saque');
      Object.entries(e.g).forEach(([r, n], k) => setTimeout(() => { if (r === 'vida') subir(e.x, partida.altura(e.x, e.z) + 2.6, e.z, 'cura', 'Vida!'); else ganhou(r, n, e.x, e.z); }, k * 160));
    },
    bau(e) { som.aviso('bau'); avisar('Apareceu um tesouro!', { icone: 'tesouro', tom: 'ouro', dura: 4, onde: onde(e) }); },
    tesouro(e) { if (e.dono === eu) { som.aviso('tesouro'); avisar('Tesouro seu! Força por 10 segundos', { icone: 'tesouro', tom: 'ouro', nivel: 3, dura: 3 }); } else avisar(`${nomeDe(e.dono)} pegou o tesouro`, { icone: 'tesouro', nivel: 5, dura: 2 }); },
    tomou(e) { if (e.dono === eu) { som.aviso('tomou'); avisar('Bandeira sua! O terreno em volta também', { icone: 'bandeira', tom: 'ouro' }); } else avisar(`${nomeDe(e.dono)} tomou uma bandeira${amigo(e.dono) ? ' para o time' : ''}`, { icone: 'bandeira', tom: amigo(e.dono) ? 'ouro' : undefined, nivel: 5, dura: 2 }); },
    perdeu(e) {
      if (!amigo(e.dono)) return;
      if (e.dono !== eu) { minimapa.alertar(e.x, e.z); avisar(`${nomeDe(e.dono)} perdeu uma bandeira`, { icone: 'bandeira', tom: 'perigo', nivel: 4, dura: 3, onde: onde(e) }); return; }
      som.aviso('perdeu'); minimapa.alertar(e.x, e.z); avisar('Você perdeu uma bandeira!', { icone: 'bandeira', tom: 'perigo', nivel: 2, dura: 5, onde: onde(e) });
    },
    alarme(e) { som.aviso('alarme'); minimapa.alertar(e.x, e.z); if (e.dono !== eu) avisar(`Atacam o nexus de ${nomeDe(e.dono)}${v().eu.fora ? '' : '. Ajude!'}`, { chave: `alarme${e.dono}`, icone: 'nexo', tom: 'perigo', nivel: 2, dura: 4, onde: onde(e) }); else avisar('Seu nexus está sendo atacado!', { chave: 'alarme', icone: 'nexo', tom: 'perigo', nivel: 1, dura: 4, onde: onde(e) }); },
    nexoCaiu(e) { if (e.dono === eu) { som.aviso('perdeu'); minimapa.alertar(e.x, e.z); avisar(`Um nexus seu caiu! ${e.restam > 1 ? `Restam ${e.restam}` : 'Resta só 1'}`, { icone: 'nexo', tom: 'perigo', nivel: 1, dura: 5, onde: onde(e) }); } else if (amigo(e.dono)) { som.aviso('perdeu'); avisar(`${nomeDe(e.dono)} perdeu um nexus`, { icone: 'nexo', tom: 'perigo', nivel: 2, dura: 4, onde: onde(e) }); } else avisar(`${nomeDe(e.dono)} perdeu um nexus`, { icone: 'nexo', tom: 'ouro', nivel: 3, dura: 4 }); },
    evoluindo() { som.aviso('obra'); },
    evoluiu(e) { const l = LINHAS[e.linha]; som.aviso('melhorou'); avisar(`${l.grupo === 'heroi' ? ficha.habilidades[l.hab].nome : l.nome} no nível ${e.n + (l.grupo === 'heroi' ? 1 : 0)}!`, { chave: 'evoluiu', icone: 'evoluir', tom: 'ouro', nivel: 4, dura: 2.6 }); },
    pontos(e) { const h = partida.heroi(); if (h?.visto && e.n >= 15) subir(h.x, (h.y ?? 0) + h.f.altura + 0.9, h.z, 'pontos', `+${Math.round(e.n)} pts`); piscar(nivel, 'ganha'); },
    eliminado(e) { if (e.dono === eu) avisar(vivoNoTime() ? 'Seu último nexus caiu, mas o time ainda joga' : 'Seu último nexus caiu. Agora você assiste', { icone: 'caveira', tom: 'perigo', nivel: 1, dura: 5 }); else avisar(`${nomeDe(e.dono)} está fora do jogo`, { icone: 'caveira', tom: amigo(e.dono) ? 'perigo' : 'ouro', nivel: 3, dura: 4 }); },
    nivel(e) { if (e.dono === eu) { som.aviso('nivel'); avisar(e.n <= 6 && e.n % 2 === 0 ? `Nível ${e.n}! Já dá para evoluir as habilidades` : `Nível ${e.n}! Mais vida e mais dano`, { icone: 'producao', tom: 'ouro' }); } },
    morte(e) { if (e.c === 'h' && e.dono === eu) som.aviso('morri'); },
    renasceu(e) { if (e.dono === eu) som.aviso('renasci'); },
    obra(e) { if (e.dono === eu) som.aviso('obra'); },
    pronto(e) { if (e.dono === eu) som.aviso('pronto'); },
  };

  function vigiarObra() {
    const { tarefa } = v().eu;
    if (tarefa >= 0 && !indo) avisar('Indo construir', { chave: 'obra', icone: 'construir', nivel: 3, dura: 9999, dispensar: () => ao.largar(), rotulo: 'Desistir da obra' });
    if (tarefa < 0 && indo) { faixa.tirar('obra'); if (!v().predios.has(obra?.i) && !v().eu.morto) avisar('Obra cancelada', { nivel: 4, dura: 1.6, icone: 'construir' }); obra = null; }
    indo = tarefa >= 0;
  }
  let bandeirasEmDisputa = new Set();
  function vigiarBandeiras() {
    const agora = new Set();
    for (const b of v().bandeiras.values()) if (b.dono === eu && (b.disputa || b.posse < 0.9) && !(b.tomando && amigo(b.tomando))) agora.add(b.n);
    for (const n of agora) if (!bandeirasEmDisputa.has(n)) { const i = mapa.bases[mapa.nexos + n]; minimapa.alertar(grade.X[i], grade.Z[i]); avisar('Estão tomando sua bandeira!', { chave: `disputa${n}`, icone: 'bandeira', tom: 'perigo', nivel: 2, dura: 5, onde: { x: grade.X[i], z: grade.Z[i] } }); }
    bandeirasEmDisputa = agora;
  }
  let hora = 0;
  function vigiarHora(t) {
    if (t >= REGRAS.horaFinal - 30 && hora < 1) { hora = 1; if (t < REGRAS.horaFinal) avisar('Falta meio minuto para a hora final', { icone: 'relogio', tom: 'ouro', nivel: 3, dura: 4 }); }
    if (t >= REGRAS.horaFinal && hora < 2) { hora = 2; tempo.classList.add('acabando'); avisar('Hora final! Nexus se gasta: quem tem mais bandeiras aguenta mais', { icone: 'relogio', tom: 'ouro', nivel: 3, dura: 5 }); }
  }

  let ultima = 0;
  const P = {
    avisar,
    get comando() { return comandando(); },
    get tile() { return folha.tile; },
    get evoluindo() { return evolucao.aberta; },
    evoluir(aba) {
      if (v().eu.fora) return;
      P.escolher(-1); P.sairDoComando();
      habs.soltarTudo();
      evolucao.abrir(aba);
      raiz.classList.add('evoluindo');
      som.aviso('abrir');
    },
    fecharEvolucao() { if (!evolucao.aberta) return; evolucao.fechar(); raiz.classList.remove('evoluindo'); som.aviso('fechar'); },
    get assistindo() { return !!v()?.eu.fora; },
    usar: (n) => habs.usar(n),
    espiar(x, z) {
      som.aviso('toque');
      if (visor.livre) { seguindo = 0; visor.irPara(x, z); return; }
      const h = partida.heroi();
      if (!h) return;
      visor.desviar(x - h.x, z - h.z);
      espiando = ESPIA;
    },
    escolher(i, tipo) {
      if (i >= 0) P.fecharEvolucao();
      if (i < 0 && folha.tile < 0) return;
      espiando = 0;
      folha.abrir(i, tipo);
      raiz.classList.toggle('com-folha', i >= 0);
      if (i >= 0) { som.aviso('abrir'); raiz.style.setProperty('--folha', `${noFolha.offsetHeight}px`); }
    },
    comandar(ids, modo) {
      P.escolher(-1);
      P.fecharEvolucao();
      habs.soltarTudo();
      comando.abrir(ids, modo);
      raiz.classList.add('comandando');
      som.aviso('abrir');
      pintarModo();
    },
    sairDoComando() { if (!comandando()) return; comando.fechar(); raiz.classList.remove('comandando'); som.aviso('fechar'); pintarModo(); },
    tocarMapa(i) {
      const ordem = comando.tocar(i);
      if (!ordem) return;
      ao.ordem(ordem.ids, ordem.modo, i);
      partida.sinalizar(i, ordem.modo === 'atacar' ? '#ff6b6b' : '#38c6f4');
    },
    // a mão no mapa cancela a volta automática e solta quem estava sendo seguido
    mexeuNoMapa() { comando.ficar(); seguindo = 0; },
    direcional(d) { direcional.hidden = !d; if (d) { direcional.style.transform = `translate(${d.x0}px, ${d.y0}px)`; direcional.firstChild.style.transform = `translate(${d.x - d.x0}px, ${d.y - d.y0}px)`; } },
    evento(e) { EVENTOS[e.e]?.(e); },
    quadro(agora) {
      if (!v()) return;
      const { eu: m, t } = v();
      pintarNomes();
      const h = partida.heroi();
      habs.quadro(m, !!((h?.bits ?? 0) & BIT.gelo));
      vida.style.transform = `scaleX(${m.vida / m.vidaMax})`;
      if (folha.tile >= 0) partida.projetar(folha.projeto(), folha.tile); else if (obra) partida.projetar(obra.tipo, obra.i); else partida.projetar('');
      if (seguindo) { const r = partida.herois.get(seguindo); if (r?.visto) visor.irPara(r.x, r.z); }
      const dt = agora - ultima;
      if (dt < 0.12) return;
      ultima = agora;
      const passou = Math.min(0.5, dt);
      if (espiando > 0 && (espiando -= passou) <= 0) { if (folha.tile >= 0) P.escolher(folha.tile); else visor.desviar(); }
      vida.parentElement.classList.toggle('critica', m.vida / m.vidaMax < 0.3);
      escrever(vidaTexto, `${m.vida}/${m.vidaMax}`);
      xp.style.transform = `scaleX(${m.nivel >= REGRAS.nivelMax ? 1 : m.xp / (REGRAS.xpNivel * m.nivel)})`;
      escrever(nivel, m.nivel);
      for (const r of Object.keys(RECURSOS)) escrever(contas[r].n, m[r]);
      escrever(contas.tropas.n, `${m.pop}/${TAMANHOS[mapa.tamanho].popMax}`);
      contas.c.no.classList.toggle('fome', comando.quarteis().some((c) => c.fome));
      escrever(tempo, relogio(t));
      const caido = m.morto > 0;
      if (morto.hidden === caido) { morto.hidden = !caido; raiz.classList.toggle('caido', caido); document.body.classList.toggle('sem-cor', caido); if (caido) P.escolher(-1); }
      if (caido) escrever(contagem, Math.ceil(m.morto));
      if (m.fora && !raiz.classList.contains('assistindo')) assistir();
      if (!m.fora) { vigiarObra(); vigiarBandeiras(); pintarMeta(); }
      vigiarHora(t);
      folha.atualizar(passou);
      evolucao.atualizar();
      const andando = Math.max(-1, ...m.anda.map(([, k]) => k));
      bEvoluir.classList.toggle('anda', andando >= 0);
      bEvoluir.lastChild.style.transform = `scaleX(${Math.max(0, andando)})`;
      bEvoluir.classList.toggle('tem', evolucao.prontas() > 0);
      comando.atualizar(passou);
      faixa.passar(passou);
      minimapa.pintar(partida, visor.foco, agora);
    },
    fechar() { folha.desfazer(); document.body.classList.remove('sem-cor'); raiz.replaceChildren(); raiz.className = ''; },
  };
  return P;
}
