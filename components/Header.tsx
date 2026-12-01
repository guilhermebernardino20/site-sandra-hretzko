"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { whatsappUrl } from "@/lib/site";
import { useActiveSection } from "@/lib/useActiveSection";

export const sectionIds = ["inicio", "filosofia", "procedimentos", "protocolo", "como-funciona", "experiencia", "resultados", "sobre", "blog", "duvidas", "como-chegar", "contato"];

const links = [
  { id: "filosofia", label: "Filosofia" },
  { id: "procedimentos", label: "Procedimentos" },
  { id: "protocolo", label: "Protocolo Sandra" },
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

const EASE = [0.76, 0, 0.24, 1] as const;
// Seções de fundo escuro: a barra troca para vidro escuro e texto claro
const darkSections = new Set(["filosofia", "protocolo", "como-funciona", "resultados", "blog", "duvidas", "contato"]);

export function Header() {
  const active = useActiveSection(sectionIds);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const dark = darkSections.has(active) && !open;

  // O scroll acontece no <main> (scroll-snap), não na janela
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const onScroll = () => {
      setScrolled(main.scrollTop > 40);
      setProgress(main.scrollTop / Math.max(1, main.scrollHeight - main.clientHeight));
    };
    onScroll();
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => main.removeEventListener("scroll", onScroll);
  }, []);

  // Trava o scroll da página com o menu aberto; Esc fecha
  useEffect(() => {
    const main = document.querySelector("main") as HTMLElement | null;
    if (main) main.style.overflowY = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`fixed inset-x-0 z-50 px-4 transition-all duration-700 md:px-8 ${scrolled ? "top-2" : "top-3 md:top-4"}`}
      >
        <div
          className={`relative mx-auto flex items-center justify-between overflow-hidden rounded-full border backdrop-blur-xl transition-all duration-700 ${
            dark ? "border-marfim/20 bg-vinho/55 text-marfim" : "border-vinho/10 bg-marfim/70 text-vinho"
          } ${
            scrolled
              ? "max-w-6xl py-1.5 pr-1.5 pl-2.5 shadow-[0_14px_44px_-14px_rgba(88,39,44,0.35)]"
              : "max-w-6xl py-2.5 pr-2 pl-3 shadow-[0_8px_30px_-14px_rgba(88,39,44,0.2)] md:py-3.5 md:pr-3 md:pl-4"
          }`}
        >
          {/* Logotipo oficial (Manual de Marca) */}
          <a href="#inicio" onClick={() => setOpen(false)} className="group relative block pl-2 md:pl-3" aria-label="Dra. Sandra Hretzko, início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-horizontal-vinho.svg" alt="" className={`w-auto transition-all duration-700 ${scrolled ? "h-8 md:h-10" : "h-9 md:h-12"} ${dark ? "opacity-0" : "opacity-100"}`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-horizontal-claro.svg" alt="" className={`absolute top-0 left-2 w-auto transition-all duration-700 md:left-3 ${scrolled ? "h-8 md:h-10" : "h-9 md:h-12"} ${dark ? "opacity-100" : "opacity-0"}`} />
          </a>

          <nav aria-label="Principal" className="mx-2 hidden min-w-0 flex-1 items-center justify-center xl:flex xl:mx-4">
            {desktopLinks.map((l) => {
              const on = active === l.id;
              return (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  className={`relative rounded-full uppercase transition-all duration-700 tracking-[0.14em] xl:tracking-[0.2em] ${scrolled ? "px-2.5 py-2 text-[0.64rem] xl:px-4 xl:text-[0.68rem]" : "px-2.5 py-2 text-[0.66rem] xl:px-4 xl:text-[0.72rem]"} ${
                    dark ? (on ? "text-marfim" : "text-marfim/70 hover:text-marfim") : on ? "text-caramelo" : "text-vinho/75 hover:text-caramelo"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className={`absolute inset-0 rounded-full ${dark ? "bg-marfim/15" : "bg-caramelo/10"}`}
                    />
                  )}
                  <span className="relative">{l.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`fat-sm group flex items-center gap-2 rounded-full pr-2 pl-3.5 tracking-[0.12em] uppercase transition-all duration-700 sm:pl-5 sm:tracking-[0.18em] ${scrolled ? "py-2 text-[0.6rem] sm:text-[0.68rem]" : "py-2 text-[0.6rem] sm:py-2.5 sm:text-[0.72rem]"} ${
                dark ? "bg-marfim text-vinho hover:bg-[#DAD4C9]" : "bg-vinho text-marfim hover:bg-caramelo"
              }`}
            >
              Agendar
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-500 group-hover:rotate-45 ${
                  dark ? "bg-vinho text-marfim" : "bg-marfim/15 text-marfim"
                }`}
              >
                <ArrowUpRight size={14} strokeWidth={1.75} />
              </span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors xl:hidden ${
                dark ? "border-marfim/30 hover:bg-marfim/15" : "border-vinho/15 hover:bg-vinho/5"
              }`}
            >
              <motion.span
                aria-hidden
                className="absolute block h-px w-4 bg-current"
                animate={{ y: open ? 0 : -3, rotate: open ? 45 : 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              />
              <motion.span
                aria-hidden
                className="absolute block h-px w-4 bg-current"
                animate={{ y: open ? 0 : 3, rotate: open ? -45 : 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              />
            </button>
          </div>

          {/* Progresso de leitura */}
          <span aria-hidden className={`absolute inset-x-6 bottom-0 h-px ${dark ? "bg-marfim/10" : "bg-vinho/5"}`}>
            <span className={`block h-full origin-left ${dark ? "bg-[#DAD4C9]" : "bg-caramelo"}`} style={{ transform: `scaleX(${progress})` }} />
          </span>
        </div>
      </motion.header>

      {/* Menu mobile em tela cheia */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-marfim/90 px-8 pt-[clamp(5.5rem,14vh,7rem)] pb-6 backdrop-blur-2xl xl:hidden"
          >
            <motion.ul
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } }, hidden: {} }}
            >
              {links.map((l, i) => (
                <motion.li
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
                    <span className="eyebrow !text-[0.6rem] text-oliva">0{i + 1}</span>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="fat-sm mt-4 flex items-center justify-center gap-2 rounded-full bg-caramelo px-6 py-3.5 text-sm tracking-wide text-marfim"
            >
              <MessageCircle size={16} strokeWidth={1.75} /> Agendar Avaliação
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pontos laterais (desktop largo) */}
      <nav aria-label="Seções" className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col gap-3 xl:flex">
        {sectionIds.map((id) => (
          <a key={id} href={`#${id}`} aria-label={id} className="group flex h-3 w-3 items-center justify-center">
            <span
              className={`block rounded-full transition-all duration-500 ${
                active === id ? "h-3 w-3 bg-caramelo" : "h-1.5 w-1.5 bg-vinho/40 group-hover:bg-caramelo"
              }`}
            />
          </a>
        ))}
      </nav>
    </>
  );
}
