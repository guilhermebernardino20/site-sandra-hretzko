"use client";

import Image from "next/image";
import { AtSign, Clock, MapPin, MessageCircle } from "lucide-react";
import { Section } from "./Section";
import { Button } from "./Button";
import { Faq } from "./Faq";
import { Blog } from "./Blog";
import { Location } from "./Location";
import { DrawLine, Item, Reveal, Stagger } from "./Motion";
import { JozziCredit } from "./JozziCredit";
import { photos, site, whatsappUrl } from "@/lib/site";

export function AboutFooter() {
  return (
    <>
      <Section id="sobre" theme="white">
        <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-14">
          <Item className="md:col-span-5">
            <div className="relative mx-auto w-full md:max-w-md">
              <div className="relative">
                <Reveal className="relative h-[min(50vh,100vw)] w-full overflow-hidden rounded-sm short:max-md:h-[24vh] md:h-[64vh]">
                  <Image src={photos.about} alt="Dra. Sandra Hretzko marcando o rosto de uma paciente durante o atendimento" fill sizes="(min-width: 768px) 35vw, 90vw" className="object-cover object-top md:object-[12%_0%]" />
                </Reveal>
              </div>
            </div>
          </Item>
          <div className="md:col-span-7">
            <Item>
              <p className="eyebrow kicker mb-[1.5vh] text-oliva">Sobre a Dra. Sandra</p>
              <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
                Ciência com <span className="text-caramelo">propósito.</span>
              </h2>
              <p className="lead mt-[3vh] max-w-xl text-[0.92rem] leading-relaxed text-vinho md:text-[1.05rem] md:leading-[1.8]">
                Cirurgiã-dentista formada pela PUC-PR em 1998.{" "}
                <span className="hidden md:inline">
                  Depois de anos reabilitando sorrisos, percebeu que muitos pacientes ainda não se sentiam satisfeitos com a
                  própria imagem no espelho, e foi buscar a harmonização facial, sempre respeitando os traços de cada pessoa.
                </span>
              </p>
              <blockquote className="mt-[2.5vh] hidden border-l-2 border-caramelo pl-5 md:block">
                <p className="fat-sm text-xl leading-snug tracking-tight text-caramelo">“Cuido de pessoas respeitando os seus traços.”</p>
                <footer className="eyebrow mt-2 !text-[0.58rem] text-oliva">Dra. Sandra Hretzko</footer>
              </blockquote>
            </Item>
            <Item>
              <ol className="mt-[3vh] grid grid-cols-2 gap-3 baixo:hidden md:gap-6">
                {[
                  ["1998", "Odontologia", "PUC-PR"],
                  ["Hoje", "Harmonização orofacial", "Naturalidade e sutileza"],
                ].map(([k, t, d]) => (
                  <li key={k} className="group relative border-t border-caramelo/30 pt-3 transition-colors duration-500 hover:border-caramelo">
                    <span aria-hidden className="absolute -top-1 left-0 h-2 w-2 rounded-full bg-caramelo transition-transform duration-500 group-hover:scale-150" />
                    <DrawLine className="absolute -top-px left-0 w-full bg-caramelo" />
                    <p className="eyebrow !text-[0.52rem] text-oliva">{k}</p>
                    <p className="fat-sm mt-1 text-[0.78rem] leading-tight md:text-base">{t}</p>
                    <p className="mt-1 hidden text-xs text-vinho/70 md:block">{d}</p>
                  </li>
                ))}
              </ol>
            </Item>
            <Item className="mt-[3vh] hidden md:block">
              <Button href={whatsappUrl} variant="brown">
                Agendar com a Dra. Sandra
              </Button>
            </Item>
          </div>
        </Stagger>
      </Section>

      <Blog />

      <Faq />

      <Location />

      <Section
        id="contato"
        theme="brown"
        compact
        art={
          // flor pintada do Manual de Marca (fundo vinho), esmaecida na borda esquerda
          <Image
            data-drift
            src="/brand/flor-pintada.jpg"
            alt=""
            width={1672}
            height={941}
            sizes="(min-width: 768px) 70vw, 220vw"
            quality={75}
            style={{
              maskImage: "linear-gradient(to right, transparent, black 40%), linear-gradient(to bottom, black 55%, transparent 92%)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 40%), linear-gradient(to bottom, black 55%, transparent 92%)",
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
            className="absolute top-0 right-0 h-[72%] w-[75%] object-cover object-left opacity-50 md:h-[78%] md:w-[55%] md:opacity-40 lg:opacity-100"
          />
        }
      >
        <Stagger className="flex flex-col gap-[4vh]">
          <Item>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-horizontal-claro.svg" alt="Dra. Sandra Hretzko, Harmonização Orofacial" loading="lazy" decoding="async" width={473} height={163} className="mb-[3vh] h-[9vh] max-h-[4.6rem] w-auto short:h-[7vh] md:h-[7vh] md:max-h-20" />
            <h2 className="text-[clamp(2rem,min(9.4vw,8vh),7rem)] leading-[0.95] tracking-tighter whitespace-nowrap uppercase">
              <span className="block">Pronta para</span>
              <span className="block">
                se <span className="text-areia">reconhecer?</span>
              </span>
            </h2>
            <div className="mt-[3vh]">
              <span className="inline-block">
                <Button href={whatsappUrl} variant="light">
                  Agendar Avaliação
                </Button>
              </span>
            </div>
          </Item>
          <Item>
            <ul className="flex flex-wrap gap-x-6 gap-y-0 border-t border-marfim/25 pt-[2.5vh] text-sm">
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="link-draw flex min-h-11 items-center gap-2 hover:text-areia md:min-h-0">
                  <MessageCircle size={15} strokeWidth={1.5} /> WhatsApp
                </a>
              </li>
              <li>
                <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer" className="link-draw flex min-h-11 items-center gap-2 hover:text-areia md:min-h-0">
                  <AtSign size={15} strokeWidth={1.5} /> {site.instagram}
                </a>
              </li>
              <li className="flex items-center gap-2 py-2 md:py-0">
                <MapPin size={15} strokeWidth={1.5} /> {site.address.join(" · ")}
              </li>
              <li className="flex items-center gap-2 py-2 md:py-0">
                <Clock size={15} strokeWidth={1.5} /> {site.hours}
              </li>
            </ul>
            <p className="mt-[2.5vh] text-[0.68rem] tracking-[0.16em] text-marfim/75 uppercase">
              {site.name} · {site.profession}
              {site.cro ? ` · ${site.cro}` : ""} · CNPJ {site.cnpj}
            </p>
            <div className="mt-[3vh] flex border-t border-marfim/25 pt-[2vh] md:justify-center">
              <JozziCredit />
            </div>
          </Item>
        </Stagger>
      </Section>
    </>
  );
}
