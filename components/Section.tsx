import type { ReactNode } from "react";
import { sectionList } from "@/lib/sections";

const themes = {
  white: "bg-white text-vinho", // branco puro nos fundos claros
  sand: "bg-areia/60 text-vinho",
  wine: "bg-vinho text-marfim",
  olive: "bg-oliva text-marfim",
  brown: "bg-vinho text-marfim",
} as const;

export type Theme = keyof typeof themes;

/** Uma "tela": ocupa 100vh, encaixa no snap e centraliza o conteúdo. */
export function Section({
  id,
  children,
  theme = "white",
  className = "",
  footer,
  art,
}: {
  id: string;
  children: ReactNode;
  theme?: Theme;
  className?: string;
  footer?: ReactNode;
  /** Arte de fundo (flores da marca), atrás do conteúdo */
  art?: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`relative flex min-h-screen min-h-dvh w-full snap-start flex-col overflow-hidden ${themes[theme]} ${className}`}
    >
      {art && <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">{art}</div>}
      {/* Numeração editorial: posição e nome da seção */}
      {(() => {
        const k = sectionList.findIndex((x) => x.id === id);
        if (k < 0) return null;
        return (
          <p aria-hidden className="pointer-events-none absolute bottom-[2.6vh] left-10 z-[1] hidden items-center gap-3 text-[0.6rem] tracking-[0.3em] uppercase opacity-60 md:flex" style={{ textAlign: "left" }}>
            <span className="tabular-nums">{String(k + 1).padStart(2, "0")}</span>
            <span className="h-px w-8 bg-current opacity-60" />
            <span>{sectionList[k].label}</span>
          </p>
        );
      })()}
      <div className="relative z-[1] mx-auto my-auto w-full max-w-6xl px-6 pt-[11vh] pb-[6vh] short:pb-[3vh] md:px-12">{children}</div>
      {footer}
    </section>
  );
}
