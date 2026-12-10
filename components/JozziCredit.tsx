"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { createPortal } from "react-dom";

// TODO: confirmar o endereço do site e o texto institucional da Jozzi
const JOZZI_URL = "https://jozzicreative.com.br";

/** Logotipo da Jozzi pintado com a cor do texto (o SVG serve de máscara). */
function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block aspect-[1000/64.22] bg-current [mask:url(/jozzi-logo.svg)_center/contain_no-repeat] ${className}`}
    />
  );
}

/** "Desenvolvido por Jozzi Creative Lab": abre um pop-up com a apresentação e o link do site. */
export function JozziCredit() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(dialog, open, close);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Desenvolvido por Jozzi Creative Lab"
        className="group flex min-h-11 w-fit flex-col items-start gap-2 text-marfim transition-colors hover:text-[#DAD4C9] md:flex-row md:items-center md:gap-4"
      >
        <span className="eyebrow !text-[0.62rem] text-marfim/75">Desenvolvido por</span>
        <Logo className="w-52 transition-transform duration-500 group-hover:translate-x-1 md:w-56" />
      </button>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="jozzi"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-vinho/70 p-5 backdrop-blur-sm"
              >
                <motion.div
                  ref={dialog}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="jozzi-title"
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.97 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-xl rounded-sm bg-white p-7 md:p-10 text-vinho shadow-2xl"
                >
                  <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-vinho/15 transition-colors hover:bg-vinho hover:text-marfim">
                    <X size={16} strokeWidth={1.5} />
                  </button>
                  <p className="eyebrow text-oliva">Desenvolvido por</p>
                  <Logo className="mt-8 mb-3 w-full" />
                  <h2 id="jozzi-title" className="sr-only">Jozzi Creative Lab</h2>
                  <p className="mt-4 text-[0.95rem] leading-relaxed">
                    A Jozzi Creative Lab é um estúdio criativo que une estratégia, design e tecnologia para criar identidades, sites e experiências digitais com cuidado em cada detalhe, de acordo com o jeito de cada marca.
                  </p>
                  <a href={JOZZI_URL} target="_blank" rel="noopener noreferrer" className="btn-shine fat-sm relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-full bg-vinho px-6 py-3 text-sm text-marfim transition-colors hover:bg-caramelo">
                    <span className="relative">Visitar o site da Jozzi</span>
                    <ArrowUpRight size={15} strokeWidth={1.75} className="relative" />
                  </a>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
