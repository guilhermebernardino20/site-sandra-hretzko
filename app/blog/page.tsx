import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/lib/posts";
import { EditorialPhoto } from "@/components/EditorialPhoto";

export const metadata: Metadata = {
  title: "Blog | Dra. Sandra Hretzko",
  description: "Informação com calma sobre harmonização orofacial, procedimentos e cuidados.",
};

export default function BlogIndex() {
  return (
    <main id="conteudo" className="mx-auto max-w-5xl px-6 py-12 md:px-12 md:py-20">
      <p className="eyebrow text-caramelo">Blog da Dra.</p>
      <h1 className="mt-3 text-[clamp(2.4rem,9vw,5rem)] leading-[1]">
        Informação com <span className="text-caramelo">calma.</span>
      </h1>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex h-full flex-col border-t border-vinho/25 pt-4 transition-colors duration-500 hover:border-caramelo">
            <EditorialPhoto src={p.image} sizes="(min-width: 768px) 30vw, 90vw" className="aspect-[16/10] rounded-sm md:aspect-[4/5]" />
            <p className="eyebrow mt-4 text-caramelo">{p.category} · {p.readTime}</p>
            <h2 className="mt-1 text-2xl leading-tight md:min-h-[3.75em]">{p.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm leading-snug">{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
