"use client";

import { ClipboardList, Eye, MessageCircle, Sparkles } from "lucide-react";
import { Section } from "./Section";
import { Button } from "./Button";
import { Item, ItemLi, Stagger } from "./Motion";
import { whatsappUrl } from "@/lib/site";

const steps = [
  { icon: MessageCircle, title: "Agende", text: "Um toque no WhatsApp e escolhemos o melhor horário." },
  { icon: Eye, title: "Avaliação", text: "Consulta longa, atenção ao olhar e escuta da sua queixa." },
  { icon: ClipboardList, title: "Plano", text: "Só o que faz sentido para você, inclusive esperar." },
  { icon: Sparkles, title: "Resultado", text: "Você, descansada, e se reconhecendo no espelho." },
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
        {/* um caminho do primeiro contato ao resultado: na vertical no celular, na horizontal no computador */}
        <ol className="relative mt-[4vh] md:mt-[9vh] md:grid md:grid-cols-4 md:gap-10">
          {steps.map((s, i) => (
            <ItemLi key={s.title} className="group relative flex gap-5 pb-[3.2vh] last:pb-0 baixo:pb-[2.2vh] md:block md:pb-0">
              {/* trecho do caminho até o próximo marco */}
              {i < steps.length - 1 && (
                <span aria-hidden className="absolute top-14 bottom-0 left-7 w-px bg-caramelo/35 md:top-10 md:right-[-2.5rem] md:bottom-auto md:left-20 md:h-px md:w-auto" />
              )}
              <span
                aria-hidden
                className={`flex size-14 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 md:size-20 ${
                  i === steps.length - 1 ? "border-vinho bg-vinho text-marfim" : "border-caramelo/45 text-caramelo group-hover:border-caramelo group-hover:bg-caramelo group-hover:text-marfim"
                }`}
              >
                <s.icon className="size-5 md:size-7" strokeWidth={1.25} />
              </span>
              <div className="min-w-0 pt-1 md:mt-7 md:pt-0">
                <h3 className="text-[1.25rem] leading-tight tracking-tight uppercase md:text-2xl">{s.title}</h3>
                <p className="lead mt-1 text-[0.82rem] leading-snug text-vinho/85 md:mt-3 md:text-sm md:leading-relaxed">{s.text}</p>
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
