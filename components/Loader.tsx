"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { LOGO_CENTER_X, LOGO_VIEWBOX, PART_VIEWBOX, logoLeft, logoRight, logoSymbol, type Glyph } from "@/lib/logo";

const EASE = [0.76, 0, 0.24, 1] as const; // lenta nas pontas, rápida no meio
const SOFT = [0.22, 1, 0.36, 1] as const; // chegada suave
const MIN_MS = 4300; // tempo mínimo, para a animação respirar
const MAX_MS = 7000; // nunca prende o visitante, mesmo com rede lenta

type Part = "left" | "symbol" | "right";
/** Início e fim (no eixo x) de cada parte, para o reflexo de luz */
const PV = { left: [1138, 1344], symbol: [1386, 1454], right: [1512, 1736] } as const;

/** Uma letra: sai do centro (símbolo) e desliza até o seu lugar, as de dentro primeiro. */
function Letter({ g, rank, side, spread, rise, reduce, gid }: { g: Glyph; rank: number; side: -1 | 1; spread: boolean; rise: boolean; reduce: boolean | null; gid: string }) {
  const fromCenter = spread ? (LOGO_CENTER_X - g.x) * 0.22 : 0;
  return (
    <g transform={`matrix(1,0,0,-1,${g.x},${g.y})`}>
      <motion.path
        d={g.d}
        fill={`url(#${gid})`}
        initial={{ opacity: 0, x: reduce ? 0 : fromCenter, y: rise && !reduce ? -10 * side : 0 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{
          delay: reduce ? 0 : 1.15 + rank * 0.09,
          opacity: { duration: 1.1, ease: "easeOut", delay: reduce ? 0 : 1.4 + rank * 0.09 },
          x: { duration: 1.5, ease: SOFT, delay: reduce ? 0 : 1.15 + rank * 0.09 },
          y: { duration: 1.2, ease: SOFT, delay: reduce ? 0 : 1.15 + rank * 0.09 },
        }}
      />
    </g>
  );
}

/** Símbolo dos dois S: o traço se desenha, depois se preenche e passa a respirar devagar. */
function Symbol({ reduce, gid }: { reduce: boolean | null; gid: string }) {
  return (
    <g transform={`matrix(1,0,0,-1,${logoSymbol.x},${logoSymbol.y})`}>
      <motion.path
        d={logoSymbol.d}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.5}
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 1 }}
        animate={{ pathLength: 1, opacity: reduce ? 0 : [1, 1, 0] }}
        transition={{ pathLength: { delay: 0.2, duration: 1.7, ease: EASE }, opacity: { delay: 0.2, duration: 2.6, times: [0, 0.65, 1] } }}
      />
      <motion.path
        d={logoSymbol.d}
        fill={`url(#${gid})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0 : 1.2, duration: 1, ease: "easeOut" }}
      />
    </g>
  );
}

/** Peças do logotipo; as mesmas servem para a linha única (desktop) e para a versão empilhada (celular). */
function Pieces({ parts, spread, reduce, gid }: { parts: Part[]; spread: boolean; reduce: boolean | null; gid: string }) {
  const leftRanks = [...logoLeft].map((_, i) => logoLeft.length - 1 - i); // "A" final (mais perto do símbolo) entra primeiro
  return (
    <>
      {parts.includes("symbol") && <Symbol reduce={reduce} gid={gid} />}
      {parts.includes("left") && logoLeft.map((g, i) => <Letter key={`l${i}`} g={g} rank={leftRanks[i]} side={-1} spread={spread} rise={!spread} reduce={reduce} gid={gid} />)}
      {parts.includes("right") && logoRight.map((g, i) => <Letter key={`r${i}`} g={g} rank={i} side={1} spread={spread} rise={!spread} reduce={reduce} gid={gid} />)}
    </>
  );
}

/** Gradiente com um reflexo de luz que atravessa o logotipo depois de pronto. */
function Shine({ id, reduce, x0, x1 }: { id: string; reduce: boolean | null; x0: number; x1: number }) {
  const w = x1 - x0;
  return (
    <defs>
      <motion.linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        y1={0}
        y2={0}
        initial={{ x1: x0 - w, x2: x0 }}
        animate={reduce ? { x1: x0 - w, x2: x0 } : { x1: [x0 - w * 0.6, x1 + w * 0.2], x2: [x0 + w * 0.1, x1 + w * 0.9] }}
        transition={{ delay: 3, duration: 2.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.6 }}
      >
        <stop offset="0" stopColor="#58272C" />
        <stop offset="0.5" stopColor="#9A6B3E" />
        <stop offset="1" stopColor="#58272C" />
      </motion.linearGradient>
    </defs>
  );
}

/**
 * Tela de carregamento da home. O símbolo dos dois S se desenha no centro, em vinho sobre marfim, e,
 * dele, as palavras SANDRA e HRETZKO se abrem para os lados. Ao terminar,
 * a tela se abre ao meio e revela o site. Mínimo 4,3 s, máximo 7 s; o progresso
 * acompanha as fontes e a página de verdade.
 */
export function Loader() {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const [phase, setPhase] = useState<"loading" | "exit" | "done">("loading");
  const progress = useMotionValue(0);
  const counter = useRef<HTMLSpanElement>(null);
  const barScale = useTransform(progress, (v) => v / 100);

  useMotionValueEvent(progress, "change", (v) => {
    if (counter.current) counter.current.textContent = String(Math.round(v)).padStart(2, "0");
  });

  useEffect(() => {
    // já viu nesta sessão: não mostra de novo (o CSS já a escondeu antes da pintura)
    if (document.documentElement.dataset.seen) {
      // espera um instante para o Header e o Hero já estarem escutando o aviso
      const t = setTimeout(() => {
        document.documentElement.dataset.loaded = "true";
        window.dispatchEvent(new Event("loader:done"));
        setPhase("done");
      }, 60);
      return () => clearTimeout(t);
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    const minWait = new Promise<void>((r) => timers.push(setTimeout(r, reduce ? 700 : MIN_MS)));
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const loaded = new Promise<void>((r) => {
      if (document.readyState === "complete") r();
      else window.addEventListener("load", () => r(), { once: true });
    });
    const cap = new Promise<void>((r) => timers.push(setTimeout(r, MAX_MS)));

    // sobe até 92% sozinho; o resto só chega quando tudo estiver pronto
    const toCap = animate(progress, 92, { duration: reduce ? 0.5 : 2.9, ease: [0.45, 0.1, 0.4, 1] });
    let alive = true;
    Promise.race([Promise.all([minWait, fonts, loaded]), cap]).then(() => {
      if (!alive) return;
      animate(progress, 100, { duration: 0.5, ease: "easeOut" }).then(() => alive && setPhase("exit"));
    });
    return () => {
      alive = false;
      toCap.stop();
      timers.forEach(clearTimeout);
    };
  }, [progress, reduce]);

  // saída: o site começa a animar quando a tela já está se abrindo
  useEffect(() => {
    if (phase !== "exit") return;
    const t1 = setTimeout(() => {
      document.documentElement.dataset.loaded = "true";
      window.dispatchEvent(new Event("loader:done"));
      try {
        sessionStorage.setItem("sandra-loader", "1");
      } catch {
        /* navegação privada: segue sem lembrar */
      }
    }, reduce ? 0 : 500);
    const t2 = setTimeout(() => setPhase("done"), reduce ? 400 : 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, reduce]);

  if (phase === "done") return null;
  const out = phase === "exit";
  const half = { duration: reduce ? 0.35 : 1.1, ease: EASE, delay: out && !reduce ? 0.45 : 0 };
  const L = LOGO_VIEWBOX;

  return (
    <div id="loader" role="status" aria-live="polite" aria-label="Carregando o site da Dra. Sandra Hretzko" className="fixed inset-0 z-[200] overflow-hidden text-vinho">
      <noscript>
        <style>{`#loader{display:none}`}</style>
      </noscript>
      <style>{`html[data-seen] #loader{display:none}`}</style>

      {/* Duas metades que se abrem ao final */}
      <motion.div aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-marfim" animate={{ y: out ? "-101%" : "0%" }} transition={half} />
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-marfim" animate={{ y: out ? "101%" : "0%" }} transition={half} />

      {/* Luz suave que respira */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "radial-gradient(50% 42% at 50% 50%, rgba(255,255,255,0.75), transparent 72%), radial-gradient(120% 100% at 50% 50%, transparent 55%, rgba(218,212,201,0.45))" }}
        animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
      />

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-6"
        animate={out ? { opacity: 0, scale: reduce ? 1 : 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: out ? 0.5 : 0, ease: "easeIn" }}
      >
        {/* Desktop e tablet: SANDRA  símbolo  HRETZKO numa linha só */}
        <svg viewBox={`${L.x} ${L.y} ${L.w} ${L.h}`} role="img" aria-label="Sandra Hretzko" className="hidden h-auto w-[min(86vw,58rem)] overflow-visible sm:block">
          <Shine id={`${uid}-d`} reduce={reduce} x0={L.x} x1={L.x + L.w} />
          <Pieces parts={["left", "symbol", "right"]} spread reduce={reduce} gid={`${uid}-d`} />
        </svg>

        {/* Celular: empilhado, para as letras continuarem grandes */}
        <div className="flex flex-col items-center gap-[3.5vh] sm:hidden" role="img" aria-label="Sandra Hretzko">
          {(["left", "symbol", "right"] as const).map((p) => (
            <motion.svg
              key={p}
              viewBox={PART_VIEWBOX[p]}
              aria-hidden
              className={`h-auto overflow-visible ${p === "symbol" ? "w-[26vw]" : "w-[62vw]"}`}
              initial={{ y: p === "left" && !reduce ? 24 : p === "right" && !reduce ? -24 : 0 }}
              animate={{ y: 0 }}
              transition={{ delay: reduce ? 0 : 1.15, duration: 1.6, ease: SOFT }}
            >
              <Shine id={`${uid}-${p}`} reduce={reduce} x0={PV[p][0]} x1={PV[p][1]} />
              <Pieces parts={[p]} spread={false} reduce={reduce} gid={`${uid}-${p}`} />
            </motion.svg>
          ))}
        </div>

        {/* Progresso discreto: filete curto e número */}
        <motion.div
          aria-hidden
          className="mt-[7vh] flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: out ? 0 : 1 }}
          transition={{ delay: out || reduce ? 0 : 1.6, duration: out ? 0.3 : 1.2 }}
        >
          <div className="h-px w-[min(44vw,12rem)] bg-vinho/15">
            <motion.div className="h-full origin-left bg-vinho" style={{ scaleX: barScale }} />
          </div>
          <span className="font-display text-[0.95rem] leading-none tracking-[0.25em] tabular-nums opacity-80">
            <span ref={counter}>00</span>
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
