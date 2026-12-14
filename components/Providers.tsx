"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

// o motor de animação chega num arquivo à parte, depois da primeira tela;
// a versão maior (com animação de layout) só é usada pelo sublinhado do menu em telas largas
const features = () =>
  (window.matchMedia("(min-width: 1280px)").matches ? import("@/lib/motionLayout") : import("@/lib/motionBasic")).then((f) => f.default);

/** Respeita "reduzir movimento" do sistema em todas as animações. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
