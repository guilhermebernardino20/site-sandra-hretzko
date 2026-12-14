// Realismo do 3D sem baixar nenhuma textura: poros, variação de tom, vincos dos lábios, fibras dos
// músculos e porosidade dos ossos são desenhados pela placa de vídeo a partir de um ruído gerado aqui.
// Nada altera a malha: só a cor, o brilho e a direção da luz em cada ponto.
import * as THREE from "three";

type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];

/**
 * Textura 3D pequena (64³), gerada uma vez; consultar é bem mais leve que calcular a cada pixel.
 * Canal R: ruído. Canal G: distância ao ponto mais próximo de uma grade irregular de 16³ pontos
 * (é o que desenha poros redondos e separados).
 */
let ruido: THREE.Data3DTexture | undefined;
export function noiseTexture() {
  if (ruido) return ruido;
  const N = 64;
  const G = 16;
  const C = N / G;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const data = new Uint8Array(N * N * N * 2);
  for (let i = 0; i < data.length; i += 2) {
    data[i] = (seed = (seed * 16807) % 2147483647) & 255;
    data[i + 1] = 255;
  }
  // cada ponto só marca os texels ao redor dele (o poro não passa de meia célula): bem mais rápido
  // que procurar, para cada texel, o ponto mais próximo
  const R = 2;
  for (let c = 0; c < G * G * G; c++) {
    const px = ((c % G) + rnd()) * C, py = ((Math.floor(c / G) % G) + rnd()) * C, pz = (Math.floor(c / (G * G)) + rnd()) * C;
    const x0 = Math.round(px), y0 = Math.round(py), z0 = Math.round(pz);
    for (let z = z0 - R; z <= z0 + R; z++)
      for (let y = y0 - R; y <= y0 + R; y++)
        for (let x = x0 - R; x <= x0 + R; x++) {
          const d = (Math.sqrt((x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2) / C) * 255;
          const i = ((((z + N) % N) * N + ((y + N) % N)) * N + ((x + N) % N)) * 2 + 1;
          if (d < data[i]) data[i] = d;
        }
  }
  ruido = new THREE.Data3DTexture(data, N, N, N);
  ruido.format = THREE.RGFormat;
  ruido.wrapS = ruido.wrapT = ruido.wrapR = THREE.RepeatWrapping;
  ruido.magFilter = ruido.minFilter = THREE.LinearFilter;
  ruido.unpackAlignment = 1;
  ruido.needsUpdate = true;
  return ruido;
}

// vRest: posição do ponto em centímetros (a mesma escala das cenas)
const COMUM = /* glsl */ `
uniform highp sampler3D uNoise;
varying vec3 vRest;
float vn(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  return texture(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 64.0).r;
}
// detalhe menor que um pixel some aos poucos, em vez de cintilar quando a câmera está longe
float lod(float tamanho) { return 1.0 - smoothstep(tamanho * 0.3, tamanho * 0.75, length(fwidth(vRest))); }
// inclina a normal conforme a altura vizinha (relevo sem mexer na malha)
vec3 relevo(vec3 n, float h0, vec3 h, float e) {
  vec3 g = mat3(viewMatrix) * ((h - h0) / e);
  g -= n * dot(g, n);
  return normalize(n - g);
}
`;

// `altura` devolve o trecho GLSL que calcula a altura do relevo num ponto
const bump = (altura: (p: string) => string) => /* glsl */ `#include <normal_fragment_maps>
{
  const float E = 0.018;
  float h0 = ${altura("vRest")};
  vec3 h = vec3(
    ${altura("(vRest + vec3(E, 0.0, 0.0))")},
    ${altura("(vRest + vec3(0.0, E, 0.0))")},
    ${altura("(vRest + vec3(0.0, 0.0, E))")}
  );
  normal = relevo(normal, h0, h, E);
}`;

function base(sh: Shader, funcoes: string, ponto = "(modelMatrix * vec4(position, 1.0)).xyz") {
  sh.uniforms.uNoise = { value: noiseTexture() };
  sh.vertexShader = sh.vertexShader.replace("void main() {", `varying vec3 vRest;\nvoid main() {\n vRest = ${ponto};`);
  sh.fragmentShader = sh.fragmentShader.replace("void main() {", `${COMUM}\n${funcoes}\nvoid main() {`);
}

// ——— Pele ———

const PELE = /* glsl */ `
// girar os eixos esconde o alinhamento da grade
const mat3 GIRO = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
// vincos finos e verticais dos lábios
float vinco(vec3 p) {
  float torto = vn(p * 2.2) * 0.07;
  float n = vn(vec3((p.x + torto) * 12.0, p.y * 1.1, p.z * 1.4));
  return pow(1.0 - abs(2.0 * n - 1.0), 3.0);
}
// cerca de 13 poros por centímetro, uns mais abertos que outros
float poro(vec3 p) {
  vec3 q = GIRO * p;
  float d = texture(uNoise, q * (13.0 / 16.0)).g;
  return (1.0 - smoothstep(0.12, 0.46, d)) * smoothstep(0.2, 0.8, vn(q * 3.1 + 2.0));
}
float alturaPele(vec3 p, float labio) {
  vec3 q = GIRO * p;
  float pele = (vn(q * 3.2) - 0.5) * 0.0042 * lod(0.3)
             - poro(p) * 0.0023 * lod(0.07)
             + (vn(GIRO * q * 26.0 + 11.0) - 0.5) * 0.0018 * lod(0.042);
  float boca = -vinco(p) * 0.008 * lod(0.09) + (vn(q * 15.0) - 0.5) * 0.0022 * lod(0.07);
  return mix(pele, boca, labio);
}
float perto(vec3 p, vec3 c, float r) { vec3 d = p - c; return exp(-dot(d, d) / (r * r)); }
`;

const PELE_COR = /* glsl */ `#include <color_fragment>
{
  vec3 p = vRest;
  vec3 g = GIRO * p;
  float labio = vMask.x;
  // pele de verdade não tem um tom só: manchas largas rosadas e douradas, e uma malha fina avermelhada
  vec3 tom = mix(vec3(1.0), vec3(1.01, 0.945, 0.935), smoothstep(0.4, 0.8, vn(g * 0.75)));
  tom *= mix(vec3(1.0), vec3(0.985, 0.965, 0.915), smoothstep(0.5, 0.85, vn(g * 1.7 + 7.3)));
  tom *= mix(vec3(1.0), vec3(1.0, 0.93, 0.925), smoothstep(0.55, 0.85, vn(g * 4.2 + 4.0)));
  tom *= 0.975 + 0.05 * vn(g * 9.0 + 3.1);
  vec3 q = vec3(abs(p.x), p.y, p.z);
  // rubor nas maçãs do rosto, nariz, queixo e orelhas
  float rubor = 1.1 * perto(q, vec3(4.4, -2.6, 5.9), 1.7) + 0.45 * perto(q, vec3(0.0, -3.0, 9.5), 1.0)
              + 0.35 * perto(q, vec3(0.0, -8.4, 7.4), 1.1) + 0.6 * smoothstep(6.5, 7.3, q.x);
  tom *= mix(vec3(1.0), vec3(1.0, 0.81, 0.82), clamp(rubor, 0.0, 1.0) * 0.64);
  // sombra suave na pálpebra de cima, como uma maquiagem leve
  tom *= mix(vec3(1.0), vec3(0.88, 0.76, 0.75), clamp(perto(q * vec3(0.8, 1.7, 1.0), vec3(2.45, 1.05, 6.4), 0.8), 0.0, 1.0));
  // sob os olhos a pele é mais fina e um pouco arroxeada
  tom *= mix(vec3(1.0), vec3(0.93, 0.89, 0.92), clamp(perto(q, vec3(2.5, -1.15, 6.4), 0.85), 0.0, 1.0));
  // pintas discretas
  float pinta = smoothstep(0.82, 0.97, vn(g * 7.0 + 19.0)) * lod(0.14);
  tom *= mix(vec3(1.0), vec3(0.87, 0.78, 0.72), pinta * 0.12);
  tom *= 1.0 - 0.025 * poro(p) * lod(0.07);
  vec3 boca = vec3(1.0, 0.72, 0.77) * (1.0 - 0.07 * vinco(p) * lod(0.09)) * (0.95 + 0.1 * vn(g * 3.0));
  diffuseColor.rgb *= mix(tom, boca, labio);
}`;

const PELE_BRILHO = /* glsl */ `#include <roughnessmap_fragment>
{
  // o brilho irregular é o que mais tira o aspecto de plástico: testa e nariz mais oleosos, poros foscos
  float zonaT = 0.7 * (1.0 - smoothstep(0.7, 2.2, abs(vRest.x))) * smoothstep(-4.4, -3.0, vRest.y);
  roughnessFactor = 0.47 + 0.2 * (vn(vRest * 2.4 + 5.0) - 0.5) + 0.16 * (vn(vRest.zxy * 11.0) - 0.5) * lod(0.1)
                  - 0.09 * zonaT + 0.1 * poro(vRest) * lod(0.07);
  roughnessFactor = clamp(roughnessFactor, 0.32, 0.68);
}`;

/** Luz que atravessa a pele: a passagem para a sombra fica macia e avermelhada, como em pele viva. */
function luzNaPele() {
  const alvo = "reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );";
  return THREE.ShaderChunk.lights_physical_pars_fragment.replace(
    alvo,
    `vec3 envolve = vec3(0.38, 0.17, 0.1);
     vec3 espalhada = saturate((vec3(dot(geometryNormal, directLight.direction)) + envolve) / (1.0 + envolve));
     reflectedLight.directDiffuse += espalhada * directLight.color * diffuseBRDF * ( 1.0 - F );`,
  );
}

/** Aplicado sobre o material da pele, que já declara a máscara dos lábios (vMask.x). */
export function skinDetail(sh: Shader) {
  base(sh, PELE);
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <color_fragment>", PELE_COR)
    .replace("#include <roughnessmap_fragment>", PELE_BRILHO)
    .replace("#include <normal_fragment_maps>", bump((p) => `alturaPele(${p}, vMask.x)`))
    .replace("#include <lights_physical_pars_fragment>", luzNaPele());
}

// ——— Músculos ———

const MUSCULO = /* glsl */ `
uniform vec3 uC; uniform vec3 uA; uniform vec3 uB; uniform vec3 uD; uniform float uHalf; uniform float uModo;
// coordenadas da fibra: x e z atravessam as fibras (variam rápido); a outra acompanha (varia devagar)
vec3 trama(vec3 p) {
  vec3 d = p - uC;
  if (uModo > 1.5) return vec3(atan(d.z, d.y) * 34.0, length(d.yz) * 0.6, d.x * 4.0); // em leque
  if (uModo > 0.5) { float r = length(d.xy); vec2 v = d.xy / max(r, 0.001); return vec3(r * 11.0, v.x * 3.0 + 7.0, v.y * 3.0); } // em anel
  return vec3(dot(d, uB) * 10.5, dot(d, uA) * 0.6, dot(d, uD) * 10.5);
}
float fibra(vec3 p) {
  vec3 q = trama(p);
  return vn(q) * 0.64 + vn(q * vec3(2.3, 1.5, 2.3) + 4.0) * 0.36;
}
`;

const MUSCULO_COR = /* glsl */ `#include <color_fragment>
{
  float f = fibra(vRest);
  float nitido = lod(0.1);
  diffuseColor.rgb *= mix(1.0, 0.6 + 0.8 * f, nitido);
  // riscas claras de tecido conjuntivo entre os feixes
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.27, 0.24), smoothstep(0.68, 0.86, f) * nitido * 0.34);
  // manchas largas: partes mais irrigadas e partes cobertas por uma película clara
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.1, 0.82, 0.8), smoothstep(0.5, 0.85, vn(vRest * 0.9 + 5.0)));
  // pontas mais claras, onde o músculo vira tendão
  float ponta = uModo < 0.5 ? smoothstep(0.6, 1.0, abs(dot(vRest - uC, uA)) / uHalf) : 0.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.45, 0.37), ponta * (0.2 + 0.55 * f));
  diffuseColor.rgb *= 0.9 + 0.2 * vn(vRest * 1.3);
}`;

/**
 * Direção das fibras de cada músculo: em anel nos orbiculares, em leque no temporal, na vertical no frontal
 * e, nos demais, ao longo do eixo mais comprido da peça. É uma aproximação ilustrativa.
 */
function fiberUniforms(mesh: THREE.Mesh) {
  const P = mesh.geometry.attributes.position;
  mesh.updateWorldMatrix(true, false);
  const pts = Array.from({ length: P.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld));
  const c = pts.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(pts.length);
  const name = mesh.name;
  let modo = 0;
  const a = new THREE.Vector3(0.5, 0.7, 0.3).normalize();
  if (/orbicularis_ocul/i.test(name)) {
    modo = 1;
    c.set(c.x < 0 ? -2.95 : 2.95, -0.05, c.z);
  } else if (/Orbicularis_oris/i.test(name)) {
    modo = 1;
    c.set(0, -6.1, c.z);
  } else if (/Temporalis/i.test(name)) {
    modo = 2;
    c.y = Math.min(...pts.map((p) => p.y));
  } else if (/Frontalis/i.test(name)) {
    a.set(0, 1, 0);
  } else {
    // eixo principal por iteração de potência sobre a covariância
    let xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0;
    for (const p of pts) {
      const x = p.x - c.x, y = p.y - c.y, z = p.z - c.z;
      xx += x * x; xy += x * y; xz += x * z; yy += y * y; yz += y * z; zz += z * z;
    }
    const M = new THREE.Matrix3().set(xx, xy, xz, xy, yy, yz, xz, yz, zz);
    for (let k = 0; k < 24; k++) a.applyMatrix3(M).normalize();
  }
  const b = new THREE.Vector3().crossVectors(a, Math.abs(a.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize();
  const d = new THREE.Vector3().crossVectors(a, b);
  const half = Math.max(0.1, ...pts.map((p) => Math.abs((p.x - c.x) * a.x + (p.y - c.y) * a.y + (p.z - c.z) * a.z)));
  return { uC: { value: c }, uA: { value: a }, uB: { value: b }, uD: { value: d }, uHalf: { value: half }, uModo: { value: modo } };
}

export function patchMuscle(mat: THREE.MeshPhysicalMaterial, mesh: THREE.Mesh) {
  const u = fiberUniforms(mesh);
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    base(sh, MUSCULO);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <color_fragment>", MUSCULO_COR)
      .replace("#include <normal_fragment_maps>", bump((p) => `fibra(${p}) * 0.024 * lod(0.1)`));
  };
  mat.customProgramCacheKey = () => "musculo-v1";
}

// ——— Ossos ———

const OSSO = /* glsl */ `
float furo(vec3 p) { return smoothstep(0.72, 0.94, vn(p * 10.0)); }
float alturaOsso(vec3 p) {
  return (vn(p * 2.1) - 0.5) * 0.04 * lod(0.48) - furo(p) * 0.01 * lod(0.1) + (vn(p * 17.0) - 0.5) * 0.007 * lod(0.06);
}
`;

const OSSO_COR = /* glsl */ `#include <color_fragment>
{
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.9, 0.79, 0.61), smoothstep(0.42, 0.85, vn(vRest * 0.75)));
  diffuseColor.rgb *= 0.88 + 0.22 * vn(vRest * 3.0 + 9.0);
  diffuseColor.rgb *= 1.0 - 0.11 * furo(vRest) * lod(0.1);
}`;

export function patchBone(mat: THREE.MeshPhysicalMaterial) {
  mat.onBeforeCompile = (sh) => {
    base(sh, OSSO);
    sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", OSSO_COR).replace("#include <normal_fragment_maps>", bump((p) => `alturaOsso(${p})`));
  };
  mat.customProgramCacheKey = () => "osso-v1";
}

// ——— Corte ampliado da pele ———

const TECIDO = /* glsl */ `
uniform float uEsc; uniform float uAlt; uniform float uTom;
float grao(vec3 p) { return vn(p * uEsc) * 0.68 + vn(p.zxy * uEsc * 2.6 + 3.0) * 0.32; }
`;

const TECIDO_COR = /* glsl */ `#include <color_fragment>
{
  float g = grao(vRest);
  diffuseColor.rgb *= 1.0 + uTom * (g - 0.55) * 1.6;
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.02, 0.93, 0.9), smoothstep(0.45, 0.8, vn(vRest * uEsc * 0.22 + 9.0)));
}`;

/**
 * Grão e relevo para as peças do corte não parecerem plástico. `escala`: grãos por unidade;
 * `altura`: profundidade do relevo; `tom`: quanto a cor varia.
 */
export function patchTissue(mat: THREE.MeshPhysicalMaterial, escala: number, altura: number, tom: number) {
  const u = { uEsc: { value: escala }, uAlt: { value: altura }, uTom: { value: tom } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    // coordenadas da própria peça: a textura acompanha o bloco na animação de entrada
    base(sh, TECIDO, `position;
      #ifdef USE_INSTANCING
      vRest = (instanceMatrix * vec4(position, 1.0)).xyz;
      #endif
      vRest = vRest`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", TECIDO_COR).replace("#include <normal_fragment_maps>", bump((p) => `grao(${p}) * uAlt`));
  };
  mat.customProgramCacheKey = () => "tecido-v1";
}

// ——— Cabelo preso ———

// linha do cabelo: alta na testa, descendo pelas têmporas, por cima das orelhas, até a nuca (em centímetros)
const LINHA = /* glsl */ `
float linhaCabelo(vec3 p) {
  float a = atan(abs(p.x), p.z + 1.0); // 0 na frente, pi atrás
  float h = mix(6.95, 5.5, smoothstep(0.3, 0.95, a));
  h = mix(h, 2.6, smoothstep(0.8, 1.5, a));
  h = mix(h, -3.2, smoothstep(1.85, 2.8, a));
  h -= 0.8 * exp(-pow((a - 1.25) / 0.22, 2.0)); // leve descida na frente da orelha
  return p.y - h;
}
`;

const FIOS = /* glsl */ `
// fios penteados da testa para trás: finos de um lado a outro, compridos no sentido do penteado
float mecha(vec3 p) {
  float volta = atan(p.x, p.y + 1.0);
  float onda = vn(vec3(volta * 4.0, p.z * 0.45, 3.0)) * 1.8;
  return vn(vec3(volta * 21.0 + onda, p.z * 0.5, 0.0)) * 0.45
       + vn(vec3(volta * 62.0 + onda * 2.0, p.z * 1.3, 5.0)) * 0.35
       + vn(vec3(volta * 150.0 + onda * 4.0, p.z * 3.0, 9.0)) * 0.2 * lod(0.07);
}
// quanto o cabelo cobre o ponto: na linha ele rareia fio a fio, em vez de terminar num corte reto
float cobre(vec3 p) {
  return linhaCabelo(p) + (mecha(p) - 0.5) * 1.15 + (vn(p * 7.0) - 0.5) * 0.35 + (vn(p * 1.1) - 0.5) * 0.25;
}
`;

/**
 * Cabelo preso para trás, como o de quem está em atendimento: é a própria malha da cabeça afastada um pouco
 * da pele, recortada na linha do cabelo, com os fios desenhados pela placa de vídeo.
 */
export function hairMaterial(solto = false) {
  const mat = new THREE.MeshPhysicalMaterial({ color: "#3d281c", roughness: 0.46, specularIntensity: 0.35, sheen: 0.45, sheenRoughness: 0.35, sheenColor: "#8a6245", transparent: true, opacity: 0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = { value: noiseTexture() };
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", `varying vec3 vRest;\n${LINHA}\nvoid main() {`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vRest = (modelMatrix * vec4(position, 1.0)).xyz;
        float d = linhaCabelo(vRest);
        // rente à pele na raiz, ganhando volume para o alto
        // mais cheio no alto e dos lados
        // o volume só começa bem acima da raiz: junto dela o cabelo fica rente, sem frestas
        float folga = 0.015 + 0.09 * smoothstep(0.2, 1.8, d) + 0.46 * smoothstep(1.3, 4.5, d)
                    + 0.18 * smoothstep(3.5, 6.0, abs(vRest.x)) * smoothstep(1.8, 3.5, d);
        transformed += normalize(normal) * (folga / length(modelMatrix[0].xyz));`,
      );
    sh.fragmentShader = sh.fragmentShader
      // o coque não tem linha de raiz: é cabelo por inteiro
      .replace("void main() {", `${COMUM}\n${LINHA}\n${FIOS}\nvoid main() {\n float borda = ${solto ? "2.0" : "cobre(vRest)"};\n if (borda < -0.15) discard;`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n float m = mecha(vRest);\n diffuseColor.rgb *= 0.35 + 1.7 * m * m * 1.4;")
      .replace("#include <normal_fragment_maps>", bump((p) => `mecha(${p}) * 0.11`))
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\n gl_FragColor.a *= smoothstep(-0.15, 1.5, borda);");
  };
  mat.customProgramCacheKey = () => (solto ? "coque-v1" : "cabelo-v1");
  return mat;
}

// ——— Lábios ———

/**
 * A borda dos lábios vem exata no modelo, o que dá cara de adesivo. Aqui a cor e a máscara são misturadas
 * com os pontos vizinhos, só em volta da boca, para a passagem ficar macia. Feito uma vez por geometria.
 */
export function softenLips(g: THREE.BufferGeometry, passes = 3) {
  const mask = g.getAttribute("_mask");
  const color = g.getAttribute("color");
  const idx = g.index;
  if (!mask || !color || !idx || g.userData.labios) return;
  g.userData.labios = true;
  const n = mask.count;
  const T = idx.array;
  const lip = new Uint8Array(n);
  for (let i = 0; i < n; i++) lip[i] = mask.getX(i) > 0.5 ? 1 : 0;
  // vértices da borda e, em seguida, a faixa alargada em dois anéis de vizinhos
  let band = new Uint8Array(n);
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t], b = T[t + 1], c = T[t + 2];
    if (lip[a] !== lip[b] || lip[b] !== lip[c]) band[a] = band[b] = band[c] = 1;
  }
  for (let ring = 0; ring < 2; ring++) {
    const next = band.slice();
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t], b = T[t + 1], c = T[t + 2];
      if (band[a] || band[b] || band[c]) next[a] = next[b] = next[c] = 1;
    }
    band = next;
  }
  const near = new Map<number, number[]>();
  const link = (k: number, i: number, j: number) => {
    if (!band[k]) return;
    const list = near.get(k);
    if (list) list.push(i, j);
    else near.set(k, [i, j]);
  };
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t], b = T[t + 1], c = T[t + 2];
    link(a, b, c);
    link(b, c, a);
    link(c, a, b);
  }
  for (let p = 0; p < passes; p++) {
    const next: number[] = [];
    near.forEach((list, k) => {
      let m = 0, r = 0, gg = 0, b = 0;
      for (const j of list) {
        m += mask.getX(j);
        r += color.getX(j);
        gg += color.getY(j);
        b += color.getZ(j);
      }
      const c = list.length;
      next.push(k, (mask.getX(k) + m / c) / 2, (color.getX(k) + r / c) / 2, (color.getY(k) + gg / c) / 2, (color.getZ(k) + b / c) / 2);
    });
    for (let i = 0; i < next.length; i += 5) {
      mask.setX(next[i], next[i + 1]);
      color.setXYZ(next[i], next[i + 2], next[i + 3], next[i + 4]);
    }
  }
  mask.needsUpdate = true;
  color.needsUpdate = true;
}

/**
 * A cor do modelo traz uma sobrancelha larga pintada. Em volta dos fios finos ela é substituída pelo tom da pele,
 * ficando só uma sombra leve junto deles. Feito uma vez por geometria.
 */
export function softenBrows(g: THREE.BufferGeometry, fios?: THREE.BufferGeometry) {
  const color = g.getAttribute("color");
  const P = g.getAttribute("position");
  if (!color || !fios || g.userData.sobrancelha) return;
  g.userData.sobrancelha = true;
  const F = fios.getAttribute("position");
  const cel = (x: number, y: number) => `${Math.round(x * 4)},${Math.round(y * 4)}`;
  const ocupado = new Set<string>();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (let i = 0; i < F.count; i++) {
    ocupado.add(cel(F.getX(i), F.getY(i)));
    box.expandByPoint(v.fromBufferAttribute(F, i));
  }
  box.expandByScalar(1.1);
  // tom de referência: a pele da testa, logo acima
  const ref = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i);
    if (P.getZ(i) < 4 || y < box.max.y + 0.3 || y > box.max.y + 1.6 || Math.abs(P.getX(i)) > 4) continue;
    ref[0] += color.getX(i);
    ref[1] += color.getY(i);
    ref[2] += color.getZ(i);
    n++;
  }
  if (!n) return;
  const [r, gg, b] = ref.map((c) => c / n);
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    if (v.z < 3 || !box.containsPoint(v)) continue;
    // só o que é bem mais escuro que a pele (a pintura), nunca a sombra suave da órbita
    const escuro = THREE.MathUtils.smoothstep(1 - (color.getX(i) + color.getY(i) + color.getZ(i)) / (r + gg + b), 0.1, 0.3);
    if (!escuro || v.y < box.min.y + 0.85) continue;
    const k = escuro * (ocupado.has(cel(v.x, v.y)) ? 0.6 : 1);
    color.setXYZ(i, color.getX(i) + (r - color.getX(i)) * k, color.getY(i) + (gg - color.getY(i)) * k, color.getZ(i) + (b - color.getZ(i)) * k);
  }
  color.needsUpdate = true;
}

// ——— Cílios e sobrancelhas ———

/**
 * Fios com espessura (uma linha de 1 pixel fica com cara de rabisco): cada trecho vira uma fita que afina.
 * `pts` são pares de pontos; `width` dá a largura no começo e no fim do trecho de número `n`.
 */
export function strands(pts: number[], width: (n: number) => [number, number], center: THREE.Vector3) {
  const out: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const side = new THREE.Vector3();
  const face = new THREE.Vector3();
  for (let i = 0, n = 0; i + 5 < pts.length; i += 6, n++) {
    a.fromArray(pts, i);
    b.fromArray(pts, i + 3);
    face.copy(a).sub(center).normalize();
    side.subVectors(b, a).cross(face).normalize();
    const [wa, wb] = width(n);
    const q = [
      a.clone().addScaledVector(side, -wa / 2),
      a.clone().addScaledVector(side, wa / 2),
      b.clone().addScaledVector(side, wb / 2),
      b.clone().addScaledVector(side, -wb / 2),
    ];
    for (const k of [0, 1, 2, 0, 2, 3]) out.push(q[k].x, q[k].y, q[k].z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
  return g;
}
