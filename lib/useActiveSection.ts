"use client";

import { useEffect, useState } from "react";
import { scrollRoot } from "./scroller";

/** Seção visível no container de scroll-snap (<main>). */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const root = scrollRoot("conteudo");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      // vale a seção que passa sob o cabeçalho: funciona também com seções bem mais altas que a tela
      { root, rootMargin: "-5% 0px -94% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return active;
}
