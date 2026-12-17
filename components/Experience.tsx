"use client";

import Image from "next/image";
import { Section } from "./Section";
import { Item, ItemLi, Reveal, Stagger } from "./Motion";
import { photos } from "@/lib/site";

const pillars = [
  { title: "Tempo de consulta", text: "Sem relógio na parede: ouvimos a sua história antes de olhar o seu rosto." },
  { title: "O detalhe do olhar", text: "Assimetrias, expressões e proporções, observadas com calma, onde mora a naturalidade." },
  { title: "Receber em casa", text: "Ambiente acolhedor e seguro, para você chegar tranquila e sair ainda mais você." },
];

export function Experience() {
  return (
    <Section id="experiencia" theme="sand" className="isolate max-md:bg-[#2a1113] max-md:text-marfim max-md:[&>div]:static max-md:[&>div]:mb-0">
      <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-16">
        {/* celular: a foto vira o fundo da tela inteira, esmaecendo para o texto claro embaixo */}
        <div className="max-md:absolute max-md:inset-0 max-md:-z-10 md:col-span-6">
          <Item className="max-md:h-full">
            <div className="relative mx-auto w-full max-md:h-full max-md:-translate-y-[8%] baixo:max-md:-translate-y-[14%] md:max-w-md">
              <Reveal className="relative h-full w-full overflow-hidden rounded-sm md:h-[62vh]">
                <Image
                  src={photos.experience}
                  alt="Dra. Sandra Hretzko sentada, à vontade, diante de um painel de madeira"
                  fill
                  sizes="(min-width: 768px) 35vw, 150vw"
                  className="parallax object-cover object-[25%_0%] max-md:opacity-85 md:object-[45%_58%]"
                />
              </Reveal>
            </div>
          </Item>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2a1113] from-20% via-[#2a1113]/80 via-45% to-transparent to-70% md:hidden" />
        </div>

        <div className="md:col-span-6">
          <Item>
            <p className="eyebrow kicker mb-[1.5vh] text-oliva max-md:text-areia">A experiência</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] max-md:text-[clamp(1.65rem,7.6vw,2.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Como ser recebida em <span className="text-oliva max-md:text-areia">casa.</span>
            </h2>
          </Item>
          <ul className="mt-[2.5vh] border-t border-vinho/15 max-md:border-marfim/25 baixo:mt-[1.2vh] md:mt-[5vh]">
            {pillars.map((p) => (
              <ItemLi key={p.title} className="border-b border-vinho/15 max-md:border-marfim/25 py-[1.3vh] transition-colors duration-500 hover:border-caramelo baixo:py-[0.9vh] md:py-6">
                <div>
                  <h3 className="text-base tracking-tight uppercase md:text-xl">{p.title}</h3>
                  <p className="lead mt-0.5 text-[0.78rem] leading-snug baixo:text-[0.7rem] baixo:leading-tight short:max-md:hidden md:mt-2 md:text-[0.95rem] md:leading-relaxed">{p.text}</p>
                </div>
              </ItemLi>
            ))}
          </ul>
        </div>
      </Stagger>
    </Section>
  );
}
