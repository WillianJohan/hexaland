// A câmera: segue o herói de cima, inclinada; no comando das tropas sobe, fica quase a pino e anda solta.
export function criarCamera(camera) {
  const calmo = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const foco = { x: 0, z: 0, y: 0 };
  const alvo = { x: 0, z: 0, y: 0 };
  const desvio = { x: 0, z: 0, qx: 0, qz: 0 }; // para o tile escolhido não ficar embaixo da folha
  let livre = false;
  let zoom = 1;
  let zoomLivre = 1;
  let k = 0; // 0 no herói, 1 no comando
  let tremor = 0;
  let distancia = 40;
  return {
    foco,
    desvio,
    get livre() { return livre; },
    // até onde a tela alcança, em degraus, para o cenário não ser refeito a cada quadro
    get alcance() { return Math.ceil((distancia * Math.max(1.05, camera.aspect * 0.62 + 0.2)) / 15) * 15; },
    seguir(x, z, y = 0) { if (!livre) { alvo.x = x; alvo.z = z; alvo.y = y; } },
    desviar(x = 0, z = 0) { desvio.qx = x; desvio.qz = z; },
    pular(x, z) { foco.x = alvo.x = x; foco.z = alvo.z = z; },
    modoLivre(sim) { livre = sim; zoomLivre = 1; },
    arrastar(dx, dz, limite) {
      const m = Math.hypot(alvo.x + dx, alvo.z + dz);
      const f = m > limite ? limite / m : 1;
      alvo.x = (alvo.x + dx) * f; alvo.z = (alvo.z + dz) * f;
      foco.x = alvo.x; foco.z = alvo.z; // a mão no mapa é direta, sem atraso
    },
    irPara(x, z) { alvo.x = x; alvo.z = z; },
    aproximar(f) { if (livre) zoomLivre = Math.max(0.45, Math.min(1.7, zoomLivre * f)); else zoom = Math.max(0.65, Math.min(1.5, zoom * f)); },
    tremer(forca) { if (!calmo?.matches) tremor = Math.min(1, tremor + forca); },
    // unidades do mundo por pixel, para o arrastar acompanhar o dedo
    porPixel: (altura) => (2 * distancia * Math.tan((camera.fov * Math.PI) / 360)) / altura,
    atualizar(dt, t) {
      const f = 1 - Math.exp(-dt * (livre ? 9 : 7));
      foco.x += (alvo.x - foco.x) * f;
      foco.z += (alvo.z - foco.z) * f;
      foco.y += ((livre ? 0 : alvo.y) - foco.y) * (1 - Math.exp(-dt * 5));
      desvio.x += (desvio.qx - desvio.x) * f; desvio.z += (desvio.qz - desvio.z) * f;
      k += ((livre ? 1 : 0) - k) * (1 - Math.exp(-dt * 6));
      tremor = Math.max(0, tremor - dt * 2.6);
      const emPe = camera.aspect < 1;
      const perto = (emPe ? 50 : 37) * zoom;
      const longe = (emPe ? 92 : 64) * zoomLivre;
      const quero = perto + (longe - perto) * k;
      distancia += (quero - distancia) * (1 - Math.exp(-dt * 9));
      const alt = 0.8 + 0.18 * k;
      const rec = Math.sqrt(1 - alt * alt);
      const a = tremor * tremor * 0.9;
      const bx = Math.sin(t * 61) * a;
      const bz = Math.cos(t * 53) * a;
      const cx = foco.x + desvio.x + bx;
      const cz = foco.z + desvio.z + bz;
      camera.position.set(cx, foco.y + distancia * alt, cz + distancia * rec);
      camera.lookAt(cx, foco.y, cz);
    },
  };
}
