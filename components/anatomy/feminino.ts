// Adapta o modelo anatômico (de um adulto do sexo masculino) para um rosto feminino.
// É uma deformação suave do espaço, aplicada igualmente a pele, músculos, ossos, olhos, linhas e âncoras:
// como tudo se move junto, as camadas continuam encaixadas. Ilustração esquemática, não é um modelo clínico.
// Coordenadas em centímetros, cabeça centrada na origem, rosto voltado para +z.

import * as THREE from "three";

/** O globo ocular cresce junto com a abertura das pálpebras. */
const OLHO = 1.04;

// gaussiana com corte: longe da região o efeito é nulo e nem vale calcular
const g = (d2: number) => (d2 > 9 ? 0 : Math.exp(-d2));
const q = (v: number) => v * v;
const { smoothstep } = THREE.MathUtils;

type P = [number, number, number];

function forma(px: number, py: number, pz: number, out: P) {
  let x = px, y = py, z = pz;
  const lado = x < 0 ? -1 : 1;
  const ax = Math.abs(px);
  const frente = smoothstep(pz, 2, 5);

  // olhos um pouco maiores, com a pálpebra de cima descansada e o canto de fora levemente erguido
  const olho = g((q(ax - 2.95) + q(py + 0.05) + q(pz - 6)) / q(1.7));
  x += lado * (ax - 2.95) * 0.055 * olho;
  y += (py + 0.05) * 0.055 * olho;
  y -= 0.035 * g(q((ax - 2.95) / 1.05) + q((py - 0.5) / 0.42)) * frente;
  y += 0.14 * g(q((ax - 4.15) / 0.75) + q((py - 0.05) / 0.75)) * frente;

  // testa lisa e arredondada (sem a saliência óssea sobre os olhos) e sobrancelhas arqueadas para fora
  z -= 0.38 * g(q((py - 2.2) / 0.85) + q(q(px / 3.8))) * frente;
  z += 0.22 * g(q((py - 4.8) / 1.8) + q(px / 4)) * frente;
  y += (0.05 + 0.36 * g(q((ax - 4) / 1.3))) * g(q((py - 1.75) / 0.6)) * smoothstep(ax, 0.4, 1.8) * frente;

  // nariz menor e mais estreito, dorso reto (sem a giba) e ponta levemente arrebitada
  const nariz = g(q((py + 3.0) / 1.35) + q((pz - 9.1) / 1.7) + q(q(px / 2.3)));
  x -= px * 0.2 * nariz;
  const ponta = g(q(px / 1.5) + q((py + 3.2) / 1.35) + q((pz - 9.9) / 1.4));
  z -= 0.58 * ponta;
  y += 0.2 * ponta;
  const dorso = g(q(px / 1.1) + q((py + 1.3) / 1.4) + q((pz - 8.5) / 1.7));
  x -= px * 0.13 * dorso;
  z -= 0.27 * dorso;

  // lábios mais cheios
  const boca = g(q(q(px / 2.15)) + q((py + 6.1) / 0.95) + q((pz - 8.3) / 1.6));
  y += (py + 6.1) * 0.13 * boca;
  z += 0.07 * boca;

  // cantos da boca levemente erguidos, para uma expressão serena
  y += 0.17 * g(q((ax - 2.2) / 0.75) + q((py + 6.0) / 0.7) + q((pz - 7.2) / 1.7));

  // maçãs do rosto altas e bochechas cheias, sem sulcos fundos
  const maca = g((q(ax - 4.2) + q(py + 1.9) + q(pz - 5.6)) / q(1.55));
  x += lado * 0.18 * maca;
  y += 0.08 * maca;
  z += 0.26 * maca;
  const bochecha = g(q((ax - 3.9) / 1.7) + q((py + 4.7) / 1.8) + q((pz - 5.4) / 2.4));
  x += lado * 0.2 * bochecha;
  z += 0.26 * bochecha;

  // mandíbula mais estreita, com o ângulo mais alto e arredondado
  const baixo = smoothstep(-py, 2.6, 8.4);
  x -= px * 0.085 * baixo;
  x -= px * 0.06 * g(q((py + 6.4) / 1.9) + q((pz - 1.4) / 3));
  y += 0.42 * g(q((ax - 4.9) / 1.6) + q((py + 7.1) / 1.5) + q((pz - 1.6) / 2.6));

  // queixo menor e delicado
  const queixo = g(q((py + 9.1) / 1.45) + q((pz - 7) / 2.6) + q(q(px / 3.4)));
  x -= px * 0.11 * queixo;
  y += 0.24 * queixo;
  z += 0.06 * queixo;

  // terço inferior um pouco mais curto
  const t = -(py + 4.2);
  if (t > -2) y += 0.025 * (Math.log1p(Math.exp(2 * t)) / 2);

  // pescoço mais fino
  const pescoco = smoothstep(-py, 7.6, 10.6) * (1 - smoothstep(pz, 2.5, 6));
  x -= px * 0.13 * pescoco;
  z -= (pz + 0.8) * 0.1 * pescoco;

  // orelhas menores e mais junto da cabeça
  const orelha = smoothstep(ax, 6.3, 7.3) * g(q(q((py + 0.9) / 3.3)) + q(q((pz + 0.9) / 3.2)));
  x -= lado * Math.max(0, ax - 6.3) * 0.5 * orelha;
  y -= (py + 0.9) * 0.09 * orelha;
  z -= (pz + 0.9) * 0.07 * orelha;

  // pescoço mais comprido (o modelo é cortado logo abaixo do queixo), abrindo de leve para os ombros
  const corte = smoothstep(-py, 10.2, 12) * (1 - smoothstep(pz, 2.5, 5));
  y -= 4.6 * corte;
  x *= 1 + 0.55 * smoothstep(-py, 11.1, 12) * (1 - smoothstep(pz, 2.5, 5));

  // cabeça um pouco mais estreita no todo
  out[0] = x * 0.975;
  out[1] = y;
  out[2] = z;
  return out;
}

const E = 0.02;

// cede a vez ao navegador quando o trecho atual passa de 8 ms, para a rolagem não engasgar enquanto o 3D é preparado
let inicio = 0;
async function folga() {
  if (performance.now() - inicio < 8) return;
  await new Promise<void>((r) => setTimeout(r));
  inicio = performance.now();
}

/**
 * Deforma uma geometria já em coordenadas do mundo. As normais acompanham a deformação (pela derivada dela),
 * o que preserva o sombreamento suave original sem recalcular a malha.
 */
async function deform(geo: THREE.BufferGeometry, m: THREE.Matrix4) {
  const P0 = geo.getAttribute("position");
  const N0 = geo.getAttribute("normal");
  const pos = new Float32Array(P0.count * 3);
  const nor = N0 ? new Float32Array(P0.count * 3) : null;
  const nm = new THREE.Matrix3().getNormalMatrix(m);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const a: P = [0, 0, 0], bx: P = [0, 0, 0], by: P = [0, 0, 0], bz: P = [0, 0, 0];
  for (let i = 0; i < P0.count; i++) {
    if (i % 1000 === 999) await folga();
    v.fromBufferAttribute(P0, i).applyMatrix4(m);
    const { x, y, z } = v;
    forma(x, y, z, a);
    pos[i * 3] = a[0];
    pos[i * 3 + 1] = a[1];
    pos[i * 3 + 2] = a[2];
    if (!nor) continue;
    n.fromBufferAttribute(N0, i).applyMatrix3(nm).normalize();
    forma(x + E, y, z, bx);
    forma(x, y + E, z, by);
    forma(x, y, z + E, bz);
    const ux = bx[0] - a[0], uy = bx[1] - a[1], uz = bx[2] - a[2];
    const vx = by[0] - a[0], vy = by[1] - a[1], vz = by[2] - a[2];
    const wx = bz[0] - a[0], wy = bz[1] - a[1], wz = bz[2] - a[2];
    // matriz dos cofatores da derivada, aplicada à normal
    const nx = n.x * (vy * wz - vz * wy) + n.y * (wy * uz - wz * uy) + n.z * (uy * vz - uz * vy);
    const ny = n.x * (vz * wx - vx * wz) + n.y * (wz * ux - wx * uz) + n.z * (uz * vx - ux * vz);
    const nz = n.x * (vx * wy - vy * wx) + n.y * (wx * uy - wy * ux) + n.z * (ux * vy - uy * vx);
    const len = Math.hypot(nx, ny, nz) || 1;
    nor[i * 3] = nx / len;
    nor[i * 3 + 1] = ny / len;
    nor[i * 3 + 2] = nz / len;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  if (nor) geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

const ponto = (p: number[]): number[] => {
  const r = forma(p[0], p[1], p[2], [0, 0, 0]);
  return p.length > 3 ? [...r, p[3] * OLHO * 0.975] : r;
};

/** Pontos gravados no modelo (âncoras, contorno dos lábios, olhos, fios): listas aninhadas de [x, y, z]. */
function mover(v: unknown): unknown {
  if (Array.isArray(v)) return typeof v[0] === "number" ? ponto(v as number[]) : v.map(mover);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, w]) => [k, k === "lado" ? w : mover(w)]));
  return v;
}

/** Aplica a adaptação a um modelo recém-carregado (uma vez; o resultado fica no cache). */
export async function feminizar(root: THREE.Group) {
  root.updateMatrixWorld(true);
  const pecas: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).geometry) pecas.push(o as THREE.Mesh);
  });
  inicio = performance.now();
  for (const o of pecas) {
    await deform(o.geometry, o.matrixWorld);
    // a geometria já está em coordenadas do mundo
    o.position.set(0, 0, 0);
    o.quaternion.identity();
    o.scale.set(1, 1, 1);
    for (const k of ["ancoras", "contorno", "olhos", "fios"]) if (o.userData[k]) o.userData[k] = mover(o.userData[k]);
    await folga();
  }
  root.updateMatrixWorld(true);
  return root;
}
