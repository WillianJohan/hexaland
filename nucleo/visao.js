// Névoa de guerra: `visivel` é o que se enxerga agora, `explorado` o que já se viu, `memoria` a última notícia de cada
// construção e bandeira. Quem não vê não recebe: a vista de cada jogador sai daqui.
import { CONSTRUCOES, NEXO, REGRAS, VISAO_TROPA, alcanceTorre } from './dados.js';

const visaoDoPredio = (c) => (c.pronto < 1 ? 1 : c.tipo === 'nexo' ? NEXO.visaoTiles : CONSTRUCOES[c.tipo].familia === 'torre' ? alcanceTorre(c.tipo, c.nv) + 1 : REGRAS.visaoPredioTiles);

const cent = (v) => Math.round(v * 100) / 100;
// linha de construção: o formato que a tela lê e que viaja na rede
export function linhaPredio(c, minha) {
  const l = { id: c.id, i: c.i, tipo: c.tipo, dono: c.dono, vida: Math.max(0, Math.ceil((c.vida / c.vidaMax) * 50) / 50), pronto: Math.round(c.pronto * 20) / 20, nv: [...c.nv] };
  if (c.ruindo) l.ruindo = 1;
  if (minha && c.ordem && CONSTRUCOES[c.tipo].familia === 'quartel') { l.n = c.tropas.length; l.modo = c.ordem.modo; l.alvo = c.ordem.i; if (c.comFome) l.fome = 1; }
  return l;
}
export const linhaBandeira = (b) => ({ n: b.n, i: b.i, dono: b.dono, posse: cent(b.posse), tomando: b.tomando, disputa: b.disputa ? 1 : 0, vida: cent(b.vida / b.vidaMax) });

export const linhaCoisa = (c) => ({ i: c.i, id: c.id, tipo: c.tipo, abre: Math.round(c.abre * 20) / 20, vida: Math.ceil((c.vida / c.vidaMax) * 4) / 4 });

export function criarVisao(grade) {
  return { visivel: new Uint8Array(grade.total), explorado: new Uint8Array(grade.total), predios: new Map(), bandeiras: new Map(), coisas: new Map(), versao: 0 };
}

// o time enxerga junto; quem saiu do jogo vê tudo, a não ser que o time ainda esteja jogando
export function atualizarVisao(mundo, j) {
  const { grade, niveis, regiao } = mundo.mapa;
  const v = j.visao;
  const time = mundo.jogadores.filter((o) => mundo.aliados(o.id, j.id));
  const nosso = (id) => mundo.aliados(id, j.id);
  if (time.every((o) => o.fora)) { v.visivel.fill(1); v.explorado.fill(1); } else {
    v.visivel.fill(0);
    const ver = (i, n) => { if (i >= 0) grade.emVolta(i, n, (k) => { v.visivel[k] = 1; }); };
    for (const { h } of time) if (!h.morto) ver(grade.em(h.x, h.z), REGRAS.visaoHeroiTiles + niveis[grade.em(h.x, h.z)]);
    const vistos = new Set(); // muita tropa junta vê a mesma coisa
    for (const u of mundo.tropas) if (nosso(u.dono)) vistos.add(grade.em(u.x, u.z));
    for (const i of vistos) ver(i, VISAO_TROPA);
    for (const c of mundo.predios) if (nosso(c.dono)) ver(c.i, visaoDoPredio(c) + niveis[c.i]);
    for (const i of grade.validos) {
      if (regiao[i] >= 0 && nosso(mundo.donos[regiao[i]])) v.visivel[i] = 1;
      if (v.visivel[i]) v.explorado[i] = 1;
    }
  }
  v.versao++;
  // o que se vê agora substitui a lembrança; construção que sumiu às escondidas só some da lembrança quando se olha
  for (const [i, l] of v.predios) if (v.visivel[i] && mundo.predioEm[i]?.id !== l.id) v.predios.delete(i);
  for (const c of mundo.predios) if (v.visivel[c.i]) v.predios.set(c.i, linhaPredio(c, c.dono === j.id));
  for (const b of mundo.bandeiras) if (v.visivel[b.i]) v.bandeiras.set(b.n, linhaBandeira(b));
  // o tesouro aparece no mapa de todos; caixote e barril, só para quem passou por perto
  for (const [i, l] of v.coisas) if ((v.visivel[i] || l.tipo === 'bau') && mundo.coisaEm[i]?.id !== l.id) v.coisas.delete(i);
  for (const c of mundo.coisas) if (mundo.coisaEm[c.i] === c && (c.tipo === 'bau' || v.visivel[c.i])) v.coisas.set(c.i, linhaCoisa(c));
}
