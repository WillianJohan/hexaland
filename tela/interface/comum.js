// Montar HTML sem innerHTML: nome de jogador vem da rede e nunca vira marcação.
export function el(tag, props = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) no.addEventListener(k.slice(2), v);
    else if (k === 'class') no.className = v;
    else if (k === 'style') for (const [n, x] of Object.entries(v)) no.style.setProperty(n, x);
    else if (k in no && k !== 'list') no[k] = v;
    else no.setAttribute(k, v);
  }
  no.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return no;
}
export const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
