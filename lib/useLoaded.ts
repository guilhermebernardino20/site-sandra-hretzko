"use client";

import { useEffect, useState } from "react";

/** Fica verdadeiro quando a tela de carregamento termina (o <html> recebe data-loaded). */
export function useLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    // pode já ter terminado antes de este componente começar a escutar
    if (document.documentElement.dataset.loaded === "true") {
      setLoaded(true);
      return;
    }
    const on = () => setLoaded(true);
    window.addEventListener("loader:done", on);
    return () => window.removeEventListener("loader:done", on);
  }, []);
  return loaded;
}
