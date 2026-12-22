"use client";

import Link from "next/link";
import { useState } from "react";
import { Car, Clock, MapPin, Navigation, Route } from "lucide-react";
import { Section } from "./Section";
import { Item, Reveal, Stagger } from "./Motion";
import { maps, site } from "@/lib/site";
import { useMapConsent } from "@/lib/consent";

const info = [
  { icon: MapPin, label: "Endereço", value: site.address.join(", ") },
  { icon: Clock, label: "Atendimento", value: site.hours },
  // no celular o rótulo já diz "Estacionamento", então o valor vai sem repetir a palavra
  { icon: Car, label: "Estacionamento", value: site.parking, curto: site.parking.replace(/^Estacionamento\s+/i, "") },
];

const outline = "border border-vinho/25 text-vinho hover:border-vinho hover:bg-vinho hover:text-marfim";

const options = [
  { label: "Maps", href: maps.route, icon: Route, cls: outline },
  { label: "Waze", href: maps.waze, icon: Navigation, cls: outline },
  { label: "Uber", href: maps.uber, icon: Car, cls: outline },
];

/**
 * Como chegar ao consultório: endereço, horário e mapa.
 * No celular é um cartão-convite (mapa em cima, endereço em destaque e um picote); no computador, texto ao lado do mapa.
 */
export function Location() {
  const [consent, , setConsent] = useMapConsent();
  const [mapaLivre, setMapaLivre] = useState(false);
  return (
    <Section id="como-chegar" theme="sand" topo>
      <Stagger className="grid gap-[2.2vh] md:grid-cols-12 md:grid-rows-[1fr_auto_auto_auto_1fr] md:items-center md:gap-x-8 md:gap-y-0">
        <Item className="md:col-span-4 md:row-start-2">
          <p className="eyebrow kicker mb-[1.5vh] text-oliva">Como chegar</p>
          <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] baixo:text-[2rem] md:text-[clamp(2.1rem,min(4.2vw,6.6vh),4.4rem)] leading-[0.98] tracking-tighter uppercase">
            Venha nos <span className="text-caramelo">visitar.</span>
          </h2>
        </Item>

        <div className="max-md:overflow-hidden max-md:rounded-[1.75rem] max-md:bg-white max-md:shadow-[0_24px_48px_-32px_rgba(88,39,44,0.45)] md:contents">
          <div onMouseLeave={() => setMapaLivre(false)} className="md:col-span-7 md:col-start-6 md:row-start-1 md:row-end-6">
          <Item>
            <Reveal className="relative h-[33dvh] w-full overflow-hidden baixo:h-[27dvh] short:max-md:h-[19dvh] md:h-[62vh] md:rounded-sm md:border md:border-vinho/10">
              {/* o mapa do Google só carrega com permissão (ele pode gravar cookies do Google) */}
              {consent === "aceito" ? (
                <>
                  <iframe
                    title="Mapa com a localização do consultório da Dra. Sandra Hretzko"
                    src={maps.embed}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-full w-full border-0 grayscale-[0.85] sepia-[0.18] transition-[filter] duration-700 hover:grayscale-0 hover:sepia-0"
                  />
                  {/* com mouse, o mapa engolia a roda e a página travava: ele só passa a responder depois de um clique */}
                  {!mapaLivre && (
                    <button type="button" onClick={() => setMapaLivre(true)} className="group/mapa absolute inset-0 hidden cursor-pointer pointer-fine:block">
                      <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-2 text-vinho opacity-0 transition-opacity group-hover/mapa:opacity-100 group-focus-visible/mapa:opacity-100">
                        Clique para mover o mapa
                      </span>
                    </button>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-areia/60 px-6 text-center text-vinho">
                  <MapPin size={22} strokeWidth={1.5} className="text-caramelo" aria-hidden />
                  <p className="max-w-xs text-[0.8rem] leading-snug">
                    O mapa é do Google e pode gravar cookies. <Link href="/privacidade" className="underline underline-offset-2">Saiba mais</Link>
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsent("aceito")}
                    className="fat-sm min-h-11 border border-vinho px-5 text-[0.66rem] tracking-[0.18em] uppercase transition-colors hover:bg-vinho hover:text-marfim"
                  >
                    Mostrar o mapa
                  </button>
                </div>
              )}
            </Reveal>
          </Item>
          </div>

          <Item className="max-md:px-5 md:col-span-4 md:row-start-3">
            <ul className="max-md:grid max-md:grid-cols-[1.15fr_1fr] max-md:gap-x-3 md:mt-[2.5vh] md:border-t md:border-vinho/15">
              {info.map((x, i) => (
                <li
                  key={x.label}
                  className={`flex gap-4 md:border-b md:border-vinho/15 md:py-4 ${i === 0 ? "max-md:relative max-md:col-span-2 max-md:py-[1.8vh]" : "max-md:pt-[1.6vh]"}`}
                >
                  <span aria-hidden className="mt-0.5 shrink-0 text-caramelo max-md:hidden">
                    <x.icon size={16} strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <p className="eyebrow !text-[0.55rem] text-oliva max-md:!tracking-[0.14em]">{x.label}</p>
                    {i === 0 ? (
                      <>
                        <p className="font-display mt-1 text-[clamp(1.2rem,6vw,1.7rem)] leading-[1.1] md:hidden">{site.address[0]}</p>
                        <p className="fat-sm text-[0.8rem] text-caramelo md:hidden">{site.address[1]}</p>
                        <p className="fat-sm hidden text-base leading-snug md:block">{x.value}</p>
                      </>
                    ) : (
                      <p className="fat-sm text-[0.82rem] leading-snug md:text-base">
                        {x.curto ? (
                          <>
                            <span className="md:hidden">{x.curto}</span>
                            <span className="hidden md:inline">{x.value}</span>
                          </>
                        ) : (
                          x.value
                        )}
                      </p>
                    )}
                  </div>
                  {/* celular: o picote do convite, com os dois recortes nas bordas do cartão */}
                  {i === 0 && (
                    <span aria-hidden className="absolute -right-5 bottom-0 -left-5 border-t border-dashed border-vinho/25 md:hidden">
                      <span className="absolute -top-[0.6rem] -left-[0.6rem] h-5 w-5 rounded-full bg-marfim" />
                      <span className="absolute -top-[0.6rem] -right-[0.6rem] h-5 w-5 rounded-full bg-marfim" />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Item>

          <Item className="max-md:mt-[2vh] max-md:px-5 max-md:pb-5 md:col-span-4 md:row-start-4 md:mt-[2.5vh]">
            <p className="eyebrow mb-2 !text-[0.55rem] text-oliva max-md:hidden">Ir até o consultório</p>
            <div role="group" aria-label="Ir até o consultório" className="grid grid-cols-3 gap-2 md:gap-3">
              {options.map((o, i) => (
                <a
                  key={o.label}
                  href={o.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-shine group relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-none text-[0.66rem] tracking-[0.18em] uppercase transition-colors duration-500 fat-sm max-md:h-14 max-md:flex-col max-md:gap-1 max-md:rounded-2xl short:max-md:h-11 short:max-md:flex-row md:h-12 md:text-sm ${o.cls} ${i === 0 ? "max-md:border-vinho max-md:bg-vinho max-md:text-marfim" : ""}`}
                >
                  <o.icon size={15} strokeWidth={1.75} className="relative transition-transform duration-500 group-hover:scale-125 md:max-lg:hidden" />
                  <span className="relative">{o.label}</span>
                </a>
              ))}
            </div>
          </Item>
        </div>
      </Stagger>
    </Section>
  );
}
