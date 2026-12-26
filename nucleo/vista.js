// A vista: o que um jogador pode saber agora. A tela só lê isto, tanto de quem roda a simulação quanto de quem recebe
// pela rede, então os dois veem exatamente a mesma coisa.

import { ORDEM_LINHAS, tempoLinha } from './dados.js';

const d1 = (v) => Math.round(v * 100) / 100 + 0; // o + 0 troca -0 por 0
const TIPOS = ['soldado', 'arqueiro', 'javali', 'catapulta'];
export const tipoDaTropa = (n) => TIPOS[n];
export const BIT = { andando: 1, batendo: 2, gelo: 4, escudo: 8, lento: 16, furia: 32, oculto: 64, giro: 128, preso: 256 };
const bits = (e, tempo) => (e.andando ? 1 : 0) | (tempo - e.golpe < 0.25 ? 2 : 0) | (e.gelo > 0 ? 4 : 0) | (e.escudo > 0 ? 8 : 0) | (e.lento > 0 ? 16 : 0) | (e.furia > 0 ? 32 : 0) | (e.oculto ? 64 : 0) | (e.giro > 0 ? 128 : 0) | (e.preso > 0 ? 256 : 0);

// o evento interessa a quem o viu acontecer, a quem ele é endereçado ou a todos
function interessa(mundo, j, e) {
  if (e.para) return e.para === j.id;
  if (e.geral || e.dono === j.id) return true;
  const ve = (x, z) => { const i = mundo.mapa.grade.em(x, z); return i >= 0 && j.visao.visivel[i]; };
  return ve(e.x, e.z) || (e.x2 !== undefined && ve(e.x2, e.z2));
}
// a notícia é de todos, mas o lugar só vai para o time do dono: senão a névoa vazaria
const semLugar = (e) => { const { x, z, ...resto } = e; return resto; };
export const eventosDe = (mundo, j) => mundo.eventos.filter((e) => interessa(mundo, j, e)).map((e) => ((e.e === 'nexoCaiu' || e.e === 'eliminado') && !mundo.aliados(e.dono, j.id) ? semLugar(e) : e));

export function montarVista(mundo, id, eventos = []) {
  const j = mundo.jogador(id);
  const { grade } = mundo.mapa;
  const { visivel } = j.visao;
  const ve = (e) => mundo.aliados(e.dono, id) || (!e.oculto && visivel[grade.em(e.x, e.z)]);
  const { h } = j;
  const vista = {
    t: d1(mundo.tempo),
    eu: {
      m: Math.floor(j.rec.m), p: Math.floor(j.rec.p), c: Math.floor(j.rec.c), pop: j.pop, nivel: h.nivel, xp: d1(h.xp), vida: Math.max(0, Math.ceil(h.vida)), vidaMax: h.vidaMax,
      rec: h.recargas.map(d1), morto: j.fora ? -1 : d1(h.morto), tarefa: h.tarefa ? h.tarefa.i : -1, fora: j.fora ? 1 : 0, volta: j.volta ?? -1,
      evo: ORDEM_LINHAS.map((id) => j.evo[id]).join(''), anda: Object.keys(j.pesquisa).map((id) => [id, d1(1 - j.pesquisa[id] / tempoLinha(j.evo[id]))]),
    },
    h: [], u: [], minas: mundo.minas.filter((m) => mundo.aliados(m.dono, id)).map((m) => [d1(m.x), d1(m.z)]),
    predios: j.visao.predios, bandeiras: j.visao.bandeiras, coisas: j.visao.coisas, visivel, versao: j.visao.versao,
    fora: mundo.jogadores.filter((o) => o.fora).map((o) => o.id), fim: null, ev: eventos,
  };
  for (const o of mundo.jogadores) {
    const e = o.h;
    if (!e.morto && ve(e)) vista.h.push([e.id, o.id, d1(e.x), d1(e.z), d1(e.rumo), d1(e.vida / e.vidaMax), bits(e, mundo.tempo), e.nivel, Math.max(1, Math.ceil(e.vida)), e.vidaMax]);
  }
  for (const u of mundo.tropas) if (ve(u)) vista.u.push([u.id, TIPOS.indexOf(u.tipo), u.dono, d1(u.x), d1(u.z), d1(u.rumo), d1(Math.max(0, u.vida / u.vidaMax)), bits(u, mundo.tempo)]);
  if (mundo.fim) vista.fim = { ...mundo.fim, numeros: mundo.jogadores.map((o) => ({ id: o.id, nivel: o.h.nivel, ...o.numeros })) };
  return vista;
}
