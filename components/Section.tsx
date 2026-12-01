import type { ReactNode } from "react";
import { Spotlight } from "./Spotlight";

const aurora = {
  white: ["bg-oliva/15", "bg-caramelo/10"],
  wine: ["bg-areia/20", "bg-vinho/35"],
  olive: ["bg-areia/15", "bg-salvia/25"],
  brown: ["bg-caramelo/40", "bg-areia/10"],
} as const;

const themes = {
  white: "bg-marfim text-vinho",
  wine: "bg-caramelo text-marfim",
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
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Monograma da marca como marca d'água */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme === "white" ? "/brand/monograma-bege.svg" : "/brand/monograma-claro.svg"}
          alt=""
          className={`absolute top-1/2 -right-[10%] h-[130%] max-w-none -translate-y-1/2 ${theme === "white" ? "opacity-70" : "opacity-[0.07]"}`}
        />
        <span className={`aurora-blob aurora-a -top-[18%] -left-[12%] h-[60vmin] w-[60vmin] ${aurora[theme][0]}`} />
        <span className={`aurora-blob aurora-b -right-[14%] -bottom-[20%] h-[70vmin] w-[70vmin] ${aurora[theme][1]}`} />
      </div>
      {art && <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">{art}</div>}
      <Spotlight color={theme === "white" ? "rgba(96,85,59,0.10)" : "rgba(218,212,201,0.13)"} />
      {theme !== "white" && <div aria-hidden className="grain pointer-events-none absolute inset-0" />}
      <div className="relative z-[1] mx-auto my-auto w-full max-w-6xl px-6 pt-[11vh] pb-[6vh] md:px-12">{children}</div>
      {footer}
    </section>
  );
}
