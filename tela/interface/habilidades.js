// Os três botões de habilidade. Um toque lança sozinho no rival mais perto; arrastar mira, e voltar ao centro desiste.
import { el } from './comum.js';
import { icone } from './icones.js';

const ARRASTA = 12; // pixels até virar mira
const CHEIO = 64; // pixels até o alcance máximo
const ARMA = 28; // só depois disto voltar ao centro cancela
const CENTRO = 20;
const GUARDA = 0.3; // falta tão pouco que vale esperar por quem já tocou

export function criarHabilidades(raiz, { fichas, som, ler, guardar, partida, lancar }) {
  const usadas = new Set(ler('usadas', []));
  const travado = () => partida.vista?.eu.morto !== 0;
  const botoes = fichas.map((f, n) => {
    const falta = el('span', { class: 'falta' });
    const bola = el('i', { class: 'bola' });
    const b = el('button', { type: 'button', class: `hab h${n + 1}`, title: `${f.nome}: ${f.texto}`, 'aria-label': f.nome }, el('span', { class: 'disco' }, icone(f.id, 40), falta), bola, el('small', { class: usadas.has(f.id) ? 'conhecida' : '' }, f.nome), el('kbd', {}, n + 1));
    const q = { b, falta, bola, pronta: true, guardada: false, dedo: null };

    const soltar = (vale) => {
      const { dedo } = q;
      if (!dedo) return;
      q.dedo = null;
      b.classList.remove('mirando', 'cancela', 'aperta');
      bola.style.translate = '';
      partida.mirar(null);
      if (!vale) return;
      if (!dedo.mira) usar(n); else if (!dedo.cancela) usar(n, alvo(f, dedo)); else som.aviso('fechar');
    };
    b.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      q.dedo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, mira: false, armada: false, cancela: false };
      b.classList.add('aperta');
    });
    b.addEventListener('pointermove', (e) => {
      const { dedo } = q;
      if (!dedo || dedo.id !== e.pointerId) return;
      const dx = e.clientX - dedo.x0;
      const dy = e.clientY - dedo.y0;
      const d = Math.hypot(dx, dy);
      if (!dedo.mira && (d < ARRASTA || travado() || partida.vista.eu.rec[n] > 0)) return;
      const k = Math.min(1, CHEIO / (d || 1));
      Object.assign(dedo, { mira: true, dx: dx * k, dy: dy * k, armada: dedo.armada || d > ARMA });
      dedo.cancela = dedo.armada && d < CENTRO;
      b.classList.add('mirando');
      b.classList.toggle('cancela', dedo.cancela);
      bola.style.translate = `${dedo.dx}px ${dedo.dy}px`;
      partida.mirar({ ficha: f, ...alvo(f, dedo), cancela: dedo.cancela });
    });
    b.addEventListener('pointerup', () => soltar(true));
    b.addEventListener('pointercancel', () => soltar(false));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    // teclado e leitor de tela chegam por aqui, sem ponteiro
    b.addEventListener('click', (e) => { if (e.detail === 0) usar(n); });
    q.soltar = soltar;
    return q;
  });
  raiz.replaceChildren(...botoes.map((q) => q.b));

  // do dedo para o mundo, a partir do herói
  function alvo(f, { dx, dy }) {
    if (f.mira === 'eu') return { x: 0, z: 0 };
    const k = f.mira === 'linha' ? f.alcance / (Math.hypot(dx, dy) || 1) : f.alcance / CHEIO;
    return { x: dx * k, z: dy * k };
  }
  function usar(n, mira = null) {
    const q = botoes[n];
    const falta = partida.vista?.eu.rec[n] ?? 1;
    if (travado()) { som.aviso('nao', 0.3); return; }
    if (falta > GUARDA) { som.aviso('nao', 0.3); q.b.classList.remove('treme'); void q.b.offsetWidth; q.b.classList.add('treme'); return; }
    if (falta > 0) { q.guardada = { mira }; return; }
    lancar(n, fichas[n].mira === 'eu' ? null : mira);
    if (usadas.has(fichas[n].id)) return;
    usadas.add(fichas[n].id);
    guardar('usadas', [...usadas]);
    q.b.querySelector('small').className = 'conhecida';
  }

  return {
    usar,
    soltarTudo() { for (const q of botoes) q.soltar(false); },
    quadro({ rec, morto }, gelado) {
      botoes.forEach((q, n) => {
        const falta = rec[n];
        const pronta = falta <= 0;
        q.b.style.setProperty('--falta', Math.min(1, falta / fichas[n].recarga));
        const texto = pronta ? '' : String(Math.ceil(falta));
        if (q.falta.textContent !== texto) q.falta.textContent = texto;
        q.b.classList.toggle('presa', morto !== 0 || gelado);
        if (pronta === q.pronta) return;
        q.pronta = pronta;
        q.b.classList.toggle('gasta', !pronta);
        if (!pronta) return;
        q.b.classList.add('voltou');
        setTimeout(() => q.b.classList.remove('voltou'), 400);
        som.aviso('pronta');
        if (q.guardada) { const { mira } = q.guardada; q.guardada = false; usar(n, mira); }
      });
      if (morto !== 0) this.soltarTudo();
    },
  };
}
