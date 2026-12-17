"use client";

import { Section } from "./Section";
import { Item, ItemLi, Stagger } from "./Motion";
import { BeforeAfter } from "./BeforeAfter";
import { cases } from "@/lib/cases";

const principles = ["Anatomia antes da técnica", "Menos, e melhor indicado", "Você, apenas descansada"];

/** O medo do artificial: a frase da paciente num balão de fala, e a resposta logo abaixo (público 40+). */
export function Philosophy() {
  return (
    <Section id="filosofia" theme="wine">
      <Stagger className="grid items-center gap-[2.4vh] md:grid-cols-12 md:gap-14">
        <div className="md:col-span-6">
          <Item>
            <p className="eyebrow kicker mb-[2vh] text-[#DAD4C9]">O medo do artificial</p>
            {/* balão de fala: o canto reto embaixo à esquerda é o "rabicho" */}
            <div className="relative rounded-[2rem] rounded-bl-[0.25rem] bg-marfim px-6 pt-10 pb-5 text-vinho baixo:pt-8 baixo:pb-4 md:px-10 md:pt-[min(4rem,7vh)] md:pb-[min(2.25rem,3.5vh)]">
              <span aria-hidden className="font-display pointer-events-none absolute top-2 left-5 text-[5rem] leading-none text-caramelo/45 md:top-3 md:left-8 md:text-[8rem]">
                “
              </span>
              <h2 className="text-[clamp(1.6rem,min(8vw,4.4vh),3.4rem)] leading-[1.02] tracking-tighter uppercase md:text-[clamp(1.8rem,min(3.6vw,5vh),3.4rem)]">
                Eu não quero ficar com cara de <span className="text-caramelo">outra pessoa.</span>
              </h2>
            </div>
          </Item>
          <Item>
            <p className="lead mt-[2.4vh] text-[0.95rem] leading-[1.5] baixo:text-[0.82rem] baixo:leading-[1.4] short:max-md:text-[0.75rem] md:text-[1.25rem]">
              Depois dos 40, muitas mulheres não têm medo de envelhecer. Têm medo de fazer procedimentos estéticos e deixar de se{" "}
              <strong className="fat text-[#DAD4C9]">reconhecer</strong> no próprio rosto.
            </p>
            <p className="mt-[1.4vh] text-[0.82rem] leading-snug text-marfim/80 baixo:text-[0.74rem] short:max-md:hidden md:text-[1rem]">
              Por isso o objetivo aqui nunca é <strong className="fat text-[#DAD4C9]">transformar</strong>. É devolver firmeza,
              sustentação e um aspecto <strong className="fat text-[#DAD4C9]">descansado</strong>, respeitando a anatomia e a
              identidade de cada paciente.
            </p>
          </Item>
          <ul className="mt-[3vh] hidden gap-2 sm:grid sm:grid-cols-3 sm:gap-5 md:grid-cols-1 md:gap-2 lg:grid-cols-3 lg:gap-5">
            {principles.map((p, i) => (
              <ItemLi key={p} className="group flex cursor-default items-baseline gap-3 border-t border-marfim/30 pt-3 transition-all duration-500 hover:border-[#DAD4C9] hover:pl-2">
                <span className="eyebrow !text-[0.6rem] text-[#DAD4C9]">0{i + 1}</span>
                <span className="fat-sm text-[0.95rem] md:text-base">{p}</span>
              </ItemLi>
            ))}
          </ul>
        </div>
        <Item className="md:col-span-6">
          <p className="eyebrow mb-1.5 !text-[0.55rem] text-[#DAD4C9]">Arraste para comparar</p>
          {/* cantos de cima em arco, como a moldura da foto da primeira tela */}
          <BeforeAfter data={cases[0]} className="w-full !rounded-t-[5rem] max-md:aspect-[8/5] baixo:max-md:aspect-[2/1] short:max-md:aspect-[2/1] md:!rounded-t-[10rem]" />
          <p className="mt-2 hidden text-[0.7rem] leading-snug text-marfim/70 md:block md:text-xs">
            {[cases[0].patient, cases[0].procedure, cases[0].time].filter(Boolean).join(" · ")}
          </p>
        </Item>
      </Stagger>
    </Section>
  );
}
