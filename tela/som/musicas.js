// As partituras: compasso de oito colcheias, um acorde por compasso, melodia em notas MIDI (0 = pausa, -1 = segura).
export const ACORDES = {
  C: [48, 52, 55], D: [50, 54, 57], Dm: [50, 53, 57], E: [52, 56, 59], Em: [52, 55, 59], F: [53, 57, 60], G: [55, 59, 62], Gm: [55, 58, 62], A: [57, 61, 64], Am: [57, 60, 64], Bb: [58, 62, 65], Bm: [59, 62, 66], Cm: [48, 51, 55], Eb: [51, 55, 58], Ab: [56, 60, 63],
};
const notas = (texto) => texto.trim().split(/[\s|]+/).map(Number);

export const TEMAS = {
  // tela inicial: assobio preguiçoso de manhã na fazendinha
  menu: {
    colcheia: 0.2, solo: 'assobio', base: 'dedilhado',
    acordes: 'C Am F G C Am F G F G Em Am Dm G C C'.split(' '),
    melodia: notas(`
      76 -1 79 -1 84 -1 83 79 | 81 -1 -1 79 76 -1 0 0 | 77 -1 81 -1 84 -1 81 77 | 79 -1 -1 -1 0 0 74 75 |
      76 -1 79 -1 84 -1 86 88 | 84 -1 -1 81 76 -1 0 0 | 81 -1 79 77 76 -1 74 77 | 74 -1 -1 -1 0 0 0 0 |
      81 -1 81 84 -1 81 77 -1 | 79 -1 79 83 -1 79 74 -1 | 76 -1 79 83 -1 79 76 -1 | 72 -1 76 81 -1 -1 0 0 |
      77 76 77 81 -1 77 74 -1 | 79 78 79 83 -1 86 83 -1 | 84 -1 79 -1 76 -1 74 -1 | 72 -1 -1 -1 0 0 0 0`),
  },
  // partida 1: marimba saltitante
  passeio: {
    colcheia: 0.165, solo: 'marimba', base: 'pulo',
    acordes: 'G G C D G Em C D C D Bm Em C D G G'.split(' '),
    melodia: notas(`
      67 0 71 74 0 71 74 79 | 78 -1 74 71 -1 0 67 69 | 72 0 76 79 0 76 72 76 | 74 -1 78 81 -1 0 0 0 |
      79 0 74 71 0 74 79 83 | 83 -1 79 76 -1 0 74 76 | 76 74 72 0 76 74 72 0 | 74 78 81 -1 0 0 74 78 |
      79 -1 76 -1 72 76 79 -1 | 81 -1 78 -1 74 78 81 -1 | 78 -1 74 -1 71 74 78 -1 | 79 -1 76 71 -1 0 0 0 |
      72 76 79 84 -1 79 76 -1 | 74 78 81 86 -1 81 78 -1 | 79 0 83 0 86 0 83 81 | 79 -1 0 67 79 -1 0 0`),
  },
  // partida 2: flauta de aventura
  trilha: {
    colcheia: 0.175, solo: 'flauta', base: 'marcha',
    acordes: 'D A Bm G D A G A Bm G D A G A D D'.split(' '),
    melodia: notas(`
      74 -1 -1 76 78 -1 81 -1 | 76 -1 -1 73 69 -1 -1 -1 | 71 -1 74 -1 78 -1 76 74 | 79 -1 -1 78 74 -1 -1 -1 |
      81 -1 -1 83 81 -1 78 -1 | 76 -1 -1 81 85 -1 -1 -1 | 83 -1 79 -1 74 -1 79 83 | 81 -1 -1 -1 -1 -1 0 0 |
      78 -1 78 81 83 -1 81 78 | 79 -1 79 83 86 -1 83 79 | 78 -1 74 78 81 -1 78 74 | 76 -1 73 76 81 -1 -1 -1 |
      83 81 79 -1 78 76 74 -1 | 76 78 79 -1 81 -1 85 -1 | 86 -1 -1 81 78 -1 81 -1 | 74 -1 -1 -1 0 0 0 0`),
  },
  // partida 3: videogame antigo, mais sapeca
  sapeca: {
    colcheia: 0.15, solo: 'quadrada', base: 'pulo',
    acordes: 'F F Bb C F Dm Bb C Dm Am Bb F Gm C F F'.split(' '),
    melodia: notas(`
      77 0 77 0 81 77 72 0 | 77 0 81 0 84 81 77 0 | 82 0 82 81 79 77 74 0 | 76 0 79 0 84 -1 0 0 |
      77 0 77 0 81 77 84 0 | 86 0 84 81 77 0 74 0 | 74 77 82 0 81 79 77 74 | 72 76 79 0 72 -1 0 0 |
      74 -1 77 81 0 81 77 74 | 72 -1 76 81 0 81 76 72 | 74 -1 77 82 0 82 77 74 | 72 77 81 84 -1 0 0 0 |
      79 0 82 0 86 0 82 79 | 84 0 82 0 79 0 76 72 | 77 0 81 84 0 81 77 0 | 77 -1 0 72 77 -1 0 0`),
  },
  // nexus em perigo ou tudo no fim
  perigo: {
    colcheia: 0.135, solo: 'quadrada', base: 'corrida',
    acordes: 'Am Am F G Am C Dm E'.split(' '),
    melodia: notas(`
      69 69 72 69 76 -1 74 72 | 69 69 72 76 81 -1 76 72 | 77 77 76 74 72 -1 69 72 | 74 74 72 71 67 -1 71 74 |
      76 -1 81 -1 80 81 83 84 | 79 -1 76 -1 72 76 79 84 | 86 84 81 77 74 77 81 86 | 80 -1 76 -1 71 68 64 0`),
  },
  vitoria: {
    colcheia: 0.14, solo: 'marimba', base: 'marcha', uma: true,
    acordes: 'C F G C F G C C'.split(' '),
    melodia: notas(`
      72 72 72 0 76 -1 79 -1 | 81 81 81 0 84 -1 -1 -1 | 83 -1 79 83 86 -1 83 -1 | 84 -1 79 76 72 -1 0 0 |
      77 81 84 -1 81 84 89 -1 | 79 83 86 -1 83 86 91 -1 | 88 -1 84 -1 88 -1 91 -1 | 96 -1 -1 -1 -1 -1 0 0`),
  },
  derrota: {
    colcheia: 0.24, solo: 'assobio', base: 'dedilhado', uma: true,
    acordes: 'Am F Dm E Am Am'.split(' '),
    melodia: notas(`
      76 -1 74 -1 72 -1 -1 -1 | 77 -1 76 -1 72 -1 -1 -1 | 74 -1 72 -1 69 -1 65 -1 | 68 -1 71 -1 76 -1 -1 -1 |
      72 -1 71 -1 69 -1 -1 -1 | 57 -1 -1 -1 -1 -1 0 0`),
  },
};
export const PARTIDAS = ['passeio', 'trilha', 'sapeca'];
