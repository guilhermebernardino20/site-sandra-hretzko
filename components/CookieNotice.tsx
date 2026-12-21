"use client";

import Link from "next/link";
import { useMapConsent } from "@/lib/consent";

/**
 * Aviso de cookies (LGPD). O site não usa cookies próprios de análise ou publicidade;
 * o único recurso que pode gravar cookies é o mapa do Google, que só carrega com permissão.
 */
export function CookieNotice() {
  const [consent, ready, setConsent] = useMapConsent();
  if (!ready || consent) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[45] mx-auto max-w-2xl rounded-sm border border-vinho/15 bg-white p-5 text-vinho shadow-[0_20px_50px_-20px_rgba(88,39,44,0.55)] md:bottom-8 md:p-6"
    >
      <p className="text-[0.85rem] leading-relaxed">
        Este site não usa cookies de publicidade nem de análise. O mapa do Google, se você permitir, pode gravar cookies do próprio Google.{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-caramelo">
          Aviso de privacidade
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setConsent("aceito")}
          className="fat-sm min-h-11 border border-vinho bg-vinho px-5 text-[0.66rem] tracking-[0.18em] text-marfim uppercase transition-colors hover:border-caramelo hover:bg-caramelo"
        >
          Permitir o mapa
        </button>
        <button
          type="button"
          onClick={() => setConsent("recusado")}
          className="fat-sm min-h-11 border border-vinho/30 px-5 text-[0.66rem] tracking-[0.18em] uppercase transition-colors hover:border-vinho"
        >
          Agora não
        </button>
      </div>
    </div>
  );
}
