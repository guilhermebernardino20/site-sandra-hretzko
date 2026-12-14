"use client";

import { Section } from "./Section";
import { Button } from "./Button";
import { DrawLine, Item, ItemLi, Stagger } from "./Motion";
import { whatsappUrl } from "@/lib/site";

const steps = [
  { title: "Agende", text: "Um toque no WhatsApp e escolhemos o melhor horário." },
  { title: "Avaliação", text: "Consulta longa, atenção ao olhar e escuta da sua queixa." },
  { title: "Plano", text: "Só o que faz sentido para você, inclusive esperar." },
  { title: "Resultado", text: "Você, descansada, e se reconhecendo no espelho." },
];

export function Steps() {
  return (
    <Section id="como-funciona" theme="white">
      <Stagger>
        <Item>
          <p className="eyebrow kicker mb-[1.5vh] text-caramelo">Como funciona</p>
          <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
            Do primeiro contato <br className="hidden md:block" />
            ao <span className="text-caramelo">espelho.</span>
          </h2>
        </Item>
        <ol className="mt-[4vh] grid gap-0 md:mt-[8vh] md:grid-cols-4 md:gap-10">
          {steps.map((s, i) => (
            <ItemLi key={s.title} className="group relative flex gap-4 border-t border-vinho/15 py-[1.6vh] short:max-md:py-[1.2vh] transition-colors duration-500 hover:border-caramelo md:block md:pt-8">
              <DrawLine className="absolute -top-px left-0 w-full bg-caramelo max-md:hidden" delay={i * 0.25} />
              <span className="font-display block w-11 shrink-0 text-[2rem] leading-none text-caramelo/70 transition-colors duration-500 group-hover:text-caramelo md:w-auto md:text-[3.75rem]">0{i + 1}</span>
              <div className="md:mt-6">
                <h3 className="text-lg tracking-tight uppercase md:text-2xl">{s.title}</h3>
                <p className="lead mt-1 text-[0.82rem] md:mt-3 md:leading-relaxed leading-snug text-vinho/90 md:text-sm">{s.text}</p>
              </div>
            </ItemLi>
          ))}
        </ol>
        <Item className="mt-[3vh] hidden md:block">
          <Button href={whatsappUrl} variant="brown">
            Começar agora
          </Button>
        </Item>
      </Stagger>
    </Section>
  );
}
