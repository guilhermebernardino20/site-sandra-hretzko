"use client";

import Image from "next/image";
import Link from "next/link";
import { AtSign, Clock, MapPin, MessageCircle } from "lucide-react";
import { Section } from "./Section";
import { Button } from "./Button";
import { About } from "./About";
import { Faq } from "./Faq";
import { Blog } from "./Blog";
import { Location } from "./Location";
import { Item, Stagger } from "./Motion";
import { JozziCredit } from "./JozziCredit";
import { photos, site, whatsappUrl } from "@/lib/site";

export function AboutFooter() {
  return (
    <>
      <About />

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
              {site.cro ? ` · ${site.cro}` : ""} · CNPJ {site.cnpj} ·{" "}
              <Link href="/privacidade" className="underline underline-offset-2 hover:text-areia">
                Privacidade e cookies
              </Link>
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
