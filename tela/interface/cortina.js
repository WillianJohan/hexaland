// A troca de cena no espírito do Bomberman: hexágonos cobrem a tela em onda, em espiral ou do centro para fora, o cartão
// aparece, a cena muda por trás e eles somem. Quem dá o relógio é o laço do jogo, então montar um mapa pesado atrás
// dela não come a animação.
const FECHA = 0.55;
const ABRE = 0.55; // segundos
const CORES = { campo: ['#8fd94f', '#7ccb42', '#a5e468'], sol: ['#ffd23f', '#ffc21a', '#ffe07a'], ceu: ['#5fd0ee', '#48bfe3', '#86dff5'], noite: ['#7a63c9', '#6a52ba', '#8d78d8'] };
const TINTA = '#2a1a3a';

// em que momento (0 a 1) cada hexágono começa a crescer; x e y vão de 0 a 1
const ORDENS = {
  onda: (x, y) => (x + y) / 2,
  centro: (x, y) => Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 1.42),
  fecha: (x, y) => 1 - Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 1.42),
  espiral: (x, y) => { const d = Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 1.42); return (((Math.atan2(y - 0.5, x - 0.5) / 6.2832 + 0.5 + d * 1.3) % 1) + d) / 2; },
};

export function criarCortina(raiz, som) {
  const tela = document.createElement('canvas');
  const g = tela.getContext('2d');
  const lugar = document.createElement('div');
  lugar.className = 'lugar-do-cartao';
  raiz.append(tela, lugar);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let fase = 'aberta';
  let k = 0;
  let pedido = null;
  let coberta = 0;
  let quadros = 0;
  let pecas = [];
  let raio = 40;
  let cores = CORES.campo;
  raiz.addEventListener('pointerdown', (e) => { if (pedido) pedido.minimo = 0; e.preventDefault(); });

  function medir(desenho) {
    const d = Math.min(2, devicePixelRatio || 1);
    tela.width = innerWidth * d;
    tela.height = innerHeight * d;
    raio = (Math.max(innerWidth, innerHeight) / 17) * d;
    pecas = [];
    const passo = raio * Math.sqrt(3);
    const ordem = ORDENS[desenho] ?? ORDENS.onda;
    for (let l = 0; l * raio * 1.5 < tela.height + raio; l++) {
      for (let c = 0; c * passo < tela.width + passo; c++) {
        const x = (c + (l % 2 ? 0.5 : 0)) * passo;
        const y = l * raio * 1.5;
        pecas.push({ x, y, quando: Math.max(0, Math.min(1, ordem(x / tela.width, y / tela.height))), cor: (c + l * 2) % 3 });
      }
    }
  }
  function hexa(x, y, r, giro) { g.beginPath(); for (let n = 0; n < 6; n++) { const a = giro + (n * Math.PI) / 3 + Math.PI / 6; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
  function pintar() {
    g.clearRect(0, 0, tela.width, tela.height);
    if (k <= 0) return;
    if (calmo.matches) { g.globalAlpha = k; g.fillStyle = cores[0]; g.fillRect(0, 0, tela.width, tela.height); g.globalAlpha = 1; return; }
    const CADA = 0.4;
    for (const p of pecas) {
      const t = Math.min(1, (k - p.quando * (1 - CADA)) / CADA);
      if (t <= 0) continue;
      const s = 1 - (1 - t) ** 3;
      const giro = (1 - s) * 1.6;
      if (t < 1) { g.fillStyle = TINTA; hexa(p.x, p.y, raio * s + raio * 0.1, giro); }
      g.fillStyle = cores[p.cor];
      hexa(p.x, p.y, raio * s * (t < 1 ? 1 : 1.03), giro);
    }
  }
  const ir = (nova) => { fase = nova; raiz.className = fase === 'aberta' ? '' : `cobre ${fase}`; document.body.classList.toggle('coberto', fase === 'fechada'); };

  return {
    get ativa() { return fase !== 'aberta'; },
    // `meio` muda a cena com a tela coberta; `cartao` devolve o que se lê enquanto isso
    trocar({ desenho = 'onda', abre = desenho, cor = 'campo', cartao = null, minimo = 0 }, meio) {
      pedido = { cartao, minimo, meio, abre };
      cores = CORES[cor];
      if (fase === 'aberta') { medir(desenho); k = 0; }
      if (fase !== 'fechada') { lugar.replaceChildren(); ir('fechando'); som.aviso('cortinaFecha'); } else quadros = coberta = 0;
    },
    quadro(dt) {
      if (fase === 'aberta') return;
      if (fase === 'fechando') { k = Math.min(1, k + dt / FECHA); pintar(); if (k === 1) { ir('fechada'); quadros = coberta = 0; } return; }
      if (fase === 'fechada') {
        quadros++;
        coberta += dt;
        // o cartão precisa de dois quadros na tela antes de a cena nova prender a página
        if (quadros === 1) { const no = pedido.cartao?.(); lugar.replaceChildren(...(no ? [no] : [])); }
        if (quadros === 3) { const { meio } = pedido; coberta = 0; meio?.(); }
        if (quadros > 5 && pedido && coberta >= pedido.minimo) { medir(pedido.abre); pintar(); lugar.replaceChildren(); pedido = null; ir('abrindo'); som.aviso('cortinaAbre'); }
        return;
      }
      k = Math.max(0, k - dt / ABRE);
      pintar();
      if (k === 0) ir('aberta');
    },
  };
}
