import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="blog-scroll" className="h-dvh overflow-y-auto bg-marfim text-vinho">
      <header className="sticky top-0 z-40 border-b border-vinho/10 bg-marfim/85 backdrop-blur-xl">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-center px-6 py-3 md:px-12 md:py-4">
          <Link href="/" className="fat-sm inline-flex w-fit items-center gap-2 text-[0.68rem] tracking-[0.2em] uppercase transition-colors hover:text-caramelo">
            <ArrowLeft size={15} strokeWidth={1.5} /> Início
          </Link>
          <Link href="/" aria-label="Dra. Sandra Hretzko, início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-linha-vinho.svg" alt="Dra. Sandra Hretzko" className="h-4 w-auto sm:h-5" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fat-sm justify-self-end border border-vinho bg-vinho px-5 py-2.5 text-[0.64rem] tracking-[0.2em] text-marfim uppercase transition-colors hover:border-caramelo hover:bg-caramelo"
          >
            Agendar
          </a>
        </div>
      </header>
      {children}
    </div>
  );
}
