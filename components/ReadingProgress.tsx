"use client";

import { useEffect, useState } from "react";
import { scrollMetrics, scrollTarget } from "@/lib/scroller";

/** Barra de progresso de leitura (o scroll acontece em #blog-scroll). */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    // no modo doc-scroll (lib/scroller.ts) quem rola é a janela
    const el = scrollTarget("blog-scroll");
    if (!el) return;
    const on = () => {
      const m = scrollMetrics("blog-scroll");
      if (m) setP(m.top / m.max);
    };
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
      <div className="h-full origin-left bg-caramelo" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}
