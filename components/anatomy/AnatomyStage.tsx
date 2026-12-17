"use client";

// Palco 3D da seção de procedimentos: um único canvas para as nove cenas.
// Carregado sob demanda (next/dynamic, sem SSR) só em telas a partir de 768px com WebGL.
// Modelos: Z-Anatomy (a partir do BodyParts3D © DBCLS), CC BY-SA 4.0, adaptados em /public/3d.
// As texturas (poros, lábios, fibras) são geradas no código: ver realismo.ts.
// O modelo original é masculino; feminino.ts o adapta para um rosto de mulher ao carregar.
// A pele foi reconstruída como superfície única a partir das regiões do modelo, com lábios, pálpebras e
// sobrancelhas esculpidos nela (mesma licença); olhos, cílios, contornos e o corte da pele são gerados aqui.

import { Canvas, invalidate, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { feminizar } from "./feminino";
import { hairStrands, strandMaterial } from "./cabelo";
import { hairMaterial, noiseTexture, patchMuscle, patchTissue, skinDetail, softenBrows, softenLips, strands } from "./realismo";
import { CHEEK, CICLO, FIOS, SCENES, dragLimits, type Fio, type Frame, type Label, type Layer, type LayerLook } from "./scenes";
import { assentar, linhaMandibula, macaDoRosto, alisarQueixo, marcasBotox, platisma, sobrancelhas, trajetos } from "./marcas";

const FILES: Record<Layer, string> = {
  pele: "/3d/cabeca-pele.glb",
  musculo: "/3d/cabeca-musculos.glb",
};
const ORDER: Record<Layer, number> = { musculo: 2, pele: 4 };

// Cores: tons de pele e músculo puxados para a paleta da marca (sem saturação de "atlas escolar")
const C = {
  pele: new THREE.Color("#dcb9a6"),
  musculo: new THREE.Color("#874049"),
  musculoFoco: new THREE.Color("#8d434b"),
  musculoContrai: new THREE.Color("#a0525a"),
  musculoNeutro: new THREE.Color("#bf9a98"),
  sombra: new THREE.Color("#a07f72"),
  luz: new THREE.Color("#efdccf"),
  labio: new THREE.Color("#bb6a6d"),
};

// O @react-three/fiber (9.8, a versão atual) ainda cria internamente um THREE.Clock, depreciado no three r183,
// e o three avisa no console a cada canvas. O aviso não vem deste código e não muda nada no funcionamento:
// só essa mensagem é descartada; todo o resto segue para o console como antes.
if (typeof window !== "undefined") {
  const prev = THREE.getConsoleFunction();
  THREE.setConsoleFunction((type: "log" | "warn" | "error", message: string, ...params: unknown[]) => {
    if (type === "warn" && message.startsWith("THREE.Clock: This module has been deprecated")) return;
    if (prev) prev(type, message, ...params);
    else console[type](message, ...params);
  });
}

const { clamp, damp, smoothstep } = THREE.MathUtils;
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));

/** Mola criticamente amortecida: parte e chega devagar, sem passar do ponto, e aceita mudar de alvo no meio. */
type S = { x: number; v: number };
const sp = (x: number): S => ({ x, v: 0 });
function spring(s: S, to: number, w: number, dt: number) {
  const x = s.x - to;
  const e = Math.exp(-w * dt);
  const k = (s.v + w * x) * dt;
  s.x = to + (x + k) * e;
  s.v = (s.v - w * k) * e;
}

/** Relógio de cada cena: segundos desde que ela entrou (cada componente guarda o seu). */
function useSceneClock(index: number) {
  const r = useRef({ start: -1, prev: index });
  return (t: number) => {
    if (r.current.start < 0 || r.current.prev !== index) {
      r.current.start = t;
      r.current.prev = index;
    }
    return t - r.current.start;
  };
}

const breathe = () => new Promise<void>((r) => setTimeout(r));

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<Layer, Promise<THREE.Group>>();
function load(l: Layer) {
  if (!cache.has(l))
    cache.set(
      l,
      loader.loadAsync(FILES[l]).then(async (g) => {
        const root = await feminizar(g.scene);
        if (l === "pele") {
          // o que é pesado e só precisa ser feito uma vez sai aqui, com uma pausa entre um e outro
          await breathe();
          root.traverse((o) => (o as THREE.Mesh).isMesh && softenLips((o as THREE.Mesh).geometry, 6));
          const rosto = root.getObjectByName("Pele") as THREE.Mesh | undefined;
          if (rosto) alisarQueixo(rosto.geometry);
          await breathe();
          noiseTexture();
          await breathe();
        } else {
          // o platisma nasce da forma do pescoço
          const pele = (await load("pele")).getObjectByName("Pele") as THREE.Mesh;
          root.add(platisma(pele.geometry, -1), platisma(pele.geometry, 1));
          await breathe();
        }
        return root;
      }),
    );
  return cache.get(l)!;
}

// Pele: translucidez com borda mais densa (fresnel), leve calor nas bordas (aproximação de espalhamento
// subsuperficial) e esmaecimento no pescoço, onde o modelo é cortado. A pele é uma malha única; uma máscara
// por vértice marca o vermelhão (x) e o sulco lacrimal (y), usados para o volume conceitual, a cor e o brilho.
const NECK = "smoothstep(-16.4, -14.0, vWorld.y)";
type Det = {
  uSwell: { value: THREE.Vector2 };
  uTintL: { value: THREE.Color };
  uTintO: { value: THREE.Color };
  uTintAmt: { value: THREE.Vector2 };
  /** áreas marcadas: mandíbula (x), maçãs (y) e olheiras/lábios (z) */
  uArea: { value: THREE.Vector3 };
  uJaw: { value: THREE.Vector3[] };
  uMaca: { value: THREE.Vector3 };
};
const AREAS = /* glsl */ `
uniform vec3 uArea; uniform vec3 uJaw[5]; uniform vec3 uMaca;
float trecho(vec3 p, vec3 a, vec3 b) { vec3 ab = b - a; return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0)); }
`;
// o deslocamento é dividido pela escala do nó (a quantização do GLB guarda a malha com escala), para valer em cm
const SWELL = "transformed += normalize(normal) * (dot(uSwell, _mask) / length(modelMatrix[0].xyz));";

function patchSkin(mat: THREE.MeshPhysicalMaterial, ghost: { value: number }, det: Det) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uGhost: ghost }, det);
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", "varying vec3 vWorld;\nattribute vec2 _mask; varying vec2 vMask; uniform vec2 uSwell;\nvoid main() {")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vMask = _mask;
        ${SWELL}
        vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "varying vec3 vWorld;\nuniform float uGhost;\nvarying vec2 vMask; uniform vec3 uTintL; uniform vec3 uTintO; uniform vec2 uTintAmt;\n" + AREAS + "void main() {")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uTintL, uTintAmt.x * vMask.x);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTintO, uTintAmt.y * vMask.y);
        float area = 0.0;
        if (uArea.x + uArea.y + uArea.z > 0.002) {
          // o desenho é o mesmo nos dois lados do rosto
          vec3 q = vec3(abs(vWorld.x), vWorld.y, vWorld.z);
          float d = min(min(trecho(q, uJaw[0], uJaw[1]), trecho(q, uJaw[1], uJaw[2])), min(trecho(q, uJaw[2], uJaw[3]), trecho(q, uJaw[3], uJaw[4])));
          area = max(uArea.x * (1.0 - smoothstep(uArea.y > 0.01 ? 0.3 : 0.85, uArea.y > 0.01 ? 1.7 : 1.45, d)), uArea.y * (1.0 - smoothstep(0.3, 2.0, distance(q, uMaca))));
          area = max(area, uArea.z * max(vMask.y, vMask.x * 0.5));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.2, 0.05), 0.5 * area);
        }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.34 + 0.12 * vinco(vRest), vMask.x);")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float rim = 1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition)));
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.16, 0.06, 0.04) * rim * rim + vec3(0.09, 0.045, 0.008) * area;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
        float fres = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
        gl_FragColor.a *= mix(1.0, 0.3 + 1.5 * fres * fres, uGhost) * ${NECK};`,
      );
    skinDetail(sh);
  };
  mat.customProgramCacheKey = () => "pele-v6";
}

// a pele grava a profundidade antes da cor (com o mesmo volume animado): só a superfície mais próxima aparece.
// A pré-passagem fica um fio atrás: os dois programas podem arredondar a posição de forma um pouco diferente,
// e sem essa folga a cor perderia o teste de profundidade em pontos soltos (o avesso escuro apareceria).
function depthPass(det: Det) {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSwell = det.uSwell;
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", "attribute vec2 _mask; uniform vec2 uSwell;\nvoid main() {")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n ${SWELL}`);
  };
  m.customProgramCacheKey = () => "pele-depth-v2";
  return m;
}
// avesso da pele em tom escuro: a fenda da boca, os cantos dos olhos e o interior das orelhas ganham sombra
const BACK = new THREE.MeshBasicMaterial({ color: "#8f6e62", side: THREE.BackSide, transparent: true, depthWrite: false, opacity: 0 });
BACK.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vWorld;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\n vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 vWorld;\nvoid main() {").replace("#include <opaque_fragment>", `#include <opaque_fragment>\n gl_FragColor.a *= ${NECK};`);
};

const SKIN = { roughness: 0.5, specularIntensity: 0.55, sheen: 0.2, sheenRoughness: 0.6, sheenColor: "#f4d6c8" } as const;
function makeMaterial(l: Layer) {
  const base = { transparent: true, opacity: 0 };
  // a cor da pele vem por vértice (tom, vermelhão, margens das pálpebras, sobrancelhas e oclusão ambiente gravados no modelo)
  if (l === "pele") return new THREE.MeshPhysicalMaterial({ ...base, ...SKIN, color: C.pele, vertexColors: true });
  // músculo: verniz leve, de aspecto úmido
  return new THREE.MeshPhysicalMaterial({ ...base, color: C.musculo, roughness: 0.52, specularIntensity: 0.4, clearcoat: 0.18, clearcoatRoughness: 0.42, sheen: 0.2, sheenRoughness: 0.55, sheenColor: "#d8a7a3" });
}

type Part = {
  mesh: THREE.Mesh;
  name: string;
  layer: Layer;
  mat: THREE.MeshPhysicalMaterial;
  base: THREE.Color;
  pos: THREE.Vector3;
  scl: THREE.Vector3;
  c: THREE.Vector3;
  ghost?: { value: number };
  det?: Det;
  op: number;
  tint: number;
  s: number;
};

type Drag = MutableRefObject<{ yaw: number; pitch: number; t: number }>;
type Vis = MutableRefObject<{ face: number; block: number }>;
/** Estado dividido entre as partes do palco: âncoras dos rótulos (posições no mundo). */
type Shared = MutableRefObject<{ anchors: Map<string, THREE.Vector3> }>;

const v3 = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/** Íris procedural (castanho neutro), com fibras radiais, colarete, anel limbar e pupila. */
function irisTexture() {
  const S = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const c = cv.getContext("2d")!;
  const m = S / 2;
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const g = c.createRadialGradient(m, m, S * 0.12, m, m, m);
  g.addColorStop(0, "#3b2619");
  g.addColorStop(0.3, "#6b4731");
  g.addColorStop(0.62, "#7a573d");
  g.addColorStop(0.88, "#5b3e2c");
  g.addColorStop(1, "#2c1d15");
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  for (let n = 0; n < 260; n++) {
    const a = rnd() * Math.PI * 2;
    const r0 = S * (0.17 + rnd() * 0.05);
    const r1 = S * (0.36 + rnd() * 0.13);
    c.strokeStyle = rnd() < 0.55 ? `rgba(196,154,112,${0.12 + rnd() * 0.16})` : `rgba(40,24,16,${0.12 + rnd() * 0.18})`;
    c.lineWidth = 0.6 + rnd() * 1.4;
    c.beginPath();
    c.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0);
    c.quadraticCurveTo(m + Math.cos(a + 0.06) * (r0 + r1) / 2, m + Math.sin(a + 0.06) * (r0 + r1) / 2, m + Math.cos(a) * r1, m + Math.sin(a) * r1);
    c.stroke();
  }
  c.strokeStyle = "rgba(150,108,74,0.55)";
  c.lineWidth = 2.2;
  c.beginPath();
  for (let k = 0; k <= 80; k++) {
    const a = (k / 80) * Math.PI * 2;
    const r = S * (0.255 + 0.012 * Math.sin(a * 9));
    c[k ? "lineTo" : "moveTo"](m + Math.cos(a) * r, m + Math.sin(a) * r);
  }
  c.stroke();
  c.strokeStyle = "rgba(26,17,12,0.75)";
  c.lineWidth = S * 0.035;
  c.beginPath();
  c.arc(m, m, S * 0.48, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#120c0a";
  c.beginPath();
  c.arc(m, m, S * 0.165, 0, Math.PI * 2);
  c.fill();
  // sombra da pálpebra superior sobre a íris
  const lid = c.createLinearGradient(0, 0, 0, S * 0.55);
  lid.addColorStop(0, "rgba(20,10,6,0.7)");
  lid.addColorStop(1, "rgba(20,10,6,0)");
  c.fillStyle = lid;
  c.fillRect(0, 0, S, S * 0.55);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SCLERA = new THREE.Color("#e9dfd8");
const SCLERA_NUA = new THREE.Color("#cbb8b1");

type Eye = { g: THREE.Group; ball: THREE.Mesh[]; solid: THREE.MeshPhysicalMaterial[]; cornea: THREE.MeshPhysicalMaterial; lash: THREE.Mesh; lashMat: THREE.MeshBasicMaterial };

/**
 * Olho: esclera (com a abertura da íris), íris, córnea (só o reflexo, em mistura aditiva), carúncula
 * no canto interno e cílios finos ao longo das margens das pálpebras gravadas no modelo.
 */
function buildEye(ud: Record<string, unknown>, iris: THREE.Texture): Eye {
  const [x, y, z, R] = ud.olho as number[];
  const lat = Math.sign(x); // lado de fora do rosto
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const ri = 0.515 * R;
  const ti = Math.asin(ri / R);
  const solid: THREE.MeshPhysicalMaterial[] = [];
  const mk = (p: THREE.MeshPhysicalMaterialParameters) => {
    const m = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0, ...p });
    solid.push(m);
    return m;
  };

  const scl = new THREE.SphereGeometry(R * 0.995, 48, 32, 0, Math.PI * 2, ti, Math.PI - ti);
  scl.rotateX(Math.PI / 2);
  const P = scl.attributes.position;
  const col = new Float32Array(P.count * 3);
  for (let n = 0; n < P.count; n++) {
    const w = smoothstep(Math.hypot(P.getX(n), P.getY(n)) / R, 0.45, 0.98);
    const sombra = 1 - 0.42 * smoothstep(P.getY(n) / R, -0.05, 0.4); // a pálpebra de cima faz sombra no globo
    col.set([(1 - 0.07 * w) * sombra, (1 - 0.19 * w) * sombra, (1 - 0.21 * w) * sombra], n * 3);
  }
  scl.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const sclera = new THREE.Mesh(scl, mk({ color: "#e9dfd8", vertexColors: true, roughness: 0.22, specularIntensity: 0.55 }));
  sclera.receiveShadow = true;
  sclera.renderOrder = 2.5;

  const iGeo = new THREE.CircleGeometry(ri, 48);
  iGeo.translate(0, 0, R * 0.995 * Math.cos(ti) - 0.004);
  const irisMesh = new THREE.Mesh(iGeo, mk({ map: iris, roughness: 0.45, specularIntensity: 0.3 }));
  irisMesh.renderOrder = 2.55;
  irisMesh.receiveShadow = true;

  const rc = ri * 1.35;
  const tc = Math.asin(ri / rc);
  const cGeo = new THREE.SphereGeometry(rc, 40, 12, 0, Math.PI * 2, 0, tc);
  cGeo.rotateX(Math.PI / 2);
  cGeo.translate(0, 0, R * Math.cos(ti) - rc * Math.cos(tc));
  const cornea = new THREE.MeshPhysicalMaterial({
    color: "#000000",
    roughness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 1,
    envMapIntensity: 2.4,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const corneaMesh = new THREE.Mesh(cGeo, cornea);
  corneaMesh.renderOrder = 2.6;

  const canto = ud.canto as number[];
  const car = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mk({ color: "#c98f88", roughness: 0.38, specularIntensity: 0.5 }));
  car.scale.set(0.17, 0.12, 0.1);
  car.position.set(canto[0] + lat * 0.16 - x, canto[1] - 0.015 - y, canto[2] - 0.06 - z);
  car.renderOrder = 2.5;
  g.add(sclera, irisMesh, corneaMesh, car);

  // cílios: dois segmentos por fio (sai para a frente e curva), mais longos no meio da pálpebra
  let seed = x < 0 ? 5 : 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pos: number[] = [];
  const along = (pts: number[][], u: number) => {
    const f = u * (pts.length - 1);
    const k = Math.min(Math.floor(f), pts.length - 2);
    const t = f - k;
    return [0, 1, 2].map((i) => pts[k][i] + (pts[k + 1][i] - pts[k][i]) * t);
  };
  const lashes = (pts: number[][], n: number, up: number, len: number) => {
    for (let k = 1; k < n; k++) {
      const u = (k + (rnd() - 0.5) * 0.9) / n;
      const p = along(pts, clamp(u, 0.02, 0.98));
      const L = len * (0.35 + 0.65 * Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.8)) ** 0.6) * (0.7 + rnd() * 0.5);
      // saem para a frente e curvam para cima (ou para baixo), varridos para fora no terço lateral
      const sx = lat * ((u - 0.3) * 0.7 + (rnd() - 0.5) * 0.25);
      const p1 = [p[0] + sx * 0.25 * L, p[1] + up * 0.18 * L, p[2] + 0.6 * L];
      const p2 = [p1[0] + sx * 0.45 * L, p1[1] + up * 0.55 * L, p1[2] + 0.18 * L];
      pos.push(...p.map((v, i) => v - [x, y, z][i]), ...p1.map((v, i) => v - [x, y, z][i]), ...p1.map((v, i) => v - [x, y, z][i]), ...p2.map((v, i) => v - [x, y, z][i]));
    }
  };
  lashes(ud.margemSup as number[][], 160, 1, 0.55);
  const nSup = pos.length / 6; // trechos dos cílios de cima
  lashes(ud.margemInf as number[][], 60, -1, 0.1);
  // cada fio tem dois trechos: grosso na raiz, fino na ponta
  // os de baixo são bem mais finos: grossos, pareceriam pontos de costura
  const lGeo = strands(pos, (n) => (n < nSup ? (n % 2 ? [0.015, 0.002] : [0.027, 0.015]) : n % 2 ? [0.006, 0.001] : [0.01, 0.006]), new THREE.Vector3());
  const lashMat = new THREE.MeshBasicMaterial({ color: "#1f1411", side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const lash = new THREE.Mesh(lGeo, lashMat);
  lash.renderOrder = 4.6;
  // traço fino rente à raiz dos cílios de cima, que define o olhar
  const raiz = (ud.margemSup as number[][]).map((p) => new THREE.Vector3(p[0] - x, p[1] - y + 0.012, p[2] - z + 0.02));
  const liner = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(raiz), 48, 0.033, 5, false), lashMat);
  liner.renderOrder = 4.6;
  lash.add(liner);
  g.add(lash);
  return { g, ball: [sclera, irisMesh, corneaMesh], solid, cornea, lash, lashMat };
}

/** Linha fina sobre a superfície (contorno dos lábios, sulco lacrimal), desenhada aos poucos. */
function surfaceLine(pts: number[][], mat: THREE.Material, lift: number) {
  // um pouco à frente da pele, para continuar visível quando o volume conceitual cresce por baixo
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] + lift))), pts.length * 3, 0.013, 5, false);
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 4.7;
  return m;
}
function drawTube(m: THREE.Mesh, prog: number) {
  const g = m.geometry as THREE.TubeGeometry;
  g.setDrawRange(0, Math.round(prog * g.parameters.tubularSegments) * g.parameters.radialSegments * 6);
  m.visible = prog > 0;
}

/** Fios: trajetos genéricos e ilustrativos, um conjunto para cada tipo, assentados sobre a pele. */
function buildThreads(pele: THREE.BufferGeometry) {
  const mk = () => new THREE.MeshStandardMaterial({ color: "#8a5416", roughness: 0.38, metalness: 0.2, emissive: "#6a4316", emissiveIntensity: 0.25, transparent: true, opacity: 0 });
  return FIOS.map(({ id }) => {
    // um material por lado: cada lado só aparece quando está voltado para a câmera
    const mats = { [-1]: mk(), [1]: mk() } as Record<number, THREE.MeshStandardMaterial>;
    const lista = trajetos(pele, id);
    const meshes = lista.map(({ lado, pts, raio }) => {
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, raio, 6, false), mats[lado]);
      m.renderOrder = 4.75;
      return { m, lado };
    });
    // o rótulo fica no meio de um trajeto do lado visto
    const visto = lista.filter((t) => t.lado < 0);
    // multifilamentar: o último trajeto do lado visto é o do bigode chinês, longe das outras linhas
    const meio = id === "multi" ? visto[visto.length - 1] : (visto[id === "lisos" ? 3 : 1] ?? visto[0]);
    const anchor = meio ? meio.pts[Math.floor(meio.pts.length * 0.6)] : null;
    return { id, meshes, mats, op: 0, anchor };
  });
}

/** Marcas douradas das regiões do botox: um ponto com um aro claro. */
function buildMarks(pele: THREE.BufferGeometry) {
  const dot = new THREE.SphereGeometry(0.2, 20, 14);
  const ring = new THREE.SphereGeometry(0.33, 20, 14);
  const ouro = new THREE.MeshBasicMaterial({ color: "#8f6224", transparent: true, opacity: 0, depthWrite: false });
  const aro = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide });
  const lista = marcasBotox(pele).map(({ p, n, ancora }) => {
    const g = new THREE.Group();
    g.position.copy(p).addScaledVector(n, 0.3);
    const a = new THREE.Mesh(ring, aro);
    const b = new THREE.Mesh(dot, ouro);
    a.renderOrder = 4.85;
    b.renderOrder = 4.86;
    g.add(a, b);
    g.visible = false;
    return { g, ancora };
  });
  return { lista, ouro, aro, dot, ring, op: 0 };
}

/** Ponta de baixo de cada orelha (onde vai o brinco), achada na própria malha. */
function earlobes(geo: THREE.BufferGeometry) {
  const P = geo.getAttribute("position");
  const low = [new THREE.Vector3(0, Infinity, 0), new THREE.Vector3(0, Infinity, 0)];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (Math.abs(x) < 6.45 || y > 0 || y < -5 || z < -3 || z > 2.5) continue;
    const side = low[x < 0 ? 0 : 1];
    if (y < side.y) side.set(x, y, z);
  }
  return low.filter((p) => p.y < 0).map((p) => p.add(new THREE.Vector3(Math.sign(p.x) * 0.12, 0.22, 0.12)));
}

/**
 * Um desenho com tudo visível, logo antes do quadro normal (que o cobre): envia malhas, texturas e sombras para a
 * placa de vídeo de uma vez, para a primeira visita a cada cena não engasgar.
 */
function warmUp(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const before: [THREE.Object3D, boolean, boolean][] = [];
  scene.traverse((o) => {
    before.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
  });
  gl.render(scene, camera);
  for (const [o, visible, culled] of before) {
    o.visible = visible;
    o.frustumCulled = culled;
  }
}

const lookOp = (L: LayerLook | undefined, name: string) => (!L ? 0 : L.foco && !L.foco.test(name) ? (L.resto ?? L.op) : L.op);

function Head({ index, fio, reduced, vis, shared, onReady, onError, onIdle }: { index: number; fio: Fio; reduced: boolean; vis: Vis; shared: Shared; onReady: () => void; onError: () => void; onIdle: () => void }) {
  const group = useRef<THREE.Group>(null!);
  const parts = useRef<Part[]>([]);
  const threads = useRef<ReturnType<typeof buildThreads> | null>(null);
  const marks = useRef<ReturnType<typeof buildMarks> | null>(null);
  const fioDesde = useRef<{ fio: Fio; t: number }>({ fio, t: -10 });
  const eyes = useRef<Eye[]>([]);
  const lines = useRef<{ m: THREE.Mesh; fx: "labios" | "olheira" }[]>([]);
  const lineMat = useMemo(() => ({ labios: new THREE.MeshBasicMaterial({ color: "#8a5a33", transparent: true, opacity: 0 }), olheira: new THREE.MeshBasicMaterial({ color: "#8a5a33", transparent: true, opacity: 0 }) }), []);
  // sobrancelhas: fios finos gravados no modelo, sobre a área pintada da pele
  const browMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#5a4135", side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }), []);
  const brows = useRef<THREE.Mesh[]>([]);
  const hair = useRef<THREE.Mesh[]>([]);
  const st = useRef({ eye: 0, skin: 0, lines: 0 });
  const camLocal = useMemo(() => new THREE.Vector3(), []);
  const clock = useSceneClock(index);
  const three = useThree((s) => s.get);
  const cold = useRef(false);
  // o rosto só é desenhado depois que os programas estão compilados (senão a compilação trava a página)
  const compiled = useRef(false);

  useEffect(() => {
    let alive = true;
    // compila os programas da placa de vídeo sem travar a página; o aquecimento acontece no quadro seguinte
    const prepare = async () => {
      const { gl, scene, camera } = three();
      await gl.compileAsync(scene, camera).catch(() => {});
      if (!alive) return;
      compiled.current = true;
      cold.current = true;
      invalidate();
    };
    const own: { dispose: () => void }[] = [lineMat.labios, lineMat.olheira, browMat];
    const iris = irisTexture();
    own.push(iris);
    const add = (l: Layer) =>
      load(l).then(async (src) => {
        if (!alive) return;
        // cópia por montagem: o original em cache fica intacto se o palco for montado de novo
        const g = src.clone(true);
        g.updateMatrixWorld(true);
        const meshes: THREE.Mesh[] = [];
        g.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
          // as linhas do modelo ficam de fora: as sobrancelhas são desenhadas no código
          else if ((o as THREE.LineSegments).isLineSegments) o.visible = false;
        });
        meshes.forEach((mesh) => {
          const mat = makeMaterial(l);
          own.push(mat);
          let ghost: { value: number } | undefined;
          let det: Det | undefined;
          if (l === "pele") {
            ghost = { value: 0 };
            const linha = linhaMandibula(mesh.geometry);
            const maca = macaDoRosto(mesh.geometry);
            det = {
              uSwell: { value: new THREE.Vector2() },
              uTintL: { value: C.labio.clone() },
              uTintO: { value: new THREE.Color() },
              uTintAmt: { value: new THREE.Vector2() },
              uArea: { value: new THREE.Vector3() },
              uJaw: { value: linha },
              uMaca: { value: maca },
            };
            // rótulos das áreas, no lado que a câmera vê
            const espelho = (p: THREE.Vector3) => assentar(mesh.geometry, [-p.x, p.y, p.z], 0);
            shared.current.anchors.set("mdAngulo", espelho(linha[1]));
            shared.current.anchors.set("mdCorpo", espelho(linha[2]));
            shared.current.anchors.set("mdQueixo", espelho(linha[4]));
            shared.current.anchors.set("maca", espelho(maca));
            marks.current = buildMarks(mesh.geometry);
            own.push(marks.current.dot, marks.current.ring, marks.current.ouro, marks.current.aro);
            for (const m of marks.current.lista) {
              group.current.add(m.g);
              if (m.ancora) shared.current.anchors.set(m.ancora, m.g.position);
            }
            patchSkin(mat, ghost, det);
            const preMat = depthPass(det);
            own.push(preMat);
            const pre = new THREE.Mesh(mesh.geometry, preMat);
            pre.renderOrder = ORDER.pele - 0.5;
            const back = new THREE.Mesh(mesh.geometry, BACK);
            back.renderOrder = ORDER.pele - 0.75;
            mesh.add(pre, back);
            const browGeo = strands(sobrancelhas(mesh.geometry), () => [0.038, 0.008], new THREE.Vector3(0, 1.5, 0));
            own.push(browGeo);
            const brow = new THREE.Mesh(browGeo, browMat);
            brow.renderOrder = 4.6;
            brow.visible = false;
            brows.current.push(brow);
            group.current.add(brow);
            softenBrows(mesh.geometry, browGeo);
            const hairMat = hairMaterial();
            const scalp = new THREE.Mesh(mesh.geometry, hairMat);
            mesh.add(scalp);
            // coque na nuca
            const bunMat = hairMaterial(true);
            const bunGeo = new THREE.SphereGeometry(2.7, 48, 32);
            const bun = new THREE.Mesh(bunGeo, bunMat);
            bun.position.set(0, 1.4, new THREE.Box3().setFromObject(mesh).min.z - 0.25);
            bun.scale.set(1.15, 1.02, 0.8);
            group.current.add(bun);
            own.push(hairMat, bunMat, bunGeo);
            // brincos de pérola nos lóbulos
            const pearlMat = new THREE.MeshPhysicalMaterial({ color: "#f1e8dc", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: "#ffe9e0", transparent: true, opacity: 0 });
            const pearlGeo = new THREE.SphereGeometry(0.34, 32, 24);
            own.push(pearlMat, pearlGeo);
            const pearls = earlobes(mesh.geometry).map((p) => {
              const m = new THREE.Mesh(pearlGeo, pearlMat);
              m.position.copy(p);
              group.current.add(m);
              return m;
            });
            // os fios por cima da touca e do coque
            const fiosMat = strandMaterial();
            const fiosGeo = hairStrands(mesh.geometry, bun.position, window.matchMedia("(pointer: coarse)").matches);
            const fios = new THREE.Mesh(fiosGeo, fiosMat);
            // o material é próprio: a opacidade animada (como nas outras peças do cabelo) vai para o shader
            fios.onBeforeRender = () => {
              fiosMat.uniforms.uOp.value = fiosMat.opacity;
              fiosMat.uniformsNeedUpdate = true;
            };
            group.current.add(fios);
            own.push(fiosMat, fiosGeo);
            for (const h of [scalp, bun, ...pearls, fios]) {
              h.renderOrder = ORDER.pele + 0.2;
              h.receiveShadow = true;
              h.visible = false;
              hair.current.push(h);
              if (h === fios) h.renderOrder = ORDER.pele + 0.3;
            }
            const ud = mesh.userData as Record<string, unknown>;
            // âncoras dos rótulos (pele, músculos e ossos) gravadas na pele
            const anc = ud.ancoras as Record<string, number[]> | undefined;
            if (anc) for (const [k, p] of Object.entries(anc)) shared.current.anchors.set(k, v3(p));
            for (const o of (ud.olhos as Record<string, unknown>[] | undefined) ?? []) {
              const eye = buildEye(o, iris);
              own.push(...eye.solid, eye.cornea, eye.lashMat);
              eye.g.traverse((m) => (m as THREE.Mesh).geometry && own.push((m as THREE.Mesh).geometry));
              eye.g.visible = false;
              eyes.current.push(eye);
              group.current.add(eye.g);
              if (o.sulco) lines.current.push({ m: surfaceLine(o.sulco as number[][], lineMat.olheira, 0.05), fx: "olheira" });
            }
            const lip = ud.contorno as { sup: number[][]; inf: number[][] } | undefined;
            if (lip) for (const pts of [lip.sup, lip.inf]) lines.current.push({ m: surfaceLine(pts, lineMat.labios, 0.045), fx: "labios" });
            // a malha da pele é a que traz os trajetos gravados
            if (ud.fios) {
              threads.current = buildThreads(mesh.geometry);
              for (const th of threads.current) {
                for (const { m } of th.meshes) {
                  m.visible = false;
                  group.current.add(m);
                  own.push(m.geometry);
                }
                own.push(th.mats[-1], th.mats[1]);
              }
            }
          }
          if (l === "musculo") patchMuscle(mat, mesh);
          mesh.material = mat;
          mesh.receiveShadow = true;
          mesh.renderOrder = ORDER[l];
          mesh.visible = false;
          const c = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
          parts.current.push({ mesh, name: mesh.name, layer: l, mat, base: mat.color.clone(), pos: mesh.position.clone(), scl: mesh.scale.clone(), c, ghost, det, op: 0, tint: 0, s: 1 });
        });
        group.current.add(g);
        if (l === "pele")
          lines.current.forEach(({ m }) => {
            m.visible = false;
            own.push(m.geometry);
            group.current.add(m);
          });
        invalidate();
      });
    Promise.all([add("pele"), add("musculo")])
      .then(() => (alive ? prepare() : undefined))
      .then(() => {
        if (!alive) return;
        requestAnimationFrame(() => alive && onReady());
        // com o rosto já na tela, monta o corte da pele e prepara tudo o que ainda não foi desenhado
        onIdle();
        setTimeout(() => alive && prepare(), 120);
      })
      .catch(() => alive && onError());
    const grp = group.current;
    return () => {
      alive = false;
      compiled.current = false;
      // libera o que esta montagem criou (as geometrias dos modelos ficam no cache, compartilhadas)
      own.forEach((m) => m.dispose());
      grp.clear();
      parts.current = [];
      eyes.current = [];
      lines.current = [];
      brows.current = [];
      hair.current = [];
      threads.current = null;
      marks.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    if (cold.current) {
      cold.current = false;
      warmUp(state.gl, state.scene, state.camera);
    }
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const ts = clock(t);
    const sc = SCENES[index];
    const k = reduced ? 1e3 : 3.2;
    const kf = reduced ? 1e3 : 7;
    const face = vis.current.face;
    group.current.visible = compiled.current && face > 0.004;
    const isFace = sc.kind === "face";
    const fx = isFace ? sc.fx : "";
    const look = isFace ? sc.look : null;
    const botox = fx === "botox";

    // ciclo das cenas de lábios e olheira: contorno, volume ou transição, e de novo
    const ph = ts % CICLO.total;
    if (!group.current.visible) return;

    let a = reduced ? 0 : 1;
    let pulse = 0;
    let draw = 1;
    let lineOp = 1;
    if (!reduced) {
      if (fx === "botox") {
        const p6 = ts % 6;
        pulse = p6 < 2.4 ? Math.sin((Math.PI * p6) / 1.2) ** 2 : 0; // contrai duas vezes e relaxa
      } else if (fx === "labios" || fx === "olheira") {
        draw = ease((ph - 0.9) / 1.6);
        lineOp = 1 - smoothstep(ph, 5.6, 6.3);
        a = ease((ph - 2.4) / 1.8) * (1 - ease((ph - 5.1) / 1.0));
      } else if (fx === "mandibula") {
        a = 0.5 + 0.5 * Math.sin(t * 1.1);
      }
    } else if (fx === "mandibula") a = 1;

    const target = (layer: Layer, name: string) => lookOp(look?.[layer], name);

    for (const p of parts.current) {
      p.op = damp(p.op, target(p.layer, p.name), k, dt);
      const inFocus = isFace && !!sc.brilho?.test(p.name);
      // destaque por cor (sem brilho emissivo): foco mais quente, o restante neutro
      let tint = 0;
      let s = 1;
      let to = p.base;
      if (fx === "botox" && p.layer === "musculo") {
        if (inFocus) {
          to = pulse > 0.02 ? C.musculoContrai : C.musculoFoco;
          tint = 0.55 + 0.45 * pulse;
          s = 1 - 0.016 * pulse;
        } else {
          to = C.musculoNeutro;
          tint = 0.65;
        }
      }
      p.tint = damp(p.tint, tint, kf, dt);
      p.s = damp(p.s, s, kf, dt);

      // lábios: volume conceitual no vermelhão; olheira: a transição entre pálpebra e bochecha fica mais suave
      if (p.det) {
        const lips = fx === "labios";
        const lid = fx === "olheira";
        const sw = p.det.uSwell.value;
        const am = p.det.uTintAmt.value;
        sw.set(damp(sw.x, lips ? 0.075 * a : 0, kf, dt), damp(sw.y, lid ? 0.04 * a : 0, kf, dt));
        if (lid) p.det.uTintO.value.lerpColors(C.sombra, C.luz, a);
        am.set(damp(am.x, lips ? 0.22 * a : 0, kf, dt), damp(am.y, lid ? 0.34 : 0, kf, dt));
        // áreas: a mandíbula inteira na cena dela; no Full Face, as regiões tratadas, respirando de leve
        const area = p.det.uArea.value;
        const onda = reduced ? 1 : 0.82 + 0.18 * Math.sin(t * 1.7);
        const full = fx === "full" ? onda : 0;
        area.set(damp(area.x, fx === "mandibula" ? onda : 0.55 * full, kf, dt), damp(area.y, 0.52 * full, kf, dt), damp(area.z, 0.4 * full, kf, dt));
      }

      const o = p.op * face;
      p.mesh.visible = o > 0.004;
      if (!p.mesh.visible) continue;
      p.mat.opacity = o;
      p.mat.depthWrite = p.layer !== "pele" && p.op > 0.8 && face > 0.9;
      p.mesh.castShadow = o > 0.82; // camada translúcida não faz sombra no que está por baixo
      // no botox a pele translúcida guarda mais do rosto (pálpebras, nariz, boca)
      if (p.ghost) p.ghost.value = clamp((1 - p.op) * 1.5, 0, 1) * (botox ? 0.45 : 1);
      p.mat.color.copy(p.base).lerp(to, p.tint);
      p.mesh.scale.copy(p.scl).multiplyScalar(p.s);
      p.mesh.position.copy(p.pos).sub(p.c).multiplyScalar(p.s).add(p.c);
    }

    const S = st.current;
    const skinT = target("pele", "");
    S.skin = damp(S.skin, skinT, k, dt);
    BACK.opacity = smoothstep(S.skin, 0.8, 0.95) * face;
    // o cabelo acompanha a pele; no botox continua presente, para o rosto não ficar careca
    const cabelo = Math.max(BACK.opacity, botox ? 0.85 * face * smoothstep(S.skin, 0.15, 0.3) : 0);
    for (const h of hair.current) {
      const m = h.material as THREE.Material;
      m.opacity = cabelo;
      h.visible = m.opacity > 0.004;
    }

    // olhos: seguem a pele (ou o músculo, quando a pele some), salvo quando a cena define
    const eyeT = !isFace ? 0 : (sc.olhos ?? skinT);
    S.eye = damp(S.eye, eyeT, k, dt);
    const eo = S.eye * face;
    // com a pele presente, o olho desenha depois da profundidade da pele: só aparece pela fenda das pálpebras
    // (com a pele translúcida, o globo inteiro viraria uma esfera solta); sem a pele, aparece inteiro na órbita
    const behind = S.skin > 0.45 || botox ? 1.2 : 0;
    camLocal.copy(state.camera.position);
    group.current.worldToLocal(camLocal);
    for (const e of eyes.current) {
      // o olhar acompanha de leve a câmera (só o globo gira; pálpebras e cílios ficam)
      const dx = camLocal.x - e.g.position.x;
      const dy = camLocal.y - e.g.position.y;
      const dz = camLocal.z - e.g.position.z;
      const yaw = clamp(Math.atan2(dx, dz) * 0.6, -0.2, 0.2);
      const pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)) * 0.75, -0.12, 0.12);
      for (const m of e.ball) m.rotation.set(pitch, yaw, 0, "YXZ");
      // sem a pele não há pálpebras: o branco do olho escurece para não parecer arregalado
      (e.ball[0].material as THREE.MeshPhysicalMaterial).color.copy(SCLERA_NUA).lerp(SCLERA, botox ? 1 : smoothstep(S.skin, 0.2, 0.85));
      e.g.visible = eo > 0.004;
      e.g.children.forEach((m) => m !== e.lash && (m.renderOrder = (m.userData.ro ??= m.renderOrder) + behind));
      for (const m of e.solid) {
        m.opacity = eo;
        m.depthWrite = eo > 0.95;
      }
      e.cornea.opacity = eo;
      // a carúncula (canto interno) só faz sentido com as pálpebras: sem a pele viraria um ponto solto
      e.solid[2].opacity = eo * smoothstep(S.skin, 0.35, 0.85);
      e.solid[2].visible = e.solid[2].opacity > 0.004;
      e.lashMat.opacity = 0.88 * Math.max(smoothstep(S.skin, 0.3, 0.9), botox ? 0.7 : 0) * face;
      e.lash.visible = e.lashMat.opacity > 0.004;
    }
    browMat.opacity = 0.62 * Math.max(smoothstep(S.skin, 0.3, 0.9), botox ? 0.8 : 0) * face;
    for (const b of brows.current) b.visible = browMat.opacity > 0.004;

    // contorno dos lábios e sulco lacrimal: desenhados no início de cada ciclo, somem antes da revelação
    for (const ln of lines.current) {
      const on = fx === ln.fx;
      drawTube(ln.m, on ? draw : 1);
      if (!on) ln.m.visible = lineMat[ln.fx].opacity > 0.004;
    }
    for (const key of ["labios", "olheira"] as const) {
      const m = lineMat[key];
      m.opacity = damp(m.opacity, fx === key ? lineOp * face : 0, reduced ? 1e3 : 6, dt);
    }

    // marcas do botox
    const mk = marks.current;
    if (mk) {
      mk.op = damp(mk.op, botox ? face * smoothstep(ts, 0.5, 1.2) : 0, k, dt);
      if (reduced) mk.op = botox ? face : 0;
      mk.ouro.opacity = mk.op;
      mk.aro.opacity = 0.9 * mk.op;
      const pulso = reduced ? 1 : 1 + 0.14 * Math.sin(t * 2.6);
      for (const { g } of mk.lista) {
        g.visible = mk.op > 0.004;
        g.scale.setScalar(pulso);
      }
    }

    // fios desenhados um a um ao entrar na cena ou trocar de tipo; cada lado some quando a câmera passa para o outro
    const conjuntos = threads.current;
    if (conjuntos) {
      if (fioDesde.current.fio !== fio) fioDesde.current = { fio, t: ts };
      if (ts < fioDesde.current.t) fioDesde.current.t = -10; // a cena recomeçou
      camLocal.copy(state.camera.position);
      group.current.worldToLocal(camLocal);
      const side = camLocal.x / (Math.hypot(camLocal.x, camLocal.z) || 1);
      for (const th of conjuntos) {
        const on = fx === "fios" && th.id === fio;
        if (on && th.anchor) shared.current.anchors.set("fio", th.anchor);
        th.op = damp(th.op, on ? face : 0, reduced ? 1e3 : 6, dt);
        for (const lado of [-1, 1]) th.mats[lado].opacity = th.op * smoothstep(lado * side, -0.6, -0.25);
        const desde = ts - Math.max(0.5, fioDesde.current.t);
        th.meshes.forEach(({ m, lado }, j) => {
          const prog = reduced || !on ? 1 : ease((desde - (j / th.meshes.length) * 0.9) / 1.2);
          drawTube(m, prog);
          m.visible = th.mats[lado].opacity > 0.004 && prog > 0;
        });
      }
    }
  });

  return <group ref={group} />;
}

/** Sombra de contato suave (textura pequena gerada uma vez), para o bloco não parecer flutuar. */
function contactShadow() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, "rgba(70,48,40,0.55)");
  g.addColorStop(0.55, "rgba(70,48,40,0.2)");
  g.addColorStop(1, "rgba(70,48,40,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Corte da pele (cm, esquemático e ampliado): superfície, junção dermoepidérmica, derme papilar e reticular, hipoderme
const B = { W: 3.7, D: 2.9, TOP: 2.6, EPI: 2.12, PAP: 1.56, HYPO: -1.25, BOTTOM: -5.0 };

/**
 * Faces do corte pintadas uma vez num canvas: epiderme estratificada com a junção ondulada, derme papilar com alças
 * capilares, derme reticular com feixes de colágeno e hipoderme com adipócitos e septos. A transparência por região
 * deixa ver as estruturas em 3D logo atrás da face (vasos, folículo, glândulas, lóbulos).
 */
function sectionTexture() {
  const w = 512;
  const PX = w / B.W;
  const top = B.TOP - 0.03;
  const h = Math.round((top - B.BOTTOM) * PX);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d", { willReadFrequently: true })!; // pintada e relida no processador
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const Y = (cm: number) => (top - cm) * PX;
  const junction = (x: number) => Y(B.EPI) + PX * (0.09 * Math.sin((x / PX) * 6.3) + 0.035 * Math.sin((x / PX) * 14.2 + 1));
  const band = (y0: number, y1: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(0, y0, w, y1 - y0);
  };
  const wavy = (x0: number, y0: number, len: number, amp: number, freq: number, ph: number) => {
    c.beginPath();
    for (let s = 0; s <= 24; s++) {
      const x = x0 + (len * s) / 24;
      const y = y0 + amp * Math.sin((s / 24) * freq + ph);
      c[s ? "lineTo" : "moveTo"](x, y);
    }
    c.stroke();
  };

  // hipoderme
  band(Y(B.HYPO), h, "rgba(232,200,142,0.36)");
  for (let n = 0; n < 230; n++) {
    const x = rnd() * w;
    const y = Y(B.HYPO) + 5 + rnd() * (h - Y(B.HYPO) - 8);
    const r = (0.17 + rnd() * 0.1) * PX;
    c.beginPath();
    c.ellipse(x, y, r, r * (0.78 + rnd() * 0.2), rnd() * 3, 0, Math.PI * 2);
    c.fillStyle = "rgba(247,226,176,0.28)";
    c.fill();
    c.strokeStyle = "rgba(196,160,112,0.5)";
    c.lineWidth = 1.1;
    c.stroke();
  }
  c.strokeStyle = "rgba(190,132,116,0.5)";
  c.lineWidth = 2.2;
  for (let n = 0; n < 7; n++) {
    const x0 = ((n + 0.3 + rnd() * 0.4) / 7) * w;
    c.beginPath();
    for (let s = 0; s <= 20; s++) {
      const y = Y(B.HYPO) + ((h - Y(B.HYPO)) * s) / 20;
      c[s ? "lineTo" : "moveTo"](x0 + 9 * Math.sin(s * 0.9 + n), y);
    }
    c.stroke();
  }

  // derme reticular: feixes de colágeno ondulados e núcleos de fibroblastos
  band(Y(B.PAP), Y(B.HYPO), "rgba(205,128,120,0.46)");
  for (let n = 0; n < 110; n++) {
    c.strokeStyle = `rgba(247,228,218,${0.35 + rnd() * 0.3})`;
    c.lineWidth = 1.2 + rnd() * 2.4;
    wavy(rnd() * w - 40, Y(B.PAP) + 6 + rnd() * (Y(B.HYPO) - Y(B.PAP) - 12), (0.5 + rnd() * 1.3) * PX, 3 + rnd() * 4, 4 + rnd() * 5, rnd() * 6);
  }
  c.fillStyle = "rgba(128,70,70,0.5)";
  for (let n = 0; n < 70; n++) {
    c.beginPath();
    c.ellipse(rnd() * w, Y(B.PAP) + rnd() * (Y(B.HYPO) - Y(B.PAP)), 2.6, 1.1, rnd() * 0.6 - 0.3, 0, Math.PI * 2);
    c.fill();
  }

  // derme papilar (até a junção ondulada) com alças capilares nas papilas
  c.beginPath();
  c.moveTo(0, Y(B.PAP));
  for (let x = 0; x <= w; x += 4) c.lineTo(x, junction(x));
  c.lineTo(w, Y(B.PAP));
  c.closePath();
  c.fillStyle = "rgba(220,146,138,0.8)";
  c.fill();
  c.strokeStyle = "rgba(250,232,224,0.45)";
  c.lineWidth = 1;
  for (let n = 0; n < 40; n++) wavy(rnd() * w - 20, Y(B.EPI) + 0.14 * PX + rnd() * (Y(B.PAP) - Y(B.EPI) - 0.14 * PX), 0.4 * PX, 2, 6, rnd() * 6);
  c.strokeStyle = "rgba(168,66,72,0.7)";
  c.lineWidth = 1.4;
  const period = (2 * Math.PI) / 6.3;
  for (let x = PX * period * 0.75; x < w; x += PX * period) {
    const yTop = junction(x) + 3;
    c.beginPath();
    c.moveTo(x - 4, Y(B.PAP) - 2);
    c.bezierCurveTo(x - 5, yTop, x + 5, yTop, x + 4, Y(B.PAP) - 2);
    c.stroke();
  }

  // epiderme: camada basal (células escuras junto à junção), espinhosa, granulosa e córnea
  c.beginPath();
  c.moveTo(0, 0);
  for (let x = 0; x <= w; x += 4) c.lineTo(x, junction(x));
  c.lineTo(w, 0);
  c.closePath();
  c.fillStyle = "rgba(220,178,156,0.98)";
  c.fill();
  c.fillStyle = "rgba(214,182,164,0.55)";
  for (let n = 0; n < 420; n++) {
    const x = rnd() * w;
    const y0 = 0.12 * PX;
    const y = y0 + rnd() * (junction(x) - y0 - 4);
    c.beginPath();
    c.ellipse(x, y, 2.4, 1.7, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(146,92,82,0.8)";
  for (let x = 2; x < w; x += 4.5) {
    c.beginPath();
    c.ellipse(x, junction(x) - 2.2, 2, 1.6, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(170,122,100,0.55)";
  for (let x = 1; x < w; x += 3.2) {
    c.beginPath();
    c.ellipse(x, 0.12 * PX + rnd() * 2, 1.6, 0.9, 0, 0, Math.PI * 2);
    c.fill();
  }
  band(0, 0.09 * PX, "rgba(205,164,140,1)");
  c.strokeStyle = "rgba(196,166,146,0.6)";
  c.lineWidth = 0.8;
  for (let n = 1; n < 4; n++) wavy(0, n * 0.022 * PX, w, 0.6, 30, n);

  // grão fino de tecido sobre a pintura toda
  const img = c.getImageData(0, 0, w, h);
  const px = img.data;
  for (let n = 0, r = 11; n < px.length; n += 4) {
    r ^= r << 13; // sorteio inteiro: são mais de 500 mil pontos
    r ^= r >>> 17;
    r ^= r << 5;
    const k = 230 + ((r >>> 8) & 51); // de 0,9 a 1,1 em 256 avos
    px[n] = (px[n] * k) >> 8;
    px[n + 1] = (px[n + 1] * k) >> 8;
    px[n + 2] = (px[n + 2] * k) >> 8;
  }
  c.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Corte esquemático e ampliado da pele, com anexos (pelo, glândulas) e vasos; os efeitos de cada técnica por cima. */
function SkinBlock({ index, reduced, vis, shared }: { index: number; reduced: boolean; vis: Vis; shared: Shared }) {
  const root = useRef<THREE.Group>(null!);
  const lastFx = useRef<string>("bio");
  const clock = useSceneClock(index);

  const kit = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const { W, D, TOP, EPI, PAP, HYPO, BOTTOM } = B;
    const mats: { m: THREE.Material & { opacity: number }; o: number }[] = [];
    const mk = <M extends THREE.Material & { opacity: number }>(m: M, o: number) => {
      m.transparent = true;
      mats.push({ m, o });
      return m;
    };
    const textures: THREE.Texture[] = [];
    const g = new THREE.Group();
    const add = (o: THREE.Object3D, order: number) => {
      o.renderOrder = order;
      g.add(o);
      return o;
    };

    // corpo do corte: faces laterais pintadas (as de trás com a mesma pintura), topo e fundo lisos
    const texZ = sectionTexture();
    const texX = texZ.clone();
    texX.wrapS = THREE.RepeatWrapping;
    texX.repeat.x = D / W;
    textures.push(texZ, texX);
    const side = (map: THREE.Texture) => mk(new THREE.MeshPhysicalMaterial({ map, roughness: 0.78, specularIntensity: 0.2, depthWrite: false }), 1);
    const flat = mk(new THREE.MeshPhysicalMaterial({ color: "#ead1c1", roughness: 0.7, depthWrite: false }), 1);
    const sX = side(texX);
    const sZ = side(texZ);
    const bodyGeo = new THREE.BoxGeometry(W, TOP - 0.03 - BOTTOM, D);
    const body = new THREE.Mesh(bodyGeo, [sX, sX, flat, flat, sZ, sZ]);
    body.position.y = (TOP - 0.03 + BOTTOM) / 2;
    add(body, 2);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), mk(new THREE.LineBasicMaterial({ color: "#835c35" }), 0.3));
    edge.position.y = body.position.y;
    add(edge, 2.1);

    // superfície com microrrelevo (sulcos finos da pele)
    const surfGeo = new THREE.PlaneGeometry(W, D, 66, 52);
    surfGeo.rotateX(-Math.PI / 2);
    const P = surfGeo.attributes.position;
    for (let v = 0; v < P.count; v++) {
      const x = P.getX(v);
      const z = P.getZ(v);
      P.setY(v, 0.024 * (Math.sin(x * 3.4 + z * 1.3) + Math.sin(z * 4.1 - x * 0.7) + 0.6 * Math.sin((x + z) * 7.3)));
    }
    surfGeo.computeVertexNormals();
    const surfMat = mk(new THREE.MeshPhysicalMaterial({ color: "#e6c1ab", roughness: 0.55, specularIntensity: 0.4, sheen: 0.25, sheenRoughness: 0.7, sheenColor: "#f6dccf" }), 1);
    patchTissue(surfMat, 8, 0.035, 0.12);
    patchTissue(flat, 11, 0.012, 0.1);
    const surf = new THREE.Mesh(surfGeo, surfMat);
    surf.position.y = TOP;
    add(surf, 3);

    const tube = (pts: number[][], r: number, mat: THREE.Material, order = 1, seg = 48) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3)), seg, r, 8, false), mat), order) as THREE.Mesh;
    const ball = (p: number[], s: number[], mat: THREE.Material, order = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat);
      m.position.set(p[0], p[1], p[2]);
      m.scale.set(s[0], s[1], s[2]);
      return add(m, order) as THREE.Mesh;
    };
    const zf = D / 2 - 0.42; // plano logo atrás da face frontal

    // vasos: plexo profundo (artéria e veia) com ramos que sobem até as papilas
    const art = mk(new THREE.MeshPhysicalMaterial({ color: "#a8474d", roughness: 0.45, specularIntensity: 0.4 }), 0.95);
    const vei = mk(new THREE.MeshPhysicalMaterial({ color: "#6d6a8f", roughness: 0.45, specularIntensity: 0.4 }), 0.95);
    tube([[-W / 2 + 0.02, HYPO + 0.12, zf], [-0.8, HYPO + 0.2, zf + 0.05], [0.6, HYPO + 0.08, zf], [W / 2 - 0.02, HYPO + 0.16, zf - 0.05]], 0.075, art);
    tube([[-W / 2 + 0.02, HYPO - 0.12, zf - 0.32], [-0.7, HYPO - 0.06, zf - 0.28], [0.7, HYPO - 0.18, zf - 0.34], [W / 2 - 0.02, HYPO - 0.08, zf - 0.3]], 0.085, vei);
    for (const x0 of [-1.35, 0.15, 1.25]) {
      tube([[x0, HYPO + 0.16, zf], [x0 + 0.12, 0, zf + 0.04], [x0 - 0.05, PAP - 0.05, zf + 0.02], [x0 + 0.08, PAP + 0.22, zf]], 0.03, art, 1, 32);
      tube([[x0 + 0.3, HYPO - 0.06, zf - 0.3], [x0 + 0.36, 0, zf - 0.22], [x0 + 0.26, PAP - 0.05, zf - 0.12], [x0 + 0.2, PAP + 0.22, zf - 0.04]], 0.032, vei, 1, 32);
    }

    // folículo piloso com glândula sebácea e músculo eretor do pelo
    const hairMat = mk(new THREE.MeshPhysicalMaterial({ color: "#4a3730", roughness: 0.45, specularIntensity: 0.5 }), 1);
    const sheathMat = mk(new THREE.MeshPhysicalMaterial({ color: "#e6c2b2", roughness: 0.6, specularIntensity: 0.3 }), 0.92);
    const sebMat = mk(new THREE.MeshPhysicalMaterial({ color: "#efd49c", roughness: 0.5, specularIntensity: 0.35, sheen: 0.3, sheenColor: "#fff1d0" }), 0.95);
    const pili = mk(new THREE.MeshPhysicalMaterial({ color: "#b46d70", roughness: 0.6 }), 0.9);
    const follicle = (x: number, z: number, lean: number) => {
      const bulb = [x - lean * 0.9, HYPO + 0.25, z];
      const mouth = [x + lean * 0.35, TOP, z];
      tube([bulb, [x - lean * 0.3, PAP - 0.6, z], [x + lean * 0.1, EPI, z], mouth], 0.085, sheathMat, 1, 40);
      tube([[bulb[0], bulb[1] + 0.05, z], [x + lean * 0.1, EPI, z], mouth, [x + lean * 0.9, TOP + 0.55, z + 0.05], [x + lean * 1.6, TOP + 0.95, z + 0.1]], 0.026, hairMat, 1, 56);
      ball(bulb, [0.17, 0.2, 0.17], sheathMat);
      ball([bulb[0], bulb[1] - 0.03, z], [0.07, 0.07, 0.07], art);
      for (const [dx, dy, s] of [[0.2, 0.35, 0.12], [0.3, 0.2, 0.1], [0.16, 0.18, 0.09]]) ball([x + lean * 0.05 + dx, PAP - 0.05 + dy - 0.35, z + 0.03], [s, s * 1.15, s], sebMat);
      tube([[x - lean * 0.45 - 0.06, PAP - 0.75, z], [x + 0.45, PAP - 0.25, z + 0.02], [x + 0.85, EPI - 0.12, z]], 0.028, pili, 1, 24);
    };
    follicle(-0.85, zf + 0.05, 0.32);
    follicle(1.05, -0.5, 0.28);

    // glândula sudorípara: novelo na derme profunda e ducto até a superfície
    const sudMat = mk(new THREE.MeshPhysicalMaterial({ color: "#d9b5a2", roughness: 0.55, specularIntensity: 0.3 }), 0.95);
    const coil: number[][] = [];
    for (let s = 0; s <= 64; s++) {
      const a = s * 0.55;
      coil.push([0.55 + 0.16 * Math.cos(a), HYPO + 0.18 + (s / 64) * 0.42, zf - 0.05 + 0.13 * Math.sin(a)]);
    }
    tube(coil, 0.035, sudMat, 1, 160);
    const duct: number[][] = [[0.55, HYPO + 0.62, zf - 0.05]];
    for (let s = 1; s <= 10; s++) duct.push([0.55 + 0.07 * Math.sin(s * 1.7), HYPO + 0.62 + ((TOP - HYPO - 0.62) * s) / 10, zf - 0.05 + (s > 7 ? 0.04 * Math.sin(s * 3) : 0)]);
    tube(duct, 0.022, sudMat, 1, 60);

    // lóbulos de gordura, contidos na hipoderme
    const LOB = 30;
    const fatMat = mk(new THREE.MeshPhysicalMaterial({ color: "#ecd49a", roughness: 0.42, specularIntensity: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35 }), 0.9);
    patchTissue(fatMat, 6.5, 0.055, 0.18);
    const lob = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), fatMat, LOB);
    const o3 = new THREE.Object3D();
    for (let n = 0; n < LOB; n++) {
      const r = 0.34 + rnd() * 0.18;
      o3.position.set((rnd() - 0.5) * (W - 2 * r - 0.1), BOTTOM + r + 0.05 + rnd() * (HYPO - 0.25 - BOTTOM - 2 * r - 0.1), (rnd() - 0.6) * (D - 2 * r - 0.3));
      o3.scale.set(r, r * 0.88, r);
      o3.updateMatrix();
      lob.setMatrixAt(n, o3.matrix);
    }
    add(lob, 1);

    // bioestimuladores: fibras de colágeno novas (claras) que se formam na derme, fibroblastos e partículas
    const fiberMat = mk(new THREE.MeshPhysicalMaterial({ color: "#fbefe8", roughness: 0.55, specularIntensity: 0.35, sheen: 0.4, sheenColor: "#fff", emissive: "#5a3a2e", emissiveIntensity: 0.05 }), 0.95);
    const fibers: THREE.Mesh[] = [];
    for (let n = 0; n < 24; n++) {
      const alongX = n % 3 !== 2;
      // colágeno novo na derme profunda e na parte alta da hipoderme
      const y0 = HYPO - 0.6 + rnd() * (PAP - HYPO + 0.25);
      const off = alongX ? D / 2 - 0.25 - rnd() * 1.3 : (rnd() - 0.5) * (W - 0.8);
      const ph = rnd() * 6;
      const pts: number[][] = [];
      for (let j = 0; j <= 12; j++) {
        const u = -1 + (2 * j) / 12;
        const along = u * ((alongX ? W : D) / 2 - 0.15);
        const wy = y0 + 0.12 * Math.sin(j * 1.3 + ph);
        const wo = off + 0.2 * Math.sin(j * 0.9 + ph);
        pts.push(alongX ? [along, wy, wo] : [wo, wy, along]);
      }
      fibers.push(tube(pts, 0.032 + rnd() * 0.016, fiberMat, 1.5, 64));
    }
    const cellMat = mk(new THREE.MeshPhysicalMaterial({ color: "#b98a5e", roughness: 0.5, emissive: "#6e4a28", emissiveIntensity: 0.1 }), 1);
    const cells: THREE.Mesh[] = [];
    for (let n = 0; n < 6; n++) {
      const c = ball([(rnd() - 0.5) * (W - 1.4), HYPO + 0.6 + rnd() * 1.6, D / 2 - 0.3 - rnd() * 1.4], [0.3, 0.09, 0.11], cellMat, 1.5);
      c.rotation.y = rnd() * Math.PI;
      cells.push(c);
    }
    const dotMat = mk(new THREE.MeshPhysicalMaterial({ color: "#d9b88c", roughness: 0.4 }), 1);
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), dotMat, 40);
    for (let n = 0; n < 40; n++) {
      o3.position.set((rnd() - 0.5) * (W - 0.8), HYPO + 0.2 + rnd() * 1.4, D / 2 - 0.2 - rnd() * 1.6);
      o3.scale.setScalar(1);
      o3.updateMatrix();
      dots.setMatrixAt(n, o3.matrix);
    }
    add(dots, 1.5);

    // PRP: plaquetas que descem e se espalham pela derme
    const PLQ = 120;
    const plqMat = mk(new THREE.MeshPhysicalMaterial({ color: "#d79a2b", roughness: 0.35, emissive: "#8a5a10", emissiveIntensity: 0.25 }), 1);
    const plaquetas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), plqMat, PLQ);
    const alvos = Array.from({ length: PLQ }, () => [(rnd() - 0.5) * (W - 0.4), HYPO + 0.15 + rnd() * (EPI - HYPO - 0.45), D / 2 + 0.03 - rnd() * rnd() * 1.6, rnd()]);
    add(plaquetas, 2.6);

    // i-PRF: rede de fibrina, fios finos ligando pontos vizinhos
    const nos = Array.from({ length: 64 }, (_, n) => new THREE.Vector3(((n % 8) / 7 - 0.5) * (W - 0.5) + (rnd() - 0.5) * 0.4, HYPO + 0.15 + (Math.floor(n / 8) / 7) * (PAP - HYPO - 0.1) + (rnd() - 0.5) * 0.3, D / 2 + 0.03 - rnd() * 0.25));
    const elos: [THREE.Vector3, THREE.Vector3][] = [];
    nos.forEach((a, i) => {
      nos
        .map((b, j) => ({ b, j, d: a.distanceTo(b) }))
        .filter((o) => o.j > i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach((o) => o.d < 1.3 && elos.push([a, o.b]));
    });
    const fibMat = mk(new THREE.MeshPhysicalMaterial({ color: "#fdf3e6", roughness: 0.5, emissive: "#b9925c", emissiveIntensity: 0.35 }), 1);
    const fibrina = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.017, 0.017, 1, 6).translate(0, 0.5, 0), fibMat, elos.length);
    add(fibrina, 2.7);

    // microagulhamento: placa fina com microagulhas, microcanais e película de ativos
    const needles = new THREE.Group();
    const plateMat = mk(new THREE.MeshPhysicalMaterial({ color: "#ece7e0", roughness: 0.32, metalness: 0.1, clearcoat: 0.4, clearcoatRoughness: 0.3 }), 1);
    const steel = mk(new THREE.MeshPhysicalMaterial({ color: "#d7d2cb", roughness: 0.22, metalness: 0.7 }), 1);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 2.3), plateMat);
    plate.position.y = 0.74;
    needles.add(plate);
    const spots: [number, number][] = [];
    const cone = new THREE.ConeGeometry(0.035, 0.7, 12);
    cone.rotateX(Math.PI);
    cone.translate(0, 0.35, 0);
    for (let ix = 0; ix < 5; ix++)
      for (let iz = 0; iz < 4; iz++) {
        const x = -1.2 + ix * 0.6;
        const z = -0.9 + iz * 0.6;
        const nd = new THREE.Mesh(cone, steel);
        nd.position.set(x, 0, z);
        needles.add(nd);
        spots.push([x, z]);
      }
    add(needles, 4);
    needles.traverse((o) => (o.renderOrder = 4));
    const chanMat = mk(new THREE.MeshPhysicalMaterial({ color: "#8a474c", roughness: 0.7 }), 0.85);
    const chans = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.02, 0.45, 12), chanMat, spots.length);
    add(chans, 3.5);
    const filmMat = mk(new THREE.MeshPhysicalMaterial({ color: "#f0dcc2", roughness: 0.15, specularIntensity: 0.6, depthWrite: false }), 0.28);
    const film = new THREE.Mesh(new THREE.PlaneGeometry(W, D), filmMat);
    film.rotateX(-Math.PI / 2);
    film.position.y = TOP + 0.08;
    add(film, 3.6);

    // peeling: escamas finas e irregulares da camada superficial
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.035, 1), mk(new THREE.MeshPhysicalMaterial({ color: "#e2cab9", roughness: 0.85, specularIntensity: 0.2 }), 1), 48);
    const tileSpots: [number, number, number, number][] = [];
    for (let ix = 0; ix < 8; ix++) for (let iz = 0; iz < 6; iz++) tileSpots.push([-1.61 + ix * 0.46 + (rnd() - 0.5) * 0.05, -1.15 + iz * 0.46 + (rnd() - 0.5) * 0.05, rnd(), 0.35 + rnd() * 0.07]);
    add(tiles, 3.4);

    // sombra de contato sob o bloco
    const shTex = contactShadow();
    textures.push(shTex);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, D * 1.9), mk(new THREE.MeshBasicMaterial({ map: shTex, depthWrite: false }), 1));
    sh.rotateX(-Math.PI / 2);
    sh.position.y = BOTTOM - 0.02;
    add(sh, 0);

    // âncoras dos rótulos (coordenadas do bloco; viram coordenadas do mundo a cada quadro)
    const anchors: Record<string, THREE.Vector3> = {
      epiderme: new THREE.Vector3(-W / 2 + 0.14, (TOP + EPI) / 2 + 0.02, D / 2 + 0.01),
      derme: new THREE.Vector3(-W / 2 + 0.14, (PAP + HYPO) / 2 + 0.25, D / 2 + 0.01),
      dermeProfunda: new THREE.Vector3(-W / 2 + 0.14, HYPO + 0.7, D / 2 + 0.01),
      hipoderme: new THREE.Vector3(-W / 2 + 0.14, (HYPO + BOTTOM) / 2 - 0.4, D / 2 + 0.01),
      colageno: new THREE.Vector3(0.75, 0.35, D / 2 - 0.25),
      microcanal: new THREE.Vector3(0, TOP + 0.04, 0.9),
      renovada: new THREE.Vector3(0.5, TOP + 0.03, 0.6),
    };

    return { g, mats, textures, surfMat, fiberMat, fibers, cells, cellMat, dots, dotMat, needles, spots, chans, film, filmMat, tiles, tileSpots, o3, anchors, plaquetas, alvos, fibrina, elos };
  }, []);

  useEffect(() => {
    const el = root.current;
    el.add(kit.g);
    return () => {
      el.remove(kit.g);
      kit.g.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x?.dispose());
      });
      kit.textures.forEach((t) => t.dispose());
    };
  }, [kit]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const ts = clock(t);
    const sc = SCENES[index];
    const v = vis.current.block;
    root.current.visible = v > 0.004;
    if (!root.current.visible) return;
    // o corte nasce da bochecha e cresce até o centro (e volta para ela no caminho inverso)
    const e = ease(v);
    root.current.position.set(CHEEK[0] * (1 - e), CHEEK[1] * (1 - e), CHEEK[2] * (1 - e));
    root.current.scale.setScalar(0.04 + 0.96 * e);
    root.current.updateMatrixWorld();
    for (const [k, p] of Object.entries(kit.anchors)) {
      const w = shared.current.anchors.get(k) ?? new THREE.Vector3();
      shared.current.anchors.set(k, w.copy(root.current.localToWorld(tmp.copy(p))));
    }
    if (sc.kind === "bloco") lastFx.current = sc.fx;
    const fx = lastFx.current;
    const { o3 } = kit;

    // bioestimuladores: as partículas se dispersam e as fibras de colágeno se formam aos poucos
    const ph = reduced ? 8 : ts % 10.5;
    const fade = fx === "bio" && !reduced ? 1 - smoothstep(ph, 9.3, 10.4) : 1;
    kit.fibers.forEach((f, j) => drawTube(f, fx === "bio" ? ease((ph - 1 - j * 0.22) / 1.8) : 0));
    kit.cells.forEach((c) => (c.visible = fx === "bio"));
    kit.cellMat.emissiveIntensity = reduced ? 0.12 : 0.06 + 0.12 * Math.sin(t * 2) ** 2;
    kit.dots.visible = fx === "bio";
    const dotsOp = reduced ? 0.35 : 1 - smoothstep(ph, 2.2, 7.5);

    // PRP e i-PRF: as plaquetas descem até a derme; no i-PRF a rede de fibrina se forma em volta delas
    const pl = reduced ? 8 : ts % 10;
    const saida = reduced ? 1 : 1 - smoothstep(pl, 8.8, 9.8);
    kit.plaquetas.visible = fx === "prp" || fx === "prf";
    if (kit.plaquetas.visible) {
      kit.alvos.forEach(([x, y, z, r], n) => {
        const u = ease((pl - 0.3 - r * 2.6) / 1.8);
        const size = (fx === "prf" ? 0.05 : 0.075) * (u > 0.02 ? saida : 0) * (0.75 + 0.5 * ((n * 7) % 10) / 10);
        o3.position.set(x, B.TOP + 0.5 + (y - B.TOP - 0.5) * u, z);
        o3.rotation.set(r * 3, 0, r * 2);
        o3.scale.set(size, size * 0.55, size);
        o3.updateMatrix();
        kit.plaquetas.setMatrixAt(n, o3.matrix);
      });
      kit.plaquetas.instanceMatrix.needsUpdate = true;
    }
    kit.fibrina.visible = fx === "prf";
    if (kit.fibrina.visible) {
      const eixo = new THREE.Vector3(0, 1, 0);
      const dir = new THREE.Vector3();
      kit.elos.forEach(([a, b], n) => {
        const u = ease((pl - 1.4 - (n / kit.elos.length) * 3) / 1.2);
        dir.subVectors(b, a);
        const len = dir.length();
        o3.position.copy(a);
        o3.quaternion.setFromUnitVectors(eixo, dir.divideScalar(len));
        o3.scale.set(saida, Math.max(0.001, len * u), saida);
        o3.updateMatrix();
        kit.fibrina.setMatrixAt(n, o3.matrix);
      });
      kit.fibrina.instanceMatrix.needsUpdate = true;
    }

    // microagulhamento: desce, toca a superfície e sobe; os microcanais se fecham no reparo
    const mp = reduced ? 3.2 : ts % 5;
    const down = ease(mp / 1) * (1 - ease((mp - 1.35) / 0.85));
    kit.needles.visible = fx === "micro";
    kit.needles.position.y = B.TOP + 0.42 - down * 0.82; // as pontas chegam ao mesmo ponto de antes, com a placa mais baixa no repouso
    const opened = mp > 0.9 ? 1 - smoothstep(mp, 2.4, 4.4) : 0;
    kit.chans.visible = fx === "micro" && opened > 0.01;
    kit.spots.forEach(([x, z], n) => {
      o3.position.set(x, B.TOP - 0.18, z);
      o3.rotation.set(0, 0, 0);
      o3.scale.set(opened, 1, opened);
      o3.updateMatrix();
      kit.chans.setMatrixAt(n, o3.matrix);
    });
    kit.chans.instanceMatrix.needsUpdate = true;
    const film = fx === "micro" ? smoothstep(mp, 1.8, 2.5) * (1 - smoothstep(mp, 3.8, 4.8)) : 0;
    kit.film.visible = film > 0.01;

    // peeling: as escamas se soltam numa onda e revelam a camada renovada
    const pp = reduced ? 3.1 : ts % 8.5;
    kit.tiles.visible = fx === "peel";
    kit.tileSpots.forEach(([x, z, r, size], n) => {
      const st = 0.6 + ((x + B.W / 2) / B.W) * 2.8 + r * 0.4;
      const u = fx === "peel" ? clamp((pp - st) / 1.4, 0, 1) * (1 - smoothstep(pp, 7, 8.2)) : 0;
      o3.position.set(x, B.TOP + 0.05 + 1.2 * u * u, z);
      o3.rotation.set(u * (0.5 + r), r * 0.6, u * (r - 0.5));
      o3.scale.set(size * Math.max(0.001, 1 - u), 1, size * 0.92 * Math.max(0.001, 1 - u));
      o3.updateMatrix();
      kit.tiles.setMatrixAt(n, o3.matrix);
    });
    kit.tiles.instanceMatrix.needsUpdate = true;
    const fresh = fx === "peel" ? smoothstep(pp, 1.4, 4.2) * (1 - smoothstep(pp, 7, 8.2)) : 0;
    kit.surfMat.color.copy(SURF).lerp(FRESH, fresh);

    for (const { m, o } of kit.mats) m.opacity = o * v;
    kit.fiberMat.opacity *= fade;
    kit.cellMat.opacity *= fade;
    kit.dotMat.opacity = dotsOp * v * fade;
    kit.filmMat.opacity = 0.28 * film * v;
  });

  return <group ref={root} />;
}
const SURF = new THREE.Color("#e6c1ab");
const FRESH = new THREE.Color("#f4dccd");

/** Câmera: órbita em torno do enquadramento de cada cena, com molas; entre rosto e corte da pele passa pela bochecha. */
function Rig({ index, fio, reduced, drag, vis }: { index: number; fio: Fio; reduced: boolean; drag: Drag; vis: Vis }) {
  const { camera } = useThree();
  const R = useRef({ x: sp(0), y: sp(0), z: sp(0), dist: sp(80), yaw: sp(-0.3), pitch: sp(0.05), dy: sp(0), dp: sp(0), init: false });
  const tr = useRef({ kind: SCENES[index].kind, t0: -100 });
  const clock = useSceneClock(index);

  useEffect(() => {
    drag.current.yaw = 0;
    drag.current.pitch = 0;
  }, [index, fio, drag]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const ts = clock(t);
    const sc = SCENES[index];
    if (sc.kind !== tr.current.kind) {
      tr.current.kind = sc.kind;
      tr.current.t0 = t;
    }
    const p = reduced ? 1 : clamp((t - tr.current.t0) / 1.7, 0, 1);
    const toBlock = sc.kind === "bloco";
    // ida: a câmera se aproxima da bochecha, o rosto se dissolve e o corte nasce dali;
    // volta: o corte encolhe de volta para a bochecha enquanto o rosto reaparece já no enquadramento final
    const faceT = toBlock ? 1 - smoothstep(p, 0.05, 0.5) : smoothstep(p, 0.12, 0.62);
    const blockT = toBlock ? smoothstep(p, 0.34, 0.95) : 1 - smoothstep(p, 0, 0.5);
    const kv = reduced ? 1e3 : 14;
    vis.current.face = damp(vis.current.face, faceT, kv, dt);
    vis.current.block = damp(vis.current.block, blockT, kv, dt);

    // enquadramento: na primeira parte da ida para o corte, a câmera passa perto da bochecha
    // o enquadramento da cena, ou o do tipo de fio escolhido
    const proprio = (sc.kind === "face" && sc.fx === "fios" && FIOS.find((x) => x.id === fio)?.frame) || sc.frame;
    const f: Frame = !reduced && toBlock && p < 0.42 ? CHEEK_FRAME : proprio;
    const cam = camera as THREE.PerspectiveCamera;
    const v = THREE.MathUtils.degToRad(cam.fov) / 2;
    const hf = Math.atan(Math.tan(v) * cam.aspect);
    // faixa baixa (celular): nos fios os botões ficam embaixo, então o rosto sobe e afasta um pouco
    const sobBotoes = state.size.height < 320 && sc.kind === "face" && sc.fx === "fios" && f === proprio;
    // e o corte da pele desce e afasta: o rótulo do topo não disputa espaço com "Deslize para girar"
    const corteBaixo = state.size.height < 320 && sc.kind === "bloco" && f === sc.frame;
    const folga = sobBotoes ? 1.18 : corteBaixo ? 1.14 : 1;
    const dist = Math.max((f.h * folga) / Math.tan(v), f.w / Math.tan(hf));

    // arraste: volta ao ângulo da cena depois de alguns segundos parado
    if (performance.now() - drag.current.t > 6000) {
      drag.current.yaw = 0;
      drag.current.pitch = 0;
    }
    let yaw = f.yaw;
    let pitch = f.pitch;
    if (!reduced) {
      if (sc.kind === "face" && sc.fx === "mandibula" && f === sc.frame) yaw += 0.3 * Math.sin(ts * 0.5);
      else yaw += 0.045 * Math.sin(t * 0.33);
      pitch += 0.012 * Math.sin(t * 0.27);
    }

    const S = R.current;
    const w = reduced || !S.init ? 1e3 : 3.6;
    S.init = true;
    spring(S.x, f.c[0], w, dt);
    spring(S.y, f.c[1] - (sobBotoes ? 1.8 : 0) + (corteBaixo ? f.h * 0.06 : 0), w, dt);
    spring(S.z, f.c[2], w, dt);
    spring(S.dist, dist, w, dt);
    spring(S.yaw, yaw, w, dt);
    spring(S.pitch, pitch, w, dt);
    const wd = reduced ? 1e3 : 13;
    spring(S.dy, drag.current.yaw, wd, dt);
    spring(S.dp, drag.current.pitch, wd, dt);
    const Y = S.yaw.x + S.dy.x;
    const Pt = S.pitch.x + S.dp.x;
    cam.position.set(S.x.x + S.dist.x * Math.sin(Y) * Math.cos(Pt), S.y.x + S.dist.x * Math.sin(Pt), S.z.x + S.dist.x * Math.cos(Y) * Math.cos(Pt));
    cam.lookAt(S.x.x, S.y.x, S.z.x);
  });

  return null;
}
const CHEEK_FRAME: Frame = { c: CHEEK, w: 2.6, h: 3, yaw: -0.62, pitch: 0.05 };

/** Rótulo na tela: ponto na âncora, fio até o texto e o texto (posicionados direto no DOM a cada quadro). */
type LabelEl = { root: HTMLDivElement; dot: HTMLElement; line: HTMLElement; text: HTMLElement; l: Label; op: number; tw: number; th: number };
type Els = MutableRefObject<Map<string, LabelEl>>;

type Margem = { x: number; top: number; bottom: number };
const MARGEM: Margem = { x: 8, top: 40, bottom: 46 }; // longe da marca "Anatomia 3D", do botão de informação e da legenda
const MARGEM_BAIXA: Margem = { x: 8, top: 8, bottom: 26 };

function place(e: LabelEl, x: number, y: number, W: number, H: number, SAFE: Margem) {
  const tw = e.tw || (e.tw = e.text.offsetWidth);
  const th = e.th || (e.th = e.text.offsetHeight);
  const G = 15;
  let d = e.l.dir;
  // perto da borda o texto não cabe do lado pedido: passa para baixo (ou para cima) do ponto, sem cobri-lo
  if ((d === "e" && x - G - tw < SAFE.x) || (d === "d" && x + G + tw > W - SAFE.x)) d = y + G + th < H - SAFE.bottom ? "b" : "c";
  let tx = d === "e" ? x - G - tw : d === "d" || d === "tag" ? x + (d === "tag" ? 0 : G) : x - tw / 2;
  let ty = d === "c" ? y - G - th : d === "b" ? y + G : y - th / 2;
  tx = clamp(tx, SAFE.x, W - SAFE.x - tw);
  ty = clamp(ty, SAFE.top, H - SAFE.bottom - th);
  e.text.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
  if (d === "tag") return;
  e.dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  const dx = clamp(x, tx, tx + tw) - x;
  const dy = clamp(y, ty - 2, ty + th + 2) - y;
  const len = Math.hypot(dx, dy);
  const gap0 = 4;
  const gap1 = 3;
  e.line.style.display = len < gap0 + gap1 + 2 ? "none" : "";
  e.line.style.width = `${Math.max(0, len - gap0 - gap1).toFixed(1)}px`;
  e.line.style.transform = `translate3d(${(x + (dx / len) * gap0).toFixed(1)}px,${(y + (dy / len) * gap0).toFixed(1)}px,0) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
}

function Labels({ index, reduced, drag, vis, shared, els }: { index: number; reduced: boolean; drag: Drag; vis: Vis; shared: Shared; els: Els }) {
  const clock = useSceneClock(index);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ts = clock(state.clock.elapsedTime);
    const sc = SCENES[index];
    const { width: W, height: H } = state.size;
    const t0 = sc.kind === "bloco" ? 1.9 : 1.3;
    const settle = reduced ? 1 : smoothstep(ts, t0, t0 + 0.6);
    const shown = sc.kind === "bloco" ? vis.current.block : vis.current.face;
    const d = drag.current;
    const still = performance.now() - d.t > 700 && Math.abs(d.yaw) < 0.3 && Math.abs(d.pitch) < 0.16;
    // botox numa faixa baixa: os seis rótulos não cabem juntos, então aparecem um de cada vez (as marcas ficam todas)
    const revezam = sc.fx === "botox" && H < 330;
    const vez = revezam ? Math.floor(Math.max(0, ts - t0) / 1.8) % els.current.size : 0;
    const SAFE = revezam ? MARGEM_BAIXA : MARGEM;
    let n = 0;
    for (const e of els.current.values()) {
      const fora = revezam && n++ !== vez;
      let target = 0;
      const a = shared.current.anchors.get(e.l.a);
      if (a) {
        v.copy(a).project(state.camera);
        const x = ((v.x + 1) / 2) * W;
        const y = ((1 - v.y) / 2) * H;
        const inside = v.z < 1 && x > SAFE.x && x < W - SAFE.x && y > SAFE.top - 10 && y < H - SAFE.bottom + 10;
        // na faixa baixa o topo do bloco é pequeno: o rótulo do efeito cede o lugar a "Epiderme", que fica no mesmo ponto
        const coberto = H < 320 && (e.l.a === "microcanal" || e.l.a === "renovada");
        target = inside && still && !coberto && !fora ? settle * shown : 0;
        if (target > 0 || e.op > 0.004) place(e, x, y, W, H, SAFE);
      }
      e.op = damp(e.op, target, reduced ? 1e3 : 7, dt);
      e.root.style.opacity = e.op < 0.004 ? "0" : e.op.toFixed(3);
    }
  });
  return null;
}

/**
 * Com movimento reduzido o canvas só redesenha quando algo muda. O pedido sai daqui de dentro do canvas (depois que
 * as peças já receberam a cena nova) e se repete no quadro seguinte, para o desenho nunca ficar uma cena atrás.
 */
function Redraw({ index, fio, reduced }: { index: number; fio: Fio; reduced: boolean }) {
  useEffect(() => {
    if (!reduced) return;
    invalidate();
    const id = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(id);
  }, [index, fio, reduced]);
  return null;
}

/** Iluminação ambiente suave (estúdio neutro pré-filtrado), gerada uma vez e liberada ao desmontar. */
function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const tex = pm.fromScene(room, 0.04, 0.1, 100, { size: 64 }).texture;
    scene.environment = tex;
    scene.environmentIntensity = 0.4;
    room.dispose();
    pm.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      tex.dispose();
    };
  }, [gl, scene]);
  return null;
}

type Props = {
  index: number;
  fio: Fio;
  reduced: boolean;
  active: boolean;
  onReady: () => void;
  onError: () => void;
  onDrag?: () => void;
};

// telas de toque: densidade limitada, o palco é pequeno e o aparelho tem bateria
const coarse = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;

export default function AnatomyStage({ index, fio, reduced, active, onReady, onError, onDrag }: Props) {
  const drag = useRef({ yaw: 0, pitch: 0, t: 0 });
  const vis = useRef({ face: SCENES[index].kind === "face" ? 1 : 0, block: SCENES[index].kind === "bloco" ? 1 : 0 });
  const shared = useRef({ anchors: new Map<string, THREE.Vector3>() });
  const els = useRef(new Map<string, LabelEl>());
  const from = useRef<{ x: number; y: number; yaw: number; pitch: number; id: number } | null>(null);
  // o corte da pele (cenas 07 a 09) é montado depois do rosto, para o primeiro quadro sair mais rápido
  const [idle, setIdle] = useState(false);
  const block = idle || SCENES[index].kind === "bloco";

  // referências estáveis por cena: o rótulo não recomeça (nem pisca) quando o palco renderiza de novo
  const rotulos = useMemo(
    () =>
      (SCENES[index].rotulos ?? []).map((l, n) => {
        const key = `${index}-${n}`;
        const ref = (el: HTMLDivElement | null) => {
          if (!el) return void els.current.delete(key);
          const [dot, line, text] = Array.from(el.children) as HTMLElement[];
          els.current.set(key, { root: el, dot, line, text, l, op: 0, tw: 0, th: 0 });
        };
        return { l, key, ref };
      }),
    [index],
  );

  return (
    <div
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        from.current = { x: e.clientX, y: e.clientY, yaw: drag.current.yaw, pitch: drag.current.pitch, id: e.pointerId };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const s = from.current;
        if (!s || s.id !== e.pointerId) return;
        const lim = dragLimits(SCENES[index]);
        drag.current.yaw = clamp(s.yaw - (e.clientX - s.x) * 0.011, lim.yaw[0], lim.yaw[1]);
        if (e.pointerType === "mouse") drag.current.pitch = clamp(s.pitch + (e.clientY - s.y) * 0.006, lim.pitch[0], lim.pitch[1]);
        drag.current.t = performance.now();
        if (Math.abs(e.clientX - s.x) > 4) onDrag?.();
        invalidate();
      }}
      onPointerUp={() => (from.current = null)}
      onPointerCancel={() => (from.current = null)}
    >
      <Canvas
        dpr={[1, coarse ? 1.5 : 2]}
        shadows="percentage"
        frameloop={active ? (reduced ? "demand" : "always") : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        camera={{ fov: 24, near: 1, far: 500, position: [0, 0, 80] }}
        onCreated={({ gl, scene, camera }) => {
          // tone mapping neutro: preserva as cores da marca e suaviza os realces
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
          // em produção não vale parar a página para conferir erros de cada programa da placa de vídeo
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          if (process.env.NODE_ENV !== "production") (window as unknown as { __anat?: unknown }).__anat = { gl, scene, camera };
        }}
        aria-hidden
      >
        <Env />
        {/* luz de estúdio: principal marcada e do alto, preenchimento baixo (as sombras dão o volume),
            reflexo quente vindo de baixo e contraluz que desenha o contorno */}
        <hemisphereLight args={["#ffffff", "#d9c3b4", 0.2]} />
        {/* só a luz principal projeta sombra (nariz, pálpebras, queixo, um músculo sobre o outro) */}
        <directionalLight
          position={[9, 25, 27]}
          intensity={2.3}
          color="#fff2e6"
          castShadow
          shadow-mapSize={coarse ? [1024, 1024] : [2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={15}
          shadow-camera-bottom={-19}
          shadow-camera-near={10}
          shadow-camera-far={70}
          shadow-bias={-0.0004}
          shadow-normalBias={0.09}
          shadow-radius={coarse ? 6 : 13}
          shadow-intensity={0.68}
        />
        <directionalLight position={[-8, 1.5, 5]} intensity={0.45} color="#e9ecf4" />
        <directionalLight position={[-1, -7, 4]} intensity={0.18} color="#ffd9c4" />
        <directionalLight position={[5, 4, -8]} intensity={1.35} color="#ffffff" />
        <directionalLight position={[-8, 3, -6]} intensity={0.75} color="#fff0e4" />
        <Rig index={index} fio={fio} reduced={reduced} drag={drag} vis={vis} />
        <Head index={index} fio={fio} reduced={reduced} vis={vis} shared={shared} onReady={onReady} onError={onError} onIdle={() => setIdle(true)} />
        {block && <SkinBlock index={index} reduced={reduced} vis={vis} shared={shared} />}
        <Labels index={index} reduced={reduced} drag={drag} vis={vis} shared={shared} els={els} />
        <Redraw index={index} fio={fio} reduced={reduced} />
      </Canvas>
      {/* rótulos das estruturas (decorativos: a legenda e o texto do cartão já descrevem a cena) */}
      <div aria-hidden data-lab className="pointer-events-none absolute inset-0 overflow-hidden">
        {rotulos.map(({ l, key, ref }) => (
          <div key={key} ref={ref} className="absolute inset-0" style={{ opacity: 0 }}>
            <span className={`absolute top-0 left-0 -mt-[2.5px] -ml-[2.5px] size-[5px] rounded-full bg-caramelo ring-1 ring-white/90 ${l.dir === "tag" ? "hidden" : ""}`} />
            <span className={`absolute top-0 left-0 h-px origin-left bg-vinho/45 ${l.dir === "tag" ? "hidden" : ""}`} />
            <span className="eyebrow absolute top-0 left-0 !text-[0.66rem] leading-none md:!text-[0.5rem] whitespace-nowrap text-vinho [text-shadow:0_0_2px_#fff,0_0_4px_#fff,0_0_7px_rgb(255_255_255/0.9)]">{l.t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
