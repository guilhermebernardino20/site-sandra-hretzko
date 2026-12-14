"use client";

import { ArrowUpRight } from "lucide-react";
import type { PointerEvent, ReactNode } from "react";

const variants = {
  brown: "border border-vinho bg-vinho text-marfim hover:border-caramelo hover:bg-caramelo",
  wine: "border border-caramelo bg-caramelo text-marfim hover:border-oliva hover:bg-oliva",
  light: "border border-marfim bg-marfim text-vinho hover:bg-transparent hover:text-marfim",
  ghost: "border border-current text-inherit hover:border-vinho hover:bg-vinho hover:text-marfim",
} as const;

export function Button({
  href,
  children,
  variant = "brown",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  const external = href.startsWith("http");
  // Efeito magnético: o botão acompanha levemente o cursor (só com mouse; a suavidade vem do CSS)
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.translate = `${(e.clientX - (r.left + r.width / 2)) * 0.22}px ${(e.clientY - (r.top + r.height / 2)) * 0.3}px`;
  };
  const onLeave = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.translate = "";
  };

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`btn-shine group relative inline-flex items-center gap-3 overflow-hidden rounded-none px-8 py-4 text-[0.7rem] tracking-[0.22em] uppercase transition-[color,background-color,border-color,translate,scale] duration-500 ease-out active:scale-[0.97] fat-sm ${variants[variant]} ${className}`}
    >
      <span className="relative">{children}</span>
      <ArrowUpRight size={16} strokeWidth={1.75} className="relative transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}
