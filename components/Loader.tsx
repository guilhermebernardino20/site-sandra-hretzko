"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LOGO_CENTER_X, LOGO_VIEWBOX, PART_VIEWBOX, logoLeft, logoRight, logoSymbol, type Glyph } from "@/lib/logo";
import { tween } from "@/lib/tween";

const MIN_MS = 3600; // tempo mínimo, para a animação respirar
const MAX_MS = 7000; // nunca prende o visitante, mesmo com rede lenta
const MOBILE = "(max-width: 767px)"; // no celular a saída é toda em CSS (ver .ld-root em globals.css)

/** Avisa o resto do site que a abertura terminou. */
function announce() {
  document.documentElement.dataset.loaded = "true";
  window.dispatchEvent(new Event("loader:done"));
}

type Part = "left" | "symbol" | "right";
const vars = (v: Record<string, string>) => v as CSSProperties;
const flip = (g: Glyph) => `matrix(1,0,0,-1,${g.x},${g.y})`;
const vbWidth = (vb: string) => Number(vb.split(" ")[2]);
const aspect = (vb: string) => {
  const [, , w, h] = vb.split(" ").map(Number);
  return { aspectRatio: `${w} / ${h}` } as CSSProperties;
};

/**
 * Cada letra é um <svg> próprio, sobreposto aos outros, e vira uma camada da GPU.
 * Todo o movimento é CSS em transform e opacity (ver .ld-* em globals.css): roda no
 * compositor, sem passar pelo JavaScript, e continua fluido mesmo enquanto o site hidrata.
 */
function Layer({ vb, children, style, className = "" }: { vb: string; children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden viewBox={vb} className={`absolute inset-0 h-full w-full overflow-visible ${className}`} style={style}>
      {children}
    </svg>
  );
}

/** Símbolo dos dois S: o traço se desenha e depois se preenche. */
function SymbolLayer({ vb }: { vb: string }) {
  return (
    <Layer vb={vb}>
      <g transform={flip(logoSymbol)}>
        <path d={logoSymbol.d} pathLength={1} className="ld-stroke" />
        <path d={logoSymbol.d} fill="currentColor" className="ld-fill" />
      </g>
    </Layer>
  );
}

/** Uma letra: desliza do símbolo até o seu lugar (desktop) ou sobe (celular). */
function LetterLayer({ g, vb, rank, spread, side }: { g: Glyph; vb: string; rank: number; spread: boolean; side: -1 | 1 }) {
  // deslocamento inicial em % da largura da própria camada: sai do centro, as letras de dentro primeiro
  const from = spread ? `${(((LOGO_CENTER_X - g.x) * 0.22) / vbWidth(vb)) * 100}%` : "0%";
  const rise = spread ? "0%" : `${40 * side}%`;
  return (
    <Layer vb={vb} className="ld-letter" style={vars({ "--from": from, "--rise": rise, "--d": `${1.15 + rank * 0.09}s`, "--d2": `${1.35 + rank * 0.09}s` })}>
      <g transform={flip(g)}>
        <path d={g.d} fill="currentColor" />
      </g>
    </Layer>
  );
}

function Pieces({ parts, vb, spread }: { parts: Part[]; vb: string; spread: boolean }) {
  const leftRank = (i: number) => logoLeft.length - 1 - i; // "A" final (mais perto do símbolo) entra primeiro
  return (
    <>
      {parts.includes("symbol") && <SymbolLayer vb={vb} />}
      {parts.includes("left") && logoLeft.map((g, i) => <LetterLayer key={`l${i}`} g={g} vb={vb} rank={leftRank(i)} spread={spread} side={-1} />)}
      {parts.includes("right") && logoRight.map((g, i) => <LetterLayer key={`r${i}`} g={g} vb={vb} rank={i} spread={spread} side={1} />)}
    </>
  );
}

/**
 * Tela de carregamento da home. O símbolo dos dois S se desenha no centro e,
 * dele, as palavras SANDRA e HRETZKO se abrem para os lados. Ao terminar,
 * o logotipo voa até a navbar e o fundo se dissolve no do site. Aparece em toda visita: mínimo 3,6 s, máximo 7 s;
 * o progresso acompanha as fontes e a página de verdade.
 *
 * Desempenho: o movimento é todo CSS (compositor). O JavaScript só atualiza o número,
 * a barra de progresso e decide a hora de sair.
 */
export function Loader() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"loading" | "exit" | "done">("loading");
  const progress = useRef(0);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  // celular: espera a animação de saída do CSS acabar (se já acabou, segue na hora) e remove a tela
  useEffect(() => {
    if (!window.matchMedia(MOBILE).matches) return;
    let alive = true;
    const finish = () => {
      if (!alive) return;
      announce();
      setPhase("done");
    };
    const out = root.current?.getAnimations().find((a) => (a as CSSAnimation).animationName === "ld-out");
    if (out) out.finished.then(finish, finish);
    else finish();
    return () => {
      alive = false;
    };
  }, []);

  // computador e tablet: o progresso acompanha as fontes e a página
  useEffect(() => {
    if (window.matchMedia(MOBILE).matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const minWait = new Promise<void>((r) => timers.push(setTimeout(r, reduce ? 700 : MIN_MS)));
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const loaded = new Promise<void>((r) => {
      if (document.readyState === "complete") r();
      else window.addEventListener("load", () => r(), { once: true });
    });
    const cap = new Promise<void>((r) => timers.push(setTimeout(r, MAX_MS)));

    const show = (v: number) => {
      progress.current = v;
      if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`;
      if (counter.current) counter.current.textContent = String(Math.round(v)).padStart(2, "0");
    };
    // sobe até 92% sozinho; o resto só chega quando tudo estiver pronto
    let stop = tween(progress.current, 92, reduce ? 500 : 2900, show);
    let alive = true;
    Promise.race([Promise.all([minWait, fonts, loaded]), cap]).then(() => {
      if (!alive) return;
      stop();
      stop = tween(progress.current, 100, 500, show, () => setPhase("exit"));
    });
    return () => {
      alive = false;
      stop();
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  // saída: o logotipo voa até a navbar enquanto a tela se abre; o site começa a animar no meio do voo
  useEffect(() => {
    if (phase !== "exit") return;
    const html = document.documentElement;
    let flies = false;

    // desktop e tablet: FLIP do logotipo até o logotipo da navbar (só transform, na GPU)
    const el = logo.current;
    const target = document.getElementById("nav-logo");
    if (el && target && !reduce && window.matchMedia("(min-width: 640px)").matches) {
      const a = el.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      if (a.width > 0 && b.width > 0) {
        const dx = b.left + b.width / 2 - (a.left + a.width / 2);
        const dy = b.top + b.height / 2 - (a.top + a.height / 2);
        el.style.transition = "transform 1.2s cubic-bezier(0.65, 0, 0.2, 1)";
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${b.width / a.width})`;
        root.current?.setAttribute("data-flight", "true");
        flies = true;
      }
    }

    const t1 = setTimeout(announce, reduce ? 0 : 150);
    // o logotipo da navbar aparece no instante em que o voo termina (sem fade, sem piscar)
    const t2 = setTimeout(() => {
      html.dataset.logoLanded = "true";
      setPhase("done");
      setTimeout(() => delete html.dataset.logoLanded, 150);
    }, reduce ? 400 : flies ? 1450 : 1700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, reduce]);

  if (phase === "done") return null;
  const L = LOGO_VIEWBOX;
  const wide = `${L.x} ${L.y} ${L.w} ${L.h}`;

  return (
    <div id="loader" ref={root} data-phase={phase} role="status" aria-live="polite" aria-label="Carregando o site da Dra. Sandra Hretzko" className="ld-root fixed inset-0 z-[200] overflow-hidden text-vinho">
      <noscript>
        <style>{`#loader{display:none}.entra,.entra-linha,.entra-foto,.entra-topo{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      {/* Fundo igual ao do site: ao final só se dissolve, sem recorte, para tudo parecer um bloco só */}
      <div aria-hidden className="ld-bg absolute inset-0 bg-white" />

      {/* Luz suave que respira */}
      <div aria-hidden className="ld-glow absolute inset-0" />

      <div className="ld-content absolute inset-0 flex flex-col items-center justify-center px-6">
        {/* Desktop e tablet: SANDRA  símbolo  HRETZKO numa linha só */}
        <div ref={logo} role="img" aria-label="Sandra Hretzko" className="relative hidden w-[min(86vw,58rem)] sm:block" style={aspect(wide)}>
          <Pieces parts={["left", "symbol", "right"]} vb={wide} spread />
          <span aria-hidden className="ld-shine" />
        </div>

        {/* Celular: empilhado, para as letras continuarem grandes */}
        <div className="flex flex-col items-center gap-[3.5vh] sm:hidden" role="img" aria-label="Sandra Hretzko">
          {(["left", "symbol", "right"] as const).map((p) => (
            <div key={p} className={`relative ${p === "symbol" ? "w-[26vw]" : "w-[62vw]"}`} style={aspect(PART_VIEWBOX[p])}>
              <Pieces parts={[p]} vb={PART_VIEWBOX[p]} spread={false} />
            </div>
          ))}
        </div>

        {/* Progresso discreto: filete curto e número */}
        <div aria-hidden className="ld-meter mt-[7vh] flex flex-col items-center gap-3">
          <div className="h-px w-[min(44vw,12rem)] bg-vinho/15">
            <div ref={bar} className="h-full origin-left bg-vinho will-change-transform [transform:scaleX(0)]" />
          </div>
          <span className="font-display text-[0.95rem] leading-none tracking-[0.25em] tabular-nums opacity-80">
            <span ref={counter}>00</span>
          </span>
        </div>
      </div>
    </div>
  );
}
