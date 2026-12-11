"use client";

import Image from "next/image";
import { Section } from "./Section";
import { Button } from "./Button";
import { Item, MaskLine, Reveal, Stagger } from "./Motion";
import { motion } from "framer-motion";
import { photos, site, whatsappUrl } from "@/lib/site";
import { useLoaded } from "@/lib/useLoaded";

// Informações que sustentam a confiança logo na primeira tela
const facts = [
  { k: "Formação", v: "PUC-PR, 1998" },
  { k: "Atendimento", v: "Terças e quintas" },
  { k: "Consultório", v: "Pinhais, Paraná" },
];

export function Hero() {
  const loaded = useLoaded();

  return (
    <Section id="inicio" theme="white" compact>
      <Stagger animate={loaded ? "visible" : "hidden"} viewport={undefined} className="grid items-center gap-[2.5vh] md:grid-cols-12 md:gap-16">
        <div className="@container md:col-span-7">
          <Item>
            <p className="eyebrow kicker mb-[2.4vh] text-caramelo">Harmonização orofacial natural</p>
          </Item>
          <motion.h1 className="text-[clamp(2rem,min(12.2cqw,12.5vh),8.2rem)] leading-[0.95] whitespace-nowrap">
            <MaskLine>Realçar</MaskLine>
            <MaskLine>
              o que já é <span className="text-caramelo">seu</span>
            </MaskLine>
          </motion.h1>
          <Item>
            <p className="lead mt-[3vh] max-w-[26rem] text-[0.98rem] leading-[1.75] md:text-[1.08rem]">
              A estética unida à naturalidade e ao propósito, para que você continue se reconhecendo no espelho.
            </p>
          </Item>
          <Item className="mt-[3.4vh] flex flex-wrap items-center gap-3">
            <Button href={whatsappUrl} variant="brown">
              Agendar avaliação
            </Button>
            <div className="hidden sm:block">
              <Button href="#procedimentos" variant="ghost">
                Procedimentos
              </Button>
            </div>
          </Item>
          <Item className="hidden md:block">
            <dl className="mt-[6vh] grid max-w-xl grid-cols-3 gap-6 border-t border-vinho/15 pt-[2.2vh]">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="eyebrow !text-[0.56rem] text-caramelo">{f.k}</dt>
                  <dd className="mt-1.5 font-display text-[1.05rem] leading-tight">{f.v}</dd>
                </div>
              ))}
            </dl>
          </Item>
        </div>

        <Item className="md:col-span-5">
          <div className="relative mx-auto w-full md:max-w-[24rem]">
            {/* contorno em arco, levemente deslocado, como moldura */}
            <div aria-hidden className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-t-[999px] border border-caramelo/50 md:block" />
            <div className="relative h-[34vh] w-full overflow-hidden baixo:h-[32vh] short:h-[22vh] rounded-sm md:h-[67vh] md:rounded-t-[999px] md:rounded-b-none">
              <Reveal className="absolute inset-0">
                <Image src={photos.hero} alt={`${site.name}, ${site.profession.toLowerCase()}`} fill loading="eager" fetchPriority="high" sizes="(min-width: 768px) 26vw, 90vw" className="parallax object-cover object-[50%_22%] md:object-[56%_40%]" />
              </Reveal>
            </div>
            <p className="eyebrow mt-[2.2vh] hidden !text-[0.56rem] md:block" style={{ textAlign: "right" }}>
              {site.name} · {site.profession}
            </p>
          </div>
        </Item>
      </Stagger>
    </Section>
  );
}
