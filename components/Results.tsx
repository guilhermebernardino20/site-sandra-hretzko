"use client";

import { tabKeys } from "@/lib/tabKeys";
import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Section } from "./Section";
import { Button } from "./Button";
import { BeforeAfter } from "./BeforeAfter";
import { Item, Stagger } from "./Motion";
import { cases } from "@/lib/cases";
import { whatsappUrl } from "@/lib/site";

/** Resultados naturais: antes e depois com o depoimento de cada paciente (ver lib/cases.ts). */
export function Results() {
  const [i, setI] = useState(0);
  const c = cases[i];
  const strip = useRef<HTMLDivElement>(null);
  const go = (d: 1 | -1) => setI((v) => (v + d + cases.length) % cases.length);
  // mantém o botão do caso ativo visível na fileira
  useEffect(() => {
    // rola só a fileira (scrollIntoView arrastaria a página inteira até esta seção)
    const box = strip.current;
    const el = box?.children[i] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [i]);

  return (
    <Section id="resultados" theme="wine">
      <Stagger>
        <Item className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow kicker mb-[1.5vh] text-[#DAD4C9]">Resultados naturais</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] baixo:text-[2rem] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Resultados que ninguém <span className="text-areia">percebe.</span>
            </h2>
          </div>
          <p className="hidden max-w-xs leading-snug text-marfim/85 md:block md:text-base">Quem vê, nota você, não o procedimento.</p>
        </Item>

        {/* os casos se escolhem logo abaixo do título, antes da foto, para serem vistos de cara */}
        <Item className="mt-[2.2vh] baixo:mt-[1.4vh]">
          <div className="flex items-center gap-2 md:max-w-xl">
            <button type="button" onClick={() => go(-1)} aria-label="Caso anterior" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-marfim/40 transition-colors hover:bg-marfim hover:text-caramelo">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <div role="tablist" aria-label="Casos" ref={strip} className="relative flex min-w-0 flex-1 gap-2 md:max-lg:gap-1 overflow-x-auto scroll-smooth py-1 [&::-webkit-scrollbar]:hidden">
              {cases.map((x, k) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  id={`case-tab-${k}`}
                  aria-selected={k === i}
                  aria-controls="case-panel"
                  aria-label={`Caso ${k + 1}`}
                  tabIndex={k === i ? 0 : -1}
                  onClick={() => setI(k)}
                  onKeyDown={(e) => tabKeys(e, k, cases.length, setI, "case-tab")}
                  className={`fat-sm h-10 w-10 md:max-lg:h-8 md:max-lg:w-8 shrink-0 rounded-full border text-[0.8rem] transition-all duration-300 ${
                    k === i ? "border-[#DAD4C9] bg-[#DAD4C9] text-vinho" : "border-marfim/40 text-marfim hover:border-marfim hover:bg-marfim/10"
                  }`}
                >
                  {String(k + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Próximo caso" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-marfim/40 transition-colors hover:bg-marfim hover:text-caramelo">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
            <span className="eyebrow hidden shrink-0 !text-[0.6rem] text-[#DAD4C9] sm:block md:max-lg:hidden">
              {String(i + 1).padStart(2, "0")} / {String(cases.length).padStart(2, "0")}
            </span>
          </div>
        </Item>

        <Item className="mt-[1.8vh] grid grid-cols-[minmax(0,1fr)] items-center gap-[2vh] baixo:mt-[1.2vh] baixo:gap-[1.2vh] md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            <BeforeAfter key={c.id} data={c} className="w-full" />
          </div>

          <div className="md:col-span-5">
            <div id="case-panel" role="tabpanel" aria-labelledby={`case-tab-${i}`} aria-live="polite">
            <AnimatePresence mode="wait">
              <m.figure
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                {c.quote && (
                  <>
                    <Quote size={26} strokeWidth={1.5} className="text-[#DAD4C9]" />
                    <blockquote className="fat-sm mt-2 text-[1rem] leading-snug md:mt-4 md:text-[1.5rem]">“{c.quote}”</blockquote>
                  </>
                )}
                <figcaption className={c.quote ? "mt-3 md:mt-5" : ""}>
                  {c.patient && <p className="eyebrow !text-[0.62rem] text-[#DAD4C9]">{c.patient}</p>}
                  <p className="font-display mt-1 text-[1.4rem] leading-tight md:text-[2.2rem]">{c.procedure}</p>
                  {c.note && <p className="mt-2 text-[0.82rem] leading-relaxed text-marfim/90 baixo:mt-1 baixo:leading-snug md:mt-4 md:text-[0.95rem]">{c.note}</p>}
                  <p className="eyebrow mt-3 !text-[0.6rem] text-[#DAD4C9] baixo:hidden">{c.time ?? "Arraste a foto para comparar"}</p>
                </figcaption>
              </m.figure>
            </AnimatePresence>
            </div>

            <div className="mt-[2vh] hidden md:block">
              <Button href={whatsappUrl} variant="light">
                Quero um resultado natural
              </Button>
            </div>
            <p className="mt-[1.5vh] text-[0.65rem] leading-snug text-marfim/60 baixo:mt-1 max-md:pr-14">
              Resultados variam de pessoa para pessoa. Imagens publicadas com autorização.
            </p>
          </div>
        </Item>
      </Stagger>
    </Section>
  );
}
