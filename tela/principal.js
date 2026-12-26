// Junta tudo: laço de desenho, telas, partida e rede.
import { criarPalco } from './cena/base.js';
import { criarCamera } from './cena/camera.js';
import { criarMar } from './cena/mar.js';
import { criarPartida } from './cena/partida.js';
import { criarVitrine } from './cena/vitrine.js';
import { criarControles } from './controles.js';
import { criarCortina } from './interface/cortina.js';
import { icone } from './interface/icones.js';
import { criarPainel } from './interface/painel.js';
import { criarTelas } from './interface/telas.js';
import { guardar, ler } from './memoria.js';
import { criarAnfitriao } from './rede/anfitriao.js';
import { entrar } from './rede/convidado.js';
import { criarSom } from './som.js';

const $ = (id) => document.getElementById(id);
const canvas = $('jogo');
const som = criarSom();
const palco = criarPalco(canvas);
const mar = criarMar(palco.cena);
const visor = criarCamera(palco.camera);
const vitrine = criarVitrine(palco);
const MAR_DA_VITRINE = 7.2;
mar.medida(MAR_DA_VITRINE);
const cortina = criarCortina($('cortina'), som);
const MOTIVOS = { 'sem-internet': 'Não consegui falar com a internet. Tente de novo.', 'sala-nao-existe': 'Não achei essa sala. Confira o código.', 'sem-caminho': 'As duas redes não conseguiram se ligar. Tente em outro Wi-Fi ou no 4G.', cheia: 'Essa sala já está cheia.', 'em-partida': 'Essa sala já está no meio de uma partida.', fechou: 'Quem criou a sala saiu, e a partida acabou.' };

let sessao = null;
let partida = null;
let painel = null;
let pausado = false;
let acabou = false;
let ultimaVista = null; // chegou com a cortina fechando: espera a cena existir
let fila = [];

let tentativa = 0; // quem desistiu ou tentou de novo não é puxado pela resposta velha
const telas = criarTelas($('telas'), {
  som, ler, guardar,
  ao: {
    heroi: (h) => vitrine.escolher(h),
    criar: async (o) => {
      const minha = ++tentativa;
      try {
        const s = await criarAnfitriao({ nome: ler('nome', '') || 'Você', heroi: ler('heroi', 'espada'), ...o, ao: avisosDe() });
        if (minha !== tentativa) { s.sair(); return; }
        sessao = s;
        if (o.emRede) telas.sala(s); else s.comecar();
      } catch (e) { if (minha === tentativa) telas.erro(MOTIVOS[e.motivo] ?? 'Algo deu errado. Tente de novo.'); }
    },
    comecar: () => sessao.comecar(),
    entrar: async (codigo) => {
      const minha = ++tentativa;
      try {
        const s = await entrar({ codigo, nome: ler('nome', '') || 'Visita', heroi: ler('heroi', 'espada'), ao: avisosDe() });
        if (minha !== tentativa) { s.sair(); return; }
        sessao = s;
        if (s.fase === 'sala') telas.sala(s);
      } catch (e) { if (minha === tentativa) telas.erro(MOTIVOS[e.motivo] ?? 'Não deu para entrar.'); }
    },
    desistir: () => { tentativa++; },
    sair: () => irParaInicio(),
    denovo: () => { if (sessao.emRede) { sessao.voltarParaSala(); voltarParaSala(); } else { sessao.voltarParaSala(); sessao.comecar(); } },
  },
});

let caiuEm = 0;
let contando = 0;
function religando(sim) {
  const no = $('religando');
  clearInterval(contando);
  no.hidden = !sim;
  if (!sim) return;
  caiuEm = performance.now();
  const dizer = () => { no.replaceChildren(icone('semconexao', 26), `Sem conexão, voltando… ${Math.round((performance.now() - caiuEm) / 1000)} s`); };
  dizer();
  contando = setInterval(dizer, 1000);
}

function avisosDe() {
  return {
    mudou: (s) => { if (s === sessao && s.fase === 'sala' && !partida && !cortina.ativa) telas.sala(s); },
    comecou: (s, explorado) => { sessao = s; montar(s, explorado); },
    vista: (v) => { if (partida && !montando) entregar(v); else { fila.push(...v.ev); ultimaVista = v; } },
    voltou: () => voltarParaSala(),
    caiu: (motivo) => { sessao = null; irParaInicio(MOTIVOS[motivo]); },
    religando,
  };
}

function entregar(v) {
  partida.receber(v);
  for (const e of v.ev) painel.evento(e);
  if (v.fim && !acabou) {
    acabou = true;
    const venci = v.fim.vencedores.includes(sessao.eu);
    som.musica(venci ? 'vitoria' : 'derrota');
    const daqui = partida;
    setTimeout(() => { if (partida !== daqui) return; painel.sairDoComando(); telas.fim(v.fim, sessao.jogadores, sessao.eu, sessao); }, 2600);
  }
}

let montando = false;
const mostrarVitrine = () => { vitrine.mostrar(true); mar.medida(MAR_DA_VITRINE); };
function desmontar() {
  painel?.fechar();
  partida?.desfazer();
  partida = painel = null;
  acabou = pausado = false;
  visor.modoLivre(false);
}
function montar(s, explorado) {
  montando = true;
  ultimaVista = null;
  fila = [];
  s.pausar(true);
  cortina.trocar({ desenho: 'espiral', abre: 'fecha', cor: 'campo', minimo: 2.4, cartao: () => telas.cartao(s) }, () => {
    telas.fechar();
    desmontar();
    vitrine.sair();
    partida = criarPartida(palco, visor, mar, { mapa: s.mapa, jogadores: s.jogadores, eu: s.eu, som });
    partida.naTela = palco.naTela;
    if (explorado) partida.lembrar(explorado);
    partida.definirAtraso(s.anfitriao ? 0 : s.atraso);
    painel = criarPainel($('painel'), { som, ler, guardar, sessao: s, partida, visor, ao: acoes });
    montando = false;
    if (ultimaVista) entregar({ ...ultimaVista, ev: fila });
    const h = partida.heroi();
    const base = s.mapa.bases[s.eu - 1];
    visor.pular(h?.x ?? s.mapa.grade.X[base], h?.z ?? s.mapa.grade.Z[base]);
    s.pausar(false);
    som.musica('partida');
  });
}
function irParaInicio(aviso) {
  const s = sessao;
  sessao = null;
  s?.sair();
  religando(false);
  if (!partida && !cortina.ativa) { telas.entrada({ aviso }); return; }
  cortina.trocar({ desenho: 'onda', cor: 'ceu' }, () => { desmontar(); mostrarVitrine(); telas.entrada({ aviso }); som.musica('menu'); });
}
function voltarParaSala() {
  cortina.trocar({ desenho: 'centro', cor: 'sol' }, () => { desmontar(); mostrarVitrine(); som.musica('menu'); if (sessao) telas.sala(sessao); });
}

const mandar = (c) => sessao?.comandar(c);
const acoes = {
  habilidade: (n, mira) => mandar({ c: 'habilidade', n, ...mira }),
  construir: (tipo, i) => mandar({ c: 'construir', tipo, i }),
  largar: () => mandar({ c: 'largar' }),
  ordem(ids, modo, i) {
    mandar({ c: 'ordem', ids, modo, i });
    som.aviso('ordem');
    painel.avisar(modo === 'atacar' ? 'Tropas a caminho!' : 'Vão guardar esse lugar', { chave: 'comando', icone: modo, nivel: 2.5, dura: 1.8 });
  },
  // sem escolher tile: pega um livre do próprio terreno, o mais perto do herói
  construirAqui(tipo) {
    const h = partida.heroi();
    const { grade } = sessao.mapa;
    const v = partida.vista;
    let melhor = -1;
    if (h?.visto) grade.emVolta(grade.em(h.x, h.z), 14, (i) => { if (partida.donoDoTile(i) === sessao.eu && !v.predios.has(i) && !v.coisas.has(i) && ['grama', 'terra'].includes(partida.tipoTile(i)) && (melhor < 0 || longe(i, h) < longe(melhor, h))) melhor = i; });
    if (melhor < 0) { som.aviso('nao'); painel.avisar('Chegue perto do seu terreno', { chave: 'nao', icone: 'construir', nivel: 3, dura: 1.8 }); return; }
    painel.sairDoComando();
    painel.escolher(melhor, tipo);
  },
  evoluir: (linha) => mandar({ c: 'evoluir', linha }),
  demolir: (id) => mandar({ c: 'demolir', id }),
  desistir: () => irParaInicio(),
  pausa() {
    if (acabou || !partida || telas.aberta() || cortina.ativa) return;
    pausado = true;
    sessao.pausar(true);
    controles.soltarTudo();
    const s = sessao;
    telas.pausa({ podePausar: s.podePausar() }, () => { pausado = false; s.pausar(false); telas.fechar(); }, () => irParaInicio());
  },
};
const longe = (i, h) => Math.hypot(sessao.mapa.grade.X[i] - h.x, sessao.mapa.grade.Z[i] - h.z);

const jogando = () => !!partida && !telas.aberta() && !cortina.ativa;
const controles = criarControles(canvas, {
  ativo: jogando,
  livre: () => visor.livre,
  aproximar: (f) => { if (partida) visor.aproximar(f); },
  arrastar(dx, dy) { const k = visor.porPixel(canvas.clientHeight); painel.mexeuNoMapa(); visor.arrastar(-dx * k, -dy * k, sessao.mapa.grade.R * 3.3); },
  encostar: (x, y) => (jogando() && partida.vista ? partida.tileNaTela(x, y) : -1),
  tocar(i) {
    if (!jogando() || painel.assistindo) return;
    if (painel.comando) { painel.tocarMapa(i); return; }
    painel.escolher(i < 0 || i === painel.tile || !partida.explorado()[i] ? -1 : i);
  },
  tecla(codigo) {
    if (!jogando()) return codigo === 'Escape' && telas.voltar();
    if (codigo === 'Escape' && !painel.comando && !painel.evoluindo && painel.tile < 0) { acoes.pausa(); return true; }
    if (painel.assistindo) return false;
    const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(codigo);
    const m = ['KeyQ', 'KeyE', 'KeyR'].indexOf(codigo);
    if (n >= 0 || m >= 0) { painel.usar(Math.max(n, m)); return true; }
    if (codigo === 'KeyT') { if (painel.comando) painel.sairDoComando(); else painel.comandar(); return true; }
    if (codigo === 'KeyV') { if (painel.evoluindo) painel.fecharEvolucao(); else painel.evoluir(); return true; }
    if (codigo === 'KeyB') { acoes.construirAqui(); return true; }
    if (codigo === 'Escape') { if (painel.evoluindo) painel.fecharEvolucao(); else if (painel.comando) painel.sairDoComando(); else painel.escolher(-1); return true; }
    return false;
  },
});
// saiu do navegador no meio da partida: sozinho, o jogo espera
document.addEventListener('visibilitychange', () => { if (document.hidden && sessao?.podePausar()) acoes.pausa(); });

let antes = performance.now();
let t = 0;
let ultimaDirecao = 'x';
function quadro(agora) {
  requestAnimationFrame(quadro);
  const cru = (agora - antes) / 1000;
  const dt = Math.min(0.05, cru);
  antes = agora;
  t += dt;
  mar.atualizar(t);
  if (partida?.vista) {
    let d = { x: 0, z: 0 };
    if (jogando()) {
      d = controles.ler();
      if (visor.livre) { if (d.x || d.z) { painel.mexeuNoMapa(); visor.arrastar(d.x * dt * 45, d.z * dt * 45, sessao.mapa.grade.R * 3.3); } d = { x: 0, z: 0 }; }
    }
    const texto = `${d.x.toFixed(2)} ${d.z.toFixed(2)}`;
    if (texto !== ultimaDirecao && sessao) { ultimaDirecao = texto; mandar({ c: 'mover', x: d.x, z: d.z }); if (painel.tile >= 0 && (d.x || d.z)) painel.escolher(-1); }
    partida.definirDirecao(d);
    if (sessao && !sessao.anfitriao) partida.definirAtraso(sessao.atraso);
    partida.atualizar(pausado && sessao?.podePausar() ? 0 : dt, t);
    const h = partida.heroi();
    const { morto } = partida.vista.eu;
    if (h?.visto) visor.seguir(h.x, h.z, h.y);
    else if (morto > 0 && morto < 1.2) { const b = partida.vista.eu.volta; if (b >= 0) visor.seguir(sessao.mapa.grade.X[b], sessao.mapa.grade.Z[b]); } // já espera em casa
    visor.atualizar(dt, t);
    palco.iluminar(visor.foco.x, visor.foco.z, visor.livre ? 60 : 34);
    som.ouvir(visor.foco.x, visor.foco.z);
    painel.direcional(controles.direcional());
    painel.quadro(agora / 1000);
    const nexos = [...partida.vista.predios.values()].filter((c) => c.tipo === 'nexo' && c.dono === sessao?.eu && c.pronto === 1);
    som.perigo(nexos.length === 1 && nexos[0].vida < 0.45);
  } else { vitrine.atualizar(dt, t); palco.iluminar(0, 0, 14); }
  if (!cortina.ativa) palco.medir(cru); // antes de desenhar: mudar a nitidez limpa o quadro
  palco.desenhar();
  cortina.quadro(Math.min(0.15, cru)); // em aparelho lento a cortina pula quadros, mas não demora mais
}

// fechou a página: avisa os outros na hora, em vez de deixar todo mundo esperando
addEventListener('pagehide', () => sessao?.sair());

vitrine.escolher(ler('heroi', 'espada'));
const convite = new URLSearchParams(location.search).get('sala')?.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
telas.entrada({ codigo: convite?.length === 5 ? convite : '' });
requestAnimationFrame(quadro);
// janela para os testes de tela
globalThis.hexaland = { get sessao() { return sessao; }, get partida() { return partida; }, get painel() { return painel; }, palco, som, visor };
