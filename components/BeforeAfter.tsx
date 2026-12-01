"use client";

import Image from "next/image";
import { animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import type { Case } from "@/lib/cases";
import { PART_VIEWBOX, logoSymbol } from "@/lib/logo";

/** Comparador de antes e depois com divisor arrastável (mouse, toque e teclado). */
export function BeforeAfter({ data, className = "" }: { data: Case; className?: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.6 });
  const touched = useRef(false);

  // Ao aparecer, o divisor passeia sozinho uma vez para mostrar que dá para arrastar
  useEffect(() => {
    if (!seen) return;
    const a = animate(50, [50, 24, 76, 50], { duration: 3.6, delay: 0.6, ease: "easeInOut", onUpdate: (v) => !touched.current && setPos(v) });
    return () => a.stop();
  }, [seen]);

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const real = !data.placeholder && data.before && data.after;

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={`Comparar antes e depois: ${data.procedure}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => {
        touched.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => e.buttons > 0 && move(e.clientX)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
        if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
      }}
      className={`relative cursor-ew-resize touch-pan-y overflow-hidden rounded-sm bg-areia select-none ${className}`}
    >
      {/* DEPOIS (fundo) */}
      <Side label="Depois" src={real ? data.after : undefined} tone="after" />
      {/* ANTES (recortado pelo divisor) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Side label="Antes" src={real ? data.before : undefined} tone="before" />
      </div>
      {/* divisor */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-marfim shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-vinho/15 bg-marfim text-caramelo shadow-[0_8px_24px_-8px_rgba(88,39,44,0.45)]">
          <ChevronsLeftRight size={16} strokeWidth={1.5} />
        </span>
      </div>
      {data.placeholder && (
        <span className="eyebrow absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap !text-[0.5rem] text-vinho/60">Casos reais em breve</span>
      )}
    </div>
  );
}

function Side({ label, src, tone }: { label: string; src?: string; tone: "before" | "after" }) {
  return (
    <div className={`absolute inset-0 ${tone === "before" ? "bg-areia" : "bg-marfim"}`}>
      {src ? (
        <Image src={src} alt={label} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" draggable={false} />
      ) : (
        /* Espaço reservado elegante até entrarem os casos reais: o símbolo da marca, sem rostos */
        <div aria-hidden className="absolute inset-0 flex items-center justify-center" style={{ background: tone === "before" ? "radial-gradient(70% 60% at 50% 45%, rgba(255,255,255,0.35), transparent 70%)" : "radial-gradient(70% 60% at 50% 45%, rgba(131,92,53,0.16), transparent 70%)" }}>
          <svg viewBox={PART_VIEWBOX.symbol} className="h-[34%] w-auto">
            <g transform={`matrix(1,0,0,-1,${logoSymbol.x},${logoSymbol.y})`}>
              <path d={logoSymbol.d} fill="none" stroke="currentColor" strokeWidth={0.6} className={tone === "before" ? "text-vinho/35" : "text-caramelo/60"} />
            </g>
          </svg>
        </div>
      )}
      <span className={`eyebrow absolute bottom-4 ${tone === "before" ? "left-4" : "right-4"} !text-[0.56rem] ${src ? "text-marfim [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]" : "text-vinho/70"}`}>{label}</span>
    </div>
  );
}
