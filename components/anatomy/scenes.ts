// Cenas da anatomia 3D, na mesma ordem da lista de procedimentos.
// Coordenadas em centímetros, com a cabeça centrada na origem e o rosto voltado para +z.
// As cenas são educativas e esquemáticas: mostram as estruturas envolvidas e a ideia geral
// de cada técnica, sem pontos de aplicação, profundidades ou doses.

export type Layer = "pele" | "musculo";

/** Enquadramento: centro, meia largura e meia altura do que precisa caber, e o ângulo da câmera. */
export type Frame = { c: [number, number, number]; w: number; h: number; yaw: number; pitch: number };

/** Opacidade de uma camada: `op` vale para as peças em foco (ou todas, sem foco); `resto` para as demais. */
export type LayerLook = { op: number; foco?: RegExp; resto?: number };
export type Look = Record<Layer, LayerLook>;

/** Tipos de fio mostrados na primeira cena. */
export type Fio = "lisos" | "tracao" | "multi";

/** `frame`: enquadramento próprio, quando os trajetos do tipo pedem outro ângulo que o da cena. */
export const FIOS: { id: Fio; nome: string; legenda: string; frame?: Frame }[] = [
  { id: "lisos", nome: "Lisos", legenda: "Fios lisos · produzem colágeno · ilustrativo" },
  { id: "tracao", nome: "Tração", legenda: "Fios de tração · sustentação · ilustrativo" },
  { id: "multi", nome: "Multifilamentar", legenda: "Fio multifilamentar · ilustrativo", frame: { c: [0, -1.1, 4], w: 6.6, h: 8.4, yaw: 0, pitch: 0.03 } },
];

export type Fx = "fios" | "botox" | "labios" | "olheira" | "mandibula" | "full" | "bio" | "micro" | "peel" | "prp" | "prf";

/**
 * Rótulo preso a uma âncora (pontos gravados nos modelos ou criados em cena).
 * dir: lado do texto em relação ao ponto (esquerda, direita, cima, baixo) ou "tag", texto sobre o próprio ponto.
 */
export type Label = { t: string; a: string; dir: "e" | "d" | "c" | "b" | "tag" };

export type FaceScene = {
  kind: "face";
  fx: Fx;
  frame: Frame;
  look: Look;
  /** opacidade dos olhos quando não deve seguir a pele */
  olhos?: number;
  brilho?: RegExp;
  legenda: string;
  rotulos?: Label[];
};
export type BlockScene = { kind: "bloco"; fx: Fx; frame: Frame; legenda: string; rotulos?: Label[] };
export type Scene = FaceScene | BlockScene;

/** Ciclo das cenas de lábios e olheira (segundos). */
export const CICLO = { total: 8 };

const BLOCO: Frame = { c: [0, -0.5, 0], w: 2.6, h: 5.4, yaw: 0.6, pitch: 0.34 };
/** corte aproximado nas camadas de cima (epiderme e derme) */
const TOPO: Frame = { c: [0, 0.7, 0], w: 2.6, h: 3.9, yaw: 0.6, pitch: 0.34 };
const EPIDERME: Label = { t: "Epiderme", a: "epiderme", dir: "tag" };
const DERME: Label = { t: "Derme", a: "derme", dir: "tag" };
const HIPODERME: Label = { t: "Hipoderme", a: "hipoderme", dir: "tag" };

/** Ponto da bochecha de onde o corte da pele "nasce" na passagem do rosto para as cenas do corte. */
export const CHEEK: [number, number, number] = [-4.2, -2.8, 6.0];

// músculos das regiões tratadas com toxina (o orbicular do olho fica neutro: a marca é só na lateral)
const EXPRESSAO = /Frontalis|Corrugator|Procerus|Nasalis|Depressor_anguli|Platysma/;

const SO_PELE: Look = { pele: { op: 1 }, musculo: { op: 0 } };

export const SCENES: Scene[] = [
  {
    kind: "face",
    fx: "fios",
    legenda: "Fios e sustentação · trajeto ilustrativo",
    frame: { c: [-2.4, -2.2, 3.4], w: 6, h: 9.2, yaw: -0.72, pitch: 0.04 },
    look: SO_PELE,
    rotulos: [{ t: "Fio", a: "fio", dir: "d" }],
  },
  {
    kind: "face",
    fx: "botox",
    legenda: "Regiões da expressão · ilustrativo",
    frame: { c: [-0.8, -3.6, 3.5], w: 7.2, h: 11.6, yaw: -0.34, pitch: 0.03 },
    look: { pele: { op: 0.6 }, musculo: { op: 0.95, foco: EXPRESSAO, resto: 0 } },
    olhos: 1,
    brilho: EXPRESSAO,
    rotulos: [
      { t: "Testa", a: "bt_testa", dir: "e" },
      { t: "Bravo", a: "bt_bravo", dir: "d" },
      { t: "Pés de galinha", a: "bt_pes", dir: "e" },
      { t: "Nariz", a: "bt_nariz", dir: "d" },
      { t: "Depressor do ângulo da boca", a: "bt_dao", dir: "b" },
      { t: "Platisma (pescoço)", a: "bt_pescoco", dir: "d" },
    ],
  },
  {
    kind: "face",
    fx: "labios",
    legenda: "Lábios · volume e contorno",
    frame: { c: [-0.2, -6.55, 7.6], w: 2.75, h: 3.4, yaw: -0.4, pitch: 0.04 },
    look: SO_PELE,
    rotulos: [
      { t: "Arco do cupido", a: "arco", dir: "c" },
      { t: "Vermelhão", a: "vermelhao", dir: "b" },
      { t: "Comissura", a: "comissura", dir: "e" },
    ],
  },
  {
    kind: "face",
    fx: "olheira",
    legenda: "Pálpebra inferior e região infraorbital",
    frame: { c: [-3.0, -0.85, 6.0], w: 2.35, h: 3.3, yaw: -0.34, pitch: 0.06 },
    look: SO_PELE,
    rotulos: [
      { t: "Pálpebra inferior", a: "palpebra", dir: "e" },
      { t: "Sulco lacrimal", a: "sulcoLacrimal", dir: "b" },
    ],
  },
  {
    kind: "face",
    fx: "mandibula",
    legenda: "Área do contorno da mandíbula",
    frame: { c: [-2.2, -4.6, 3], w: 6.8, h: 7.6, yaw: -0.76, pitch: -0.02 },
    look: SO_PELE,
    rotulos: [
      { t: "Ângulo", a: "mdAngulo", dir: "c" },
      { t: "Linha da mandíbula", a: "mdCorpo", dir: "b" },
      { t: "Queixo", a: "mdQueixo", dir: "d" },
    ],
  },
  {
    kind: "face",
    fx: "full",
    legenda: "O rosto como um todo",
    frame: { c: [-0.2, -1.2, 3], w: 7.6, h: 11.6, yaw: -0.3, pitch: 0.04 },
    look: SO_PELE,
    rotulos: [
      { t: "Olheira", a: "sulcoLacrimal", dir: "e" },
      { t: "Maçãs", a: "maca", dir: "e" },
      { t: "Lábios", a: "vermelhao", dir: "d" },
      { t: "Mandíbula", a: "mdCorpo", dir: "e" },
    ],
  },
  {
    kind: "bloco",
    fx: "bio",
    legenda: "Derme profunda e hipoderme · esquema ampliado",
    frame: BLOCO,
    rotulos: [{ t: "Derme profunda", a: "dermeProfunda", dir: "tag" }, HIPODERME, { t: "Colágeno", a: "colageno", dir: "d" }],
  },
  {
    kind: "bloco",
    fx: "micro",
    legenda: "Epiderme e derme · esquema ampliado",
    frame: TOPO,
    rotulos: [EPIDERME, DERME, { t: "Microcanais", a: "microcanal", dir: "c" }],
  },
  {
    kind: "bloco",
    fx: "peel",
    legenda: "Renovação da epiderme · esquema ampliado",
    frame: BLOCO,
    rotulos: [EPIDERME, DERME, HIPODERME, { t: "Camada renovada", a: "renovada", dir: "c" }],
  },
  {
    kind: "bloco",
    fx: "prp",
    legenda: "Plaquetas na derme · esquema ampliado",
    frame: BLOCO,
    rotulos: [EPIDERME, DERME, HIPODERME, { t: "Plaquetas", a: "colageno", dir: "d" }],
  },
  {
    kind: "bloco",
    fx: "prf",
    legenda: "Rede de fibrina · esquema ampliado",
    frame: BLOCO,
    rotulos: [EPIDERME, DERME, HIPODERME, { t: "Fibrina", a: "colageno", dir: "d" }],
  },
];

/**
 * Limites do arraste, somados ao ângulo da cena. No rosto, o total fica entre o perfil esquerdo e
 * um leve três-quartos do outro lado; nos closes (lábios, olho), o giro é menor para a região não sair do quadro;
 * no corte da pele, o bloco gira o bastante para mostrar as faces laterais sem virar de cabeça para baixo.
 */
export function dragLimits(s: Scene): { yaw: [number, number]; pitch: [number, number] } {
  if (s.kind === "bloco") return { yaw: [-0.9, 0.9], pitch: [-0.25, 0.3] };
  // nos lábios, girar demais para o perfil faz o contorno do outro lado aparecer como um gancho solto
  if (s.fx === "labios") return { yaw: [-0.18, 0.6], pitch: [-0.2, 0.2] };
  if (s.fx === "olheira") return { yaw: [-0.55, 0.6], pitch: [-0.2, 0.2] };
  return { yaw: [-1.25 - s.frame.yaw, 0.32 - s.frame.yaw], pitch: [-0.22, 0.22] };
}
