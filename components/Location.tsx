import { Car, Clock, MapPin, Navigation, Route } from "lucide-react";
import { Section } from "./Section";
import { Item, Reveal, Stagger } from "./Motion";
import { maps, site } from "@/lib/site";

const info = [
  { icon: MapPin, label: "Endereço", value: site.address.join(", ") },
  { icon: Clock, label: "Atendimento", value: site.hours },
  { icon: Car, label: "Estacionamento", value: site.parking },
];

const outline = "border border-vinho/25 text-vinho hover:border-vinho hover:bg-vinho hover:text-marfim";

const options = [
  { label: "Maps", href: maps.route, icon: Route, cls: outline },
  { label: "Waze", href: maps.waze, icon: Navigation, cls: outline },
  { label: "Uber", href: maps.uber, icon: Car, cls: outline },
];

/** Como chegar ao consultório: endereço, horário e mapa. */
export function Location() {
  return (
    <Section id="como-chegar" theme="sand">
      <Stagger className="grid items-center gap-[3vh] md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4">
          <Item>
            <p className="eyebrow kicker mb-[1.5vh] text-oliva">Como chegar</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(4.2vw,6.6vh),4.4rem)] leading-[0.98] tracking-tighter uppercase">
              Venha nos <span className="text-caramelo">visitar.</span>
            </h2>
          </Item>
          <Item>
            <ul className="mt-[2.5vh] border-t border-vinho/15">
              {info.map((x) => (
                <li key={x.label} className="flex gap-4 border-b border-vinho/15 py-[1.4vh] md:py-4">
                  <span aria-hidden className="mt-0.5 shrink-0 text-caramelo">
                    <x.icon size={16} strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="eyebrow !text-[0.55rem] text-oliva">{x.label}</p>
                    <p className="fat-sm text-[0.9rem] leading-snug md:text-base">{x.value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Item>
          <Item className="mt-[2.5vh]">
            <p className="eyebrow mb-2 !text-[0.55rem] text-oliva">Ir até o consultório</p>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {options.map((o) => (
                <a
                  key={o.label}
                  href={o.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-shine group relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-none text-[0.66rem] tracking-[0.18em] uppercase transition-colors duration-500 fat-sm md:h-12 md:text-sm ${o.cls}`}
                >
                  <o.icon size={15} strokeWidth={1.75} className="relative transition-transform duration-500 group-hover:scale-125 md:max-lg:hidden" />
                  <span className="relative">{o.label}</span>
                </a>
              ))}
            </div>
          </Item>
        </div>

        <Item className="md:col-span-7 md:col-start-6">
          <div className="relative">
            <Reveal className="relative h-[21vh] w-full baixo:h-[18vh] short:max-md:h-[15vh] overflow-hidden rounded-sm border border-vinho/10 md:h-[62vh]">
              <iframe
                title="Mapa com a localização do consultório da Dra. Sandra Hretzko"
                src={maps.embed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full border-0 grayscale-[0.85] sepia-[0.18] transition-[filter] duration-700 hover:grayscale-0 hover:sepia-0"
              />
            </Reveal>
          </div>
        </Item>
      </Stagger>
    </Section>
  );
}
