"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Section } from "./Section";
import { Item, Stagger } from "./Motion";
import { tabKeys } from "@/lib/tabKeys";
import { protocolos } from "@/lib/protocolos";
import { waLink } from "@/lib/site";

// cada fase um tom da marca, do mais claro ao mais profundo
const TONS = [
  { topo: "bg-marfim text-vinho", numero: "text-caramelo", aba: "border-caramelo bg-marfim text-vinho" },
  { topo: "bg-caramelo text-marfim", numero: "text-marfim", aba: "border-caramelo bg-caramelo text-marfim" },
  { topo: "bg-vinho text-marfim", numero: "text-marfim", aba: "border-vinho bg-vinho text-marfim" },
];

/** Protocolos por fase da pele: três colunas no computador; no celular um por vez, com o objetivo de cada tratamento ao toque. */
export function ProtocolPlans() {
  const [i, setI] = useState(0);
  const [aberto, setAberto] = useState("0-0"); // "cartão-item" com o objetivo à mostra
  const trocar = (k: number) => {
    setI(k);
    setAberto(`${k}-0`);
  };

  return (
    <Section id="protocolos" theme="white" compact>
      <Stagger>
        <Item className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow kicker mb-[1vh] text-caramelo">Protocolos</p>
            <h2 className="text-[clamp(1.7rem,min(7.6vw,4.6vh),2.8rem)] leading-[0.98] tracking-tighter uppercase">
              Um cuidado para cada <span className="text-caramelo">fase.</span>
            </h2>
          </div>
          <p className="hidden max-w-xs text-[0.78rem] leading-relaxed text-vinho/80 lg:block">
            A idade é um ponto de partida: o plano é definido na avaliação.
          </p>
        </Item>

        <Item className="mt-[1.8vh]">
          <div role="tablist" aria-label="Protocolos por idade" className="grid grid-cols-3 gap-2 lg:hidden">
            {protocolos.map((p, k) => (
              <button
                key={p.idade}
                type="button"
                role="tab"
                id={`plano-tab-${k}`}
                aria-selected={k === i}
                aria-controls={`plano-${k}`}
                tabIndex={k === i ? 0 : -1}
                onClick={() => trocar(k)}
                onKeyDown={(e) => tabKeys(e, k, protocolos.length, trocar, "plano-tab")}
                className={`font-display min-h-12 touch-manipulation rounded-full border text-[1.3rem] leading-none transition-colors ${k === i ? TONS[k].aba : "border-vinho/15 text-vinho/70"}`}
              >
                {p.idade}
              </button>
            ))}
          </div>

          <div className="mt-3 grid lg:mt-0 lg:grid-cols-3 lg:gap-5">
            {protocolos.map((p, k) => (
              <article
                key={p.idade}
                id={`plano-${k}`}
                aria-labelledby={`plano-titulo-${k}`}
                className={`col-start-1 row-start-1 min-w-0 flex-col overflow-hidden rounded-3xl border border-vinho/10 bg-white shadow-[0_24px_50px_-34px_rgba(88,39,44,0.5)] lg:col-auto lg:row-auto lg:flex ${k === i ? "flex" : "hidden"}`}
              >
                <header className={`px-5 py-4 lg:py-[2vh] xl:px-6 ${TONS[k].topo}`}>
                  <p className="eyebrow opacity-80">Protocolo</p>
                  <h3 id={`plano-titulo-${k}`} className={`mt-1 text-[2.8rem] leading-[0.9] lg:text-[clamp(2.4rem,6vh,3.6rem)] ${TONS[k].numero}`}>
                    {p.idade}
                  </h3>
                  <p className="lead mt-2 text-[0.72rem] leading-snug opacity-95 lg:min-h-[5.6em] lg:text-[0.68rem] xl:text-[0.72rem]">
                    <span className="sr-only">Objetivo: </span>
                    {p.objetivo}
                  </p>
                </header>

                <ol className="divide-y divide-vinho/10 px-5 xl:px-6">
                  {p.itens.map(([nome, detalhe, para], j) => {
                    const on = aberto === `${k}-${j}`;
                    return (
                      <li key={nome} className="lg:py-[0.65vh]">
                        {/* celular: toque abre o objetivo; no computador ele fica sempre à mostra */}
                        <button
                          type="button"
                          aria-expanded={on}
                          aria-controls={`plano-${k}-${j}`}
                          onClick={() => setAberto(on ? "" : `${k}-${j}`)}
                          className="flex min-h-12 w-full touch-manipulation items-center justify-between gap-3 text-left lg:pointer-events-none lg:min-h-0 [@media(min-width:1024px)_and_(max-height:880px)]:pointer-events-auto [@media(min-width:1024px)_and_(max-height:880px)]:min-h-9"
                        >
                          <span className="min-w-0">
                            <span className="fat-sm block text-[0.74rem] leading-snug lg:text-[0.68rem] xl:text-[0.72rem]">{nome}</span>
                            {detalhe && <span className="mt-0.5 block text-[0.62rem] leading-snug text-caramelo lg:text-[0.58rem] xl:text-[0.62rem]">{detalhe}</span>}
                          </span>
                          <Plus size={16} strokeWidth={1.5} aria-hidden className={`shrink-0 text-caramelo transition-transform lg:hidden [@media(min-width:1024px)_and_(max-height:880px)]:block ${on ? "rotate-45" : ""}`} />
                        </button>
                        <p
                          id={`plano-${k}-${j}`}
                          className={`lead pb-3 text-[0.72rem] leading-snug text-vinho/80 lg:mt-0.5 lg:block lg:pb-0 lg:text-[0.64rem] xl:text-[0.68rem] ${on ? "block" : "hidden [@media(min-width:1024px)_and_(max-height:880px)]:hidden"}`}
                        >
                          {para}
                        </p>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-auto p-4 pt-3 xl:px-6">
                  <a
                    href={waLink(`Olá, Dra. Sandra! Gostaria de saber mais sobre o protocolo ${p.idade}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fat-sm flex min-h-12 touch-manipulation items-center justify-center gap-2 rounded-full bg-vinho px-4 text-center text-[0.8rem] text-marfim transition-colors hover:bg-caramelo lg:min-h-11"
                  >
                    Quero o protocolo {p.idade}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Item>
      </Stagger>
    </Section>
  );
}
