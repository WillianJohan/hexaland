// Evoluir: gasta recurso, espera a barra encher e o ganho vale na hora para tudo daquele tipo, no mapa inteiro.
import { avisar } from './combate.js';
import { CONSTRUCOES, LINHAS, ORDEM_LINHAS, POR_NIVEL, custoLinha, forcaTropa, nivelPedido, podePagar, tempoLinha } from './dados.js';

// `nv` são os três números de cada tipo de construção; toda construção do jogador aponta para a mesma lista
export const evolucaoNova = () => ({ evo: Object.fromEntries(ORDEM_LINHAS.map((id) => [id, 0])), pesquisa: {}, nv: Object.fromEntries(Object.keys(CONSTRUCOES).map((t) => [t, [0, 0, 0]])) });

export function evoluir(mundo, j, id) {
  if (!Object.hasOwn(LINHAS, id) || j.pesquisa[id] !== undefined || j.evo[id] >= LINHAS[id].max) return false;
  const nao = (motivo) => { avisar(mundo, { e: 'nao', para: j.id, motivo }); return false; };
  if (j.h.nivel < nivelPedido(id, j.evo[id])) return nao('nivel');
  const custo = custoLinha(id, j.evo[id]);
  if (!podePagar(j.rec, custo)) return nao('recursos');
  for (const r of ['m', 'p', 'c']) j.rec[r] -= custo[r] ?? 0;
  j.pesquisa[id] = tempoLinha(j.evo[id]);
  avisar(mundo, { e: 'evoluindo', para: j.id, linha: id });
  return true;
}

function aplicar(mundo, j, id) {
  const { passos } = LINHAS[id];
  const nv = j.nv[id];
  if (passos) {
    const qual = passos[j.evo[id]];
    const antes = forcaTropa(nv);
    nv[qual]++;
    // força nova vale também para quem já está em campo
    if (CONSTRUCOES[id].familia === 'quartel' && qual === 2) {
      const k = forcaTropa(nv) / antes;
      for (const u of mundo.tropas) if (u.dono === j.id && u.tipo === CONSTRUCOES[id].tropa) { u.vida *= k; u.vidaMax *= k; u.dano *= k; }
    }
  }
  j.evo[id]++;
  if (id === 'torreta' || id === 'muralha') j.nv.nexo[id === 'torreta' ? 0 : 1] = j.evo[id];
  if (id === 'muralha') for (const c of mundo.predios) if (c.dono === j.id && c.tipo === 'nexo') { const k = (1 + POR_NIVEL.muralha * j.evo.muralha) / (1 + POR_NIVEL.muralha * (j.evo.muralha - 1)); c.vida *= k; c.vidaMax *= k; }
}

export function passoEvolucao(mundo, j, dt) {
  for (const id of Object.keys(j.pesquisa)) {
    j.pesquisa[id] -= dt;
    if (j.pesquisa[id] > 0) continue;
    delete j.pesquisa[id];
    aplicar(mundo, j, id);
    avisar(mundo, { e: 'evoluiu', para: j.id, linha: id, n: j.evo[id] });
    for (const c of mundo.predios) if (c.dono === j.id && (c.tipo === id || (c.tipo === 'nexo' && LINHAS[id].grupo === 'nexo'))) avisar(mundo, { e: 'melhorou', x: c.x, z: c.z, dono: j.id });
  }
}
