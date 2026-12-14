/** Interpola um número com requestAnimationFrame, acelerando e freando suave. Devolve a função que cancela. */
export function tween(from: number, to: number, ms: number, onUpdate: (v: number) => void, onDone?: () => void) {
  let raf = 0;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    onUpdate(from + (to - from) * (0.5 - Math.cos(Math.PI * t) / 2));
    if (t < 1) raf = requestAnimationFrame(tick);
    else onDone?.();
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
