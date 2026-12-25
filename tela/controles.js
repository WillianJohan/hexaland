// Toque, mouse e teclado. Arrastar anda (ou move o mapa, no comando); tocar escolhe um tile. Dois dedos ou a roda do
// mouse aproximam.
const TECLAS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const ALCANCE = 52; // pixels até a força máxima
const FOLGA = 9; // até aqui é toque, depois é arrasto

export function criarControles(canvas, ao) {
  const apertadas = new Set();
  const dedos = new Map();
  let dono = null; // o dedo que manda
  let pinca = 0;
  let houvePinca = false;

  const digitando = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName ?? '');
  addEventListener('keydown', (e) => {
    if (digitando(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (TECLAS[e.code]) { apertadas.add(e.code); if (ao.ativo()) e.preventDefault(); return; }
    if (!e.repeat && ao.tecla(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => apertadas.delete(e.code));
  addEventListener('blur', () => { apertadas.clear(); dedos.clear(); dono = null; });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    canvas.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, arrasta: false, tile: ao.encostar(e.clientX, e.clientY) }); // o mapa anda: vale o que estava embaixo ao encostar
    if (dedos.size === 1) { dono = e.pointerId; houvePinca = false; } else if (dedos.size === 2 && ao.livre()) { pinca = distancia(); houvePinca = true; }
  });
  const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    if (houvePinca && dedos.size === 2) { const n = distancia(); if (pinca && n) ao.aproximar(pinca / n); pinca = n; return; }
    if (e.pointerId !== dono) return;
    if (!d.arrasta && Math.hypot(d.x - d.x0, d.y - d.y0) > FOLGA) d.arrasta = true;
    if (!d.arrasta) return;
    if (ao.livre()) { ao.arrastar(dx, dy); return; }
    // o centro acompanha o dedo que passou do limite, para a volta ser imediata
    const l = Math.hypot(d.x - d.x0, d.y - d.y0);
    if (l > ALCANCE) { d.x0 += ((d.x - d.x0) / l) * (l - ALCANCE); d.y0 += ((d.y - d.y0) / l) * (l - ALCANCE); }
  });
  const soltar = (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    dedos.delete(e.pointerId);
    if (e.pointerId === dono) dono = null;
    if (e.type === 'pointerup' && !d.arrasta && !houvePinca) ao.tocar(d.tile);
  };
  for (const nome of ['pointerup', 'pointercancel']) canvas.addEventListener(nome, soltar);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); ao.aproximar(Math.exp(Math.sign(e.deltaY) * 0.1)); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const doDedo = () => { const d = dedos.get(dono); return d?.arrasta && !ao.livre() ? d : null; };
  return {
    ler() {
      const d = doDedo();
      if (d) return { x: (d.x - d.x0) / ALCANCE, z: (d.y - d.y0) / ALCANCE };
      let x = 0;
      let z = 0;
      for (const t of apertadas) { x += TECLAS[t][0]; z += TECLAS[t][1]; }
      const n = Math.hypot(x, z) || 1;
      return { x: x / n, z: z / n };
    },
    direcional() { const d = doDedo(); return d ? { x0: d.x0, y0: d.y0, x: d.x, y: d.y } : null; },
    soltarTudo() { apertadas.clear(); dedos.clear(); dono = null; },
  };
}
