"use client";

import { Section } from "./Section";
import { Item, ItemLi, Stagger } from "./Motion";
import { BeforeAfter } from "./BeforeAfter";
import { cases } from "@/lib/cases";

const principles = ["Anatomia antes da técnica", "Menos, e melhor indicado", "Você, apenas descansada"];

/** O medo do artificial: foco em quem quer envelhecer bem (público 40+). */
export function Philosophy() {
  return (
    <Section id="filosofia" theme="wine">
      <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-14">
        <div className="md:col-span-6">
          <Item>
            <p className="eyebrow kicker mb-[2vh] text-[#DAD4C9]">Envelhecer bem</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),6rem)] md:text-[clamp(2.2rem,min(6.6vw,8vh),6rem)] leading-[0.95] tracking-tighter uppercase">
              O medo do <span className="text-areia">artificial.</span>
            </h2>
          </Item>
          <Item>
            <p className="lead mt-[2.4vh] text-[1rem] leading-[1.45] baixo:text-[0.88rem] baixo:leading-[1.4] short:max-md:text-[0.78rem] md:text-[1.45rem] md:leading-[1.4]">
              “Eu não quero ficar com cara de outra pessoa.” Depois dos 40, o receio quase nunca é envelhecer. É perder a{" "}
              <strong className="fat text-[#DAD4C9]">expressão</strong> que levou uma vida para construir.
            </p>
            <p className="mt-[1.5vh] text-[0.9rem] leading-snug text-marfim/90 baixo:text-[0.8rem] short:max-md:text-[0.74rem] md:text-[1.2rem]">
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
          <BeforeAfter data={cases[0]} className="w-full short:max-md:aspect-[2/1]" />
          <p className="mt-2 hidden text-[0.7rem] leading-snug text-marfim/70 md:block md:text-xs">
            {[cases[0].patient, cases[0].procedure, cases[0].time].filter(Boolean).join(" · ")}
          </p>
        </Item>
      </Stagger>
    </Section>
  );
}
