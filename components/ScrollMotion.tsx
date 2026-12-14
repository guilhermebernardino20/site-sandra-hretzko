"use client";

import { useEffect } from "react";

/** Efeitos ligados à rolagem (GSAP, em scrollEffects.ts): só em tablet e computador; no celular o código nem é baixado. */
export function ScrollMotion() {
  useEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    let stop: (() => void) | undefined;
    let alive = true;
    import("./scrollEffects").then((m) => {
      if (alive) stop = m.startScrollEffects();
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, []);
  return null;
}
