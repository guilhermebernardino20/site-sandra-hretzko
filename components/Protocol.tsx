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

// cor e posição de cada camada
const CAMADAS = [
  "z-[1] bg-white text-vinho max-md:mr-6 md:mt-[7vh]",
  "z-[2] bg-caramelo text-marfim max-md:-mt-3 max-md:mx-3 md:mt-[3.5vh]",
  "z-[3] bg-vinho text-marfim max-md:-mt-3 max-md:ml-6",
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

        {/* camadas de um mesmo plano: no celular um cartão cobre a borda do anterior, no computador sobem em escada */}
        <ol className="mt-[3vh] grid md:mt-[3.5vh] md:grid-cols-3 md:items-start md:gap-5">
          {stages.map((s, i) => (
            <ItemLi
              key={s.title}
              className={`relative rounded-[1.75rem] px-5 pt-5 pb-6 shadow-[0_-10px_30px_-18px_rgba(42,17,19,0.55)] baixo:pt-3 baixo:pb-4 md:rounded-t-[7rem] md:rounded-b-[1.75rem] md:px-4 lg:px-7 md:pt-[min(3.5rem,6vh)] md:pb-[min(2.25rem,3vh)] ${CAMADAS[i]}`}
            >
              <span aria-hidden className="font-display absolute top-3 right-5 text-[2.6rem] leading-none opacity-40 baixo:text-[2rem] md:static md:block md:text-[min(5rem,8vh)]">
                {i + 1}
              </span>
              <p className="eyebrow !text-[0.55rem] opacity-80 md:mt-2">{s.tag}</p>
              <h3 className="mt-0.5 text-[1.3rem] leading-tight tracking-tight uppercase baixo:text-[1.1rem] md:mt-[1.6vh] md:text-[clamp(1.05rem,2.2vw,1.7rem)]">{s.title}</h3>
              <p className="lead mt-1.5 text-[0.76rem] leading-snug baixo:text-[0.72rem] baixo:leading-tight short:max-md:text-[0.72rem] short:max-md:leading-tight md:mt-[1.2vh] md:text-sm md:leading-relaxed">{s.text}</p>
              <p className="eyebrow mt-[1.6vh] hidden !text-[0.52rem] opacity-80 md:block">{s.note}</p>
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
