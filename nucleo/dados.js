// Todas as fichas do jogo. Número novo, tropa nova ou torre nova entra aqui.
// Distâncias em tiles quando o campo termina em "Tiles"; em unidades do mundo (1 tile = 3,46) no resto.
export const CORES = ['#2f8fff', '#ff4b4b', '#ffc21a', '#a35bff', '#1fcfc0', '#ff74b8'];
export const NOMES_CORES = ['Azul', 'Vermelho', 'Amarelo', 'Roxo', 'Turquesa', 'Rosa'];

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
  grupo: 3, // quantos reforços se juntam antes de sair para o ataque
};

export const BANDEIRA = {
  vida: 320, raio: 0.6, circulo: 5.4, // raio do círculo de captura
  neutra: 5, // segundos para o herói tomar uma bandeira sem dono
  inimiga: 9, // segundos a mais para baixar a de um rival
  pesoTropa: 0.4, pesoMax: 3, // cada tropa vale 0,4 de herói; o conjunto vale no máximo 3
  regenera: 6,
};

export const NEXO = { vida: 2400, raio: 2.3, alcanceTiles: 5, dano: 26, ritmo: 0.75, visaoTiles: 7 };

export const HEROIS = [
  {
    id: 'espada', nome: 'Bento', titulo: 'Espadachim', icone: '⚔️', frase: 'Aguenta tranco e briga de perto.',
    vida: 480, dano: 27, ritmo: 0.65, alcance: 3.1, velocidade: 6.9, area: 0, predio: 1,
    habilidades: [
      { id: 'giro', nome: 'Pião', icone: '🌀', recarga: 7, texto: 'Gira e acerta todo mundo em volta.' },
      { id: 'investida', nome: 'Investida', icone: '💨', recarga: 9, texto: 'Avança rápido e derruba quem estiver no caminho.' },
      { id: 'escudo', nome: 'Escudão', icone: '🛡️', recarga: 16, texto: 'Protege você e as tropas por perto.' },
    ],
  },
  {
    id: 'arco', nome: 'Lila', titulo: 'Arqueira', icone: '🏹', frase: 'Acerta de longe e escapa rolando.',
    vida: 290, dano: 17, ritmo: 0.6, alcance: 13, velocidade: 7.1, area: 0, predio: 0.8, tiro: 'flecha',
    habilidades: [
      { id: 'chuva', nome: 'Chuva de flechas', icone: '🌧️', recarga: 11, texto: 'Flechas caem numa área por 3 segundos.' },
      { id: 'rolar', nome: 'Rolamento', icone: '🤸', recarga: 7, texto: 'Rola e atira muito mais rápido por 3 segundos.' },
      { id: 'flechona', nome: 'Flechona', icone: '🎯', recarga: 13, texto: 'Uma flecha enorme que atravessa tudo.' },
    ],
  },
  {
    id: 'mago', nome: 'Zuzo', titulo: 'Mago', icone: '🔮', frase: 'Queima, congela e cura a turma.',
    vida: 270, dano: 20, ritmo: 0.9, alcance: 11.5, velocidade: 6.7, area: 1.8, predio: 0.9, tiro: 'magia',
    habilidades: [
      { id: 'fogo', nome: 'Bola de fogo', icone: '🔥', recarga: 8, texto: 'Explode e deixa o chão queimando.' },
      { id: 'gelo', nome: 'Congelar', icone: '❄️', recarga: 14, texto: 'Para todos os inimigos em volta por 2 segundos.' },
      { id: 'cura', nome: 'Bênção', icone: '💖', recarga: 15, texto: 'Cura você e as tropas por perto.' },
    ],
  },
  {
    id: 'bomba', nome: 'Tito', titulo: 'Bombeador', icone: '💣', frase: 'Construção é com ele: derruba tudo.',
    vida: 330, dano: 26, ritmo: 1.15, alcance: 10, velocidade: 6.7, area: 2.6, predio: 1.7, tiro: 'bomba',
    habilidades: [
      { id: 'bombao', nome: 'Bombão', icone: '💥', recarga: 10, texto: 'Bomba gigante. Dano dobrado em construção.' },
      { id: 'mina', nome: 'Mina', icone: '🧨', recarga: 6, texto: 'Armadilha escondida. Dá para ter até 4.' },
      { id: 'foguete', nome: 'Pulo-foguete', icone: '🚀', recarga: 11, texto: 'Estoura o chão e voa para longe.' },
    ],
  },
];
export const heroiPorId = (id) => HEROIS.find((h) => h.id === id);

export const TROPAS = {
  soldado: { nome: 'Soldado', icone: '🗡️', vida: 62, dano: 8, ritmo: 0.9, alcance: 1.3, velocidade: 4.4, predio: 1, comida: 4, xp: 4 },
  arqueiro: { nome: 'Arqueiro', icone: '🏹', vida: 36, dano: 7, ritmo: 1.1, alcance: 11.5, velocidade: 4.1, predio: 0.5, comida: 5, xp: 5, tiro: 'flecha' },
  javali: { nome: 'Javali', icone: '🐗', vida: 105, dano: 12, ritmo: 1, alcance: 1.6, velocidade: 6.4, predio: 0.8, comida: 9, xp: 8 },
  catapulta: { nome: 'Catapulta', icone: '🪨', vida: 85, dano: 20, ritmo: 2.6, alcance: 18, velocidade: 3.1, predio: 3.2, comida: 15, xp: 12, tiro: 'pedra', area: 2.2, cerco: true },
};
export const VISAO_TROPA = 5; // tiles que a tropa enxerga

// trilhas de melhoria: cada uma vai até o nível 3
export const TRILHAS = {
  quartel: [
    { id: 'quantidade', nome: 'Quantidade', icone: '👥', texto: '+2 na tropa' },
    { id: 'frequencia', nome: 'Frequência', icone: '⏱️', texto: 'treina 20% mais rápido' },
    { id: 'forca', nome: 'Força', icone: '💪', texto: '+25% de vida e dano' },
  ],
  torre: [
    { id: 'dano', nome: 'Dano', icone: '💥', texto: '+30% de dano' },
    { id: 'cadencia', nome: 'Cadência', icone: '⏱️', texto: 'atira 20% mais rápido' },
    { id: 'alcance', nome: 'Alcance', icone: '🎯', texto: '+1 tile de alcance' },
  ],
  mina: [{ id: 'producao', nome: 'Produção', icone: '📈', texto: '+40% de produção' }],
};
export const NIVEL_TRILHA = 3;

// `em`: em que tile se constrói. `familia` decide o painel e as trilhas de melhoria.
export const CONSTRUCOES = {
  serraria: { nome: 'Serraria', icone: '🪓', familia: 'mina', em: ['arvore'], custo: { m: 25 }, vida: 240, obra: 4, recurso: 'm', porSeg: 0.65, texto: 'Dá madeira. Rende mais com árvores em volta.' },
  pedreira: { nome: 'Pedreira', icone: '⛏️', familia: 'mina', em: ['pedra'], custo: { m: 35 }, vida: 280, obra: 5, recurso: 'p', porSeg: 0.5, texto: 'Dá pedra. Rende mais com pedras em volta.' },
  horta: { nome: 'Horta', icone: '🥕', familia: 'mina', em: ['grama', 'terra'], custo: { m: 20 }, vida: 130, obra: 3, recurso: 'c', colheita: 8, rende: { grama: 5, terra: 9 }, texto: 'Dá comida a cada colheita. Na terra rende quase o dobro.' },
  quartel: { nome: 'Quartel', icone: '🏰', familia: 'quartel', em: ['grama', 'terra'], custo: { m: 60, p: 20 }, vida: 420, obra: 7, tropa: 'soldado', cada: 5, max: 5, texto: 'Um soldado a cada 5 s, até 5.' },
  arqueria: { nome: 'Arqueria', icone: '🎪', familia: 'quartel', em: ['grama', 'terra'], custo: { m: 80, p: 25 }, vida: 340, obra: 7, tropa: 'arqueiro', cada: 6, max: 4, texto: 'Arqueiros que atiram de longe.' },
  curral: { nome: 'Curral', icone: '🐗', familia: 'quartel', em: ['grama', 'terra'], custo: { m: 90, p: 45 }, vida: 380, obra: 9, tropa: 'javali', cada: 8, max: 3, texto: 'Javalis fortes e muito rápidos.' },
  oficina: { nome: 'Oficina', icone: '⚙️', familia: 'quartel', em: ['grama', 'terra'], custo: { m: 110, p: 90 }, vida: 380, obra: 11, tropa: 'catapulta', cada: 14, max: 2, texto: 'Catapultas que derrubam construção de longe.' },
  torre: { nome: 'Torre de flechas', icone: '🗼', familia: 'torre', em: ['grama', 'terra'], custo: { m: 40, p: 40 }, vida: 460, obra: 6, alcanceTiles: 5, dano: 11, ritmo: 0.7, tiro: 'flecha', texto: 'Tiro rápido, alcance de 5 tiles.' },
  canhao: { nome: 'Torre-canhão', icone: '💣', familia: 'torre', em: ['grama', 'terra'], custo: { m: 60, p: 80 }, vida: 540, obra: 8, alcanceTiles: 5, dano: 26, ritmo: 1.9, tiro: 'bomba', area: 3, texto: 'Acerta grupos inteiros.' },
  gelo: { nome: 'Torre de gelo', icone: '🧊', familia: 'torre', em: ['grama', 'terra'], custo: { m: 50, p: 60 }, vida: 420, obra: 7, alcanceTiles: 4, dano: 6, ritmo: 0.9, tiro: 'gelo', area: 2, lento: 2, texto: 'Deixa os inimigos lentos.' },
  mirante: { nome: 'Mirante', icone: '🔭', familia: 'torre', em: ['grama', 'terra'], custo: { m: 80, p: 110 }, vida: 380, obra: 10, alcanceTiles: 9, dano: 46, ritmo: 2.8, tiro: 'flechona', texto: 'Alcance de 9 tiles, tiro forte e lento.' },
};
export const ORDEM_CONSTRUCOES = Object.keys(CONSTRUCOES);
export const RECURSOS = { m: { nome: 'Madeira', icone: '🪵' }, p: { nome: 'Pedra', icone: '🪨' }, c: { nome: 'Comida', icone: '🥕' } };
export const RAIO_PREDIO = 1.2;

export const custoMelhoria = (tipo, nivel) => {
  const { custo, familia } = CONSTRUCOES[tipo];
  const k = familia === 'mina' ? 1.2 * (nivel + 1) : 0.6 + 0.55 * nivel;
  const saida = {};
  for (const r of ['m', 'p', 'c']) if (custo[r]) saida[r] = Math.round((custo[r] * k) / 5) * 5;
  if (familia === 'mina') saida.p = 15 * (nivel + 1);
  if (familia === 'quartel') saida.c = 30 * (nivel + 1); // tropa melhor come mais
  return saida;
};
export const podePagar = (rec, custo) => ['m', 'p', 'c'].every((r) => (custo[r] ?? 0) <= rec[r] + 1e-6);

// os números que valem com as melhorias aplicadas
export const maxTropas = (tipo, nv) => CONSTRUCOES[tipo].max + nv[0] * (CONSTRUCOES[tipo].max > 2 ? 2 : 1);
export const intervaloTreino = (tipo, nv) => CONSTRUCOES[tipo].cada * 0.8 ** nv[1];
export const forcaTropa = (nv) => 1 + 0.25 * nv[2];
export const danoTorre = (tipo, nv) => CONSTRUCOES[tipo].dano * (1 + 0.3 * nv[0]);
export const ritmoTorre = (tipo, nv) => CONSTRUCOES[tipo].ritmo * 0.8 ** nv[1];
export const alcanceTorre = (tipo, nv) => CONSTRUCOES[tipo].alcanceTiles + nv[2];

export const DIFICULDADES = {
  facil: { nome: 'Fácil', pensa: 1.6, renda: 0.7, exercito: 12, habil: 0.25 },
  medio: { nome: 'Médio', pensa: 0.8, renda: 1, exercito: 12, habil: 0.6 },
  dificil: { nome: 'Difícil', pensa: 0.35, renda: 1.15, exercito: 16, habil: 1 },
};
