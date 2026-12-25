// O que o aparelho lembra entre uma visita e outra. Em janela privada pode não haver onde guardar: segue sem.
const NOME = 'hexaland';
let tudo = {};
try { tudo = JSON.parse(localStorage.getItem(NOME)) ?? {}; } catch { /* sem memória */ }
export const ler = (chave, padrao) => tudo[chave] ?? padrao;
export function guardar(chave, valor) { tudo[chave] = valor; try { localStorage.setItem(NOME, JSON.stringify(tudo)); } catch { /* sem memória */ } }
