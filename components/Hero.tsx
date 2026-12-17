import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Section } from "./Section";
import { Button } from "./Button";
import { photos, site, whatsappUrl } from "@/lib/site";

// Informações que sustentam a confiança logo na primeira tela
const facts = [
  { k: "Formação", v: "PUC-PR, 1998" },
  { k: "CRO/PR", v: "12411" },
  { k: "Consultório", v: "Pinhais, Paraná" },
];

// ordem de entrada de cada bloco (ver .entra em globals.css)
const ordem = (n: number) => ({ "--n": n }) as CSSProperties;

/** Linha do título que sobe de dentro de uma máscara. */
function Linha({ children }: { children: ReactNode }) {
  return (
    <span className="block overflow-hidden pt-[0.3em] pr-[0.12em] pb-[0.22em] -mt-[0.3em] -mr-[0.12em] -mb-[0.22em]">
      <span className="entra-linha block" style={ordem(1)}>{children}</span>
    </span>
  );
}

/**
 * Primeira tela. A entrada é só CSS: no celular, o texto e a foto aparecem sem esperar o JavaScript.
 */
export function Hero() {
  return (
    /* celular: a foto vira o fundo da tela inteira e o texto, claro, fica embaixo dela */
    <Section id="inicio" theme="white" compact className="isolate max-md:bg-[#2a1113] max-md:text-marfim max-md:[&>div]:static max-md:[&>div]:mb-0 max-md:[&>div]:pb-[max(4vh,1.75rem)]">
      <div className="grid items-center gap-[2.5vh] md:grid-cols-12 md:gap-16">
        <div className="@container md:col-span-7">
          <div className="entra" style={ordem(0)}>
            <p className="eyebrow kicker mb-[2.4vh] text-caramelo max-md:text-areia">Especialista em Harmonização Orofacial</p>
          </div>
          <h1 className="text-[clamp(2rem,min(12.2cqw,12.5vh),8.2rem)] leading-[0.95] whitespace-nowrap">
            <Linha>Realçar</Linha>
            <Linha>
              o que já é <span className="text-caramelo max-md:text-areia">seu</span>
            </Linha>
          </h1>
          <div className="entra" style={ordem(2)}>
            <p className="lead mt-[3vh] max-w-[26rem] text-[0.98rem] leading-[1.75] md:text-[1.08rem]">
              A estética unida à naturalidade e ao propósito, para que você continue se reconhecendo no espelho.
            </p>
          </div>
          <div className="entra mt-[3.4vh] flex flex-wrap items-center gap-3" style={ordem(3)}>
            <Button href={whatsappUrl} variant="brown" className="max-md:border-marfim max-md:bg-marfim max-md:text-vinho">
              Agendar avaliação
            </Button>
            <div className="hidden sm:block">
              <Button href="#procedimentos" variant="ghost">
                Procedimentos
              </Button>
            </div>
          </div>
          <div className="entra hidden md:block" style={ordem(4)}>
            <dl className="mt-[6vh] grid max-w-xl grid-cols-3 gap-6 border-t border-vinho/15 pt-[2.2vh]">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="eyebrow !text-[0.56rem] text-caramelo">{f.k}</dt>
                  <dd className="mt-1.5 font-display text-[1.05rem] leading-tight">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="entra max-md:absolute max-md:inset-0 max-md:-z-10 md:col-span-5" style={ordem(5)}>
          <div className="relative mx-auto w-full max-md:h-full md:max-w-[24rem]">
            {/* contorno em arco, levemente deslocado, como moldura */}
            <div aria-hidden className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-t-[999px] border border-caramelo/50 md:block" />
            <div className="relative h-full w-full overflow-hidden md:h-[67vh] md:rounded-t-[999px]">
              <div className="entra-foto absolute inset-0" style={ordem(5)}>
                <Image src={photos.hero} alt={`${site.name}, ${site.profession.toLowerCase()}`} fill loading="eager" fetchPriority="high" sizes="(min-width: 768px) 26vw, 135vw" className="parallax object-cover object-[46%_0%] max-md:opacity-80 md:object-[56%_40%]" />
              </div>
              {/* celular: escurece a parte de baixo para o texto ler bem */}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2a1113] from-12% via-[#2a1113]/75 via-40% to-transparent to-68% md:hidden" />
            </div>
            <p className="eyebrow mt-[2.2vh] hidden !text-[0.56rem] md:block" style={{ textAlign: "right" }}>
              {site.name} · {site.profession}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
