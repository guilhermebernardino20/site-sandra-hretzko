import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { scrollRoot } from "@/lib/scroller";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Sistema de movimento ligado ao scroll (GSAP + ScrollTrigger + SplitText).
 *
 * Princípio: tudo volta exatamente ao desenho original quando a seção está parada na tela.
 * O movimento existe só durante a passagem entre seções, então layout, cores, tipografia
 * e espaçamentos aprovados não mudam.
 *
 * - O scroll continua nativo, com o scroll-snap de uma tela por seção (#conteudo).
 *   O ScrollTrigger lê esse contêiner direto; não há Lenis, que não convive com scroll-snap nativo.
 * - Só transform e opacity (compositor da GPU), com scrub.
 * - Intensidade por dispositivo via gsap.matchMedia; nada roda com "reduzir movimento".
 * - Limpeza completa (matchMedia/context revertem tweens, ScrollTriggers e SplitText) ao desmontar.
 *
 * As entradas por framer-motion (Stagger, Item, Reveal) continuam como estavam;
 * aqui entra só o que elas não fazem.
 */
export function startScrollEffects(): () => void {
    if (!document.getElementById("conteudo")) return () => {};
    // no modo doc-scroll (lib/scroller.ts) quem rola é a janela, o padrão do ScrollTrigger
    const scroller = scrollRoot("conteudo");
    if (scroller) ScrollTrigger.defaults({ scroller });

    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        tablet: "(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { desktop, tablet } = ctx.conditions as Record<string, boolean>;
        const depth = desktop ? 9 : tablet ? 6 : 0; // % de defasagem entre conteúdo e seção
        const sections = gsap.utils.toArray<HTMLElement>("#conteudo > section");

        /* 1. Títulos de seção: linhas sobem de dentro de uma máscara, uma após a outra.
              (O título principal da primeira tela já tem a própria animação.) */
        sections.slice(1).forEach((section) => {
          const title = section.querySelector<HTMLElement>("h2");
          if (!title) return;
          SplitText.create(title, {
            type: "lines",
            mask: "lines",
            linesClass: "ttl-line",
            autoSplit: true, // refaz a divisão se a fonte carregar depois ou a tela mudar de tamanho
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 108,
                duration: desktop ? 1.25 : 1,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: title, start: "top 88%", once: true },
              }),
          });
        });

        /* 2. Continuidade entre seções: o conteúdo anda um pouco mais devagar que a própria seção
              (profundidade) e ganha/perde opacidade nas pontas. Parado na tela = desenho original. */
        sections.forEach((section, k) => {
          const inner = section.querySelector<HTMLElement>(":scope > div.relative");
          if (!inner) return;
          if (k > 0) {
            gsap.fromTo(
              inner,
              { yPercent: -depth, opacity: 0.35 },
              {
                yPercent: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true },
              },
            );
          }
          if (k < sections.length - 1) {
            gsap.fromTo(
              inner,
              { yPercent: 0, opacity: 1 },
              {
                yPercent: depth,
                opacity: 0.35,
                ease: "none",
                immediateRender: false,
                scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
              },
            );
          }
        });

        /* 3. Fotos: deslizam dentro da moldura enquanto a seção passa (paralaxe);
              no computador, se aproximam levemente sob o cursor (só a imagem; a moldura não muda). */
        const hoverOff: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>("#conteudo .parallax").forEach((img) => {
          const section = img.closest("section");
          if (!section) return;
          gsap.set(img, { scale: 1.14 });
          const frame = img.parentElement?.parentElement;
          if (desktop && frame && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            // "scale" mexe em scaleX e scaleY juntos, então usa gsap.to (quickTo aceita uma propriedade só)
            const zoom = (v: number) => gsap.to(img, { scale: v, duration: 1.2, ease: "expo.out", overwrite: "auto" });
            const on = () => zoom(1.19);
            const off = () => zoom(1.14);
            frame.addEventListener("pointerenter", on);
            frame.addEventListener("pointerleave", off);
            hoverOff.push(() => {
              frame.removeEventListener("pointerenter", on);
              frame.removeEventListener("pointerleave", off);
            });
          }
          gsap.fromTo(
            img,
            { yPercent: desktop ? -5 : -3 },
            {
              yPercent: desktop ? 5 : 3,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        /* 4. Arte da seção final (flor pintada): deriva devagar, mais lenta que o conteúdo. */
        gsap.utils.toArray<HTMLElement>("#conteudo [data-drift]").forEach((el) => {
          const section = el.closest("section");
          if (!section) return;
          gsap.fromTo(
            el,
            { yPercent: 8 },
            { yPercent: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true } },
          );
        });

        return () => hoverOff.forEach((f) => f());
      },
    );

    // posições recalculadas quando as fontes e a tela de carregamento terminam
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("loader:done", refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("loader:done", refresh);
      window.removeEventListener("load", refresh);
      mm.revert();
    };
}
