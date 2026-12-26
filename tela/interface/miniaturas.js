// Retratos dos modelos 3D para os menus: cada um é desenhado uma vez, numa tela escondida, e copiado para onde precisar.
import { HEROIS as FICHAS } from '../../nucleo/dados.js';
import { Lote, THREE } from '../cena/base.js';
import { CENARIO_3D } from '../cena/modelos-cenario.js';
import { criarFigura } from '../cena/modelos-herois.js';
import { MOVEIS, PREDIOS_3D, TROPAS_3D } from '../cena/modelos.js';

const LADO = 168;
const INTEIRO = 420; // o herói de corpo inteiro aparece grande
const prontas = new Map();
let estudio = null;

function abrir() {
  const renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderizador.setSize(LADO, LADO, false);
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight('#f4f8ff', '#a08fb8', 1.9));
  const sol = new THREE.DirectionalLight('#fff0cf', 2.4);
  sol.position.set(-3, 6, 5);
  cena.add(sol);
  return { renderizador, cena, camera: new THREE.PerspectiveCamera(24, 1, 0.5, 60) };
}
const HEROIS = FICHAS.map((h) => h.id);
const lote = (cena, geo, x, y, z, o) => { const l = new Lote(cena, geo, 1, { time: true, tracar: 0.05, borda: 0.35, sombra: false }); l.comecar(); l.por(x, y, z, o); l.fim(); };

function posar(grupo, tipo, cor, corpo) {
  if (HEROIS.includes(tipo)) {
    const f = criarFigura(tipo, cor);
    f.raiz.scale.setScalar(f.tamanho);
    f.raiz.rotation.y = -1.15;
    f.animar(0.016, 0.4, 0);
    grupo.add(f.raiz);
    return corpo ? null : { alvo: [0.05, f.altura * (tipo === 'bomba' ? 0.63 : 0.76), 0], longe: { forja: 5.6, bomba: 4.9 }[tipo] ?? 4.5 };
  }
  if (TROPAS_3D[tipo]) lote(grupo, TROPAS_3D[tipo](), 0, 0, 0, { rumo: 1.0, tinta: cor });
  else if (PREDIOS_3D[tipo]) {
    lote(grupo, PREDIOS_3D[tipo](), 0, 0, 0, { rumo: 1.15, tinta: cor });
    const a = 1.15;
    for (const m of MOVEIS[tipo] ?? []) { const [x, y, z] = m.onde; lote(grupo, PREDIOS_3D[m.peca](), x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a), { rumo: a, tinta: cor }); }
    if (tipo === 'horta') lote(grupo, PREDIOS_3D.cenoura(), 0, 0.05, 0, { rumo: a, tinta: cor });
    if (tipo === 'nexo') lote(grupo, PREDIOS_3D.cristal(), 0, 3, 0, { rumo: 0.4, tinta: cor });
    if (tipo === 'mastro') lote(grupo, PREDIOS_3D.pano(), 0.1, 3.4, 0, { tinta: cor });
  } else { lote(grupo, CENARIO_3D[tipo](), 0, 0, 0, { rumo: 1.0, tinta: '#8ccb5c' }); if (tipo === 'bau') lote(grupo, CENARIO_3D.tampa(), -0.6 * Math.cos(1), 0.84, -0.6 * Math.sin(1), { rumo: 1.0, tomba: -0.5 }); }
  return null;
}

function desenhar(tipo, cor, corpo) {
  estudio ??= abrir();
  const { renderizador, cena, camera } = estudio;
  const lado = corpo ? INTEIRO : LADO;
  renderizador.setSize(lado, lado, false);
  const grupo = new THREE.Group();
  cena.add(grupo);
  let quadro = posar(grupo, tipo, cor, corpo);
  if (!quadro) {
    const caixa = new THREE.Box3();
    const b = new THREE.Box3();
    grupo.updateMatrixWorld(true);
    const m = new THREE.Matrix4();
    grupo.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.color) return; o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox); if (o.isInstancedMesh) { o.getMatrixAt(0, m); b.applyMatrix4(m); } else b.applyMatrix4(o.matrixWorld); caixa.union(b); });
    const c = caixa.getCenter(new THREE.Vector3());
    const t = caixa.getSize(new THREE.Vector3());
    quadro = { alvo: [c.x, c.y, c.z], longe: Math.max(t.y * 1.02, Math.hypot(t.x, t.z) * 0.74) * 2.75 };
  }
  const [x, y, z] = quadro.alvo;
  const sobe = HEROIS.includes(tipo) ? 0.12 : 0.42;
  camera.position.set(x, y + quadro.longe * sobe, z + quadro.longe * Math.sqrt(1 - sobe * sobe));
  camera.lookAt(x, y, z);
  renderizador.render(cena, camera);
  const saida = document.createElement('canvas');
  saida.width = saida.height = lado;
  saida.getContext('2d').drawImage(renderizador.domElement, 0, 0);
  cena.remove(grupo);
  grupo.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && !HEROIS.includes(tipo)) o.geometry.dispose(); });
  return saida;
}

// desenha antes o que vai aparecer, enquanto a cortina cobre a tela
export function aquecer(tipos, cor) { for (const t of tipos) if (!prontas.has(`${t}${cor}false`)) prontas.set(`${t}${cor}false`, desenhar(t, cor, false)); }

// `corpo`: o herói inteiro em vez do rosto
export function miniatura(tipo, cor = '#2f8fff', tamanho = 44, { corpo = false } = {}) {
  const chave = `${tipo}${cor}${corpo}`;
  if (!prontas.has(chave)) prontas.set(chave, desenhar(tipo, cor, corpo));
  const no = document.createElement('canvas');
  no.width = no.height = Math.min(corpo ? INTEIRO : LADO, Math.round(tamanho * 2));
  no.className = 'mini3d';
  no.style.width = no.style.height = `${tamanho}px`;
  no.getContext('2d').drawImage(prontas.get(chave), 0, 0, no.width, no.height);
  return no;
}
