"use client";

import { useEffect, useState, type RefObject } from "react";
import { scrollRoot, scrollTarget } from "@/lib/scroller";

let webglOk: boolean | undefined;
function hasWebGL() {
  if (webglOk === undefined) {
    try {
      const c = document.createElement("canvas");
      webglOk = !!c.getContext("webgl2"); // o three.js atual só desenha em WebGL 2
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
 * O código e os modelos só carregam quando o cartão chega perto da tela (no celular, só quando a pessoa
 * chega nele, com a ilustração fixa no lugar até lá); fora da tela o canvas pausa.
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
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    // "3g" não desliga: basta um Wi-Fi com latência alta para o navegador dizer isso, e a imagem segura enquanto o 3D chega
    const slow = net?.saveData || /2g/.test(net?.effectiveType ?? "");
    const update = () => {
      setOk(!cramped.matches && !slow && !lowEnd() && hasWebGL());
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
    const root = scrollRoot("conteudo");
    const target = scrollTarget("conteudo");
    // montar o 3D ocupa o processador por um instante: espera a rolagem parar para não engasgar o gesto
    let timer = 0;
    let idle = 0;
    const cancel = () => {
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      target?.removeEventListener("scroll", arm);
    };
    const go = () => {
      cancel();
      setNear(true);
    };
    function arm() {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.requestIdleCallback) idle = window.requestIdleCallback(go, { timeout: 800 });
        else go();
      }, 250);
    }
    const pre = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return cancel();
        target?.addEventListener("scroll", arm, { passive: true });
        arm();
      },
      // celular: quem não chega aos procedimentos não baixa o 3D (são quase 2 MB)
      { root, rootMargin: matchMedia("(max-width: 767px)").matches ? "-10% 0px" : "120% 0px" },
    );
    const vis = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { root, threshold: 0.01 });
    pre.observe(el);
    vis.observe(el);
    return () => {
      cancel();
      pre.disconnect();
      vis.disconnect();
    };
  }, [ref, ok]);

  return { capable: ok, enabled: ok && near, inView, reduced };
}
