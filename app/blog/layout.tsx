import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="blog-scroll" className="h-dvh overflow-y-auto bg-white text-vinho">
      <header className="sticky top-0 z-40 border-b border-vinho/10 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3 md:px-12 md:py-4">
          <Link href="/" className="fat-sm inline-flex min-h-11 w-fit min-w-11 items-center gap-2 text-[0.68rem] tracking-[0.2em] uppercase transition-colors hover:text-caramelo">
            <ArrowLeft size={15} strokeWidth={1.5} /> <span className="max-[379px]:sr-only">Início</span>
          </Link>
          <Link href="/" aria-label="Dra. Sandra Hretzko, início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-linha-vinho.svg" alt="Dra. Sandra Hretzko" className="h-[0.7rem] w-auto sm:h-5" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fat-sm justify-self-end border border-vinho bg-vinho px-3 py-2.5 sm:px-5 text-[0.64rem] tracking-[0.2em] text-marfim uppercase transition-colors hover:border-caramelo hover:bg-caramelo"
          >
            Agendar
          </a>
        </div>
      </header>
      {children}
    </div>
  );
}
