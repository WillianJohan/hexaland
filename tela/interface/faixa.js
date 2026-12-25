// A faixa de avisos: um de cada vez, o mais importante primeiro. Alerta não é expulso por enfeite, e quando nada
// acontece ela mostra o próximo passo de quem está aprendendo.
import { el, redondo } from './comum.js';
import { icone } from './icones.js';

export function criarFaixa(no, { ver }) {
  let fila = []; // { chave, texto, icone, tom, nivel, dura, onde, resta }
  let atual = null;
  let meta = null; // { chave, texto, icone, tocar, dispensar }
  let mostrando = '';

  function pintar() {
    const a = atual ?? meta;
    const chave = a ? `${a.chave}${a.texto}${!!atual}` : '';
    if (chave === mostrando) return;
    mostrando = chave;
    no.hidden = !a;
    if (!a) return;
    no.className = `faixa ${atual ? atual.tom : 'meta'}`;
    no.replaceChildren(
      el(a.tocar ? 'button' : 'div', { class: 'corpo', type: a.tocar && 'button', onclick: a.tocar }, icone(a.icone, 26), el('span', {}, a.texto)),
      ...(a.onde ? [el('button', { type: 'button', class: 'ver', onclick: () => ver(a.onde.x, a.onde.z) }, icone('ver', 22), 'Ver')] : []),
      ...(a.dispensar ? [redondo('fechar', a.rotulo ?? 'Dispensar', a.dispensar, 'nu')] : []),
    );
  }

  return {
    // nivel 1 é o mais urgente; 5 some se houver qualquer outra coisa na fila
    avisar({ chave, texto, icone: ic = 'alerta', tom = 'neutro', nivel = 4, dura = 2.5, onde = null, dispensar = null, rotulo }) {
      const novo = { chave: chave ?? texto, texto, icone: ic, tom, nivel, resta: dura, onde, dispensar, rotulo };
      if (atual?.chave === novo.chave) { atual = novo; pintar(); return; }
      fila = fila.filter((f) => f.chave !== novo.chave);
      if (nivel >= 5 && (atual || fila.length)) return;
      if (atual && nivel < atual.nivel) { if (atual.nivel < 4 && atual.resta > 1) fila.push(atual); atual = null; }
      fila.push(novo);
      fila.sort((a, b) => a.nivel - b.nivel);
      if (fila.length > 4) fila.length = 4;
      if (!atual) { atual = fila.shift(); pintar(); }
    },
    tirar(chave) { fila = fila.filter((f) => f.chave !== chave); if (atual?.chave === chave) { atual = fila.shift() ?? null; pintar(); } },
    definirMeta(m) { if (m?.chave === meta?.chave) return; meta = m; pintar(); },
    passar(dt) {
      if (!atual) return;
      atual.resta -= dt;
      if (atual.resta > 0) return;
      atual = fila.shift() ?? null;
      pintar();
    },
  };
}
