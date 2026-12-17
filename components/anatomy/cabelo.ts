// Fios de cabelo do 3D, gerados no navegador (nada é baixado): penteados em mechas da linha do cabelo até o
// coque, com fios curtos na testa e nas têmporas e alguns soltos no contorno. Ficam por cima da "touca" de
// hairMaterial (realismo.ts), que dá o fundo escuro entre um fio e outro.
import * as THREE from "three";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Distância (cm) acima da linha do cabelo; negativo = pele. Mesma conta de `linhaCabelo` em realismo.ts. */
function acimaDaLinha(p: THREE.Vector3) {
  const a = Math.atan2(Math.abs(p.x), p.z + 1);
  let h = THREE.MathUtils.lerp(6.1, 4.5, ss(a, 0.3, 0.95));
  h = THREE.MathUtils.lerp(h, 1.7, ss(a, 0.8, 1.45));
  h = THREE.MathUtils.lerp(h, -3.2, ss(a, 1.85, 2.8));
  h -= 0.8 * Math.exp(-(((a - 1.25) / 0.22) ** 2));
  return p.y - h;
}

/** Quanto o cabelo se afasta da pele. Mesma conta da touca em realismo.ts. */
function volume(p: THREE.Vector3, d: number) {
  return 0.015 + 0.16 * ss(d, 0.2, 1.8) + 0.66 * ss(d, 1.1, 4.5) + 0.34 * ss(Math.abs(p.x), 3.2, 6) * ss(d, 1.4, 3.5) + 0.42 * ss(d, 2.2, 5) * ss(p.y, 4.5, 8.5);
}

const CENTRO = new THREE.Vector3(0, 0.5, -1);
const LAT = 48;
const LON = 96;

/** Raio da cabeça em cada direção a partir do centro (tabela montada uma vez a partir dos vértices da pele). */
function contorno(skin: THREE.BufferGeometry) {
  const P = skin.getAttribute("position");
  let r = new Float32Array(LAT * LON);
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    // sem as orelhas: o cabelo passa rente ao crânio, por cima delas
    if (Math.abs(v.x) > 6.45 && v.y < 1.2 && v.z > -3 && v.z < 2.5) continue;
    if (acimaDaLinha(v) < -2) continue;
    v.sub(CENTRO);
    const len = v.length();
    const la = Math.min(LAT - 1, Math.floor((Math.acos(clamp(v.y / len, -1, 1)) / Math.PI) * LAT));
    const lo = Math.min(LON - 1, Math.floor(((Math.atan2(v.x, v.z) + Math.PI) / (2 * Math.PI)) * LON));
    r[la * LON + lo] = Math.max(r[la * LON + lo], len);
  }
  // preenche os buracos pela vizinhança e alisa
  for (let pass = 0; pass < 40; pass++) {
    const next = r.slice();
    let vazios = 0;
    for (let la = 0; la < LAT; la++)
      for (let lo = 0; lo < LON; lo++) {
        const k = la * LON + lo;
        if (r[k] && pass < 37) continue;
        let soma = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const y = la + dy;
            if (y < 0 || y >= LAT) continue;
            const w = r[y * LON + ((lo + dx + LON) % LON)];
            if (w) {
              soma += w;
              n++;
            }
          }
        if (n) next[k] = soma / n;
        else vazios++;
      }
    r = next;
    if (!vazios && pass < 37) pass = 36;
  }
  return (dir: THREE.Vector3) => {
    const y = clamp((Math.acos(clamp(dir.y, -1, 1)) / Math.PI) * LAT - 0.5, 0, LAT - 1.001);
    const x = ((Math.atan2(dir.x, dir.z) + Math.PI) / (2 * Math.PI)) * LON - 0.5;
    const y0 = Math.floor(y), x0 = Math.floor(x), fy = y - y0, fx = x - x0;
    const at = (la: number, lo: number) => r[la * LON + ((lo + LON) % LON)];
    return (at(y0, x0) * (1 - fx) + at(y0, x0 + 1) * fx) * (1 - fy) + (at(y0 + 1, x0) * (1 - fx) + at(y0 + 1, x0 + 1) * fx) * fy;
  };
}

/** Acumula fitas finas; cada fio é uma sequência de pontos com largura que afina nas pontas. */
function novelo() {
  const pos: number[] = [], tan: number[] = [], dat: number[] = [], idx: number[] = [];
  const t = new THREE.Vector3();
  return {
    fio(pts: THREE.Vector3[], largura: number, tom: number, afinaRaiz = 0.12) {
      const base = pos.length / 3;
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        t.subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]).normalize();
        const u = i / n;
        const w = largura * (0.15 + 0.85 * ss(u, 0, afinaRaiz)) * (1 - 0.75 * ss(u, 0.7, 1));
        for (const lado of [-1, 1]) {
          pos.push(pts[i].x, pts[i].y, pts[i].z);
          tan.push(t.x, t.y, t.z);
          dat.push(lado, w, u, tom);
        }
        if (i < n) {
          const k = base + i * 2;
          idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
        }
      }
    },
    geometria() {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("aTan", new THREE.Float32BufferAttribute(tan, 3));
      g.setAttribute("aDat", new THREE.Float32BufferAttribute(dat, 4));
      g.setIndex(idx);
      g.computeBoundingSphere();
      return g;
    },
  };
}

/**
 * Cabelo preso: fios da linha do cabelo até o coque, em mechas, mais os curtos da raiz, alguns soltos e o
 * enrolado do coque. `leve` (celular) usa menos fios, um pouco mais grossos.
 */
export function hairStrands(skin: THREE.BufferGeometry, coque: THREE.Vector3, leve: boolean) {
  const raio = contorno(skin);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const n = novelo();
  const SEG = leve ? 10 : 12;
  const grosso = leve ? 1.45 : 1.08;

  const ponto = (dir: THREE.Vector3, sobra: number) => {
    const p = new THREE.Vector3().copy(dir).multiplyScalar(raio(dir)).add(CENTRO);
    const d = acimaDaLinha(p);
    return p.addScaledVector(dir, volume(p, d) + 0.1 * ss(d, 0, 1.5) + sobra);
  };
  // uma direção ao acaso que caia dentro da região do cabelo
  const raiz = (min: number, max: number) => {
    const dir = new THREE.Vector3();
    for (let k = 0; k < 80; k++) {
      const y = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - y * y);
      dir.set(s * Math.sin(a), y, s * Math.cos(a));
      const p = ponto(dir, 0);
      const d = acimaDaLinha(p);
      if (d > min && d < max && p.y > -4.5) return dir.clone();
    }
    return null;
  };
  const destino = new THREE.Vector3().copy(coque).sub(CENTRO).normalize();

  /** Caminho do fio sobre a cabeça, de `de` até `ate` (direções), sem descer sobre a orelha nem o rosto. */
  const caminho = (de: THREE.Vector3, ate: THREE.Vector3, sobra: number, onda: number, fase: number) => {
    const ang = de.angleTo(ate);
    const eixo = new THREE.Vector3().crossVectors(de, ate).normalize();
    const lado = new THREE.Vector3();
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      const dir = de.clone().applyAxisAngle(eixo, ang * u);
      lado.crossVectors(dir, eixo);
      dir.addScaledVector(eixo, onda * Math.sin(u * 7 + fase) * Math.sin(Math.PI * u)).normalize();
      let p = ponto(dir, sobra * ss(u, 0, 0.18));
      const d = acimaDaLinha(p);
      if (i && d < 0.35) {
        p.y += (0.35 - d) * ss(u, 0, 0.25);
        p = ponto(dir.copy(p).sub(CENTRO).normalize(), sobra * ss(u, 0, 0.18));
      }
      pts.push(p);
    }
    return pts;
  };

  // mechas: guias que os fios vizinhos acompanham, para o cabelo se juntar em feixes em vez de parecer pelúcia
  const guias: { r: THREE.Vector3; pts: THREE.Vector3[]; tom: number }[] = [];
  for (let k = 0; k < 190; k++) {
    const r = raiz(-0.1, 99);
    if (r) guias.push({ r, pts: caminho(r, destino, 0.04 + 0.22 * rnd(), 0.015 + 0.03 * rnd(), rnd() * 6), tom: rnd() });
  }

  const total = leve ? 4400 : 9200;
  for (let k = 0; k < total; k++) {
    // um quarto dos fios nasce junto à linha, para a borda não ficar rala
    const r = k % 4 ? raiz(-0.15, 99) : raiz(-0.25, 1.2);
    if (!r) continue;
    let guia = guias[0], perto = -2;
    for (const g of guias) {
      const d = g.r.dot(r);
      if (d > perto) {
        perto = d;
        guia = g;
      }
    }
    const fim = destino.clone().add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.22)).normalize();
    const pts = caminho(r, fim, 0.02 + 0.2 * rnd() * rnd(), 0.012 * rnd(), rnd() * 6);
    const junta = 0.35 + 0.45 * rnd();
    pts.forEach((p, i) => p.lerp(guia.pts[i], junta * ss(i / SEG, 0.04, 0.5)));
    n.fio(pts, (0.034 + 0.028 * rnd()) * grosso, clamp(0.22 + guia.tom * 0.4 + rnd() * 0.42), 0.14);
  }

  // fios curtos na testa, têmporas e nuca, que desfazem o contorno reto
  const curtos = leve ? 420 : 1100;
  for (let k = 0; k < curtos; k++) {
    const r = raiz(-0.35, 0.25);
    if (!r) continue;
    const meio = r.clone().lerp(destino, 0.09 + 0.12 * rnd()).normalize();
    const fim = meio.add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.6, rnd() - 0.5).multiplyScalar(0.14)).normalize();
    const ang = r.angleTo(fim);
    const eixo = new THREE.Vector3().crossVectors(r, fim).normalize();
    const alto = 0.04 + 0.12 * rnd();
    const pts = Array.from({ length: 7 }, (_, i) => ponto(r.clone().applyAxisAngle(eixo, (ang * i) / 6), alto * Math.sin((Math.PI * i) / 8)));
    n.fio(pts, (0.016 + 0.014 * rnd()) * grosso, 0.3 + 0.5 * rnd(), 0.3);
  }

  // alguns fios soltos, que quebram a silhueta lisa
  const soltos = leve ? 70 : 170;
  for (let k = 0; k < soltos; k++) {
    const r = raiz(1, 99);
    if (!r) continue;
    const fim = r.clone().lerp(destino, 0.35 + 0.4 * rnd()).add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.2)).normalize();
    const pts = caminho(r, fim, 0.12 + 0.45 * rnd() * rnd(), 0.03 + 0.05 * rnd(), rnd() * 6);
    n.fio(pts, (0.014 + 0.012 * rnd()) * grosso, 0.45 + 0.5 * rnd(), 0.25);
  }

  // coque: voltas de fios em torno do eixo, sobre a esfera achatada
  const RX = 3.18, RY = 2.82, RZ = 2.24;
  const voltas = leve ? 420 : 1100;
  for (let k = 0; k < voltas; k++) {
    const a0 = rnd() * Math.PI * 2;
    const arco = 1.6 + 2.2 * rnd();
    const q0 = 0.06 + 0.9 * Math.sqrt(rnd());
    const q1 = clamp(q0 + (rnd() - 0.3) * 0.45, 0.04, 1);
    const sobra = 1.005 + 0.06 * rnd() * rnd();
    const pts = Array.from({ length: SEG + 1 }, (_, i) => {
      const u = i / SEG;
      const a = a0 + arco * u;
      const q = THREE.MathUtils.lerp(q0, q1, u);
      // fundo virado para trás; as bordas (q = 1) voltam para junto da cabeça
      const z = -Math.sqrt(Math.max(0, 1 - q * q));
      return new THREE.Vector3(coque.x + RX * sobra * q * Math.cos(a), coque.y + RY * sobra * q * Math.sin(a), coque.z + RZ * sobra * (z + 0.08 * Math.sin(a * 3 + q * 9)));
    });
    n.fio(pts, (0.035 + 0.03 * rnd()) * grosso, rnd(), 0.2);
  }

  return n.geometria();
}

/** Luz de cabelo (brilho alongado, atravessado aos fios), com as mesmas direções das luzes do palco. */
export function strandMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uOp: { value: 0 },
      uCentro: { value: CENTRO },
      uEscuro: { value: new THREE.Color("#1e130f") },
      uMeio: { value: new THREE.Color("#4a3022") },
      uClaro: { value: new THREE.Color("#81593f") },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aTan;
      attribute vec4 aDat; // lado, largura, posição no fio, tom
      varying vec3 vPos; varying vec3 vTan; varying vec2 vDat;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vTan = normalize(mat3(modelMatrix) * aTan);
        // a fita vira sempre de frente para a câmera
        vec3 lado = normalize(cross(vTan, cameraPosition - w.xyz));
        w.xyz += lado * aDat.x * aDat.y * 0.5;
        vPos = w.xyz; vDat = aDat.zw;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOp; uniform vec3 uCentro; uniform vec3 uEscuro; uniform vec3 uMeio; uniform vec3 uClaro;
      varying vec3 vPos; varying vec3 vTan; varying vec2 vDat;
      float faixa(vec3 t, vec3 h, float n) { float c = dot(t, h); return pow(max(0.0, 1.0 - c * c), n * 0.5); }
      void main() {
        vec3 T = normalize(vTan);
        vec3 N = normalize(vPos - uCentro);
        vec3 V = normalize(cameraPosition - vPos);
        float tom = vDat.y;
        vec3 base = mix(uEscuro, uMeio, smoothstep(0.1, 0.8, tom));
        base = mix(base, uClaro, smoothstep(0.82, 1.0, tom));
        // raiz mais escura, pontas e meio um pouco mais claros
        base *= 0.82 + 0.3 * smoothstep(0.0, 0.5, vDat.x);
        vec3 principal = normalize(vec3(9.0, 25.0, 27.0));
        vec3 contra = normalize(vec3(5.0, 4.0, -8.0));
        float claro = clamp(dot(N, principal) * 0.65 + 0.45, 0.0, 1.0);
        float tl = dot(T, principal);
        vec3 cor = base * (0.34 + 1.25 * claro * sqrt(max(0.0, 1.0 - tl * tl)));
        vec3 H = normalize(principal + V);
        vec3 T1 = normalize(T + N * (0.04 + (tom - 0.5) * 0.22));
        vec3 T2 = normalize(T - N * (0.14 + (tom - 0.5) * 0.3));
        cor += vec3(0.95, 0.82, 0.7) * faixa(T1, H, 90.0) * 0.085 * claro;
        cor += uClaro * faixa(T2, H, 14.0) * 0.24 * claro;
        cor += uClaro * faixa(T, normalize(contra + V), 30.0) * 0.22;
        // fios de dentro recebem menos luz que os de fora
        cor *= 0.78 + 0.36 * tom;
        gl_FragColor = vec4(cor, uOp);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
