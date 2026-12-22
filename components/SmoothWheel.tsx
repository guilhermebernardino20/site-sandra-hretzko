"use client";

import { useEffect } from "react";
import { docScroll } from "@/lib/scroller";

const GESTURE_GAP = 180; // ms sem eventos: começa um novo gesto
const QUIET = 160; // depois de chegar, a roda precisa parar este tempo para valer de novo
const DURATION = 800; // tempo da passagem entre seções (ms); maior = mais lenta

/**
 * Roda do mouse (fio ou Bluetooth): cada giro leva até a seção seguinte, num deslizamento lento
 * e macio, como o encaixe do trackpad. Um giro longo continua valendo uma seção só.
 * Trackpad e toque seguem com a rolagem nativa.
 */
export function SmoothWheel() {
  useEffect(() => {
    const main = document.getElementById("conteudo");
    // no modo doc-scroll (navegadores do iPhone fora o Safari) não há roda de mouse: rolagem nativa
    if (!main || docScroll()) return;

    let mouse = false;
    let last = 0;
    let raf = 0;
    let waiting = false; // ainda é o mesmo giro que já moveu a página
    let arrived = 0;
    let target = 0; // para onde a passagem em curso vai

    // devolve a rolagem ao navegador (o encaixe nativo volta a valer)
    const release = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      main.style.scrollSnapType = "";
      main.style.scrollBehavior = "";
    };

    const glide = (to: number) => {
      cancelAnimationFrame(raf);
      target = to;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        main.scrollTo({ top: to, behavior: "instant" });
        arrived = performance.now();
        return;
      }
      const from = main.scrollTop;
      const start = performance.now();
      main.style.scrollSnapType = "none";
      main.style.scrollBehavior = "auto";
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / DURATION));
        const eased = -(Math.cos(Math.PI * t) - 1) / 2; // responde logo e freia suave
        main.scrollTop = from + (to - from) * eased;
        if (t < 1) raf = requestAnimationFrame(tick);
        else {
          arrived = performance.now();
          release();
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const destination = (dir: number) => {
      const base = main.getBoundingClientRect().top - main.scrollTop;
      const boxes = Array.from(main.querySelectorAll<HTMLElement>(":scope > section"), (s) => {
        const r = s.getBoundingClientRect();
        return { top: r.top - base, bottom: r.bottom - base };
      });
      // um novo giro durante a passagem conta a partir do destino dela
      const y = raf ? target : main.scrollTop;
      const vh = main.clientHeight;
      let k = 0;
      boxes.forEach((b, i) => {
        if (b.top <= y + 4) k = i;
      });
      const cur = boxes[k];
      if (!cur) return;
      if (dir > 0) {
        // seção mais alta que a tela: primeiro mostra o resto dela
        if (cur.bottom - (y + vh) > 8) return Math.min(y + vh * 0.8, cur.bottom - vh);
        return boxes[k + 1]?.top;
      }
      if (y - cur.top > 8) return Math.max(y - vh * 0.8, cur.top);
      const prev = boxes[k - 1];
      return prev && Math.max(prev.top, prev.bottom - vh);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const now = performance.now();
      const gap = now - last;
      last = now;
      const size = Math.abs(e.deltaY);
      // a roda começa com um passo inteiro e reto; o trackpad começa miúdo e manda um evento por quadro
      if (gap > GESTURE_GAP) mouse = e.deltaMode !== 0 || (e.deltaX === 0 && size >= 10);
      else if (mouse && gap < 25 && size < 10) mouse = false;
      if (!mouse) {
        if (raf) release();
        waiting = false;
        return;
      }

      e.preventDefault();
      // o mesmo giro (ou a roda solta, que continua girando) não conta duas vezes
      if (waiting && gap < QUIET) return;
      const to = destination(Math.sign(e.deltaY));
      if (to === undefined) return;
      waiting = true;
      glide(to);
    };

    main.addEventListener("wheel", onWheel, { passive: false });
    // clique, toque ou teclado assumem a rolagem
    window.addEventListener("pointerdown", release);
    window.addEventListener("keydown", release);
    main.addEventListener("touchstart", release, { passive: true });
    return () => {
      release();
      main.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", release);
      window.removeEventListener("keydown", release);
      main.removeEventListener("touchstart", release);
    };
  }, []);

  return null;
}
