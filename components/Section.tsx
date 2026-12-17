import type { ReactNode } from "react";

const themes = {
  white: "bg-white text-vinho", // branco puro nos fundos claros
  sand: "bg-marfim text-vinho",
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
  compact = false,
  wide = false,
  topo = false,
}: {
  id: string;
  children: ReactNode;
  theme?: Theme;
  className?: string;
  footer?: ReactNode;
  /** Arte de fundo (flores da marca), atrás do conteúdo */
  art?: ReactNode;
  /** Celular: sem a folga de baixo para o botão do WhatsApp (seções que o escondem) */
  compact?: boolean;
  /** Computador: conteúdo um pouco mais largo */
  wide?: boolean;
  /** Celular: conteúdo encostado no alto da tela, em vez de centralizado */
  topo?: boolean;
}) {
  return (
    <section
      id={id}
      className={`relative flex min-h-screen min-h-dvh w-full snap-start flex-col overflow-hidden ${themes[theme]} ${className}`}
    >
      {art && <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">{art}</div>}
      <div className={`relative z-[1] mx-auto my-auto w-full max-w-6xl ${wide ? "lg:max-w-[80rem]" : ""} px-6 pt-[11vh] short:pb-[3vh] [@media(max-height:500px)]:pt-[5.75rem] md:px-12 md:pb-[6vh] ${compact ? "pb-4" : "pb-[max(6vh,4.25rem)]"} ${topo ? "max-md:mt-0 max-md:pt-[clamp(5.5rem,13dvh,7rem)]" : ""}`}>{children}</div>
      {footer}
    </section>
  );
}
