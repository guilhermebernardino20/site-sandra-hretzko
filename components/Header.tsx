"use client";

import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { whatsappUrl } from "@/lib/site";
import { useActiveSection } from "@/lib/useActiveSection";
import { sectionList } from "@/lib/sections";
import { docScroll, scrollMetrics, scrollTarget } from "@/lib/scroller";

export const sectionIds = ["inicio", "filosofia", "procedimentos", "protocolo", "protocolos", "como-funciona", "experiencia", "resultados", "sobre", "blog", "duvidas", "como-chegar", "contato"];

const links = [
  { id: "filosofia", label: "Filosofia" },
  { id: "procedimentos", label: "Procedimentos" },
  { id: "protocolo", label: "Protocolo Sandra" },
  { id: "protocolos", label: "Protocolos" },
  { id: "como-funciona", label: "Como funciona" },
  { id: "experiencia", label: "Experiência" },
  { id: "resultados", label: "Resultados" },
  { id: "sobre", label: "Sobre" },
  { id: "blog", label: "Blog" },
  { id: "duvidas", label: "Dúvidas" },
  { id: "como-chegar", label: "Como chegar" },
];
// Menu do desktop mais enxuto; o menu mobile mostra todos
const desktopLinks = links.filter((l) => ["filosofia", "procedimentos", "experiencia", "resultados", "sobre", "blog"].includes(l.id));
// Logotipo no centro: três links de cada lado
const leftLinks = desktopLinks.slice(0, 3);
const rightLinks = desktopLinks.slice(3);

function NavLink({ l, active, dark, scrolled }: { l: { id: string; label: string }; active: string; dark: boolean; scrolled: boolean }) {
  const on = active === l.id;
  return (
    <a
      href={`#${l.id}`}
      className={`relative rounded-full uppercase tracking-[0.18em] transition-all duration-500 ${scrolled ? "px-3 py-2 text-[0.72rem]" : "px-3.5 py-2.5 text-[0.78rem]"} ${
        dark ? (on ? "text-marfim" : "text-marfim/70 hover:text-marfim") : on ? "text-caramelo" : "text-vinho/75 hover:text-caramelo"
      }`}
    >
      {on && (
        <m.span
          layoutId="nav-pill"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className={`absolute inset-x-3.5 bottom-0.5 h-px ${dark ? "bg-areia" : "bg-caramelo"}`}
        />
      )}
      <span className="relative">{l.label}</span>
    </a>
  );
}

const EASE = [0.76, 0, 0.24, 1] as const;
// Seções de fundo escuro: a barra troca para vidro escuro e texto claro
const darkSections = new Set(["filosofia", "resultados", "contato"]);

export function Header() {
  const active = useActiveSection(sectionIds);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const dark = darkSections.has(active) && !open;
  // celular: a home e a experiência têm foto escura em tela cheia (feito só com classes, para já nascer claro)
  const sobreFoto = ((active === "inicio" && !scrolled) || active === "experiencia") && !open;

  // O scroll acontece no <main> (scroll-snap), não na janela
  useEffect(() => {
    // no modo doc-scroll (lib/scroller.ts) quem rola é a janela
    const target = scrollTarget("conteudo");
    if (!target) return;
    // a barra é atualizada direto no elemento: o cabeçalho só re-renderiza quando muda de estado
    const onScroll = () => {
      const m = scrollMetrics("conteudo");
      if (!m) return;
      setScrolled(m.top > 40);
      if (bar.current) bar.current.style.transform = `scaleX(${m.top / m.max})`;
    };
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, []);

  // Menu aberto: trava o scroll, tira o resto da página do alcance do teclado e do leitor de tela
  const menu = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setOpen(false), []);
  useDialogFocus(menu, open, closeMenu);
  useEffect(() => {
    const main = document.querySelector("main") as HTMLElement | null;
    const aside = document.querySelector("aside") as HTMLElement | null;
    if (main) {
      // trava quem rola: o <main> ou, no modo doc-scroll, o documento
      (docScroll() ? document.documentElement : main).style.overflowY = open ? "hidden" : "";
      main.inert = open;
    }
    if (aside) aside.inert = open;
  }, [open]);

  return (
    <>
      {/* a entrada é em CSS (.entra-topo): no celular o cabeçalho não espera o JavaScript */}
      <header className="entra-topo fixed inset-x-0 top-0 z-50">
        <div
          className={`relative w-full border-b transition-all duration-700 ${
            scrolled
              ? dark
                ? "border-marfim/10 bg-vinho/[0.97] text-marfim md:bg-vinho/85 md:backdrop-blur-xl"
                : "border-vinho/10 bg-white/[0.97] text-vinho md:bg-white/85 md:backdrop-blur-xl"
              : dark
                ? "border-transparent bg-transparent text-marfim"
                : "border-transparent bg-transparent text-vinho"
          } ${sobreFoto ? "max-md:border-transparent max-md:bg-transparent max-md:text-marfim" : ""}`}
        >
          <div className={`mx-auto grid max-w-[90rem] grid-cols-[1fr_auto_1fr] items-center px-5 transition-all duration-700 md:px-10 ${scrolled ? "py-2 md:py-3" : "py-4 md:py-6"}`}>
            {/* Esquerda: links (desktop) */}
            <nav aria-label="Principal" className="hidden min-w-0 items-center justify-start xl:flex">
              {leftLinks.map((l) => (
                <NavLink key={l.id} l={l} active={active} dark={dark} scrolled={scrolled} />
              ))}
            </nav>
            <span className="xl:hidden" aria-hidden />

            {/* Centro: logotipo oficial */}
            <a href="#inicio" onClick={() => setOpen(false)} className="relative block px-3 sm:px-6" aria-label="Dra. Sandra Hretzko, início">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img id="nav-logo" src="/brand/logo-linha-vinho.svg" alt="" className={`nav-logo w-auto transition-all duration-700 ${scrolled ? "h-[0.95rem] sm:h-6 xl:h-[1.75rem]" : "h-[1.05rem] sm:h-7 xl:h-9"} ${dark ? "opacity-0" : "opacity-100"} ${sobreFoto ? "max-md:opacity-0" : ""}`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-linha-claro.svg" alt="" className={`nav-logo absolute inset-x-3 top-1/2 -translate-y-1/2 w-auto transition-all duration-700 sm:inset-x-6 ${scrolled ? "h-[0.95rem] sm:h-6 xl:h-[1.75rem]" : "h-[1.05rem] sm:h-7 xl:h-9"} ${dark ? "opacity-100" : "opacity-0"} ${sobreFoto ? "max-md:opacity-100" : ""}`} />
            </a>

            {/* Direita: links, agendar e menu */}
            <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
              <nav aria-label="Secundário" className="hidden items-center xl:flex">
                {rightLinks.map((l) => (
                  <NavLink key={l.id} l={l} active={active} dark={dark} scrolled={scrolled} />
                ))}
              </nav>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`fat-sm group hidden items-center gap-3 rounded-none border px-5 tracking-[0.18em] uppercase transition-all duration-500 sm:flex ${scrolled ? "py-2.5 text-[0.7rem]" : "py-3 text-[0.76rem]"} ${
                  dark ? "border-marfim bg-marfim text-vinho hover:border-areia hover:bg-areia" : "border-vinho bg-vinho text-marfim hover:border-caramelo hover:bg-caramelo"
                }`}
              >
                Agendar
                <ArrowUpRight aria-hidden size={14} strokeWidth={1.75} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <button
                ref={burger}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Fechar menu" : "Abrir menu"}
                aria-expanded={open}
                aria-controls="menu-mobile"
                className={`relative flex h-10 w-10 shrink-0 md:h-11 md:w-11 items-center justify-center rounded-full border transition-colors xl:hidden ${dark ? "border-marfim/30 hover:bg-marfim/15" : "border-vinho/15 hover:bg-vinho/5"} ${sobreFoto ? "max-md:border-marfim/40" : ""}`}
              >
                <span aria-hidden className={`absolute block h-px w-4 bg-current transition-[translate,rotate] duration-400 ease-out motion-reduce:transition-none ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
                <span aria-hidden className={`absolute block h-px w-4 bg-current transition-[translate,rotate] duration-400 ease-out motion-reduce:transition-none ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
              </button>
            </div>
          </div>

          {/* Progresso de leitura */}
          <span aria-hidden className={`absolute inset-x-0 bottom-[-1px] h-px ${dark ? "bg-marfim/10" : "bg-vinho/5"}`}>
            <span ref={bar} className={`block h-full origin-left [transform:scaleX(0)] ${dark ? "bg-areia" : "bg-caramelo"}`} />
          </span>
        </div>
      </header>

      {/* Menu mobile em tela cheia */}
      <AnimatePresence>
        {open && (
          <m.div
            key="menu"
            ref={menu}
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-white px-8 pt-[clamp(5.5rem,14vh,7rem)] pb-6 md:bg-white/90 md:backdrop-blur-2xl xl:hidden"
          >
            <m.ul
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } }, hidden: {} }}
            >
              {links.map((l, i) => (
                <m.li
                  key={l.id}
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="border-b border-caramelo/15"
                >
                  <a
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className={`flex items-baseline gap-4 py-[0.9vh] text-[clamp(1.15rem,3.7vh,2.2rem)] tracking-tighter uppercase ${
                      active === l.id ? "text-caramelo" : "text-vinho"
                    }`}
                  >
                    <span className="eyebrow w-5 shrink-0 !text-[0.6rem] text-oliva">{String(i + 1).padStart(2, "0")}</span>
                    {l.label}
                  </a>
                </m.li>
              ))}
            </m.ul>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="fat-sm mt-4 flex items-center justify-center gap-2 rounded-none border border-vinho bg-vinho px-6 py-4 text-[0.7rem] text-marfim transition-colors hover:border-caramelo hover:bg-caramelo"
            >
              <MessageCircle size={16} strokeWidth={1.75} /> Agendar Avaliação
            </a>
            <button type="button" onClick={closeMenu} className="sr-only focus:not-sr-only focus:mt-3 focus:self-center focus:underline">
              Fechar menu
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Índice lateral (desktop largo): fios finos, o da seção atual se alonga */}
      <nav aria-label="Seções" className="fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 flex-col items-end xl:flex">
        {sectionIds.map((id) => (
          <a key={id} href={`#${id}`} aria-label={sectionList.find((x) => x.id === id)?.label ?? id} aria-current={active === id ? "true" : undefined} className="group flex h-6 w-10 items-center justify-end px-2">
            <span
              className={`block h-px transition-all duration-500 ${
                active === id ? (dark ? "w-7 bg-marfim" : "w-7 bg-caramelo") : dark ? "w-3 bg-marfim/35 group-hover:w-5 group-hover:bg-marfim" : "w-3 bg-vinho/30 group-hover:w-5 group-hover:bg-caramelo"
              }`}
            />
          </a>
        ))}
      </nav>
    </>
  );
}
