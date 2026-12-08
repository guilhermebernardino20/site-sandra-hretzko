import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Página não encontrada | Dra. Sandra Hretzko" };

export default function NotFound() {
  return (
    <main id="conteudo" className="flex min-h-dvh flex-col items-center justify-center bg-marfim px-6 text-center text-vinho">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-linha-vinho.svg" alt="Dra. Sandra Hretzko" className="h-6 w-auto md:h-8" />
      <p className="eyebrow mt-14 text-caramelo">Erro 404</p>
      <h1 className="mt-4 text-[clamp(2.4rem,9vw,5rem)] leading-[1]">
        Página <span className="text-caramelo">não encontrada.</span>
      </h1>
      <p className="mt-5 max-w-sm text-vinho/80" style={{ textAlign: "center" }}>
        O endereço que você tentou abrir não existe ou mudou de lugar.
      </p>
      <Link
        href="/"
        className="fat-sm mt-9 inline-flex items-center gap-3 border border-vinho bg-vinho px-8 py-4 text-[0.7rem] tracking-[0.22em] text-marfim uppercase transition-colors hover:border-caramelo hover:bg-caramelo"
      >
        <ArrowLeft size={14} strokeWidth={1.75} /> Voltar ao início
      </Link>
    </main>
  );
}
