// Tudo o que o site desenha por cima do modelo: regiões marcadas, fios e o platisma.
// São ilustrações esquemáticas (uma marca por região, trajetos genéricos), sem pontos exatos, profundidades ou doses.
// Coordenadas em centímetros, já no rosto feminino (ver feminino.ts).

import * as THREE from "three";
import type { Fio } from "./scenes";

type P = [number, number, number];

// ——— Superfície da pele ———

const CEL = 0.6;
type Superficie = { nearest: (p: THREE.Vector3) => number; pos: THREE.BufferAttribute; nor: THREE.BufferAttribute };
const cache = new WeakMap<THREE.BufferGeometry, Superficie>();

/** Índice espacial dos vértices da pele (montado uma vez), para assentar pontos e linhas sobre ela. */
export function superficie(g: THREE.BufferGeometry): Superficie {
  const pronta = cache.get(g);
  if (pronta) return pronta;
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const nor = g.getAttribute("normal") as THREE.BufferAttribute;
  const key = (x: number, y: number, z: number) => ((x + 64) * 128 + (y + 64)) * 128 + (z + 64);
  const celas = new Map<number, number[]>();
  for (let i = 0; i < pos.count; i++) {
    const k = key(Math.floor(pos.getX(i) / CEL), Math.floor(pos.getY(i) / CEL), Math.floor(pos.getZ(i) / CEL));
    const c = celas.get(k);
    if (c) c.push(i);
    else celas.set(k, [i]);
  }
  const nearest = (p: THREE.Vector3) => {
    const cx = Math.floor(p.x / CEL), cy = Math.floor(p.y / CEL), cz = Math.floor(p.z / CEL);
    let best = -1;
    let d = Infinity;
    // cubos cada vez maiores; um anel a mais depois do primeiro achado garante o vizinho de fato mais próximo
    for (let r = 1, extra = 0; r < 24 && extra < 2; r++) {
      for (let x = cx - r; x <= cx + r; x++)
        for (let y = cy - r; y <= cy + r; y++)
          for (let z = cz - r; z <= cz + r; z++) {
            if (r > 1 && Math.max(Math.abs(x - cx), Math.abs(y - cy), Math.abs(z - cz)) < r) continue;
            for (const i of celas.get(key(x, y, z)) ?? []) {
              const dd = (pos.getX(i) - p.x) ** 2 + (pos.getY(i) - p.y) ** 2 + (pos.getZ(i) - p.z) ** 2;
              if (dd < d) {
                d = dd;
                best = i;
              }
            }
          }
      if (best >= 0) extra++;
    }
    return Math.max(best, 0);
  };
  const s = { nearest, pos, nor };
  cache.set(g, s);
  return s;
}

const v = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/** Leva o ponto até a superfície da pele (pela normal do vértice mais próximo), `folga` para fora. */
export function assentar(g: THREE.BufferGeometry, p: number[], folga: number) {
  const s = superficie(g);
  const at = v(p);
  const i = s.nearest(at);
  const n = new THREE.Vector3().fromBufferAttribute(s.nor, i);
  const q = new THREE.Vector3().fromBufferAttribute(s.pos, i);
  return at.addScaledVector(n, q.sub(at).dot(n) + folga);
}

/** O vértice da pele mais próximo do ponto pedido. */
function colado(g: THREE.BufferGeometry, p: P, folga = 0): THREE.Vector3 {
  const s = superficie(g);
  const i = s.nearest(v(p));
  return new THREE.Vector3().fromBufferAttribute(s.pos, i).addScaledVector(new THREE.Vector3().fromBufferAttribute(s.nor, i), folga);
}

// ——— Regiões do botox ———

/** Uma marca por região e por lado, nas regiões indicadas pela Dra. Nada abaixo dos olhos. */
const BOTOX: { id: string; p: P }[] = [
  { id: "bt_testa", p: [2.3, 4.5, 8] },
  { id: "bt_bravo", p: [1.0, 1.9, 7.6] },
  { id: "bt_pes", p: [5.3, -0.1, 4.9] },
  { id: "bt_nariz", p: [0.75, -1.7, 9] },
  { id: "bt_dao", p: [2.5, -7.6, 7] },
  { id: "bt_pescoco", p: [2.1, -12.4, 3] },
];

/** `ancora`: a marca do lado que a câmera vê (x negativo), para o rótulo. */
export function marcasBotox(g: THREE.BufferGeometry) {
  return BOTOX.flatMap(({ id, p }) =>
    [-1, 1].map((lado) => {
      const s = superficie(g);
      const i = s.nearest(v([p[0] * lado, p[1], p[2]]));
      return {
        ancora: lado < 0 ? id : null,
        p: new THREE.Vector3().fromBufferAttribute(s.pos, i),
        n: new THREE.Vector3().fromBufferAttribute(s.nor, i),
      };
    }),
  );
}

// ——— Áreas pintadas na pele (mandíbula e maçãs) ———

/** Linha da mandíbula, da orelha ao queixo (lado x positivo; o outro é o espelho). */
export const linhaMandibula = (g: THREE.BufferGeometry) =>
  ([
    [6.0, -3.8, 0],
    [5.0, -6.3, 0.7],
    [4.2, -7.7, 2.8],
    [2.6, -8.8, 5.4],
    [0, -9.2, 7.6],
  ] as P[]).map((p) => colado(g, p));

export const macaDoRosto = (g: THREE.BufferGeometry) => colado(g, [4.3, -2.2, 5.8]);

// ——— Fios ———

export type Trajeto = { lado: number; pts: THREE.Vector3[]; raio: number };

/**
 * Trajetos marcados pela Dra. para tração e multifilamentar (lado x positivo; o outro é o espelho): posição vista de
 * frente e, nas laterais, também a profundidade. A linha é sempre assentada sobre a pele.
 */
type Marca = [number, number, number?];
const TRACAO: Marca[][] = [
  // leque que parte da têmpora, acima da orelha
  [[6.0, 1.6, 1.8], [2.2, -3.4]],
  [[6.0, 1.45, 1.8], [2.8, -5.2]],
  [[6.0, 1.3, 1.8], [3.2, -6.7]],
  [[6.0, 1.15, 1.8], [3.9, -7.7]],
  // duas linhas paralelas acompanhando a mandíbula, de baixo da orelha até perto do queixo
  [[6.2, -4.4, 0], [5.0, -6.2, 1.6], [2.2, -8.1]],
  [[5.9, -5.3, 0], [4.6, -7.1, 1.6], [1.9, -8.8]],
];
const MULTI: Marca[][] = [
  [[0.55, 4.1], [0.8, 2.1]], // entre as sobrancelhas
  [[1.6, -1.45], [3.9, -2.2]], // abaixo dos olhos, sobre a maçã
  [[1.95, -4.0], [3.3, -6.4]], // bigode chinês
];

const EIXO_Z = -1; // eixo vertical da cabeça, de onde se mede o ângulo em volta do rosto

/** Ponto mais à frente da pele nesta posição vista de frente. */
function frente(g: THREE.BufferGeometry, x: number, y: number) {
  const P = g.getAttribute("position");
  let z = 0;
  for (let i = 0; i < P.count; i++) if ((P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2 < 0.16) z = Math.max(z, P.getZ(i));
  return z;
}

/**
 * Linha suave pelos pontos marcados. É interpolada em (ângulo em volta da cabeça, altura), para contornar o rosto em vez
 * de atravessá-lo, e então assentada sobre a pele.
 */
function linha(g: THREE.BufferGeometry, marcas: Marca[], lado: number, n: number, folga: number) {
  const P = g.getAttribute("position");
  const curva = new THREE.CatmullRomCurve3(marcas.map(([x, y, z]) => new THREE.Vector3(Math.atan2(x, (z ?? frente(g, x, y)) - EIXO_Z) * 6, y, 0)));
  const amostras = curva.getSpacedPoints(n).map((p) => {
    const ang = p.x / 6;
    let raio = 0;
    for (let i = 0; i < P.count; i++) {
      if (Math.abs(P.getY(i) - p.y) > 0.3) continue;
      const x = Math.abs(P.getX(i)), z = P.getZ(i) - EIXO_Z;
      if (Math.abs(Math.atan2(x, z) - ang) < 0.06 && x < 6.6) raio = Math.max(raio, Math.hypot(x, z));
    }
    return { ang, y: p.y, raio };
  });
  // tira os degraus da malha antes de assentar
  for (let passo = 0; passo < 4; passo++)
    for (let i = 1; i < n; i++) amostras[i].raio = (amostras[i - 1].raio + 2 * amostras[i].raio + amostras[i + 1].raio) / 4;
  return amostras.map(({ ang, y, raio }) => assentar(g, [lado * raio * Math.sin(ang), y, EIXO_Z + raio * Math.cos(ang)], folga));
}

/** Trajetos de cada tipo de fio, assentados sobre a pele para serem vistos com o rosto inteiro. */
export function trajetos(g: THREE.BufferGeometry, tipo: Fio): Trajeto[] {
  if (tipo === "lisos") {
    // fios curtos e retos, cruzados em malha na bochecha
    const out: Trajeto[] = [];
    for (const lado of [-1, 1])
      for (const [ang, desloc] of [[0.55, 0], [-0.9, 0.3]] as const) {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        for (let k = -3; k <= 3; k++) {
          const cx = 4.5 - dy * k * 0.62, cy = -3.9 + dx * k * 0.62 + desloc;
          const pts = [];
          for (let s = 0; s <= 6; s++) {
            const t = (s / 6 - 0.5) * 2.7;
            const x = cx + dx * t, y = cy + dy * t;
            // a frente do rosto recua para os lados
            pts.push(assentar(g, [lado * x, y, 8.6 - 0.16 * x * x], 0.05));
          }
          out.push({ lado, pts, raio: 0.04 });
        }
      }
    return out;
  }
  if (tipo === "tracao") return [-1, 1].flatMap((lado) => TRACAO.map((pts) => ({ lado, pts: linha(g, pts, lado, 28, 0.08), raio: 0.065 })));
  // multifilamentar: vários filamentos finos torcidos em torno do mesmo trajeto
  return [-1, 1].flatMap((lado) =>
    MULTI.flatMap((pts) => {
      const eixo = linha(g, pts, lado, 30, 0.2);
      return [0, 1, 2].map((n) => ({
        lado,
        raio: 0.033,
        pts: eixo.map((p, i) => {
          const a = i * 0.7 + (n * Math.PI * 2) / 3;
          const dir = eixo[Math.min(i + 1, eixo.length - 1)].clone().sub(eixo[Math.max(i - 1, 0)]).normalize();
          const lado1 = new THREE.Vector3().crossVectors(dir, p.clone().setY(0).normalize()).normalize();
          const lado2 = new THREE.Vector3().crossVectors(dir, lado1);
          return p.clone().addScaledVector(lado1, 0.13 * Math.cos(a)).addScaledVector(lado2, 0.13 * Math.sin(a));
        }),
      }));
    }),
  );
}

// ——— Platisma ———

/**
 * O modelo não traz o platisma: é uma lâmina fina do pescoço, gerada logo abaixo da pele, das clavículas à mandíbula.
 */
export function platisma(pele: THREE.BufferGeometry, lado: -1 | 1) {
  const NU = 16, NV = 24;
  const EIXO = -1.6; // z do eixo do pescoço
  const pos: number[] = [];
  const idx: number[] = [];
  const P = pele.getAttribute("position");
  const N = pele.getAttribute("normal");
  // vértices do pescoço e da borda da mandíbula voltados para fora, em coordenadas cilíndricas
  const casca: number[] = [];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i) - EIXO;
    if (y > -7.5 || y < -17 || N.getX(i) * x + N.getZ(i) * z <= 0) continue;
    casca.push(Math.atan2(x, z), y, Math.hypot(x, z));
  }
  const raio = (ang: number, y: number) => {
    let soma = 0, total = 0;
    for (let k = 0; k < casca.length; k += 3) {
      const d = ((casca[k] - ang) / 0.16) ** 2 + ((casca[k + 1] - y) / 0.55) ** 2;
      if (d >= 1) continue;
      const w = (1 - d) ** 2;
      soma += casca[k + 2] * w;
      total += w;
    }
    return total ? soma / total : 4;
  };
  for (let j = 0; j <= NV; j++) {
    const t = j / NV; // 0 embaixo, 1 em cima
    for (let i = 0; i <= NU; i++) {
      const u = i / NU; // 0 na frente, 1 de lado
      // embaixo abre para os ombros; em cima junta-se à borda da mandíbula
      const ang = lado * THREE.MathUtils.lerp(0.14 + 0.2 * (1 - t), 1.3, u);
      const y = THREE.MathUtils.lerp(-15.6, THREE.MathUtils.lerp(-10.9, -9.2, u), t);
      const r = raio(ang, y) - 0.16;
      pos.push(Math.sin(ang) * r, y, EIXO + Math.cos(ang) * r);
    }
  }
  for (let j = 0; j < NV; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
      if (lado > 0) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g);
  m.name = `Platysma_${lado < 0 ? "r" : "l"}`;
  return m;
}

// ——— Sobrancelhas ———

/** Fios das sobrancelhas, arqueadas e afinando para fora: pares de pontos (raiz e ponta) sobre a pele. */
export function sobrancelhas(g: THREE.BufferGeometry) {
  const linha = new THREE.SplineCurve([
    new THREE.Vector2(1.05, 1.28),
    new THREE.Vector2(2.1, 1.7),
    new THREE.Vector2(3.35, 2.02),
    new THREE.Vector2(4.25, 1.92),
    new THREE.Vector2(5.25, 1.3),
  ]);
  let seed = 23;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pts: number[] = [];
  for (const lado of [-1, 1])
    for (let n = 0; n < 340; n++) {
      const u = (n + rnd()) / 340;
      const c = linha.getPoint(u);
      const t = linha.getTangent(u);
      // meia largura: cheia no começo, fina na cauda
      const meia = 0.29 * (1 - 0.8 * u * u) * Math.min(1, 0.5 + u * 4);
      const off = (rnd() - 0.5) * 2 * meia;
      const x = c.x - t.y * off, y = c.y + t.x * off;
      // no começo os fios sobem; no resto, deitam para fora
      const ang = THREE.MathUtils.lerp(1.15, -0.25, Math.min(1, u * 2.4)) + (rnd() - 0.5) * 0.35 - off * 0.9;
      const comp = 0.3 + rnd() * 0.22;
      const dx = t.x * Math.cos(ang) - t.y * Math.sin(ang), dy = t.x * Math.sin(ang) + t.y * Math.cos(ang);
      const frente = (px: number) => 8.4 - 0.11 * px * px;
      const a = assentar(g, [lado * x, y, frente(x)], 0.03);
      const b = assentar(g, [lado * (x + dx * comp), y + dy * comp, frente(x + dx * comp)], 0.06);
      pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  return pts;
}

// ——— Acabamento ———

/** Alisa o sulco abaixo do lábio, que no modelo é marcado demais e atravessa o queixo como uma linha. */
export function alisarQueixo(g: THREE.BufferGeometry) {
  if (g.userData.queixo || !g.index) return;
  g.userData.queixo = true;
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const T = g.index.array;
  const peso = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const d = (pos.getX(i) / 3.3) ** 2 + ((pos.getY(i) + 8.1) / 0.85) ** 2;
    if (d < 1 && pos.getZ(i) > 3.5) peso[i] = 1 - d * d;
  }
  const viz = new Map<number, number[]>();
  for (let t = 0; t < T.length; t += 3)
    for (let k = 0; k < 3; k++) {
      const a = T[t + k];
      if (!peso[a]) continue;
      const lista = viz.get(a) ?? [];
      lista.push(T[t + ((k + 1) % 3)], T[t + ((k + 2) % 3)]);
      viz.set(a, lista);
    }
  for (let passo = 0; passo < 14; passo++) {
    const novo: number[] = [];
    viz.forEach((lista, i) => {
      let x = 0, y = 0, z = 0;
      for (const j of lista) {
        x += pos.getX(j);
        y += pos.getY(j);
        z += pos.getZ(j);
      }
      const k = 0.6 * peso[i];
      novo.push(i, pos.getX(i) + (x / lista.length - pos.getX(i)) * k, pos.getY(i) + (y / lista.length - pos.getY(i)) * k, pos.getZ(i) + (z / lista.length - pos.getZ(i)) * k);
    });
    for (let n = 0; n < novo.length; n += 4) pos.setXYZ(novo[n], novo[n + 1], novo[n + 2], novo[n + 3]);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
}
