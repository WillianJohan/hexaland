// O jeito único de fazer peças de desenho animado: luz em três degraus, contorno escuro e cor nos vértices.
// `Lote` desenha centenas de cópias de uma peça numa chamada só.
import * as THREE from '../../vendor/three/three.module.js';
import { mergeGeometries, mergeVertices } from '../../vendor/three/BufferGeometryUtils.js';

export { THREE };
export const TINTA = '#2a1a3a';
export const TIME = '#ff00ff'; // vértice pintado disto recebe a cor do dono

const tons = new THREE.DataTexture(new Uint8Array([135, 205, 255]), 3, 1, THREE.RedFormat);
tons.minFilter = tons.magFilter = THREE.NearestFilter;
tons.needsUpdate = true;

export function pintar(geometria, cor) {
  const g = geometria.index ? geometria.toNonIndexed() : geometria;
  g.deleteAttribute('uv');
  const c = new THREE.Color(cor);
  const n = g.attributes.position.count;
  const cores = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(cores, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return g;
}
export function peca(geometria, cor, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = {}) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  return pintar(geometria, cor).applyMatrix4(m);
}
export const juntar = (pecas) => mergeGeometries(pecas);
export const caixa = (l, a, p) => new THREE.BoxGeometry(l, a, p);
export const bola = (r, d = 12) => new THREE.SphereGeometry(r, d, Math.max(6, Math.round(d * 0.7)));
export const tubo = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
export const cone = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);
export const capsula = (r, h) => new THREE.CapsuleGeometry(r, h, 3, 8);
export const pedrinha = (r) => new THREE.DodecahedronGeometry(r, 0);

// ---- névoa de guerra: uma textura com um ponto por tile, lida por todo material do cenário
export const nevoa = { mapa: { value: null }, raio: { value: 1 }, cor: { value: new THREE.Color('#d9ecff') } };
const VERT_NEVOA = `
  vec4 noMundo = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    noMundo = instanceMatrix * noMundo;
  #endif
  noMundo = modelMatrix * noMundo;
  vTile = vec2(noMundo.x / 3.4641016 - noMundo.z / 6.0, noMundo.z / 3.0);`;
const FRAG_NEVOA = `
  vec2 visto = texture2D(nevoaMapa, (vTile + nevoaRaio + 0.5) / (nevoaRaio * 2.0 + 1.0)).rg;
  float cinza = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11));
  gl_FragColor.rgb = mix(vec3(cinza) * vec3(0.5, 0.54, 0.66) + 0.03, gl_FragColor.rgb, visto.g);
  gl_FragColor.rgb = mix(nevoaCor, gl_FragColor.rgb, smoothstep(0.0, 0.7, visto.r));`;

function preparar(material, { comNevoa, time, espessura = 0 }) {
  material.onBeforeCompile = (s) => {
    if (espessura) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${espessura.toFixed(3)};`);
    if (time) {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 brilho;\nvarying vec4 vBrilho;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = (color.r > 0.95 && color.g < 0.05 && color.b > 0.95) ? instanceColor.rgb : color.rgb;\nvBrilho = brilho;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vBrilho;')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vBrilho.rgb, vBrilho.a);\n#include <opaque_fragment>');
    }
    if (comNevoa) {
      Object.assign(s.uniforms, { nevoaMapa: nevoa.mapa, nevoaRaio: nevoa.raio, nevoaCor: nevoa.cor });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTile;').replace('#include <project_vertex>', `#include <project_vertex>${VERT_NEVOA}`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vTile;\nuniform sampler2D nevoaMapa;\nuniform float nevoaRaio;\nuniform vec3 nevoaCor;')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>${FRAG_NEVOA}`);
    }
  };
  material.customProgramCacheKey = () => `${comNevoa ? 'n' : ''}${time ? 't' : ''}${espessura}`;
  return material;
}
export const toon = ({ comNevoa = false, time = false, ...resto } = {}) => preparar(new THREE.MeshToonMaterial({ gradientMap: tons, vertexColors: true, ...resto }), { comNevoa, time });
const traco = (espessura, comNevoa) => preparar(new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), { comNevoa, espessura });

function casca(geometria) {
  const lisa = geometria.clone();
  for (const nome of Object.keys(lisa.attributes)) if (nome !== 'position') lisa.deleteAttribute(nome);
  const g = mergeVertices(lisa, 1e-3);
  g.computeVertexNormals();
  return g;
}
const tracos = new Map();
export function contorno(geometria, espessura = 0.05) {
  if (!tracos.has(espessura)) tracos.set(espessura, traco(espessura, false));
  return new THREE.Mesh(casca(geometria), tracos.get(espessura));
}

const cor = new THREE.Color();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const giro = new THREE.Quaternion();
const onde = new THREE.Vector3();
const escala = new THREE.Vector3();
const matriz = new THREE.Matrix4();

export class Lote {
  constructor(cena, geometria, max, { comNevoa = false, time = false, tracar = 0, material = null } = {}) {
    this.max = max;
    this.n = 0;
    this.malha = new THREE.InstancedMesh(geometria, material ?? toon({ comNevoa, time }), max);
    this.malha.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    this.malha.frustumCulled = false;
    this.malha.count = 0;
    if (time) {
      this.brilho = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      geometria.setAttribute('brilho', this.brilho);
    }
    cena.add(this.malha);
    if (tracar) {
      this.sombra = new THREE.InstancedMesh(casca(geometria), traco(tracar, comNevoa), max);
      this.sombra.instanceMatrix = this.malha.instanceMatrix;
      this.sombra.frustumCulled = false;
      cena.add(this.sombra);
    }
  }
  comecar() { this.n = 0; }
  // rumo: para onde aponta (a frente dos modelos é +x); tomba: inclina para a frente
  por(x, y, z, { rumo = 0, s = 1, sx = s, sy = s, sz = s, tinta = null, tomba = 0, rola = 0, quat = null, brilho = null, forca = 0 } = {}) {
    if (this.n >= this.max) return;
    if (quat) giro.copy(quat);
    else giro.setFromEuler(euler.set(rola, -rumo, -tomba));
    matriz.compose(onde.set(x, y, z), giro, escala.set(sx, sy, sz));
    matriz.toArray(this.malha.instanceMatrix.array, this.n * 16);
    if (tinta) cor.set(tinta).toArray(this.malha.instanceColor.array, this.n * 3);
    if (this.brilho) {
      const a = this.brilho.array;
      const k = this.n * 4;
      if (forca) { cor.set(brilho); a[k] = cor.r; a[k + 1] = cor.g; a[k + 2] = cor.b; }
      a[k + 3] = forca;
    }
    this.n++;
  }
  fim() {
    this.malha.count = this.n;
    this.malha.visible = this.n > 0;
    this.malha.instanceMatrix.needsUpdate = true;
    this.malha.instanceColor.needsUpdate = true;
    if (this.brilho) this.brilho.needsUpdate = true;
    if (this.sombra) { this.sombra.count = this.n; this.sombra.visible = this.n > 0; }
  }
}

export function criarPalco(canvas) {
  const renderizador = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const cena = new THREE.Scene();
  cena.background = new THREE.Color('#5fd0ee');
  const camera = new THREE.PerspectiveCamera(36, 1, 1, 500);
  cena.add(new THREE.HemisphereLight('#ffffff', '#8fb56a', 1.75));
  const sol = new THREE.DirectionalLight('#fff3d6', 2.1);
  sol.position.set(-30, 60, 30);
  cena.add(sol);
  let densidade = Math.min(devicePixelRatio || 1, 2);
  let lentos = 0;
  function ajustar() {
    const { clientWidth: l, clientHeight: a } = canvas;
    if (!l || !a) return;
    renderizador.setPixelRatio(densidade);
    renderizador.setSize(l, a, false);
    camera.aspect = l / a;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajustar).observe(canvas);
  ajustar();
  const v = new THREE.Vector3();
  return {
    renderizador, cena, camera,
    // aparelho que não acompanha perde nitidez aos poucos, nunca fluidez
    medir(dt) {
      lentos = dt > 1 / 40 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 70 && densidade > 0.8) { densidade = Math.max(0.8, densidade - 0.25); lentos = 0; ajustar(); }
    },
    desenhar() { renderizador.render(cena, camera); },
    naTela(x, y, z) {
      v.set(x, y, z).project(camera);
      return { x: ((v.x + 1) / 2) * canvas.clientWidth, y: ((1 - v.y) / 2) * canvas.clientHeight, atras: v.z > 1 };
    },
    // ponto do chão embaixo de um ponto da tela
    noChao(px, py) {
      v.set((px / canvas.clientWidth) * 2 - 1, 1 - (py / canvas.clientHeight) * 2, 0.5).unproject(camera).sub(camera.position);
      if (v.y >= -0.001) return null;
      const k = -camera.position.y / v.y;
      return { x: camera.position.x + v.x * k, z: camera.position.z + v.z * k };
    },
  };
}
