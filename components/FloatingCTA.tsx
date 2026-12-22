"use client";

import { m } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";
import { useActiveSection } from "@/lib/useActiveSection";
import { sectionIds } from "./Header";

// celular: nestas telas já existe um botão de WhatsApp, e o flutuante cobriria o conteúdo
const hasOwnButton = new Set(["inicio", "procedimentos", "protocolos", "contato"]);
// fundos escuros: o botão fica claro para não sumir (a experiência só é escura no celular; no computador vale o md:)
const dark = new Set(["filosofia", "resultados", "experiencia"]);

export function FloatingCTA() {
  const active = useActiveSection(sectionIds);
  const hidden = hasOwnButton.has(active);
  return (
    <aside aria-label="Contato rápido">
    <m.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar avaliação pelo WhatsApp"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 200, damping: 15 }}
      whileHover={{ scale: 1.06 }}
      className={`fixed right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[42] flex h-12 w-12 items-center justify-center rounded-full shadow-[0_10px_30px_-8px_rgba(88,39,44,0.55)] transition-[color,background-color,opacity,visibility] duration-300 hover:bg-caramelo md:visible md:right-8 md:bottom-8 md:h-14 md:w-14 md:bg-vinho md:text-marfim md:opacity-100 md:hover:bg-caramelo ${
        dark.has(active) ? "bg-marfim text-vinho" : "bg-vinho text-marfim"
      } ${hidden ? "invisible opacity-0" : ""} ${active === "filosofia" ? "[@media(max-width:767px)_and_(max-height:620px)]:invisible" : ""}`}
    >
      <MessageCircle size={24} strokeWidth={1.5} />
    </m.a>
    </aside>
  );
}
