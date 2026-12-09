"use client";

import { useEffect, useState, type RefObject } from "react";

let webglOk: boolean | undefined;
function hasWebGL() {
  if (webglOk === undefined) {
    try {
      const c = document.createElement("canvas");
      webglOk = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglOk = false;
    }
  }
  return webglOk;
}

// aparelho modesto (pouca memória ou poucos núcleos): o 3D pesaria na rolagem; fica a foto
function lowEnd() {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.deviceMemory !== undefined && n.deviceMemory < 4) || (n.hardwareConcurrency !== undefined && n.hardwareConcurrency < 4);
}

/**
 * Decide se a anatomia 3D entra: com WebGL, sem economia de dados, em aparelho capaz e com espaço na tela.
 * O código e os modelos só carregam quando o cartão chega perto da tela; fora dela o canvas pausa.
 */
export function useAnatomy(ref: RefObject<HTMLElement | null>) {
  const [ok, setOk] = useState(false);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    // celular deitado (curto e estreito): não há espaço para o palco 3D, fica a ilustração fixa
    const cramped = matchMedia("(max-width: 767px) and (max-height: 620px)");
    const rm = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const update = () => {
      setOk(!cramped.matches && !saveData && !lowEnd() && hasWebGL());
      setReduced(rm.matches);
    };
    update();
    cramped.addEventListener("change", update);
    rm.addEventListener("change", update);
    return () => {
      cramped.removeEventListener("change", update);
      rm.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !ok) return;
    // a página rola dentro de #conteudo: é ele a raiz para a margem de pré-carga funcionar
    const root = document.getElementById("conteudo");
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { root, rootMargin: "120% 0px" });
    const vis = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { root, threshold: 0.01 });
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, [ref, ok]);

  return { enabled: ok && near, inView, reduced };
}
