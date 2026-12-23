"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { tabKeys } from "@/lib/tabKeys";
import { Section } from "./Section";
import { Item, Stagger } from "./Motion";
import { waLink } from "@/lib/site";
import { useAnatomy } from "./anatomy/useAnatomy";
import { PROCEDIMENTOS as procedures, RESPOSTAS_FIO } from "@/lib/procedimentos";
import { FIOS, SCENES, type Fio } from "./anatomy/scenes";

// Anatomia 3D: só baixa o código (three.js) e os modelos quando o cartão se aproxima, e só no navegador
const AnatomyStage = dynamic(() => import("./anatomy/AnatomyStage"), { ssr: false });
// fundo comum aos quadros da foto e da anatomia
const STAGE_BG = "bg-[radial-gradient(120%_75%_at_50%_40%,#ffffff_0%,rgb(244_241_238/0.85)_55%,rgb(218_212_201/0.55)_100%)]";

const num = (k: number) => String(k + 1).padStart(2, "0");

// Sobre a ilustração 3D: o que ela mostra e a licença do modelo (aparece no painel 3D e na faixa do celular)
const infoText = (
  <>
    Ilustração educativa e esquemática: as marcas indicam regiões, não a técnica, os pontos exatos, a profundidade ou as doses de aplicação. As
    animações são conceituais e não representam resultados. Rosto feminino adaptado no site a partir do modelo anatômico de um adulto do{" "}
    <a href="https://www.z-anatomy.com" target="_blank" rel="noopener noreferrer" className="underline">
      Z-Anatomy
    </a>{" "}
    (a partir do BodyParts3D © DBCLS),{" "}
    <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer" className="underline">
      CC BY-SA 4.0
    </a>
    .
  </>
);

export function Procedures() {
  const [i, setI] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const { capable, enabled, inView, reduced } = useAnatomy(cardRef);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [info, setInfo] = useState(false);
  const [fio, setFio] = useState<Fio>("tracao");
  const [dragged, setDragged] = useState(false);
  const [pergunta, setPergunta] = useState(0); // uma pergunta por vez, a mesma ao trocar de procedimento
  const [abertas, setAbertas] = useState<number[]>([0]); // celular: perguntas abertas
  const tabs = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const show3d = enabled && !failed;
  const on3d = show3d && ready;

  // se o 3D sair (tela estreita ou erro), a foto volta e o próximo carregamento recomeça do zero
  useEffect(() => {
    if (!show3d) setReady(false);
  }, [show3d]);

  // celular: a aba aberta fica centralizada na faixa (rola só a faixa, nunca a página)
  useEffect(() => {
    const strip = tabs.current;
    const tab = strip?.children[i] as HTMLElement | undefined;
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [i, reduced]);

  // celular: deslizar o texto para o lado troca de procedimento (a rolagem vertical continua livre)
  const onSwipeStart = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch" || matchMedia("(min-width: 768px)").matches || (e.target as HTMLElement).closest("[data-lab],a,button")) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: React.PointerEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(e.clientY - s0.y) * 1.6) setI((v) => Math.min(procedures.length - 1, Math.max(0, v + (dx < 0 ? 1 : -1))));
  };

  // fios: ao escolher o tipo, abre a pergunta que muda com ele
  const escolherFio = (id: Fio) => {
    setFio(id);
    const abre = RESPOSTAS_FIO[id]?.abre;
    if (abre) {
      const j = procedures[0].perguntas.findIndex((x) => x.curto === abre);
      setPergunta(j);
      setAbertas((v) => (v.includes(j) ? v : [...v, j]));
    }
  };

  const legenda = i === 0 && on3d ? FIOS.find((f) => f.id === fio)!.legenda : SCENES[i].legenda;

  return (
    <Section id="procedimentos" compact wide topo>
      <Stagger>
        <Item className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="eyebrow kicker mb-[1.5vh] text-oliva">Procedimentos</p>
            <h2 className="text-[clamp(1rem,4.4vw,1.25rem)] md:text-[clamp(1.7rem,min(3.3vw,4.2vh),2.6rem)] lg:text-[clamp(1.5rem,min(2.3vw,4.2vh),2.3rem)] leading-[1.08] uppercase">
              A indicação é sempre individualizada. <span className="block text-caramelo">Depende de uma avaliação facial criteriosa.</span>
            </h2>
          </div>
          <p className="hidden max-w-[15rem] text-[0.8rem] leading-relaxed tall:block">
            Prazos são médias; na avaliação você recebe uma estimativa honesta para o seu caso.
          </p>
        </Item>

        <Item className="mt-[2vh] grid grid-cols-[minmax(0,1fr)] gap-[1.6vh] lg:mt-[2.6vh] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 xl:gap-10">
          {/* Lista (desktop) / abas rolantes (celular) */}
          <div className="min-w-0">
            <div ref={tabs} role="tablist" aria-label="Procedimentos" className="-mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 pb-1 [mask-image:linear-gradient(to_right,transparent,#000_1.25rem,#000_calc(100%-1.75rem),transparent)] lg:mx-0 lg:scroll-px-0 lg:[mask-image:none] lg:h-full lg:flex-col lg:justify-between lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
              {procedures.map((x, k) => {
                const on = k === i;
                return (
                  <button
                    key={x.name}
                    type="button"
                    role="tab"
                    id={`proc-tab-${k}`}
                    aria-selected={on}
                    aria-controls={`proc-panel-${k}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setI(k)}
                    onKeyDown={(e) => tabKeys(e, k, procedures.length, setI, "proc-tab")}
                    className={`group group relative flex h-11 baixo:h-10 min-w-[10.75rem] shrink-0 snap-start items-center justify-center gap-2 rounded-full border px-4 text-left whitespace-nowrap transition-all duration-500 lg:h-auto lg:w-auto lg:min-w-0 lg:justify-start lg:gap-3 lg:rounded-none lg:border-0 lg:border-b lg:border-caramelo/25 lg:px-0 lg:py-[0.85vh] ${
                      on ? "border-caramelo bg-caramelo text-marfim lg:bg-transparent lg:text-caramelo" : "border-vinho/20 hover:border-caramelo lg:hover:pl-2"
                    }`}
                  >
                    <span className={`eyebrow !text-[0.6rem] ${on ? "text-marfim lg:text-caramelo" : "text-oliva"}`}>{num(k)}</span>
                    <span className="fat-sm text-[0.8rem] tracking-tight lg:text-[0.95rem] xl:text-base">{x.name}</span>
                    {on && <span aria-hidden className="ml-auto hidden h-px w-8 bg-caramelo lg:block" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detalhe */}
          <div className="min-w-0">
            {/* Todos os painéis ocupam a mesma célula: o cartão tem sempre a altura do maior */}
            <div
              ref={cardRef}
              role="presentation"
              onPointerDown={onSwipeStart}
              onPointerUp={onSwipeEnd}
              onPointerCancel={() => (swipe.current = null)}
              data-anatomia={on3d || undefined}
              data-tres={show3d || undefined}
              data-alto={(capable && !failed) || undefined}
              className="group/card relative grid touch-pan-y overflow-hidden rounded-sm border border-vinho/10 bg-marfim p-3.5 text-vinho max-md:rounded-xl max-md:border-0 max-md:bg-transparent max-md:p-0 [--bh:clamp(6.5rem,15vh,9.5rem)] data-[alto]:[--bh:clamp(13.5rem,calc(100dvh-39rem),22rem)] max-[374px]:data-[alto]:[--bh:clamp(8.75rem,calc(100dvh-39rem),22rem)] [@media(max-height:700px)]:data-[alto]:[--bh:11rem] md:p-6 md:max-lg:data-[tres]:min-h-[min(31rem,50vh)] lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:[--stage:clamp(11rem,calc(100dvh-41.25rem),28rem)]"
            >
              {/* celular: a ilustração anatômica em quadro fixo (renderizado do próprio modelo 3D), sem o custo do WebGL
                  nem gesto disputando a rolagem; só o quadro do procedimento aberto é baixado */}
              <div className="relative col-start-1 row-start-1 -mx-3.5 -mt-3.5 mb-3.5 h-[var(--bh)] overflow-hidden max-md:mx-0 max-md:mt-0 max-md:rounded-xl max-md:border border-b border-vinho/10 bg-[radial-gradient(120%_75%_at_50%_40%,#ffffff_0%,rgb(244_241_238/0.85)_55%,rgb(218_212_201/0.55)_100%)] short:hidden md:hidden">
                <Image
                  key={i}
                  src={`/anatomia/${String(i + 1).padStart(2, "0")}.webp`}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 100vw, 1px"
                  className="animate-[ld-fade_0.5s_ease-out] motion-reduce:animate-none object-cover group-data-[anatomia]/card:invisible group-data-[anatomia]/card:[transition:visibility_0s_0.8s]"
                />
                <p aria-hidden className="eyebrow absolute top-3 left-3.5 !text-[0.5rem] text-oliva group-data-[tres]/card:hidden [text-shadow:0_0_2px_#fff,0_0_5px_#fff]">Anatomia 3D</p>
                <p aria-hidden className="eyebrow absolute inset-x-3.5 bottom-2.5 !text-[0.5rem] leading-snug text-vinho/75 group-data-[tres]/card:hidden [text-shadow:0_0_2px_#fff,0_0_5px_#fff]">{SCENES[i].legenda}</p>
                <button
                  type="button"
                  aria-expanded={info}
                  aria-controls="anatomia-info-m"
                  aria-label="Sobre esta ilustração 3D"
                  onClick={() => setInfo((v) => !v)}
                  className="absolute top-1.5 right-1.5 after:absolute after:-inset-2 grid size-8 place-items-center rounded-full text-caramelo transition-colors hover:bg-caramelo/10 focus-visible:outline-caramelo group-data-[tres]/card:hidden"
                >
                  <Info size={13} strokeWidth={1.5} aria-hidden />
                </button>
              </div>
              <div id="anatomia-info-m" hidden={!info} className="absolute inset-x-3 top-11 z-[2] rounded-sm bg-white/95 p-3 text-[0.6rem] leading-snug text-vinho/90 shadow-sm group-data-[tres]/card:hidden md:hidden">
                {infoText}
              </div>
              {procedures.map((p, k) => {
                const on = k === i;
                const q = Math.min(pergunta, p.perguntas.length - 1);
                return (
                  <div
                    key={p.name}
                    role="tabpanel"
                    id={`proc-panel-${k}`}
                    aria-labelledby={`proc-tab-${k}`}
                    aria-hidden={!on}
                    className={`col-start-1 row-start-2 transition-[opacity,transform,visibility] duration-500 short:row-start-1 md:row-start-1 lg:flex lg:flex-col lg:pt-[calc(var(--stage)+1.1rem)] ${on ? "visible translate-y-0 opacity-100" : "max-md:hidden invisible translate-y-3 opacity-0"}`}
                  >
                    <div className="flex gap-4 lg:flex-1">
                    {/* foto do procedimento (tablet) */}
                    <div className="relative order-last hidden w-[13rem] shrink-0 overflow-hidden rounded-sm transition-opacity duration-700 group-data-[anatomia]/card:opacity-0 md:block md:max-lg:group-data-[tres]/card:w-[17rem] lg:hidden">
                      <Image src={p.photo[0]} alt="" fill sizes="220px" style={{ objectPosition: p.photo[1] }} className="object-cover" />
                      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-vinho/60 via-transparent to-transparent" />
                      <span aria-hidden className="fat absolute bottom-3 left-4 text-5xl leading-none text-marfim/90">{num(k)}</span>
                    </div>
                    <div className={`min-w-0 flex-1 max-md:flex max-md:flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6 ${k === 0 && !show3d ? "lg:grid-rows-[auto_auto_1fr]" : "lg:grid-rows-[auto_1fr]"}`}>
                    <div className="flex items-center gap-3 lg:contents">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-caramelo/30 md:hidden">
                        <Image src={p.photo[0]} alt="" fill sizes="(max-width: 767px) 128px, 1px" style={{ objectPosition: p.photo[1] }} className="object-cover" />
                      </div>
                      <h3 className="lg:flex lg:min-h-[2.4em] lg:items-center text-[0.95rem] leading-[1.15] tracking-tight lg:text-[1.2rem] xl:text-[1.35rem]">{p.titulo}</h3>
                    </div>

                    {/* sem os botões sobre o 3D (aparelho sem 3D ou tela baixa), o tipo de fio é escolhido aqui */}
                    {k === 0 && (
                      <div role="group" aria-label="Tipos de fio" className={`mt-2 flex-wrap gap-1 lg:col-span-2 ${show3d ? "hidden short:max-md:flex" : "flex"}`}>
                        {FIOS.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            aria-pressed={fio === f.id}
                            tabIndex={on ? 0 : -1}
                            onClick={() => escolherFio(f.id)}
                            className={`eyebrow rounded-full border px-3 py-2 !text-[0.55rem] transition-colors ${fio === f.id ? "border-caramelo bg-caramelo text-marfim" : "border-vinho/20 hover:border-caramelo"}`}
                          >
                            {f.nome}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 max-md:order-last lg:col-span-2 lg:mt-[1.6vh] lg:flex lg:flex-col lg:self-stretch">
                      {/* celular e tablet: botões curtos; computador: as perguntas por extenso */}
                      <div role="group" aria-label="Perguntas sobre o procedimento" className="hidden grid-cols-3 gap-1.5 md:grid lg:grid-cols-6">
                        {p.perguntas.map((x, j) => (
                          <button
                            key={x.pergunta}
                            type="button"
                            aria-pressed={q === j}
                            aria-controls={`proc-resposta-${k}-${j}`}
                            tabIndex={on ? 0 : -1}
                            onClick={() => setPergunta(j)}
                            className={`fat-sm flex min-h-10 flex-col items-center justify-center gap-1 rounded-full border px-1 py-1 md:min-h-12 md:rounded-lg md:py-1.5 text-center text-[0.66rem] leading-tight transition-colors focus-visible:outline-caramelo lg:min-h-11 lg:py-[0.6vh] ${
                              q === j ? "border-caramelo bg-caramelo text-marfim" : "border-caramelo/30 bg-white text-vinho hover:border-caramelo"
                            }`}
                          >
                            <span aria-hidden className={`hidden size-5 shrink-0 md:grid place-items-center rounded-full text-[0.62rem] ${q === j ? "bg-marfim text-caramelo" : "bg-marfim text-caramelo"}`}>
                              {j + 1}
                            </span>
                            <span>{x.curto}</span>
                          </button>
                        ))}
                      </div>
                      {/* a resposta num quadro próprio, com a pergunta por extenso em cima */}
                      <div className="mt-2.5 grid min-w-0 content-start border-t border-caramelo/30 md:pt-3 md:rounded-xl md:border md:bg-white md:p-3.5 lg:flex-1 lg:mt-2 lg:px-5 lg:py-[1.4vh]">
                        {p.perguntas.map((geral, j) => {
                          const doTipo = k === 0 ? RESPOSTAS_FIO[fio]?.respostas[geral.curto] : undefined;
                          const x = doTipo ? { ...geral, texto: undefined, lista: undefined, ...doTipo } : geral;
                          return (
                          <div key={x.pergunta} id={`proc-resposta-${k}-${j}`} className={`max-md:border-b max-md:border-caramelo/20 md:col-start-1 md:row-start-1 ${q === j ? "" : "md:invisible"}`}>
                            <button
                              type="button"
                              aria-expanded={abertas.includes(j)}
                              tabIndex={on ? 0 : -1}
                              onClick={() => setAbertas((v) => (v.includes(j) ? v.filter((n) => n !== j) : [...v, j]))}
                              className="fat-sm flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-[0.86rem] leading-snug text-vinho md:hidden"
                            >
                              <span>{x.pergunta}</span>
                              <span aria-hidden className={`shrink-0 text-xl font-light text-caramelo transition-transform duration-300 ${abertas.includes(j) ? "rotate-45" : ""}`}>+</span>
                            </button>
                            <p className="fat-sm mb-2 border-b border-caramelo/20 pb-2 max-md:hidden text-[0.86rem] leading-snug text-caramelo lg:text-[0.88rem]">{x.pergunta}</p>
                            <div className={`${abertas.includes(j) ? "max-md:pb-5" : "max-md:hidden"} space-y-2 text-[0.82rem] leading-relaxed text-vinho lg:text-[0.82rem] lg:leading-[1.6]`}>
                              {doTipo && <p className="eyebrow !text-[0.6rem] text-caramelo">{RESPOSTAS_FIO[fio]!.nome}</p>}
                              {x.texto?.map((t) => <p key={t}>{t}</p>)}
                              {x.etapas?.map((e) => (
                                <div key={e.titulo} className="border-l border-caramelo/40 pl-3">
                                  <p className="font-semibold">{e.titulo}</p>
                                  <p>{e.texto}</p>
                                </div>
                              ))}
                              {x.lista && (
                                <ul className="space-y-1 xl:columns-2 xl:gap-8">
                                  {x.lista.map((t) => (
                                    <li key={t} className="relative break-inside-avoid pl-3.5 before:absolute before:top-[0.62em] before:left-0 before:size-1 before:rounded-full before:bg-caramelo">
                                      {t}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>

                    <a
                      href={waLink(`Olá, Dra. Sandra! Gostaria de saber mais sobre ${p.full.toLowerCase()}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={on ? 0 : -1}
                      className="fat-sm link-draw mt-3 flex min-h-11 items-center justify-between md:mt-4 md:min-h-12 gap-3 border border-caramelo/40 px-4 text-sm text-caramelo transition-colors active:bg-caramelo/10 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:inline-flex lg:min-h-0 lg:justify-start lg:border-0 lg:px-0 lg:text-[0.8rem]"
                    >
                      <span>Perguntar sobre {p.name.toLowerCase()}</span>
                      <span aria-hidden>→</span>
                    </a>
                    </div>
                    </div>
                  </div>
                );
              })}

              {/* Computador: foto e anatomia em dois quadros gêmeos (mesmo tamanho, fundo, véus e legendas).
                  A foto é multiplicada sobre o fundo creme e aquecida, para o branco dela virar o mesmo tom do 3D. */}
              <div aria-hidden className={`pointer-events-none absolute top-0 left-0 hidden h-[var(--stage)] w-[calc(50%-0.4rem)] overflow-hidden rounded-sm border border-vinho/10 lg:block ${STAGE_BG}`}>
                {procedures.map((p, k) => (
                  <Image
                    key={p.name}
                    src={p.photo[0]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 640px, 1px"
                    style={{ objectPosition: p.photo[2] }}
                    className={`object-cover transition-[opacity,scale] duration-1000 ${k === i ? "opacity-100" : "scale-[1.04] opacity-0"}`}
                  />
                ))}
                <p className="eyebrow absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1.5 !text-[0.58rem] text-oliva">O procedimento</p>
                <p className="eyebrow absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-full bg-white/90 px-3 py-1.5 !text-[0.58rem] leading-snug text-vinho">{procedures[i].full}</p>
              </div>
              {/* quadro da anatomia enquanto o 3D carrega, ou quando o aparelho não o suporta */}
              <div aria-hidden className={`pointer-events-none absolute top-0 right-0 hidden h-[var(--stage)] w-[calc(50%-0.4rem)] overflow-hidden rounded-sm border border-vinho/10 transition-opacity duration-700 group-data-[anatomia]/card:opacity-0 lg:block ${STAGE_BG}`}>
                {/* a ilustração é bem larga: fica inteira na altura, no meio do quadro, com as bordas dissolvidas no fundo */}
                <div className="absolute top-1/2 left-1/2 aspect-[27/10] w-[135%] -translate-x-1/2 -translate-y-1/2 [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)]">
                  <Image key={i} src={`/anatomia/${String(i + 1).padStart(2, "0")}.webp`} alt="" fill sizes="(min-width: 1024px) 570px, 1px" className="object-cover" />
                </div>
                <p className="eyebrow absolute top-4 left-4 !text-[0.58rem] text-oliva">Anatomia 3D</p>
                <p className="eyebrow absolute inset-x-4 bottom-4 !text-[0.58rem] leading-snug text-vinho/80">{SCENES[i].legenda}</p>
              </div>

              {/* Anatomia 3D: no celular ocupa a faixa do topo do cartão (rolagem vertical continua livre), a partir de 768px a coluna da foto; sem WebGL ou em aparelho modesto ficam a ilustração fixa e a foto */}
              {show3d && (
                <div
                  data-lab
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[var(--bh)] transition-opacity duration-700 short:max-md:hidden md:inset-y-0 md:right-0 md:left-auto md:h-auto md:w-[18.5rem] lg:bottom-auto lg:h-[var(--stage)] lg:w-[calc(50%-0.4rem)] ${on3d ? "opacity-100" : "opacity-0"}`}
                >
                  {/* ocupa a coluna da foto (e um pouco do respiro antes dela, sem tocar no texto) e vai até as bordas do cartão */}
                  <div className={`pointer-events-auto absolute inset-0 overflow-hidden border-b border-vinho/10 md:border-b-0 md:border-l lg:rounded-sm lg:border ${STAGE_BG}`}>
                    <AnatomyStage
                      index={i}
                      fio={fio}
                      reduced={reduced}
                      active={inView}
                      onReady={() => setReady(true)}
                      onError={() => setFailed(true)}
                      onDrag={dragged ? undefined : () => setDragged(true)}
                    />
                    {/* véus suaves no topo e no rodapé: a marca, a dica, a legenda e os botões continuam legíveis quando o modelo chega até ali */}
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white/60 to-transparent" />
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#ece7e0]/80 to-transparent" />
                  </div>
                  <div aria-hidden className="eyebrow absolute top-4 left-4 !text-[0.66rem] md:!text-[0.5rem] lg:!text-[0.58rem] [text-shadow:0_0_2px_#fff,0_0_5px_#fff,0_0_9px_#fff]">
                    <p className="text-oliva">Anatomia 3D</p>
                    {/* dica de interação: some depois do primeiro arraste */}
                    <p className={`mt-1 text-vinho/70 transition-opacity duration-700 ${dragged ? "opacity-0" : "opacity-100"}`}>
                      <span className="pointer-coarse:hidden">Arraste para girar</span>
                      <span className="hidden pointer-coarse:inline">Deslize para girar</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-expanded={info}
                    aria-controls="anatomia-info"
                    aria-label="Sobre esta ilustração 3D"
                    onClick={() => setInfo((v) => !v)}
                    tabIndex={on3d ? 0 : -1}
                    className="pointer-events-auto absolute top-1 right-1 after:absolute after:-inset-1 grid size-10 place-items-center md:top-2.5 md:right-2.5 md:size-7 rounded-full text-caramelo transition-colors hover:bg-caramelo/10 focus-visible:outline-caramelo"
                  >
                    <Info size={13} strokeWidth={1.5} aria-hidden />
                  </button>
                  {i === 0 ? (
                    <div role="group" aria-label="Tipos de fio" className="pointer-events-auto absolute inset-x-2 bottom-2.5 flex flex-wrap justify-center gap-1">
                      <p aria-hidden className="eyebrow mb-1 hidden w-full text-center !text-[0.58rem] leading-snug text-vinho/80 lg:block">{legenda}</p>
                      {FIOS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={fio === f.id}
                          onClick={() => escolherFio(f.id)}
                          tabIndex={on3d ? 0 : -1}
                          className={`eyebrow rounded-full border px-2.5 py-2 !text-[0.62rem] md:px-1.5 md:py-1 md:!text-[0.47rem] lg:px-3 lg:py-1.5 lg:!text-[0.55rem] transition-colors duration-300 focus-visible:outline-caramelo ${
                            fio === f.id ? "border-caramelo bg-caramelo text-marfim" : "border-vinho/20 bg-white/70 text-vinho hover:border-caramelo"
                          }`}
                        >
                          {f.nome}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p aria-hidden className="eyebrow absolute inset-x-4 bottom-4 !text-[0.66rem] leading-snug text-vinho/70 md:!text-[0.5rem] lg:!text-[0.58rem] lg:text-vinho/80">{legenda}</p>
                  )}
                  <div
                    id="anatomia-info"
                    hidden={!info}
                    className="pointer-events-auto absolute inset-x-3 top-10 rounded-sm bg-white/95 p-3 text-[0.62rem] leading-snug text-vinho/90 shadow-sm md:text-[0.55rem]"
                  >
                    {infoText}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Item>

      </Stagger>
    </Section>
  );
}
