// Tudo o que um jogador pode pedir. Vem da tela, do bot e da rede, então nada aqui confia no que recebe.
import { construir, demolir, impedimento } from './construcoes.js';
import { avisar } from './combate.js';
import { CONSTRUCOES } from './dados.js';
import { evoluir } from './evolucao.js';
import { usarHabilidade } from './habilidades.js';

const eixo = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
const meu = (mundo, j, id) => { const c = mundo.predioPorId(id); return c && c.dono === j.id && c.tipo !== 'nexo' ? c : null; };

const FAZER = {
  mover(mundo, j, c) { j.entrada = { x: eixo(c.x), z: eixo(c.z) }; },
  habilidade(mundo, j, c) { return usarHabilidade(mundo, j.h, c.n | 0, Number.isFinite(c.x) && Number.isFinite(c.z) && Math.abs(c.x) < 99 && Math.abs(c.z) < 99 ? { x: c.x, z: c.z } : null); },
  // o herói vai andando até a obra se ela estiver longe
  construir(mundo, j, c) {
    if (j.h.morto) return false;
    const motivo = typeof c.tipo === 'string' && Object.hasOwn(CONSTRUCOES, c.tipo) ? impedimento(mundo, j, c.tipo, c.i) : 'invalido';
    if (motivo) { avisar(mundo, { e: 'nao', para: j.id, motivo }); return false; }
    j.h.tarefa = { i: c.i, tipo: c.tipo };
    return true;
  },
  largar(mundo, j) { j.h.tarefa = null; return true; }, // desiste da obra que estava indo fazer
  evoluir(mundo, j, c) { return typeof c.linha === 'string' && evoluir(mundo, j, c.linha); },
  demolir(mundo, j, c) { const p = meu(mundo, j, c.id); if (p) demolir(mundo, j, p); return !!p; },
  ordem(mundo, j, c) {
    const { grade, tiles } = mundo.mapa;
    if (!Array.isArray(c.ids) || c.ids.length > 60 || !Number.isInteger(c.i) || !tiles[c.i]) return false;
    let n = 0;
    for (const id of c.ids) {
      const p = meu(mundo, j, id);
      if (!p || CONSTRUCOES[p.tipo].familia !== 'quartel') continue;
      p.ordem = { modo: c.modo === 'atacar' ? 'atacar' : 'defender', x: grade.X[c.i], z: grade.Z[c.i], i: c.i };
      for (const u of p.tropas) { u.partiu = true; u.alvo = null; }
      n++;
    }
    return n > 0;
  },
};

export function comandar(mundo, id, comando) {
  const j = mundo.jogador(id);
  if (!j || j.fora || mundo.fim || !comando || !Object.hasOwn(FAZER, comando.c)) return false;
  return FAZER[comando.c](mundo, j, comando) !== false;
}
