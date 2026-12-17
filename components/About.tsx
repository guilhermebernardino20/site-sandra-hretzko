"use client";

import Image from "next/image";
import { Button } from "./Button";
import { Item, Stagger } from "./Motion";
import { photos, whatsappUrl } from "@/lib/site";

/**
 * Sobre a Dra.: abertura de revista. A foto sangra até as bordas (no alto no celular, na metade esquerda no
 * computador) e o texto vem numa folha que sobe por cima dela, com o ano da formação em destaque.
 */
export function About() {
  return (
    <section id="sobre" className="relative flex min-h-screen min-h-dvh w-full snap-start flex-col overflow-hidden bg-white text-vinho md:justify-center">
      <div className="relative mt-[3.6rem] h-[52dvh] w-full shrink-0 baixo:h-[42dvh] short:h-[32dvh] md:absolute md:inset-y-0 md:left-0 md:mt-0 md:h-auto md:w-[46%]">
        <Image src={photos.about} alt="Dra. Sandra Hretzko marcando o rosto de uma paciente durante o atendimento" fill sizes="(min-width: 768px) 46vw, 100vw" className="object-cover object-top md:object-[12%_0%] lg:object-top" />
      </div>

      <div className="relative -mt-8 flex-1 rounded-t-[2rem] bg-white px-6 pt-6 pb-[4.5rem] md:mt-0 md:ml-[46%] md:flex-none md:rounded-none md:px-[6vw] md:pt-[7vh] md:pb-0">
        <Stagger className="mx-auto max-w-xl md:mx-0">
          <Item>
            <p className="eyebrow kicker mb-[1.2vh] text-oliva">Sobre a Dra. Sandra</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,6.6vh),5.4rem)] leading-[0.95] tracking-tighter uppercase md:text-[clamp(2.1rem,min(5.6vw,8vh),5.4rem)]">
              Ciência com <span className="text-caramelo">propósito.</span>
            </h2>
          </Item>
          <Item className="mt-[2.2vh] flex items-end gap-4 md:mt-[5vh] md:gap-7">
            <p className="font-display text-[4.2rem] leading-[0.75] text-caramelo baixo:text-[3.2rem] md:text-[min(8rem,11vw)]">1998</p>
            <p className="lead text-[0.82rem] leading-snug md:max-w-[15rem] md:text-[1rem] md:leading-relaxed">Cirurgiã-dentista formada pela PUC-PR.</p>
          </Item>
          <Item>
            <p className="lead mt-[4vh] hidden text-[1rem] leading-[1.8] md:block">
              Depois de anos reabilitando sorrisos, percebeu que muitos pacientes ainda não se sentiam satisfeitos com a própria imagem no
              espelho, e foi buscar a harmonização facial, sempre respeitando os traços de cada pessoa.
            </p>
            <blockquote className="mt-[2.6vh] rounded-sm bg-marfim px-5 py-4 baixo:py-3 short:hidden md:mt-[4vh] md:px-7 md:py-6">
              <p className="fat-sm text-[0.95rem] leading-snug tracking-tight text-caramelo baixo:text-[0.82rem] md:text-xl">“Cuido de pessoas respeitando os seus traços.”</p>
              <footer className="eyebrow mt-2 !text-[0.58rem] text-oliva">Dra. Sandra Hretzko · Harmonização orofacial</footer>
            </blockquote>
          </Item>
          <Item className="mt-[4vh] hidden md:block">
            <Button href={whatsappUrl} variant="brown">
              Agendar com a Dra. Sandra
            </Button>
          </Item>
        </Stagger>
      </div>
    </section>
  );
}
