"use client";

import { AnimatePresence, m } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { photos } from "@/lib/site";

/** Easter egg: Alt+S ou Ctrl+S abre (e fecha) a foto da Dra. em tela cheia, com um zoom leve; um clique também fecha. */
export function EasterEgg() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(dialog, open, close);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // e.code vale em qualquer teclado: no Mac, Option+S digita "ß"
      if (e.code !== "KeyS" || !(e.altKey || e.ctrlKey) || e.metaKey) return;
      e.preventDefault(); // no lugar do "salvar página" do navegador
      if (!e.repeat) setOpen((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="easter-egg"
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label="Dra. Sandra Hretzko em close"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 z-[210] cursor-zoom-out overflow-hidden bg-vinho"
        >
          {/* aproximação leve e lenta */}
          <m.div initial={{ scale: 1 }} animate={{ scale: 1.12 }} transition={{ duration: 3, ease: "easeOut" }} className="absolute inset-0 origin-[57%_35%]">
            <Image src={photos.mirror} alt="Dra. Sandra Hretzko olhando para você" fill sizes="100vw" quality={75} className="object-cover object-[57%_30%]" />
          </m.div>
          <button type="button" onClick={close} aria-label="Fechar" className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-white/90 text-vinho transition-colors hover:bg-vinho hover:text-marfim">
            <X size={18} strokeWidth={1.5} />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
