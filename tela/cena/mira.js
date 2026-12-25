// O desenho da mira no chão: até onde vai, onde acerta e com que tamanho. Aparece por cima de tudo, para nunca sumir atrás
// de morro ou construção.
import { THREE, placa } from './base.js';

const MEIO = Math.PI / 2;
const mesa = (opacity) => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide });

export function criarMira(grupo) {
  const no = (geo, op, ordem) => { const m = new THREE.Mesh(geo, mesa(op)); m.renderOrder = ordem; m.visible = false; grupo.add(m); return m; };
  const deitar = (g) => g.rotateX(-MEIO);
  const alcance = no(deitar(new THREE.RingGeometry(0.985, 1, 72)), 0.75, 4);
  const campo = no(deitar(new THREE.CircleGeometry(1, 48)), 0.1, 3);
  const alvo = no(deitar(new THREE.CircleGeometry(1, 48)), 0.34, 5);
  const beira = no(deitar(new THREE.RingGeometry(0.93, 1, 48)), 0.95, 6);
  const faixa = no(new THREE.PlaneGeometry(1, 1).rotateX(-MEIO).translate(0.5, 0, 0), 0.34, 5);
  const ponta = no(placa([[0, 1], [1.1, 0], [0, -1]], 0.02, 0).rotateX(-MEIO), 0.8, 6);
  const todos = [alcance, campo, alvo, beira, faixa, ponta];
  return {
    esconder() { for (const m of todos) m.visible = false; },
    // m: { x, z } a partir do herói; `solta` pinta de cinza quando soltar cancela
    mostrar(h, y, f, m, cancela, t) {
      this.esconder();
      const cor = cancela ? '#aab0c8' : '#ffe27a';
      const por = (q, x, z, sx, sz = sx, rumo = 0) => { q.visible = true; q.position.set(x, y + 0.2, z); q.scale.set(sx, 1, sz); q.rotation.y = -rumo; q.material.color.set(cor); };
      const d = Math.hypot(m.x, m.z);
      const rumo = Math.atan2(m.z, m.x);
      if (f.mira === 'eu') { por(alvo, h.x, h.z, f.raio); por(beira, h.x, h.z, f.raio * (1 + Math.sin(t * 7) * 0.012)); return; }
      por(alcance, h.x, h.z, f.alcance); por(campo, h.x, h.z, f.alcance);
      alcance.material.color.set(cancela ? '#aab0c8' : '#ffffff'); campo.material.color.set('#ffffff');
      if (f.mira === 'area') { por(alvo, h.x + m.x, h.z + m.z, f.raio); por(beira, h.x + m.x, h.z + m.z, f.raio * (1 + Math.sin(t * 7) * 0.012)); return; }
      const longe = f.mira === 'linha' ? f.alcance : d;
      const largo = f.largura ?? 0.55;
      por(faixa, h.x, h.z, Math.max(0.1, longe - 1), largo * 2, rumo);
      por(ponta, h.x + Math.cos(rumo) * Math.max(0, longe - 1), h.z + Math.sin(rumo) * Math.max(0, longe - 1), 1, largo * 1.5, rumo);
      if (f.mira === 'salto') { por(beira, h.x + m.x, h.z + m.z, f.raio ?? 0.9); if (f.raio) por(alvo, h.x + m.x, h.z + m.z, f.raio); }
    },
  };
}
