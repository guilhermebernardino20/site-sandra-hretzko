"use client";

import { useEffect } from "react";

const GESTURE_GAP = 180; // ms sem eventos: começa um novo gesto
const MIN_STEP = 110; // um clique curto da roda anda pelo menos isto (px)
const GAIN = 1.8;
const EASE = 130; // constante de tempo do deslizamento (ms); maior = mais macio
const SETTLE_AFTER = 260; // parou de girar: completa a chegada se a próxima seção já está perto
const SETTLE_ZONE = 0.22; // "perto" = a menos desta fração da tela

/**
 * Rolagem fluida com a roda do mouse (fio ou Bluetooth).
 *
 * A roda manda passos curtos e espaçados; com o scroll-snap obrigatório, cada passo fazia a tela
 * pular uma seção inteira, como quem passa fotos. Aqui os passos viram um deslizamento contínuo,
 * com o snap desligado enquanto o mouse está em uso. Trackpad e toque seguem nativos.
 */
export function SmoothWheel() {
  useEffect(() => {
    const main = document.getElementById("conteudo");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouse = false;
    let last = 0;
    let target = 0;
    let pos = 0;
    let dir = 1;
    let raf = 0;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      raf = 0;
      main.style.scrollBehavior = "";
    };
    const native = () => {
      stop();
      main.style.scrollSnapType = "";
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - frame);
      frame = now;
      pos += (target - pos) * (1 - Math.exp(-dt / EASE));
      if (Math.abs(target - pos) < 0.6) {
        main.scrollTop = target;
        raf = 0;
        main.style.scrollBehavior = "";
        return;
      }
      main.scrollTop = pos;
      raf = requestAnimationFrame(tick);
    };
    const glide = (to: number) => {
      target = Math.max(0, Math.min(main.scrollHeight - main.clientHeight, to));
      if (raf) return;
      pos = main.scrollTop;
      frame = performance.now();
      main.style.scrollBehavior = "auto";
      raf = requestAnimationFrame(tick);
    };

    // só completa o movimento no sentido em que a pessoa vinha, nunca volta
    const finish = () => {
      const base = main.getBoundingClientRect().top - main.scrollTop;
      const zone = main.clientHeight * SETTLE_ZONE;
      for (const s of main.querySelectorAll<HTMLElement>(":scope > section")) {
        const top = s.getBoundingClientRect().top - base;
        const ahead = (top - target) * dir;
        if (ahead > 0 && ahead < zone) return glide(top);
      }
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
      if (!mouse) return native();

      e.preventDefault();
      clearTimeout(settle);
      const px = e.deltaMode === 1 ? size * 16 : size;
      const step = Math.min(Math.max(px * GAIN, MIN_STEP), main.clientHeight * 0.6);
      const next = Math.sign(e.deltaY);
      const from = raf && next === dir ? target : main.scrollTop;
      dir = next;
      main.style.scrollSnapType = "none";
      glide(from + step * dir);
      settle = setTimeout(finish, SETTLE_AFTER);
    };

    main.addEventListener("wheel", onWheel, { passive: false });
    // clique, toque ou teclado assumem a rolagem
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", native);
    main.addEventListener("touchstart", native, { passive: true });
    return () => {
      native();
      main.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", native);
      main.removeEventListener("touchstart", native);
    };
  }, []);

  return null;
}
