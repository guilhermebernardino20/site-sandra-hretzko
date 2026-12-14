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
    <Section id="experiencia" theme="sand">
      <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-16">
        <Item className="md:col-span-6">
          <div className="relative mx-auto w-full md:max-w-md">
            <Reveal className="relative h-[26vh] w-full overflow-hidden baixo:h-[17vh] short:max-md:h-[14vh] rounded-sm md:h-[62vh]">
              <Image
                src={photos.experience}
                alt="Dra. Sandra Hretzko sentada, à vontade, diante de um painel de madeira"
                fill
                sizes="(min-width: 768px) 35vw, 70vw"
                className="parallax object-cover object-[45%_42%] md:object-[45%_58%]"
              />
            </Reveal>
          </div>
        </Item>

        <div className="md:col-span-6">
          <Item>
            <p className="eyebrow kicker mb-[1.5vh] text-oliva">A experiência</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Como ser recebida em <span className="text-oliva">casa.</span>
            </h2>
          </Item>
          <ul className="mt-[2.5vh] border-t border-vinho/15 baixo:mt-[1.5vh] md:mt-[5vh]">
            {pillars.map((p) => (
              <ItemLi key={p.title} className="border-b border-vinho/15 py-[1.5vh] transition-colors duration-500 hover:border-caramelo baixo:py-[1.1vh] md:py-6">
                <div>
                  <h3 className="text-base tracking-tight uppercase md:text-xl">{p.title}</h3>
                  <p className="lead mt-0.5 text-[0.78rem] leading-snug md:mt-2 md:text-[0.95rem] md:leading-relaxed">{p.text}</p>
                </div>
              </ItemLi>
            ))}
          </ul>
        </div>
      </Stagger>
    </Section>
  );
}
