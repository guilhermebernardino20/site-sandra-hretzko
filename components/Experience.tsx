"use client";

import Image from "next/image";
import { Eye, Home, Hourglass } from "lucide-react";
import { Section } from "./Section";
import { Item, ItemLi, Reveal, Stagger } from "./Motion";
import { photos } from "@/lib/site";

const pillars = [
  { icon: Hourglass, title: "Tempo de consulta", text: "Sem relógio na parede: ouvimos a sua história antes de olhar o seu rosto." },
  { icon: Eye, title: "O detalhe do olhar", text: "Assimetrias, expressões e proporções, observadas com calma, onde mora a naturalidade." },
  { icon: Home, title: "Receber em casa", text: "Ambiente acolhedor e seguro, para você chegar tranquila e sair ainda mais você." },
];

export function Experience() {
  return (
    <Section id="experiencia" theme="sand">
      <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-16">
        <Item className="md:col-span-6">
          <div className="relative mx-auto w-full md:max-w-lg">
            <Reveal className="relative h-[16vh] w-full overflow-hidden short:h-[11vh] rounded-sm md:h-[56vh]">
              <Image
                src={photos.desk}
                alt="Mesa do consultório com o mapa de anatomia facial"
                fill
                sizes="(min-width: 768px) 35vw, 70vw"
                className="parallax object-cover object-[100%_66%]"
              />
            </Reveal>
          </div>
        </Item>

        <div className="md:col-span-6">
          <Item>
            <p className="eyebrow mb-[1.5vh] text-oliva">A experiência</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Como ser recebida em <span className="text-oliva">casa.</span>
            </h2>
          </Item>
          <ul className="mt-[2.5vh] border-t border-caramelo/30">
            {pillars.map((p) => (
              <ItemLi key={p.title} className="group flex gap-4 border-b border-caramelo/30 py-[1.5vh] transition-all duration-500 hover:border-oliva hover:pl-2 md:py-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-oliva/40 text-oliva transition-all duration-500 group-hover:scale-110 group-hover:rotate-[360deg] group-hover:border-caramelo group-hover:text-caramelo">
                  <p.icon size={16} strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="text-base tracking-tight uppercase md:text-xl">{p.title}</h3>
                  <p className="mt-0.5 text-[0.78rem] leading-snug md:mt-1 md:text-base">{p.text}</p>
                </div>
              </ItemLi>
            ))}
          </ul>
        </div>
      </Stagger>
    </Section>
  );
}
