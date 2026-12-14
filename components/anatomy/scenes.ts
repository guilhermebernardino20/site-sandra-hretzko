// Cenas da anatomia 3D, na mesma ordem da lista de procedimentos.
// Coordenadas em centímetros, com a cabeça centrada na origem e o rosto voltado para +z.
// As cenas são educativas e esquemáticas: mostram as estruturas envolvidas e a ideia geral
// de cada técnica, sem pontos de aplicação, profundidades ou doses.

export type Layer = "pele" | "musculo" | "osso";
export type Layers = Record<Layer, boolean>;

/** Enquadramento: centro, meia largura e meia altura do que precisa caber, e o ângulo da câmera. */
export type Frame = { c: [number, number, number]; w: number; h: number; yaw: number; pitch: number };

/** Opacidade de uma camada: `op` vale para as peças em foco (ou todas, sem foco); `resto` para as demais. */
export type LayerLook = { op: number; foco?: RegExp; resto?: number };
export type Look = Record<Layer, LayerLook>;

export type Fx = "fios" | "botox" | "labios" | "olheira" | "mandibula" | "camadas" | "bio" | "micro" | "peel";

/**
 * Rótulo preso a uma âncora (pontos gravados nos modelos ou criados em cena).
 * dir: lado do texto em relação ao ponto (esquerda, direita, cima, baixo) ou "tag", texto sobre o próprio ponto;
 * fase: só na superfície da pele ou só quando as camadas de baixo aparecem.
 */
export type Label = { t: string; a: string; dir: "e" | "d" | "c" | "b" | "tag"; fase?: "pele" | "revela" };

export type FaceScene = {
  kind: "face";
  fx: Fx;
  frame: Frame;
  look: Look;
  /** camadas de baixo, mostradas por alguns segundos em cada ciclo da cena */
  revela?: Look;
  /** opacidade dos olhos quando não deve seguir a pele */
  olhos?: number;
  brilho?: RegExp;
  legenda: string;
  rotulos?: Label[];
};
export type BlockScene = { kind: "bloco"; fx: Fx; frame: Frame; legenda: string; rotulos?: Label[] };
export type Scene = FaceScene | BlockScene;

/** Ciclo das cenas com revelação: superfície, camadas de baixo e volta (segundos). */
export const CICLO = { total: 11, de: 6.1, ate: 9.7 };

const BLOCO: Frame = { c: [0, -0.5, 0], w: 2.6, h: 5.4, yaw: 0.6, pitch: 0.34 };
const CAMADAS_BLOCO: Label[] = [
  { t: "Epiderme", a: "epiderme", dir: "tag" },
  { t: "Derme", a: "derme", dir: "tag" },
  { t: "Hipoderme", a: "hipoderme", dir: "tag" },
];

/** Ponto da bochecha de onde o corte da pele "nasce" na passagem do rosto para as cenas 07–09. */
export const CHEEK: [number, number, number] = [-4.2, -2.8, 6.0];

const MIMICA = /Frontalis|Corrugator|Procerus|Orbital_part_of_orbicularis_oculi/;

export const SCENES: Scene[] = [
  {
    kind: "face",
    fx: "fios",
    legenda: "Fios e sustentação · trajeto ilustrativo",
    frame: { c: [-3.4, -2.3, 4.2], w: 4.8, h: 7.6, yaw: -0.82, pitch: 0.04 },
    // os fios correm no plano subcutâneo, acima dos músculos da bochecha (mostrados de leve, como referência de profundidade)
    look: { pele: { op: 0.6 }, musculo: { op: 0.3, foco: /Zygomaticus|Risorius|Levator_anguli|Superficial_part_of_masseter|Depressor_anguli/, resto: 0 }, osso: { op: 0.12 } },
    rotulos: [{ t: "Fio", a: "fio", dir: "d" }],
  },
  {
    kind: "face",
    fx: "botox",
    legenda: "Músculos da expressão",
    frame: { c: [-1.1, 2.2, 5.6], w: 4.7, h: 5.2, yaw: -0.58, pitch: 0.06 },
    look: {
      pele: { op: 0.1 },
      musculo: { op: 1, foco: MIMICA, resto: 0.3 },
      osso: { op: 0.85 },
    },
    olhos: 0.95,
    brilho: MIMICA,
    rotulos: [
      { t: "Frontal", a: "frontal", dir: "c" },
      { t: "Corrugador", a: "corrugador", dir: "d" },
      { t: "Orbicular do olho", a: "orbicularOlho", dir: "b" },
    ],
  },
  {
    kind: "face",
    fx: "labios",
    legenda: "Lábios · volume e contorno",
    frame: { c: [-0.2, -6.55, 7.6], w: 2.75, h: 3.4, yaw: -0.4, pitch: 0.04 },
    look: { pele: { op: 1 }, musculo: { op: 0 }, osso: { op: 0 } },
    revela: { pele: { op: 0.2 }, musculo: { op: 0.95, foco: /Orbicularis_oris/, resto: 0.18 }, osso: { op: 0 } },
    rotulos: [
      { t: "Arco do cupido", a: "arco", dir: "c", fase: "pele" },
      { t: "Vermelhão", a: "vermelhao", dir: "b", fase: "pele" },
      { t: "Comissura", a: "comissura", dir: "e", fase: "pele" },
      { t: "Orbicular da boca", a: "orbicularBoca", dir: "b", fase: "revela" },
    ],
  },
  {
    kind: "face",
    fx: "olheira",
    legenda: "Pálpebra inferior e região infraorbital",
    frame: { c: [-3.0, -0.85, 6.0], w: 2.35, h: 3.3, yaw: -0.34, pitch: 0.06 },
    look: { pele: { op: 1 }, musculo: { op: 0 }, osso: { op: 0 } },
    revela: {
      pele: { op: 0.22 },
      musculo: { op: 0.9, foco: /orbicularis_oculi/, resto: 0 },
      osso: { op: 1, foco: /Maxilla|Zygomatic_bone|Frontal_bone|Nasal_bone/, resto: 0 },
    },
    olhos: 1,
    rotulos: [
      { t: "Pálpebra inferior", a: "palpebra", dir: "e", fase: "pele" },
      { t: "Sulco lacrimal", a: "sulcoLacrimal", dir: "b", fase: "pele" },
      { t: "Orbicular do olho", a: "orbicularOlho", dir: "e", fase: "revela" },
      { t: "Rebordo orbital", a: "rebordo", dir: "b", fase: "revela" },
    ],
  },
  {
    kind: "face",
    fx: "mandibula",
    legenda: "Contorno da mandíbula",
    frame: { c: [-2.9, -4.5, 2.2], w: 5.4, h: 5.6, yaw: -0.95, pitch: -0.02 },
    look: {
      pele: { op: 0.14 },
      // só o masseter do lado visto: o do outro lado aparecia através do crânio translúcido como uma mancha solta
      musculo: { op: 0.95, foco: /masseterr$/, resto: 0 },
      osso: { op: 1, foco: /Mandible/, resto: 0.3 },
    },
    // o olho visto através do crânio translúcido virava uma esfera cinza solta: nesta cena ele não entra
    olhos: 0,
    brilho: /Mandible/,
    rotulos: [
      { t: "Mandíbula", a: "mandibula", dir: "b" },
      { t: "Ângulo", a: "anguloMandibula", dir: "e" },
      { t: "Masseter", a: "masseter", dir: "c" },
    ],
  },
  {
    kind: "face",
    fx: "camadas",
    legenda: "Pele, músculos e ossos",
    frame: { c: [-0.2, -0.1, 3], w: 7.2, h: 12.4, yaw: -0.3, pitch: 0.05 },
    look: { pele: { op: 1 }, musculo: { op: 0 }, osso: { op: 0 } },
  },
  {
    kind: "bloco",
    fx: "bio",
    legenda: "Derme e colágeno · esquema ampliado",
    frame: BLOCO,
    rotulos: [...CAMADAS_BLOCO, { t: "Colágeno", a: "colageno", dir: "d" }],
  },
  {
    kind: "bloco",
    fx: "micro",
    legenda: "Microcanais e reparo · esquema ampliado",
    frame: BLOCO,
    rotulos: [...CAMADAS_BLOCO, { t: "Microcanais", a: "microcanal", dir: "c" }],
  },
  {
    kind: "bloco",
    fx: "peel",
    legenda: "Renovação da epiderme · esquema ampliado",
    frame: BLOCO,
    rotulos: [...CAMADAS_BLOCO, { t: "Camada renovada", a: "renovada", dir: "c" }],
  },
];

/** Full Face: as camadas ligadas viram opacidades (a pele fica translúcida, só com o contorno, quando há algo por baixo). */
export function layersLook(l: Layers): Look {
  const below = l.musculo || l.osso;
  return {
    pele: { op: l.pele ? (below ? 0.2 : 1) : 0 },
    musculo: { op: l.musculo ? (l.osso ? 0.92 : 1) : 0 },
    osso: { op: l.osso ? 1 : 0 },
  };
}

/** Sequência automática do Full Face enquanto a pessoa não mexe nos botões. */
export const LAYER_CYCLE: Layers[] = [
  { pele: true, musculo: false, osso: false },
  { pele: true, musculo: true, osso: false },
  { pele: false, musculo: true, osso: true },
  { pele: false, musculo: false, osso: true },
];

/**
 * Limites do arraste, somados ao ângulo da cena. No rosto, o total fica entre o perfil esquerdo e
 * um leve três-quartos do outro lado (o lado direito do modelo não tem os fios desenhados de frente);
 * nos closes (lábios, olho), o giro é menor para a região não sair do quadro;
 * no corte da pele, o bloco gira o bastante para mostrar as faces laterais sem virar de cabeça para baixo.
 */
export function dragLimits(s: Scene): { yaw: [number, number]; pitch: [number, number] } {
  if (s.kind === "bloco") return { yaw: [-0.9, 0.9], pitch: [-0.25, 0.3] };
  // nos lábios, girar demais para o perfil faz o contorno do outro lado aparecer como um gancho solto
  if (s.fx === "labios") return { yaw: [-0.18, 0.6], pitch: [-0.2, 0.2] };
  if (s.fx === "olheira") return { yaw: [-0.55, 0.6], pitch: [-0.2, 0.2] };
  return { yaw: [-1.25 - s.frame.yaw, 0.32 - s.frame.yaw], pitch: [-0.22, 0.22] };
}
