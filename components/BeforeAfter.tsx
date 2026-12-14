"use client";

import Image from "next/image";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import type { Case } from "@/lib/cases";
import { tween } from "@/lib/tween";

/** Comparador de antes e depois com divisor arrastável (mouse, toque e teclado). */
export function BeforeAfter({ data, className = "" }: { data: Case; className?: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.6 });
  const touched = useRef(false);
  // no toque, só arrasta quando o gesto é de lado; deslizar para cima ou para baixo continua rolando a página
  const start = useRef<{ x: number; y: number; on: boolean } | null>(null);

  // Ao aparecer, o divisor passeia sozinho uma vez para mostrar que dá para arrastar
  useEffect(() => {
    if (!seen) return;
    const path = [50, 24, 76, 50];
    let stop = () => {};
    const step = (k: number) => {
      if (k >= path.length - 1) return;
      stop = tween(path[k], path[k + 1], 1200, (v) => !touched.current && setPos(v), () => step(k + 1));
    };
    const wait = setTimeout(() => step(0), 600);
    return () => {
      clearTimeout(wait);
      stop();
    };
  }, [seen]);

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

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
        e.currentTarget.setPointerCapture(e.pointerId);
        const touch = e.pointerType === "touch";
        start.current = { x: e.clientX, y: e.clientY, on: !touch };
        if (touch) return;
        touched.current = true;
        move(e.clientX);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || e.buttons === 0) return;
        if (!s.on) {
          const dx = Math.abs(e.clientX - s.x);
          if (dx < 6 || dx < Math.abs(e.clientY - s.y)) return;
          s.on = true;
          touched.current = true;
        }
        move(e.clientX);
      }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        // toque curto, sem arrastar: leva o divisor até o dedo
        if (s && !s.on && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) {
          touched.current = true;
          move(e.clientX);
        }
      }}
      onPointerCancel={() => (start.current = null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
        if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
      }}
      className={`relative aspect-[3/2] baixo:aspect-[16/9] cursor-ew-resize touch-pan-y overflow-hidden rounded-sm bg-areia select-none ${className}`}
    >
      {/* DEPOIS (fundo) */}
      <Side label="Depois" src={data.after} alt={`Depois: ${data.procedure}`} side="right-4" />
      {/* ANTES (recortado pelo divisor) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Side label="Antes" src={data.before} alt={`Antes: ${data.procedure}`} side="left-4" />
      </div>
      {/* divisor */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-marfim shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-vinho/15 bg-marfim text-caramelo shadow-[0_8px_24px_-8px_rgba(88,39,44,0.45)]">
          <ChevronsLeftRight size={16} strokeWidth={1.5} />
        </span>
      </div>
    </div>
  );
}

function Side({ label, src, alt, side }: { label: string; src: string; alt: string; side: string }) {
  return (
    <div className="absolute inset-0 bg-areia">
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 90vw" className="object-cover" draggable={false} />
      <span className={`eyebrow absolute bottom-3 ${side} rounded-sm bg-vinho/70 px-2 py-1 !text-[0.56rem] text-marfim backdrop-blur-sm`}>{label}</span>
    </div>
  );
}
