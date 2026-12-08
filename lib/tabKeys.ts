import type { KeyboardEvent } from "react";

/**
 * Navegação por teclado em abas (padrão WAI-ARIA): setas, Home e End trocam de aba e levam o foco junto.
 * `prefix` é o começo do id dos botões das abas (ex.: "proc-tab" gera "proc-tab-0", "proc-tab-1"...).
 */
export function tabKeys(e: KeyboardEvent, current: number, count: number, select: (k: number) => void, prefix: string) {
  const keys: Record<string, number> = {
    ArrowRight: current + 1,
    ArrowDown: current + 1,
    ArrowLeft: current - 1,
    ArrowUp: current - 1,
    Home: 0,
    End: count - 1,
  };
  if (!(e.key in keys)) return;
  e.preventDefault();
  const next = (keys[e.key] + count) % count;
  select(next);
  document.getElementById(`${prefix}-${next}`)?.focus();
}
