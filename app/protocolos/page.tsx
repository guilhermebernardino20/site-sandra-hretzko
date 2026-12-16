import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Protocolos 30+, 40+ e 50+ | Dra. Sandra Hretzko",
  description: "Protocolos de harmonização orofacial pensados para cada fase da pele, definidos em avaliação individual.",
  alternates: { canonical: "/protocolos" },
};

// TODO: a Dra. deve revisar os textos e informar quais procedimentos compõem cada protocolo.
const protocolos = [
  {
    idade: "30+",
    foco: "Prevenir",
    texto: "Para começar a cuidar antes que as marcas se instalem: qualidade da pele, estímulo de colágeno e linhas de expressão suavizadas com naturalidade.",
  },
  {
    idade: "40+",
    foco: "Firmar e sustentar",
    texto: "Para quando a firmeza começa a mudar: estímulo de colágeno, sustentação e atenção ao contorno do rosto, sem alterar os seus traços.",
  },
  {
    idade: "50+",
    foco: "Restaurar com naturalidade",
    texto: "Para cuidar da pele madura com respeito à sua história: firmeza, contorno e viço trabalhados em etapas, no seu ritmo.",
  },
];

export default function Protocolos() {
  return (
    <main id="conteudo" className="mx-auto max-w-5xl px-6 py-12 md:px-12 md:py-20">
      <p className="eyebrow text-caramelo">Protocolos</p>
      <h1 className="mt-3 text-[clamp(2.4rem,9vw,5rem)] leading-[1]">
        Um cuidado para cada <span className="text-caramelo">fase.</span>
      </h1>
      <p className="lead mt-5 max-w-xl text-[0.95rem] leading-relaxed text-vinho/85">
        A idade é um ponto de partida, não uma regra. O plano é definido na avaliação, conforme a sua pele, o seu histórico e o que você deseja.
      </p>

      <ol className="mt-12 grid gap-10 md:mt-16 md:grid-cols-3">
        {protocolos.map((p) => (
          <li key={p.idade} className="flex flex-col border-t border-vinho/25 pt-5">
            <h2 className="text-[3.5rem] leading-none text-caramelo md:text-[4.5rem]">{p.idade}</h2>
            <p className="eyebrow mt-4">{p.foco}</p>
            <p className="lead mt-3 text-[0.9rem] leading-relaxed text-vinho/85 md:flex-1">{p.texto}</p>
            <Button href={waLink(`Olá, Dra. Sandra! Gostaria de saber mais sobre o protocolo ${p.idade}.`)} variant="ghost" className="mt-6 justify-center">
              Quero o {p.idade}
            </Button>
          </li>
        ))}
      </ol>

      <p className="mt-14 max-w-xl text-xs leading-relaxed text-vinho/80">
        Conteúdo informativo. Os procedimentos, a ordem e os intervalos dependem de avaliação profissional, e os resultados variam de pessoa para pessoa.
      </p>
    </main>
  );
}
