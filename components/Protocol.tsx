"use client";

import Link from "next/link";
import { Section } from "./Section";
import { Button } from "./Button";
import { Item, ItemLi, Stagger } from "./Motion";
import { waLink } from "@/lib/site";

// TODO: a Dra. deve revisar a descrição de cada etapa e a ordem do protocolo.
const stages = [
  {
    tag: "Etapa 1",
    title: "Bioestimulador",
    text: "Estimula o colágeno da própria pele e devolve firmeza e elasticidade de forma gradual, sem mudar os seus traços.",
    note: "Resultado máximo em 3 a 6 meses",
  },
  {
    tag: "Etapa 2",
    title: "Fios faciais",
    text: "Dão sustentação aos tecidos e valorizam o contorno do rosto, enquanto o colágeno se renova ao longo das semanas.",
    note: "Evolução do colágeno em 30 a 90 dias",
  },
  {
    tag: "Etapa 3",
    title: "Plasma",
    text: "Usa um componente do seu próprio sangue para renovar a qualidade e a luminosidade da pele, completando o protocolo.",
    note: "Planejado conforme a sua pele",
  },
];

/** Protocolo Sandra: bioestimulador, fios e plasma combinados em um plano individual. */
export function Protocol() {
  return (
    <Section id="protocolo" theme="sand">
      <Stagger>
        <Item className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow kicker mb-[1.5vh] text-caramelo">Protocolo Sandra</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Três técnicas, um só <span className="text-caramelo">plano.</span>
            </h2>
          </div>
          <p className="hidden max-w-sm text-[0.9rem] leading-relaxed text-vinho/85 md:block md:text-base">
            Pensado para quem quer envelhecer bem: firmeza, sustentação e qualidade da pele trabalhadas juntas, em etapas planejadas para o seu rosto.
          </p>
        </Item>

        <ol className="relative mt-[3vh] grid gap-2 md:mt-[7vh] md:grid-cols-3 md:gap-10">
          {stages.map((s, i) => (
            <ItemLi
              key={s.title}
              className="group relative flex gap-4 border-t border-vinho/15 py-3 baixo:py-1.5 short:max-md:py-1.5 transition-colors duration-500 hover:border-caramelo md:block md:py-8"
            >
              <span aria-hidden className="font-display w-10 shrink-0 text-[2rem] leading-none text-caramelo/70 transition-colors duration-500 group-hover:text-caramelo md:block md:w-auto md:text-[3.75rem]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="md:mt-6">
                <p className="eyebrow !text-[0.5rem] text-caramelo">{s.tag}</p>
                <h3 className="mt-0.5 text-[1.15rem] leading-tight tracking-tight uppercase md:text-2xl">{s.title}</h3>
                <p className="lead mt-1 text-[0.76rem] leading-snug short:max-md:leading-tight short:max-md:text-[0.72rem] text-vinho/85 md:mt-3 md:text-sm md:leading-relaxed">{s.text}</p>
                <p className="eyebrow mt-2 hidden !text-[0.52rem] text-caramelo md:mt-4 md:block">{s.note}</p>
              </div>
            </ItemLi>
          ))}
        </ol>

        <Item className="mt-[2vh] flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-[3vh]">
          <span className="hidden md:block">
            <Button href={waLink("Olá, Dra. Sandra! Gostaria de saber mais sobre o Protocolo Sandra.")} variant="brown">
              Conhecer o protocolo
            </Button>
          </span>
          <Link href="/protocolos" className="eyebrow inline-flex min-h-11 items-center border-b border-caramelo text-vinho transition-colors hover:text-caramelo">
            Protocolos 30+, 40+ e 50+
          </Link>
        </Item>
      </Stagger>
    </Section>
  );
}
