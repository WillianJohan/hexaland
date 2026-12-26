// Os ícones do jogo, desenhados aqui: grade de 24, contorno escuro e até três cores chapadas. O texto é todo nosso, nunca
// vem de jogador.
const T = '#141830';
const OURO = '#ffc928';
const ACO = '#e6eeff';
const COR = { madeira: '#d99a5b', escura: '#8a5632', pedra: '#c3cde4', verde: '#5fd34a', mar: '#38c6f4', coral: '#ff6b6b', roxo: '#b48aff', laranja: '#ff9a2b' };
const p = (d, f = 'none', extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const c = (x, y, r, f = 'none', extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const r = (x, y, l, a, f, q = 1.5, extra = '') => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${q}" fill="${f}" ${extra}/>`;
const linha = (d, cor = '#fff', g = 2.6) => p(d, 'none', `stroke="${cor}" stroke-width="${g}" stroke-linecap="round"`);
const espada = (giro = 0) => `<g transform="rotate(${giro} 12 12)">${p('M12 1.5l2.4 3.2v9.8h-4.8V4.7z', ACO)}${r(7.4, 14, 9.2, 2.6, OURO, 1.2)}${r(10.7, 16.4, 2.6, 5, COR.escura, 1.2)}</g>`;
const cabeca = (cor) => c(12, 8, 4.4, '#ffd3a8') + p('M7.4 8.2a4.6 4.6 0 0 1 9.2 0z', cor) + p('M4.4 21.4c0-5 3.2-7.4 7.6-7.4s7.6 2.4 7.6 7.4z', cor);

const DESENHOS = {
  // ---- recursos
  m: p('M3.2 14.6l11-9.4 5 4.8-10.4 9.8z', COR.madeira) + `<ellipse cx="6" cy="17.2" rx="3.7" ry="4" fill="#f6d3a0" transform="rotate(-42 6 17.2)"/>` + c(6, 17.2, 1.2, COR.escura, 'stroke="none"'),
  p: p('M3 17.5L6.4 8l6-3.6 6.2 4 2.4 8.4-5 3.6H6.6z', COR.pedra) + p('M12.4 4.4l-1.8 6.4 3.8 9.2', 'none') + p('M10.6 10.8L6.4 8M10.6 10.8l8-2.4', 'none'),
  c: p('M4 20.6C4.4 14 9 8.4 13.6 8.2l2.4 2.4c0 4.6-5.4 9.4-12 10z', COR.laranja) + p('M14 9.4c-1.6-3 .4-6 1.8-7 .2 2.2.4 3 .4 4 1.2-1.4 3-2 5.2-1.6-.4 2.6-2.8 5.4-6 5.800z', COR.verde) + p('M8.4 13.600l1.8 1.400M7 16.800l1.6 1.2'),
  tropas: p('M4 14.600a8 8.6 0 0 1 16 0z', ACO) + p('M12 6V2.600c3-1.6 5 .8 5.6 3l-4 1.200z', COR.coral) + r(2.6, 14, 18.8, 3.6, OURO, 1.8) + p('M8.6 17.600h6.800L14 21.600h-4z', '#ffd3a8'),
  // ---- habilidades
  giro: p('M20.6 12.400A8.6 8.6 0 1 1 13.8 3.600l-.6 3.400a5.2 5.2 0 1 0 4 5.600z', '#fff') + p('M11.8.8l6.4 4.4-6 4.600z', COR.mar) + `<g transform="translate(5.6 5.8) scale(.54)">${espada(45)}</g>`,
  investida: linha('M2 7h5M1.6 12h4M2 17h5', T, 4.4) + linha('M2 7h5M1.6 12h4M2 17h5') + p('M9 4.400l8.6 7.600L9 19.600v-4.200l3.6-3.400L9 8.600z', OURO) + p('M14.4 5.600l7.6 6.4-7.6 6.400v-3.400l3.4-3-3.4-3z', COR.coral),
  escudo: p('M3 8.800l6.6-3.400v13.200L3 15.200z', OURO) + p('M9.6 5.400l6-2.800v18.800l-6-2.800z', COR.laranja) + linha('M18.6 8.400c1.6 2 1.6 5.2 0 7.200M21 5.600c3 3.6 3 9.2 0 12.8', T, 4) + linha('M18.6 8.400c1.6 2 1.6 5.2 0 7.200M21 5.600c3 3.6 3 9.2 0 12.8', '#fff', 1.9),
  chuva: [[5, 1.5], [12, 5], [19, 1.5]].map(([x, y]) => p(`M${x - 1.1} ${y}h2.200v8.200h2.200L${x} ${y + 13.4} ${x - 3.3} ${y + 8.2}h2.200z`, COR.mar)).join('') + `<ellipse cx="12" cy="20.8" rx="9.6" ry="2.2" fill="${OURO}"/>`,
  rolar: p('M13.4 2.400L5 13.200h5L8 21.800l9.6-12h-5.200z', OURO) + linha('M17.4 15.600h4.400M15.6 19.400h5', T, 4.2) + linha('M17.4 15.600h4.400M15.6 19.400h5', '#fff', 2),
  flechona: p('M2 19.200l9.6-9.6 2.8 2.800L4.8 22z', COR.mar) + p('M10.4 5L21.6 2.4 19 13.600z', OURO) + p('M2.8 13.800l3.4.6.4 3.4', 'none') + p('M7.8 3.400l-3.2 4.200h3L5.6 11', 'none', `stroke="${OURO}" stroke-width="1.8"`),
  fogo: c(8.6, 15.2, 6.2, COR.escura) + c(7.4, 14, 1.5, COR.laranja, 'stroke="none"') + c(10.6, 17.2, 1.1, COR.laranja, 'stroke="none"') + p('M9.8 9.200C10 5.6 14 2 22 1.600c-1 3-2.4 4-3.4 5 1.4 0 2.2 0 3-.2-1.4 4.2-4.4 6.8-7.2 7.2-.4-2.2-2.2-4.2-4.6-4.400z', COR.laranja) + p('M13.2 9.200c1-2 2.6-3.6 5-4.6', 'none', `stroke="${OURO}" stroke-width="1.8"`),
  gelo: linha('M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17', T, 5.2) + linha('M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17', '#aeeeff', 2.7) + p('M12 7.600l3.8 2.200v4.400L12 16.400l-3.8-2.200V9.800z', COR.mar),
  cura: p('M12 21.600C4 16 2 12.2 2.4 8.4 3 4 8.8 2.6 12 7c3.2-4.4 9-3 9.6 1.4.4 3.8-1.6 7.6-9.6 13.200z', COR.verde) + p('M10.2 8.600h3.600v2.600h2.600v3.400h-2.600v2.600h-3.600v-2.600H7.600v-3.400h2.600z', '#fff', 'stroke-width="1.2"'),
  bombao: c(10.4, 14, 8, '#4a4f78') + r(13.6, 4.8, 4.4, 4, COR.pedra, 1, 'transform="rotate(42 15.8 6.8)"') + p('M17.6 5.400c1-1.6 2.2-2 3.6-1.6', 'none') + c(21.2, 3.8, 2, OURO) + p('M5.8 12.400c.4-1.8 1.6-3 3.2-3.4', 'none', 'stroke="#fff" stroke-width="2" stroke-linecap="round"'),
  mina: p('M3 17.600c0-6 4-8.6 9-8.600s9 2.6 9 8.600z', '#5a6190') + r(1.8, 16.8, 20.4, 4, '#3d4468', 2) + c(12, 8.2, 3, COR.coral) + linha('M5 5.200l2 2M19 5.200l-2 2M12 1.600v2', T, 2.2),
  foguete: p('M12 1.400c4 3.2 5 7 4.6 11.800H7.400C7 8.4 8 4.6 12 1.400z', '#fff') + p('M7.4 9.800L3.6 14v3.400l4-1.800zM16.6 9.800l3.8 4.200v3.400l-4-1.800z', COR.coral) + c(12, 8.2, 1.9, COR.mar) + p('M8.6 14.800h6.800c.4 3.2-1.4 5-3.4 7.6-2-2.6-3.8-4.4-3.4-7.600z', COR.laranja),
  ima: `<g transform="rotate(38 12 12)">${p('M3.4 3.400h5.400v8.400a3.2 3.2 0 0 0 6.4 0V3.400h5.400v8.600a8.6 8.6 0 0 1-17.2 0z', COR.coral)}${r(3.4, 2.4, 5.4, 4.6, ACO, 0.8)}${r(15.2, 2.4, 5.4, 4.6, ACO, 0.8)}</g>`,
  cupula: p('M2.400 18a9.6 12 0 0 1 19.2 0z', COR.mar) + p('M12 6v12M7.200 18c0-5 1.6-9.400 4.8-12 3.2 2.600 4.8 7 4.8 12', 'none', 'stroke="#fff" stroke-width="1.5"') + r(1.4, 17, 21.2, 4, OURO, 2),
  marretada: `<g transform="rotate(-38 12 10)">${r(10.4, 7, 3.2, 14, COR.madeira, 1.4)}${r(4.4, 1.8, 15.2, 7.6, COR.pedra, 1.8)}${r(4.4, 1.8, 3.8, 7.6, OURO, 1.4)}</g>` + linha('M3 21.400l2.6-2.400M12.400 22v-2.400M21.400 20.400l-2.600-1.600', T, 3.6) + linha('M3 21.400l2.6-2.400M12.400 22v-2.400M21.400 20.400l-2.600-1.600', OURO, 1.7),
  flor: p('M12 12v9.600', 'none', `stroke="${T}" stroke-width="4.6" stroke-linecap="round"`) + linha('M12 13v8.400', COR.verde, 2.2) + p('M12 20.600c-5 .4-7.600-1.600-8.400-4.800 4-.4 7 1 8.400 4.800zM12 20.600c5 .4 7.600-1.600 8.400-4.800-4-.4-7 1-8.400 4.800z', COR.verde) + [0, 1, 2, 3, 4].map((k) => c(12 + Math.sin(k * 1.257) * 4.6, 8 - Math.cos(k * 1.257) * 4.6, 2.9, '#ff8fc4')).join('') + c(12, 8, 3.2, OURO),
  cipo: linha('M2.400 20.600c4-8 6 1 9.600-5.600s1-9.600 5.600-10.600c3-.6 4.400 2 3 3.800-1.200 1.400-3 .6-2.800-.8', T, 5.2) + linha('M2.400 20.600c4-8 6 1 9.600-5.600s1-9.600 5.600-10.600c3-.6 4.400 2 3 3.800-1.200 1.400-3 .6-2.800-.8', COR.verde, 2.8) + p('M10.600 12.600C6 12.400 4.200 9.600 4.600 6c4 .4 6.200 2.600 6 6.600zM13.600 14.600c3.400-1.800 6.200-.8 8 2.200-3 2-6.200 1.400-8-2.200z', '#8ee86a'),
  cogumelo: p('M8.600 11.600h6.800l1.200 7.400c.2 1.600-1 2.600-2.400 2.600H9.800c-1.400 0-2.600-1-2.400-2.600z', '#ffe9cf') + p('M1.800 12.800C2 6.400 6.400 2.200 12 2.200s10 4.200 10.200 10.600c-6 1.600-14.400 1.600-20.400 0z', COR.roxo) + c(8, 8, 1.9, '#fff', 'stroke="none"') + c(14.4, 6.2, 1.6, '#fff', 'stroke="none"') + c(17.4, 10, 1.3, '#fff', 'stroke="none"'),
  // ---- evolução
  evoluir: p('M12 1.600l9 8.600h-5v4.400H8v-4.400H3z', COR.verde) + r(7.6, 16, 8.8, 2.800, OURO, 1.2) + r(7.6, 20, 8.8, 2.600, OURO, 1.2),
  torreta: r(5, 14, 14, 7.6, COR.pedra) + c(10.4, 11.2, 5.4, COR.mar) + r(12.4, 8.8, 10.2, 4.8, ACO, 1.6) + r(3.4, 19, 17.2, 3.2, OURO, 1.2),
  muralha: p('M2 6.400V2.400h4.600v2.800h3.200V2.400h4.400v2.800h3.200V2.400H22v19.200H2z', COR.pedra) + p('M2 11.400h20M2 16.400h20M8.600 6.400v5M15.400 6.400v5M5.400 11.400v5M12 11.400v5M18.600 11.400v5M8.600 16.400v5M15.400 16.400v5', 'none', 'stroke-width="1.5"'),
  passo: p('M7.400 3h6.200v8.400l6.800 3c1.4.6 2 1.800 2 3.600v2.400H7.400z', COR.laranja) + r(6.6, 19, 16.2, 3, '#fff', 1.2) + linha('M1.600 7.600h3.200M1.200 12h3.800M1.600 16.400h3.200', T, 4) + linha('M1.600 7.600h3.200M1.200 12h3.800M1.600 16.400h3.200', '#fff', 1.9),
  garra: p('M3 2.600c5.400 4.400 7.400 10.400 5.800 18.800C4.600 15.600 2.600 9.400 3 2.600zM10.200 2.600c5.400 4.400 7.400 10.400 5.800 18.800-4.200-5.800-6.200-12-5.800-18.800zM17.200 4.600c3.800 3.600 5 8.200 3.800 14.400-3-4.400-4.200-9-3.800-14.400z', COR.coral),
  fartura: p('M4.400 9.400h15.200c2 3 2.800 6 2 9-.6 2.200-2 3.200-4.400 3.200H6.800c-2.400 0-3.800-1-4.400-3.200-.8-3 0-6 2-9z', COR.madeira) + c(7.8, 7.6, 3.2, COR.coral) + c(16.4, 7.6, 3.2, COR.laranja) + c(12, 5.6, 3.6, COR.verde) + r(3, 9, 18, 3.2, COR.escura, 1.6),
  // ---- melhorias
  quantidade: `<g transform="translate(-3.2 -1.6) scale(.8)">${cabeca(COR.mar)}</g><g transform="translate(6.8 3.6) scale(.8)">${cabeca(OURO)}</g>`,
  frequencia: c(12, 13.2, 8.4, '#fff') + r(9.6, 1.4, 4.8, 3, OURO, 1) + linha('M12 8.800v4.600l3 2.2', T, 2.2), cadencia: '',
  forca: p('M3 12.600C4 7.4 6.6 4 9.6 3.200l3.2 1.2-.8 3-2.4.2-.8 3.200c3.4-1.8 9.2-1.6 11.6 2.4 1.6 3-.4 7-5.6 7.6-4.8.6-9.8-1.2-11.8-3.800z', '#ffc79a') + p('M9.4 13.400c1.2-1.2 3-1.6 4.6-1.2', 'none'),
  dano: p('M12 1.400l2.6 5.2 5.4-2-1.6 5.4 4.4 2.8-5 2.4 1 5.8-5-2.600L10 22.800l-1.8-5.2-6 .4 3.2-4.800L1.4 9.400l5.8-.4.4-5.800z', COR.laranja) + p('M12 7.600l1.4 2.8 3 .8-2.2 2 .4 3-2.6-1.4-2.8 1 .8-2.8-1.8-2.4 2.8-.4z', '#fff3b0', 'stroke="none"'),
  alcance: c(12, 12, 9.6, '#fff') + c(12, 12, 6, COR.coral) + c(12, 12, 2.4, '#fff'),
  producao: r(2.6, 14, 4.8, 7.4, COR.mar) + r(9.6, 9.6, 4.8, 11.8, COR.verde) + r(16.6, 5, 4.8, 16.4, OURO) + p('M3 8.600l6-4.4', 'none'),
  // ---- ações
  construir: `<g transform="rotate(-42 12 12)">${r(10.2, 8, 3.6, 14.6, COR.madeira, 1.6)}${p('M4.6 3.400h11.600l3.6 3v2.800H4.600z', COR.pedra)}</g>`,
  atacar: espada(45) + espada(-45), defender: p('M12 1.800l8.8 3v6.600c0 5.4-3.6 8.8-8.8 11-5.2-2.2-8.8-5.6-8.8-11V4.800z', COR.mar) + p('M12 1.800v20.600c5.2-2.2 8.8-5.6 8.8-11V4.800z', '#1580b0', 'stroke="none"') + p('M12 1.800l8.8 3v6.600c0 5.4-3.6 8.8-8.8 11-5.2-2.2-8.8-5.6-8.8-11V4.800z'),
  demolir: p('M5 8h14l-1.4 14H6.400z', COR.pedra) + r(3, 4.4, 18, 3.8, COR.coral) + p('M9 4.400V2h6v2.400M9.6 11.400v7M14.4 11.400v7', 'none'),
  ver: p('M1.6 12C5 6.6 8.4 4.8 12 4.800s7 1.8 10.4 7.200c-3.4 5.4-6.8 7.2-10.4 7.200S5 17.4 1.6 12z', '#fff') + c(12, 12, 4, COR.mar) + c(12, 12, 1.6, T, 'stroke="none"'),
  voltar: p('M10.6 3.200v4.600c7 0 11 3.8 11 12-2.4-4.2-5.6-5.6-11-5.600v4.600L2 11z', '#fff'),
  // ---- navegação
  pausa: r(5, 3.6, 5.2, 16.8, '#fff') + r(13.8, 3.6, 5.2, 16.8, '#fff'), continuar: p('M6 2.800l14.4 9.200L6 21.200z', '#fff'),
  fechar: linha('M5.4 5.400l13.2 13.200M18.6 5.400L5.4 18.6', T, 6.6) + linha('M5.4 5.400l13.2 13.200M18.6 5.400L5.4 18.6', '#fff', 3.4),
  esquerda: p('M15.6 2.600L19 6l-6 6 6 6-3.4 3.400L6 12z', '#fff'), direita: p('M8.4 2.600L5 6l6 6-6 6 3.4 3.400L18 12z', '#fff'),
  som: p('M2.6 8.800h4.600l6-5v16.400l-6-5H2.600z', '#fff') + linha('M16.4 8.400c1.8 2 1.8 5.2 0 7.200M19 5.200c3.6 3.8 3.6 9.8 0 13.6', '#fff', 2.2), mudo: p('M2.6 8.800h4.600l6-5v16.400l-6-5H2.600z', '#8d96c4') + linha('M16.6 9l5.2 6M21.8 9l-5.2 6', COR.coral, 2.6),
  musica: p('M8 4.600L20.4 2v13.400h-3V7.600l-6.4 1.400v9.400H8z', '#fff') + `<ellipse cx="7.2" cy="18.6" rx="4" ry="3.2" fill="${COR.mar}"/><ellipse cx="16.6" cy="15.8" rx="4" ry="3.2" fill="${COR.mar}"/>`,
  ajuda: p('M6.6 8.400C6.6 4.8 9 2.4 12.4 2.400s6 2 6 5.200c0 4-4.6 4-4.6 7.600h-3.800c0-5 4.4-5 4.4-7.4 0-1.2-.8-2-2.2-2s-2.2 1-2.2 2.600z', '#fff') + c(11.9, 19.4, 2.3, '#fff'),
  ajustes: linha('M3.6 7h16.800M3.6 17h16.8', T, 4.6) + linha('M3.6 7h16.800M3.6 17h16.8', '#fff', 2.2) + c(9, 7, 3.2, OURO) + c(15.6, 17, 3.2, OURO),
  editar: p('M3 21l1.2-5.600L15.6 4l4.4 4.400L8.6 19.800z', OURO) + p('M15.6 4l2-2c.8-.6 2-.4 2.8.4l1.2 1.200c.8.8 1 2 .4 2.800l-2 2z', COR.coral),
  sair: p('M3 2.600h11v4h-3V6H6.400v12H11v-1h3v4.400H3z', '#fff') + p('M13.4 7l8.2 5-8.2 5v-3.200H8.600v-3.600h4.800z', COR.coral), inicio: p('M12 2.200L1.8 11.600h3v9.800h14.400v-9.800h3z', '#fff') + r(9.4, 13.6, 5.2, 7.8, COR.mar, 1),
  trocar: linha('M3 8h15M13.4 3.400L18 8l-4.600 4.600M21 16H6M10.600 11.400L6 16l4.600 4.600', T, 5.4) + linha('M3 8h15M13.4 3.400L18 8l-4.600 4.600M21 16H6M10.600 11.400L6 16l4.600 4.600', '#fff', 2.6),
  repetir: p('M20.8 12.800a8.8 8.8 0 1 1-3-7.200L20.4 3v8h-8l2.8-2.800a5.2 5.2 0 1 0 2 4.600z', '#fff'),
  // ---- sala
  amigos: '', convidar: p('M1.8 11L22.2 2l-6.4 19.6-4.6-7z', '#fff') + p('M22.2 2L11.2 14.6', 'none'), copiar: r(3, 3, 12.6, 14, COR.mar) + r(8.4, 7, 12.6, 14.4, '#fff') + p('M11.6 12h6M11.6 16h6', 'none'),
  coroa: p('M2.4 6.400l5 4.400L12 3l4.6 7.8 5-4.4-2 13.200H4.400z', OURO), robo: r(3.4, 7, 17.2, 13.4, ACO, 4) + p('M12 7V3.4', 'none') + c(12, 2.8, 1.7, COR.coral) + c(8.6, 13, 2.1, COR.mar) + c(15.4, 13, 2.1, COR.mar) + p('M9 17.400h6', 'none'),
  // ---- estado
  certo: linha('M4.6 12.800l4.8 4.800L19.6 6.8', T, 7) + linha('M4.6 12.800l4.8 4.800L19.6 6.8', '#fff', 3.7), cadeado: p('M7 11V7.600a5 5 0 0 1 10 0V11', 'none', `stroke="${T}" stroke-width="5"`) + p('M7 11V7.600a5 5 0 0 1 10 0V11', 'none', 'stroke="#fff" stroke-width="2"') + r(4, 10.6, 16, 11, OURO, 2.6) + c(12, 16, 1.7, T, 'stroke="none"'),
  alerta: p('M12 1.800l11 19.400H1z', OURO) + r(10.7, 8.2, 2.6, 6.6, T, 1.2, 'stroke="none"') + c(12, 17.6, 1.5, T, 'stroke="none"'),
  semconexao: linha('M2.6 9.600c5.6-5.6 13.2-5.6 18.8 0M6.4 13.800c3.4-3.2 7.8-3.2 11.2 0', '#8d96c4', 2.8) + c(12, 18.6, 2.3, '#fff') + linha('M3.6 3.600l16.8 16.8', COR.coral, 3),
  bandeira: r(4, 1.8, 3, 20.6, '#fff4d6') + p('M7 3.200c5-2.4 8.2 2 14-.8v10.400c-5.8 2.8-9-1.6-14 .8z', COR.coral), nexo: p('M12 1.400l6.6 8.400L12 22.6 5.4 9.800z', COR.mar) + p('M12 1.400L9.6 9.8 12 22.600l2.4-12.800zM5.4 9.800h13.2', 'none'),
  relogio: c(12, 12, 9.6, '#fff') + linha('M12 6.400V12l3.8 2.4', T, 2.4), caveira: p('M3 10.800a9 8.8 0 0 1 18 0c0 3-1.2 4.8-3 6v4.400H6v-4.400c-1.8-1.2-3-3-3-6z', '#fff') + c(8.4, 11.4, 2.3, T, 'stroke="none"') + c(15.6, 11.4, 2.3, T, 'stroke="none"') + p('M10 18.400v2.800M14 18.400v2.8', 'none'),
  tesouro: p('M2.4 11.400c0-5 2.6-7.8 6-7.800h7.200c3.4 0 6 2.8 6 7.800z', COR.escura) + r(2.4, 11, 19.2, 10, COR.madeira) + r(9.6, 9, 4.8, 6, OURO, 1) + p('M6.6 4v7M17.4 4v7M6.6 11v10M17.4 11v10', 'none'),
  folhas: p('M3 21.400C2.4 13 5 8 8 5.600c1.4 4.8 1 10.8-.6 15.800z', COR.verde) + p('M21 21.400c.6-8.4-2-13.4-5-15.8-1.4 4.8-1 10.8.6 15.800z', COR.verde) + p('M8.4 21.400C7.4 12 9.4 5.6 12 2c2.6 3.6 4.6 10 3.6 19.400z', '#8be36a'),
  toque: p('M8.6 13V4.600a2 2 0 0 1 4 0v6l6 1.200c1.6.4 2.4 1.6 2.2 3.200l-.8 7H10L5 16.400c-1-1.4.6-3 2-2.200z', '#fff'), morro: p('M1.6 20.600L9 6.600l4.2 7L16 9.400l6.4 11.200z', COR.verde) + p('M9 6.600l-2.6 5 2.8 1.6 2.6-1.400z', '#fff', 'stroke-width="1.2"'),
};
DESENHOS.cadencia = DESENHOS.frequencia;
DESENHOS.amigos = DESENHOS.quantidade;

const prontos = new Map();
export function icone(nome, tamanho = 24) {
  let no = prontos.get(nome);
  if (!no) {
    no = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="${T}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${DESENHOS[nome] ?? ''}</svg>`, 'image/svg+xml').documentElement;
    prontos.set(nome, no);
  }
  const copia = document.importNode(no, true);
  copia.setAttribute('width', tamanho); copia.setAttribute('height', tamanho); copia.setAttribute('class', 'ic');
  return copia;
}
export const ICONES = Object.keys(DESENHOS);

// o tamanho do mapa em hexágonos de verdade: 7, 13 ou 19
export function mapinha(quantos, tamanho = 56) {
  const casas = [];
  for (let q = -2; q <= 2; q++) for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++) { const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); if (d < 2 || quantos === 19 || (quantos === 13 && (q === 0 || r === 0 || q + r === 0))) casas.push([q, r]); }
  const lado = 4.3;
  const hexa = casas.map(([q, r], k) => { const x = 20 + lado * Math.sqrt(3) * (q + r / 2); const y = 20 + lado * 1.5 * r; return `<path d="M${[0, 1, 2, 3, 4, 5].map((n) => `${(x + Math.sin((n * Math.PI) / 3) * lado).toFixed(2)} ${(y + Math.cos((n * Math.PI) / 3) * lado).toFixed(2)}`).join('L')}z" fill="${['#8fd94f', '#7ccb42', '#e0a86a'][(k * 5) % 7 === 3 ? 2 : k % 2]}"/>`; }).join('');
  const no = document.importNode(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" stroke="${T}" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true">${hexa}</svg>`, 'image/svg+xml').documentElement, true);
  no.setAttribute('width', tamanho); no.setAttribute('height', tamanho);
  return no;
}
