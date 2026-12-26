// O jeito único de fazer peças de desenho animado: luz em degraus macios, luz de recorte, contorno escuro e cor nos
// vértices.
// `Lote` desenha centenas de cópias de uma peça numa chamada só.
import * as THREE from '../../vendor/three/three.module.js';
import { mergeGeometries, mergeVertices } from '../../vendor/three/BufferGeometryUtils.js';

export { THREE };
export const TINTA = '#2a1a3a';
// vértice pintado disto recebe a cor do dono; as outras duas são a sombra e a luz dessa cor
export const TIME = '#ff00ff';
export const TIME2 = '#ff60ff';
export const TIME3 = '#ff90ff';

const tons = new THREE.DataTexture(new Uint8Array([112, 150, 214, 246, 255]), 5, 1, THREE.RedFormat);
tons.minFilter = tons.magFilter = THREE.LinearFilter;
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
// caixa de cantos arredondados
export function bloco(l, a, p, r = 0.12, n = 3) {
  const g = new THREE.BoxGeometry(l, a, p, n, n, n);
  const v = g.attributes.position;
  const q = new THREE.Vector3();
  const d = new THREE.Vector3();
  const m = Math.min(r, l / 2, a / 2, p / 2);
  for (let i = 0; i < v.count; i++) {
    q.fromBufferAttribute(v, i);
    d.set(Math.max(-l / 2 + m, Math.min(l / 2 - m, q.x)), Math.max(-a / 2 + m, Math.min(a / 2 - m, q.y)), Math.max(-p / 2 + m, Math.min(p / 2 - m, q.z)));
    // a malha é grossa: puxa os vértices de dentro da face para a beira do arredondado
    q.sub(d);
    const f = q.length();
    if (f > 1e-6) q.multiplyScalar(m / f);
    v.setXYZ(i, d.x + q.x, d.y + q.y, d.z + q.z);
  }
  g.computeVertexNormals();
  return g;
}
// sólido de volta: pontos [raio, altura] de baixo para cima
export const torno = (pontos, n = 14) => new THREE.LatheGeometry(pontos.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)), n);
// silhueta desenhada no plano x-y, com espessura e quina quebrada
export function placa(pontos, grossura = 0.1, quina = 0.03) {
  const s = new THREE.Shape();
  pontos.forEach(([x, y], k) => s[k ? 'lineTo' : 'moveTo'](x, y));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, grossura - quina * 2), bevelEnabled: quina > 0, bevelThickness: quina, bevelSize: quina, bevelSegments: 1, steps: 1 }).translate(0, 0, -grossura / 2 + quina);
}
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

function preparar(material, { comNevoa, time, espessura = 0, recuo = 0, borda = 0 }) {
  material.onBeforeCompile = (s) => {
    if (espessura) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${espessura.toFixed(3)};`);
    // o contorno fica um pouco atrás na profundidade, no mesmo lugar da tela: sobra a silhueta, e o de uma peça não risca
    // a peça vizinha
    if (recuo) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 atras = projectionMatrix * vec4(mvPosition.xyz * (1.0 - ${recuo.toFixed(3)} / mvPosition.z), 1.0);
      gl_Position.z = atras.z / atras.w * gl_Position.w;`);
    if (time) {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 brilho;\nvarying vec4 vBrilho;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = (color.r > 0.95 && color.g < 0.35 && color.b > 0.95) ? (color.g < 0.05 ? instanceColor.rgb : color.g < 0.2 ? instanceColor.rgb * 0.62 : mix(instanceColor.rgb, vec3(1.0), 0.32)) : color.rgb;\nvBrilho = brilho;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vBrilho;')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vBrilho.rgb, vBrilho.a);\n#include <opaque_fragment>');
    }
    if (borda) {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float beira = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
        outgoingLight += (normal.x > 0.0 ? vec3(0.45, 0.9, 1.0) : vec3(1.0, 0.62, 0.9)) * smoothstep(0.55, 0.95, beira) * smoothstep(-0.35, 0.5, normal.y) * ${borda.toFixed(2)};
        #include <opaque_fragment>`);
    }
    if (comNevoa) {
      Object.assign(s.uniforms, { nevoaMapa: nevoa.mapa, nevoaRaio: nevoa.raio, nevoaCor: nevoa.cor });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTile;').replace('#include <project_vertex>', `#include <project_vertex>${VERT_NEVOA}`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vTile;\nuniform sampler2D nevoaMapa;\nuniform float nevoaRaio;\nuniform vec3 nevoaCor;')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>${FRAG_NEVOA}`);
    }
  };
  material.customProgramCacheKey = () => `${comNevoa ? 'n' : ''}${time ? 't' : ''}${espessura}r${recuo}b${borda}`;
  return material;
}
export const toon = ({ comNevoa = false, time = false, borda = 0, ...resto } = {}) => preparar(new THREE.MeshToonMaterial({ gradientMap: tons, vertexColors: true, ...resto }), { comNevoa, time, borda });
const traco = (espessura, comNevoa, recuo = 0.1) => preparar(new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), { comNevoa, espessura, recuo });

function casca(geometria) {
  const lisa = geometria.clone();
  for (const nome of Object.keys(lisa.attributes)) if (nome !== 'position') lisa.deleteAttribute(nome);
  const g = mergeVertices(lisa, 1e-3);
  g.computeVertexNormals();
  return g;
}
const tracos = new Map();
export function contorno(geometria, espessura = 0.05) {
  if (!tracos.has(espessura)) tracos.set(espessura, traco(espessura, false, 0.24));
  return new THREE.Mesh(casca(geometria), tracos.get(espessura));
}

const cor = new THREE.Color();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const giro = new THREE.Quaternion();
const onde = new THREE.Vector3();
const escala = new THREE.Vector3();
const matriz = new THREE.Matrix4();

export class Lote {
  constructor(cena, geometria, max, { comNevoa = false, time = false, tracar = 0, borda = 0, sombra = tracar > 0, recebe = false, material = null } = {}) {
    this.max = max;
    this.n = 0;
    this.malha = new THREE.InstancedMesh(geometria, material ?? toon({ comNevoa, time, borda }), max);
    this.malha.castShadow = sombra;
    this.malha.receiveShadow = recebe;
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
  cena.add(new THREE.HemisphereLight('#f4f8ff', '#a08fb8', 1.7));
  const sol = new THREE.DirectionalLight('#fff0cf', 2.5);
  const SOL = { x: -26, y: 60, z: 22 };
  sol.position.set(SOL.x, SOL.y, SOL.z);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1536, 1536);
  sol.shadow.camera.near = 10;
  sol.shadow.camera.far = 130;
  sol.shadow.normalBias = 0.06;
  sol.shadow.intensity = 0.62;
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFShadowMap;
  cena.add(sol, sol.target);
  let ladoSombra = 0;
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
      if (lentos > 70 && sol.castShadow && densidade <= 1.25) { sol.castShadow = false; lentos = 0; return; }
      if (lentos > 70 && densidade > 0.8) { densidade = Math.max(0.8, densidade - 0.25); lentos = 0; ajustar(); }
    },
    get comSombra() { return sol.castShadow; },
    // a sombra só cobre o que a câmera mostra; anda em degraus para a beirada não tremer
    iluminar(x, z, raio) {
      const g = raio / 24;
      const px = Math.round(x / g) * g;
      const pz = Math.round(z / g) * g;
      sol.target.position.set(px, 0, pz);
      sol.position.set(px + SOL.x, SOL.y, pz + SOL.z);
      if (ladoSombra === raio) return;
      ladoSombra = raio;
      Object.assign(sol.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio });
      sol.shadow.camera.updateProjectionMatrix();
    },
    desenhar() { renderizador.render(cena, camera); },
    naTela(x, y, z) {
      v.set(x, y, z).project(camera);
      return { x: ((v.x + 1) / 2) * canvas.clientWidth, y: ((1 - v.y) / 2) * canvas.clientHeight, atras: v.z > 1 };
    },
    // ponto do chão embaixo de um ponto da tela, num plano de altura y
    noChao(px, py, y = 0) {
      v.set((px / canvas.clientWidth) * 2 - 1, 1 - (py / canvas.clientHeight) * 2, 0.5).unproject(camera).sub(camera.position);
      if (v.y >= -0.001) return null;
      const k = (y - camera.position.y) / v.y;
      return { x: camera.position.x + v.x * k, z: camera.position.z + v.z * k };
    },
  };
}
