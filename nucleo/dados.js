// Todas as fichas do jogo. Número novo, tropa nova ou torre nova entra aqui.
// Distâncias em tiles quando o campo termina em "Tiles"; em unidades do mundo (1 tile = 3,46) no resto.
export const CORES = ['#2f8fff', '#ff4b4b', '#ffc21a', '#a35bff', '#1fcfc0', '#ff74b8'];
export const NOMES_CORES = ['Azul', 'Vermelho', 'Amarelo', 'Roxo', 'Turquesa', 'Rosa'];
// os dois lados do modo Times: um de cores frias, outro de cores quentes, para ver de longe quem é de quem
export const TIMES = [{ nome: 'Time Gelo', cores: [CORES[0], CORES[4], CORES[3]] }, { nome: 'Time Fogo', cores: [CORES[1], CORES[2], CORES[5]] }];
export const temTimes = (jogadores) => new Set(jogadores.map((j) => j.time)).size < jogadores.length;
export const coresDe = (jogadores) => (temTimes(jogadores) ? jogadores.map((j, k) => TIMES[j.time - 1].cores[jogadores.slice(0, k).filter((o) => o.time === j.time).length]) : jogadores.map((_, k) => CORES[k]));
// dono 0 é ninguém: não é do time de ninguém
export const mesmoTime = (jogadores, a, b) => a === b || (a > 0 && b > 0 && jogadores[a - 1].time === jogadores[b - 1].time);

export const TAMANHOS = {
  pequeno: { nome: 'Pequeno', raio: 13, vagas: 2, popMax: 50 },
  medio: { nome: 'Médio', raio: 18, vagas: 4, popMax: 40 },
  grande: { nome: 'Grande', raio: 23, vagas: 6, popMax: 30 },
};

export const REGRAS = {
  inicio: { m: 70, p: 30, c: 30 },
  gotejo: 0.35, // de cada recurso por segundo, do próprio nexus
  alcanceObraTiles: 3, // o herói constrói até esta distância
  visaoHeroiTiles: 6,
  visaoPredioTiles: 3,
  raioNexoTiles: 5, // terreno que já nasce seu
  raioBandeiraTiles: 4,
  curaEmCasa: 0.018, // fração da vida por segundo, em terreno próprio
  curaNoNexo: 0.08, // do herói, perto do nexus
  ruina: 0.04, // fração da vida que a construção perde por segundo em terreno perdido
  devolve: 0.5,
  renasce: 6, renasceMin: 0.8, renasceMax: 20,
  nivelMax: 10, porNivel: 0.07, xpNivel: 45,
  horaFinal: 480, // depois disto o dano em construção cresce sem parar, para a partida acabar
  doAlto: 1.15, // dano de quem bate de um terreno mais alto
  acharNaMoita: 4.2, // a esta distância quem está na moita aparece
  xp: { heroi: 40, bandeira: 25, derrubou: 18, nexo: 80, obra: 5 }, // pontos do herói por feito, dele ou das tropas
  grupo: 3, // quantos reforços se juntam antes de sair para o ataque
};

export const BANDEIRA = {
  vida: 320, raio: 0.6, circulo: 5.4, // raio do círculo de captura
  neutra: 5, // segundos para o herói tomar uma bandeira sem dono
  inimiga: 9, // segundos a mais para baixar a de um rival
  pesoTropa: 0.4, pesoMax: 3, // cada tropa vale 0,4 de herói; o conjunto vale no máximo 3
  regenera: 6,
};

// o que há para achar no mapa
export const COISAS = {
  caixote: { nome: 'Caixote', raio: 0.95, vida: 45, texto: 'Quebre para ganhar recurso ou vida.' },
  barril: { nome: 'Barril explosivo', raio: 0.75, vida: 18, area: 4.4, dano: 75, texto: 'Acerte quando houver rival do lado.' },
  bau: { nome: 'Tesouro', raio: 0.95, vida: 1, texto: 'Fique perto por 2 segundos para abrir. Dá recursos, vida cheia e força por um tempo.' },
};
export const TESOURO = { primeiro: 40, cada: 70, perto: 3.4, segundos: 2, ganho: { m: 50, p: 50, c: 50 }, xp: 35, furia: 10 };

export const NEXO = { vida: 2400, raio: 2.3, alcanceTiles: 5, dano: 26, ritmo: 0.75, visaoTiles: 7, raioExtra: 1.6, ruinaFinal: 0.01 }; // na hora final todo nexus se gasta, menos o de quem tem mais bandeiras; o extra, 3 vezes mais

// `mira` diz como a habilidade aponta: 'eu' (em volta do herói), 'area' (círculo num ponto), 'linha' (reta) ou 'salto'
// (para onde o herói vai). `auto` é o que um toque simples faz quando não há rival por perto.
export const HEROIS = [
  {
    id: 'espada', nome: 'Bravo', titulo: 'Guerreiro', frase: 'Entra na frente e segura a briga.',
    vida: 480, dano: 27, ritmo: 0.65, alcance: 3.1, velocidade: 6.9, area: 0, predio: 1,
    habilidades: [
      { id: 'giro', nome: 'Redemoinho', recarga: 8, mira: 'eu', alcance: 0, raio: 4.2, texto: 'Gira com a espada por quase 2 segundos. Ande para levar o giro até eles.' },
      { id: 'investida', nome: 'Arrastão', recarga: 9, mira: 'linha', alcance: 10, largura: 1.6, texto: 'Corre em linha reta e leva junto quem estiver no caminho.' },
      { id: 'escudo', nome: 'Grito de guerra', recarga: 17, mira: 'eu', alcance: 0, raio: 9, texto: 'Você e as tropas perto ficam protegidos e batem mais rápido por 5 segundos.' },
    ],
  },
  {
    id: 'arco', nome: 'Faísca', titulo: 'Arqueira', frase: 'Acerta de longe e não para quieta.',
    vida: 290, dano: 17, ritmo: 0.6, alcance: 13, velocidade: 7.1, area: 0, predio: 0.8, tiro: 'flecha',
    habilidades: [
      { id: 'chuva', nome: 'Chuva de flechas', recarga: 11, mira: 'area', alcance: 15, raio: 4.2, texto: 'Flechas caem na área por 3 segundos e deixam os rivais lentos.' },
      { id: 'rolar', nome: 'Esquiva', recarga: 7, mira: 'salto', alcance: 8, texto: 'Desliza para fugir ou cercar e atira em dobro por 3 segundos.' },
      { id: 'flechona', nome: 'Flecha-raio', recarga: 13, mira: 'linha', alcance: 24, largura: 1.2, texto: 'Atravessa tudo em linha reta e paralisa quem acertar.' },
    ],
  },
  {
    id: 'mago', nome: 'Orion', titulo: 'Mago', frase: 'Controla a briga e cuida da tropa.',
    vida: 290, dano: 23, ritmo: 0.9, alcance: 11.5, velocidade: 6.7, area: 1.8, predio: 0.9, tiro: 'magia',
    habilidades: [
      { id: 'fogo', nome: 'Meteoro', recarga: 9, mira: 'area', alcance: 14, raio: 3.6, texto: 'Cai do céu, explode e deixa o chão queimando.' },
      { id: 'gelo', nome: 'Prisão de gelo', recarga: 14, mira: 'area', alcance: 11, raio: 4.4, texto: 'Congela por 2 segundos todo rival dentro do círculo.' },
      { id: 'cura', nome: 'Fonte de vida', recarga: 16, mira: 'area', auto: 'eu', alcance: 10, raio: 5.2, texto: 'Um círculo que cura você e suas tropas por 5 segundos.' },
    ],
  },
  {
    id: 'bomba', nome: 'Pavio', titulo: 'Bombardeiro', frase: 'Construção na frente dele não dura.',
    vida: 330, dano: 26, ritmo: 1.15, alcance: 10, velocidade: 6.7, area: 2.6, predio: 1.45, tiro: 'bomba',
    habilidades: [
      { id: 'bombao', nome: 'Bombona', recarga: 10, mira: 'area', alcance: 13, raio: 4.6, texto: 'Bomba gigante. Causa o dobro de dano em construção.' },
      { id: 'mina', nome: 'Armadilha', recarga: 6, mira: 'area', auto: 'pe', alcance: 9, raio: 3.6, texto: 'Mina escondida que explode quando pisam. Até 4 no mapa.' },
      { id: 'foguete', nome: 'Mochila-foguete', recarga: 12, mira: 'salto', alcance: 13, raio: 3.4, texto: 'Voa por cima de tudo. Explode ao sair e ao pousar.' },
    ],
  },
  {
    id: 'forja', nome: 'Bigorna', titulo: 'Robô de forja', frase: 'Lento e enorme: o time briga atrás dele.',
    vida: 580, dano: 34, ritmo: 0.95, alcance: 3.2, velocidade: 6.2, area: 0, predio: 1.3,
    habilidades: [
      { id: 'ima', nome: 'Ímã', recarga: 9, mira: 'linha', alcance: 13, largura: 2.2, texto: 'Puxa para perto dele todo rival que estiver na faixa.' },
      { id: 'cupula', nome: 'Cúpula', recarga: 16, mira: 'eu', alcance: 0, raio: 5.5, texto: 'Por 5 segundos, tiro de fora não acerta ninguém do seu time aqui dentro.' },
      { id: 'marretada', nome: 'Marretada', recarga: 12, mira: 'salto', auto: 'rival', alcance: 10, raio: 3.8, texto: 'Salta e esmaga o chão. Quem estiver embaixo fica sem ação por um instante.' },
    ],
  },
  {
    id: 'planta', nome: 'Jade', titulo: 'Botânica', frase: 'Planta uma emboscada e deixa o rival vir.',
    vida: 310, dano: 18, ritmo: 0.7, alcance: 11.5, velocidade: 7, area: 0, predio: 0.8, tiro: 'semente',
    habilidades: [
      { id: 'flor', nome: 'Flor atiradora', recarga: 12, mira: 'area', auto: 'pe', alcance: 8, raio: 9, texto: 'Uma flor que atira sozinha nos rivais por 8 segundos.' },
      { id: 'cipo', nome: 'Cipó', recarga: 11, mira: 'linha', alcance: 14, largura: 1.5, texto: 'Raízes saem do chão em linha reta e prendem os pés de quem pegar.' },
      { id: 'cogumelo', nome: 'Cogumelo-mola', recarga: 10, mira: 'salto', alcance: 10, raio: 3.6, texto: 'Quica para longe e deixa no lugar uma nuvem que machuca e atrasa.' },
    ],
  },
];
export const heroiPorId = (id) => HEROIS.find((h) => h.id === id);

export const TROPAS = {
  soldado: { nome: 'Soldado', vida: 62, dano: 8, ritmo: 0.9, alcance: 1.3, velocidade: 4.4, predio: 1, comida: 4, xp: 4 },
  arqueiro: { nome: 'Arqueiro', vida: 36, dano: 7, ritmo: 1.1, alcance: 11.5, velocidade: 4.1, predio: 0.5, comida: 5, xp: 5, tiro: 'flecha' },
  javali: { nome: 'Javali', vida: 105, dano: 12, ritmo: 1, alcance: 1.6, velocidade: 6.4, predio: 0.8, comida: 9, xp: 8 },
  catapulta: { nome: 'Catapulta', vida: 85, dano: 20, ritmo: 2.6, alcance: 18, velocidade: 3.1, predio: 3.2, comida: 15, xp: 12, tiro: 'pedra', area: 2.2, cerco: true },
};
export const VISAO_TROPA = 5; // tiles que a tropa enxerga

// `em`: em que tile se constrói. `familia` decide o painel e as trilhas de melhoria.
export const CONSTRUCOES = {
  serraria: { nome: 'Serraria', familia: 'mina', em: ['arvore'], custo: { m: 25 }, vida: 240, obra: 4, recurso: 'm', porSeg: 0.65, texto: 'Dá madeira. Rende mais com árvores em volta.' },
  pedreira: { nome: 'Pedreira', familia: 'mina', em: ['pedra'], custo: { m: 35 }, vida: 280, obra: 5, recurso: 'p', porSeg: 0.5, texto: 'Dá pedra. Rende mais com pedras em volta.' },
  horta: { nome: 'Horta', familia: 'mina', em: ['grama', 'terra', 'moita'], custo: { m: 20 }, vida: 130, obra: 3, recurso: 'c', colheita: 8, rende: { grama: 5, moita: 5, terra: 9 }, texto: 'Dá comida a cada colheita. Na terra rende quase o dobro.' },
  quartel: { nome: 'Quartel', familia: 'quartel', em: ['grama', 'terra', 'moita'], custo: { m: 60, p: 20 }, vida: 420, obra: 7, tropa: 'soldado', cada: 5, max: 5, texto: 'Um soldado a cada 5 s, até 5.' },
  arqueria: { nome: 'Arqueria', familia: 'quartel', em: ['grama', 'terra', 'moita'], custo: { m: 80, p: 25 }, vida: 340, obra: 7, tropa: 'arqueiro', cada: 6, max: 4, texto: 'Arqueiros que atiram de longe.' },
  curral: { nome: 'Curral', familia: 'quartel', em: ['grama', 'terra', 'moita'], custo: { m: 90, p: 45 }, vida: 380, obra: 9, tropa: 'javali', cada: 8, max: 3, texto: 'Javalis fortes e muito rápidos.' },
  oficina: { nome: 'Oficina', familia: 'quartel', em: ['grama', 'terra', 'moita'], custo: { m: 110, p: 90 }, vida: 380, obra: 11, tropa: 'catapulta', cada: 14, max: 2, texto: 'Catapultas que derrubam construção de longe.' },
  torre: { nome: 'Torre de flechas', curto: 'Flechas', familia: 'torre', em: ['grama', 'terra', 'moita'], custo: { m: 40, p: 40 }, vida: 460, obra: 6, alcanceTiles: 5, dano: 11, ritmo: 0.7, tiro: 'flecha', texto: 'Tiro rápido, alcance de 5 tiles.' },
  canhao: { nome: 'Torre-canhão', curto: 'Canhão', familia: 'torre', em: ['grama', 'terra', 'moita'], custo: { m: 60, p: 80 }, vida: 540, obra: 8, alcanceTiles: 5, dano: 26, ritmo: 1.9, tiro: 'bomba', area: 3, texto: 'Acerta grupos inteiros.' },
  gelo: { nome: 'Torre de gelo', curto: 'Gelo', familia: 'torre', em: ['grama', 'terra', 'moita'], custo: { m: 50, p: 60 }, vida: 420, obra: 7, alcanceTiles: 4, dano: 6, ritmo: 0.9, tiro: 'gelo', area: 2, lento: 2, texto: 'Deixa os inimigos lentos.' },
  mirante: { nome: 'Mirante', familia: 'torre', em: ['grama', 'terra', 'moita'], custo: { m: 80, p: 110 }, vida: 380, obra: 10, alcanceTiles: 9, dano: 46, ritmo: 2.8, tiro: 'flechona', texto: 'Alcance de 9 tiles, tiro forte e lento.' },
  nexo: { nome: 'Nexus', familia: 'nexo', em: ['grama', 'terra', 'moita'], custo: { m: 160, p: 160, c: 60 }, vida: 1300, obra: 18, texto: 'Um por área. Atira, cura, protege a bandeira daqui e te mantém no jogo.' },
};
export const ORDEM_CONSTRUCOES = Object.keys(CONSTRUCOES);
export const RECURSOS = { m: { nome: 'Madeira' }, p: { nome: 'Pedra' }, c: { nome: 'Comida' } };
export const RAIO_PREDIO = 1.2;

// A evolução é do jogador, não da construção: cada linha vale para tudo daquele tipo no mapa, de pé ou ainda por fazer.
// `passos` diz qual dos números da construção (nv) cada nível melhora.
const PASSOS = { quartel: [2, 0, 1, 2, 0, 1], torre: [0, 1, 2, 0, 1, 2], mina: [0, 0, 0] };
export const GANHOS = { quartel: ['quantidade', 'frequencia', 'forca'], torre: ['dano', 'cadencia', 'alcance'], mina: ['producao'] };
// quanto cada nível das linhas do nexus e das habilidades soma
export const POR_NIVEL = { torreta: 0.35, muralha: 0.25, blindagem: 0.07, passo: 0.06, garra: 0.08, fartura: 0.12, habForca: 0.22, habRecarga: 0.08 };
const doNexo = (nome, texto, custo) => ({ grupo: 'nexo', nome, texto, max: 3, custo });
const doHeroi = (n) => ({ grupo: 'heroi', hab: n, max: 3, custo: { m: 35, p: 35, c: 35 } });
export const LINHAS = {
  ...Object.fromEntries(Object.entries(CONSTRUCOES).filter(([, f]) => PASSOS[f.familia]).map(([tipo, f]) => [tipo, { grupo: 'obras', nome: f.nome, max: PASSOS[f.familia].length, passos: PASSOS[f.familia], custo: f.custo }])),
  torreta: doNexo('Torreta', 'O tiro do nexus fica 35% mais forte.', { m: 60, p: 90 }),
  muralha: doNexo('Muralha', 'Nexus com 25% mais vida. Herói e tropas levam 7% menos dano.', { m: 50, p: 110 }),
  passo: doNexo('Passo leve', 'Herói e tropas andam 6% mais rápido.', { m: 70, c: 70 }),
  garra: doNexo('Garra', 'Herói, tropas e torres batem 8% mais forte.', { p: 80, c: 70 }),
  fartura: doNexo('Fartura', 'Serraria, pedreira e horta rendem 12% a mais.', { m: 80, p: 50 }),
  hab0: doHeroi(0), hab1: doHeroi(1), hab2: doHeroi(2),
};
export const ORDEM_LINHAS = Object.keys(LINHAS);
export const tempoLinha = (n) => 8 + n * 4; // segundos até o nível n + 1 ficar pronto
export const nivelPedido = (id, n) => (LINHAS[id].grupo === 'heroi' ? 2 + n * 2 : 0); // do herói, para evoluir a habilidade
export function custoLinha(id, n) {
  const { custo, grupo } = LINHAS[id];
  const k = { obras: 1.1 + 0.55 * n, nexo: 1 + 0.7 * n, heroi: 1 + n }[grupo];
  const saida = {};
  for (const r of ['m', 'p', 'c']) if (custo[r]) saida[r] = Math.round((custo[r] * k) / 5) * 5;
  const familia = CONSTRUCOES[id]?.familia;
  if (familia === 'mina') saida.p = 20 * (n + 1);
  if (familia === 'quartel') saida.c = 35 * (n + 1); // tropa melhor come mais
  return saida;
}
// o que já está evoluído, do jeito compacto que a vista manda
export const lerEvolucao = (texto) => Object.fromEntries(ORDEM_LINHAS.map((id, k) => [id, Number(texto?.[k] ?? 0)]));
export const podePagar = (rec, custo) => ['m', 'p', 'c'].every((r) => (custo[r] ?? 0) <= rec[r] + 1e-6);

// os números que valem com as melhorias aplicadas
export const maxTropas = (tipo, nv) => CONSTRUCOES[tipo].max + nv[0] * (CONSTRUCOES[tipo].max > 2 ? 2 : 1);
export const intervaloTreino = (tipo, nv) => CONSTRUCOES[tipo].cada * 0.8 ** nv[1];
export const forcaTropa = (nv) => 1 + 0.25 * nv[2];
export const danoTorre = (tipo, nv) => CONSTRUCOES[tipo].dano * (1 + 0.3 * nv[0]);
export const ritmoTorre = (tipo, nv) => CONSTRUCOES[tipo].ritmo * 0.8 ** nv[1];
export const alcanceTorre = (tipo, nv) => CONSTRUCOES[tipo].alcanceTiles + nv[2];

// pensa: segundos entre decisões; dano: força dos golpes; exercito/teto: tropas na primeira e na maior onda; habil: chance
// de usar poder; tregua: segundos até o primeiro ataque a alguém; os três últimos limitam quartéis, bandeiras e nível
export const DIFICULDADES = {
  passeio: { nome: 'Passeio', pensa: 3, renda: 0.45, dano: 0.55, exercito: 6, teto: 8, habil: 0.05, tregua: 270, quarteis: 1, bandeiras: 1, evolui: 0 },
  facil: { nome: 'Fácil', pensa: 2.2, renda: 0.6, dano: 0.7, exercito: 8, teto: 12, habil: 0.15, tregua: 180, quarteis: 2, bandeiras: 2, evolui: 1 },
  medio: { nome: 'Médio', pensa: 1.5, renda: 0.8, dano: 0.88, exercito: 10, teto: 18, habil: 0.35, tregua: 110, quarteis: 3, bandeiras: 3, evolui: 2 },
  dificil: { nome: 'Difícil', pensa: 1.2, renda: 0.88, dano: 0.92, exercito: 12, teto: 20, habil: 0.5, tregua: 80, quarteis: 4, bandeiras: 4, evolui: 2 },
  insano: { nome: 'Insano', pensa: 0.5, renda: 1.1, dano: 1, exercito: 14, teto: 28, habil: 0.9, tregua: 0, quarteis: 9, bandeiras: 99, evolui: 9 },
};
