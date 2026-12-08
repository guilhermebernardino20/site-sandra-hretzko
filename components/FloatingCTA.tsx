"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

export function FloatingCTA() {
  return (
    <aside aria-label="Contato rápido">
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar avaliação pelo WhatsApp"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 200, damping: 15 }}
      whileHover={{ scale: 1.06 }}
      className="fixed right-4 bottom-4 z-[42] flex h-14 w-14 items-center justify-center rounded-full bg-vinho text-marfim shadow-[0_10px_30px_-8px_rgba(88,39,44,0.55)] transition-colors hover:bg-caramelo md:right-8 md:bottom-8"
    >
      <MessageCircle size={24} strokeWidth={1.5} />
    </motion.a>
    </aside>
  );
}
