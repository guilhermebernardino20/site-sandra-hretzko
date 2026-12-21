/**
 * Navegadores do iPhone que não são o Safari (Chrome, Firefox, Edge) mostram barras por cima da página
 * e só as recolhem quando o próprio documento rola. Com a rolagem dentro de <main> (como no Safari),
 * essas barras cobriam o topo e o pé de cada seção. Nesses navegadores a página passa a rolar no documento;
 * no Safari e no computador nada muda.
 *
 * A classe "doc-scroll" é posta no <html> por um script curto em app/layout.tsx, antes da primeira pintura.
 */
export const DOC_SCROLL_UA = /(CriOS|FxiOS|EdgiOS)\//;

export function docScroll(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("doc-scroll");
}

/** Elemento que rola a página; null quando quem rola é a janela (modo doc-scroll). */
export function scrollRoot(id: string): HTMLElement | null {
  return docScroll() ? null : document.getElementById(id);
}

/** Onde ouvir o evento de rolagem. */
export function scrollTarget(id: string): HTMLElement | Window | null {
  return docScroll() ? window : document.getElementById(id);
}

/** Posição e tamanho da rolagem, de quem estiver rolando. */
export function scrollMetrics(id: string) {
  const el = docScroll() ? document.scrollingElement : document.getElementById(id);
  if (!el) return null;
  return { top: el.scrollTop, max: Math.max(1, el.scrollHeight - el.clientHeight) };
}
