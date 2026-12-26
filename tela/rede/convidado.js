// O lado de quem entra na sala de outra pessoa: manda comandos, recebe a vista pronta e volta sozinho se a ligação cair.
import { TAMANHOS } from '../../nucleo/dados.js';
import { criarGrade } from '../../nucleo/hex.js';
import { montarMapa } from '../../nucleo/mapa.js';
import { abrirBits, criarReceptor } from '../../nucleo/pacote.js';
import * as peerjs from './transporte.js';

const INSISTE = 20000; // ms tentando voltar antes de desistir

function lerMapa(m) {
  const grade = criarGrade(TAMANHOS[m.tamanho].raio);
  const tiles = new Uint8Array(grade.total);
  grade.validos.forEach((i, k) => { tiles[i] = Number(m.tiles[k]) || 1; });
  const niveis = new Uint8Array(grade.total);
  grade.validos.forEach((i, k) => { niveis[i] = Number(m.niveis[k]) || 0; });
  return montarMapa({ tamanho: m.tamanho, tiles, niveis, bases: m.bases, nexos: m.nexos });
}

export async function entrar({ codigo, nome, heroi, ao = {}, transporte = peerjs }) {
  let ligacao = null;
  let receptor = null;
  let chave = '';
  let saiu = false;
  let visto = performance.now();
  let ultimaDirecao = '';

  const s = {
    anfitriao: false, emRede: true, codigo, fase: 'sala', tamanho: 'pequeno', modo: 'todos', bots: true, dificuldade: 'medio', eu: 1, naSala: 0, vagas: 2, lista: [], jogadores: [], mapa: null, pausado: false, atraso: 0.08,
    configurar(o) { if (o.heroi) ligacao?.enviar({ t: 'heroi', heroi: o.heroi }); if (o.trocar !== undefined) ligacao?.enviar({ t: 'trocar' }); },
    comandar(c) {
      if (c.c === 'mover') { const d = `${c.x.toFixed(2)}${c.z.toFixed(2)}`; if (d === ultimaDirecao) return; ultimaDirecao = d; }
      ligacao?.enviar({ t: 'c', c });
    },
    pausar() {}, podePausar: () => false, voltarParaSala() {},
    sair() { saiu = true; clearInterval(pulso); ligacao?.enviar({ t: 'tchau' }); ligacao?.fechar(); },
  };

  let aceitar = null;
  let negar = null;
  const acabar = (motivo) => { if (saiu) return; saiu = true; clearInterval(pulso); ligacao?.fechar(); if (negar) negar(Object.assign(new Error(motivo), { motivo })); else ao.caiu?.(motivo); };

  const LER = {
    sala(m) {
      chave = m.chave;
      Object.assign(s, { naSala: m.eu, tamanho: m.tamanho, modo: m.modo, bots: m.bots, dificuldade: m.dificuldade, vagas: m.vagas, lista: m.lista });
      if (m.fase === 'sala' && s.fase !== 'sala') { s.fase = 'sala'; ao.voltou?.(s); }
      if (aceitar) { aceitar(s); aceitar = negar = null; }
      ao.mudou?.(s);
    },
    comecar(m) {
      const mapa = lerMapa(m.mapa);
      receptor = criarReceptor(mapa.grade.validos, mapa.grade.total);
      ultimaDirecao = '';
      Object.assign(s, { eu: m.eu, jogadores: m.jogadores, mapa, fase: 'jogando' });
      if (aceitar) { aceitar(s); aceitar = negar = null; }
      ao.comecou?.(s, abrirBits(m.explorado, mapa.grade.validos, new Uint8Array(mapa.grade.total)));
    },
    v(m) {
      if (!receptor) return;
      const v = receptor(m.v);
      if (v.fim) s.fase = 'fim';
      ao.vista?.(v);
    },
    pong(m) { s.atraso += ((performance.now() - m.n) / 1000 - s.atraso) * 0.3; },
    nao(m) { acabar(['cheia', 'em-partida'].includes(m.motivo) ? m.motivo : 'sem-caminho'); },
    fechou() { acabar('fechou'); },
  };

  async function ligar() {
    const nova = await transporte.entrarNaSala(codigo);
    if (saiu) { nova.fechar(); return; }
    ligacao = nova;
    visto = performance.now();
    nova.aoReceber((m) => { visto = performance.now(); if (m && Object.hasOwn(LER, m.t)) LER[m.t](m); });
    nova.aoCair(() => { if (ligacao === nova && !saiu) religar(); });
    nova.enviar({ t: 'ola', nome, heroi, chave });
  }

  let religando = false;
  async function religar() {
    if (religando || saiu) return;
    religando = true;
    ligacao = null;
    ao.religando?.(true);
    const fim = performance.now() + INSISTE;
    while (performance.now() < fim && !saiu) {
      try { await ligar(); religando = false; ao.religando?.(false); return; } catch { await new Promise((ok) => setTimeout(ok, 1500)); }
    }
    religando = false;
    acabar('fechou');
  }

  const pulso = setInterval(() => {
    if (!ligacao) return;
    ligacao.enviar({ t: 'ping', n: performance.now() });
    // a aba dormiu: não é culpa da ligação, dá um tempo
    if (performance.now() - visto > 9000) { const velha = ligacao; velha.fechar(); religar(); }
  }, 1000);

  try { await ligar(); } catch (e) { clearInterval(pulso); throw e; }
  return new Promise((ok, falha) => {
    if (chave) return ok(s);
    aceitar = ok; negar = falha;
    setTimeout(() => { if (negar) acabar('sem-caminho'); }, 12000);
  });
}
