// O mar em volta do tabuleiro: um plano só, com manchas claras que passeiam e espuma na beira da ilha.
import { THREE } from './base.js';

export function criarMar(cena) {
  const material = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, raio: { value: 40 } },
    vertexShader: 'varying vec2 p; void main() { vec4 m = modelMatrix * vec4(position, 1.0); p = m.xz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `
      varying vec2 p; uniform float t; uniform float raio;
      vec2 sorte(vec2 c) { return fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453); }
      float celas(vec2 x) {
        vec2 n = floor(x), f = fract(x); float a = 8.0, b = 8.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j)); vec2 o = sorte(n + g); o = 0.5 + 0.5 * sin(t * 0.7 + 6.28 * o);
          float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d;
        }
        return b - a;
      }
      float hexa(vec2 q) { q = abs(q); return max(q.y, q.y * 0.5 + q.x * 0.866); }
      void main() {
        float d = hexa(p) - raio;
        vec3 fundo = mix(vec3(0.16, 0.74, 0.83), vec3(0.05, 0.42, 0.74), smoothstep(0.0, 34.0, d));
        float linha = 1.0 - smoothstep(0.03, 0.09, celas(p * 0.16));
        vec3 c = mix(fundo, vec3(0.6, 0.95, 1.0), linha * 0.45 * (1.0 - smoothstep(20.0, 70.0, d)));
        float onda = sin(d * 1.5 - t * 1.6) * 0.5 + 0.5;
        c = mix(c, vec3(1.0), smoothstep(0.9, 0.94, onda) * (1.0 - smoothstep(0.5, 5.5, d)) * step(0.0, d) * 0.6);
        c = mix(c, vec3(1.0), (1.0 - smoothstep(0.5, 0.75, d + sin(t + p.x * 0.6 + p.y * 0.5) * 0.25)) * 0.8);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), material);
  malha.rotation.x = -Math.PI / 2;
  malha.position.y = -1.5;
  cena.add(malha);
  return { atualizar(t) { material.uniforms.t.value = t; }, medida(raio) { material.uniforms.raio.value = raio; } };
}
