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
import { FIOS, SCENES, type Fio } from "./anatomy/scenes";

// Anatomia 3D: só baixa o código (three.js) e os modelos quando o cartão se aproxima, e só no navegador
const AnatomyStage = dynamic(() => import("./anatomy/AnatomyStage"), { ssr: false });
const TOPICS = ["Para quem", "Duração", "Resultado"];
// fundo comum aos quadros da foto e da anatomia
const STAGE_BG = "bg-[radial-gradient(120%_75%_at_50%_40%,#ffffff_0%,rgb(244_241_238/0.85)_55%,rgb(218_212_201/0.55)_100%)]";

// Conteúdo: checklist respondido pela Dra. Sandra em 06/11/2026.
// TODO: revisar com a Dra. e conferir as regras de publicidade do CFO antes de publicar.
const procedures = [
  {
    name: "Fios faciais",
    photo: ["/procedimentos/fios-faciais.jpg", "50% 28%", "50% 38%"] as const,
    full: "Fios faciais",
    lead: "Sustentação e estímulo de colágeno.",
    // "para quem", "duração" e "resultado" mudam conforme o tipo de fio (FIO_INFO)
    who: "",
    duration: "",
    result: "",
    gives: ["Melhor sustentação dos tecidos", "Pele mais firme", "Contorno facial valorizado"],
  },
  {
    name: "Botox",
    photo: ["/procedimentos/botox.jpg", "50% 40%", "50% 38%"] as const,
    full: "Botox (toxina botulínica)",
    lead: "Suaviza linhas de expressão e previne que elas se aprofundem.",
    who: "Quem quer suavizar ou prevenir linhas de expressão: testa, bravo, pés de galinha, nariz, canto da boca e pescoço.",
    duration: "De 3 a 6 meses.",
    result: "Primeiros efeitos em 3 a 5 dias, máximo em 10 a 15 dias. Retorno no 15º dia para avaliar retoque.",
    gives: ["Linhas de expressão suavizadas", "Aparência descansada e natural", "Marcas que não se aprofundam"],
  },
  {
    name: "Preenchimento labial",
    photo: ["/procedimentos/preenchimento-labial.jpg", "50% 62%", "50% 52%"] as const,
    full: "Preenchimento labial",
    lead: "Volume e contorno na medida certa, respeitando o seu sorriso.",
    who: "Quem deseja melhorar formato, volume ou definição, recuperar volume perdido ou corrigir pequenas assimetrias.",
    duration: "De 8 a 12 meses.",
    result: "Visível na hora, com inchaço nos primeiros dias. Resultado mais próximo do definitivo em 15 a 30 dias.",
    gives: ["Mais definição e contorno", "Proporção e simetria", "Hidratação e valorização do sorriso"],
  },
  {
    name: "Olheira",
    photo: ["/procedimentos/olheira.jpg", "50% 25%", "50% 17%"] as const,
    full: "Preenchimento de olheira",
    lead: "Suaviza a sombra abaixo dos olhos para um olhar mais descansado.",
    who: "Quem tem depressão no sulco lacrimal que dá aspecto cansado. Nem toda olheira se trata com preenchimento: a indicação é na avaliação.",
    duration: "De 9 a 18 meses.",
    result: "Recuperação rápida. Pode ficar um roxinho, que sai em até 15 dias.",
    gives: ["Menos sombra sob os olhos", "Transição suave com a bochecha", "Olhar leve e rejuvenescido"],
  },
  {
    name: "Mandíbula",
    photo: ["/procedimentos/mandibula.jpg", "50% 62%", "50% 50%"] as const,
    full: "Preenchimento de mandíbula",
    lead: "Mais definição para o contorno do rosto e a transição para o pescoço.",
    who: "Quem busca definir a linha da mandíbula, melhorar a proporção do rosto ou recuperar contornos perdidos com a idade.",
    duration: "De 12 a 18 meses.",
    result: "Visível na hora, com inchaço nos primeiros dias. Avaliação final em 15 a 30 dias.",
    gives: ["Contorno mais definido", "Proporção facial harmoniosa", "Aspecto estruturado e elegante"],
  },
  {
    name: "Full Face",
    photo: ["/procedimentos/full-face.jpg", "50% 35%", "50% 34%"] as const,
    full: "Preenchimento Full Face",
    lead: "Harmonização do rosto como um todo, com volumes recuperados em pontos estratégicos.",
    who: "Quem quer equilibrar proporções, recuperar volume e sustentação. O planejamento é individual para cada rosto.",
    duration: "De 12 a 24 meses, conforme a região e o produto.",
    result: "Visível na hora, com inchaço nos primeiros dias. Mais próximo do definitivo entre 15 e 30 dias.",
    gives: ["Volumes perdidos recuperados", "Melhor sustentação e contornos", "Aparência descansada e natural"],
  },
  {
    name: "Bioestimuladores",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 30%", "50% 40%"] as const,
    full: "Bioestimuladores de colágeno",
    lead: "Firmeza que vem de dentro, de forma gradual e natural.",
    who: "Quem tem flacidez, perda de firmeza ou de qualidade da pele, ou quer prevenir os sinais do envelhecimento. Inclui o do próprio sangue.",
    duration: "De 18 a 24 meses.",
    result: "Sem efeito imediato: primeiros resultados entre 30 e 60 dias, máximo entre 3 e 6 meses.",
    gives: ["Mais firmeza e elasticidade", "Textura e qualidade da pele", "Sem alterar os seus traços"],
  },
  {
    name: "Microagulhamento",
    photo: ["/procedimentos/microagulhamento.jpg", "40% 45%", "50% 52%"] as const,
    full: "Microagulhamento com ativos",
    lead: "Renovação da pele com ativos escolhidos para cada necessidade.",
    who: "Quem quer tratar manchas, poros dilatados, cicatrizes de acne, linhas finas ou textura irregular.",
    duration: "Progressiva, com manutenção conforme o protocolo.",
    result: "A evolução costuma aparecer entre 30 e 90 dias.",
    gives: ["Pele mais uniforme e luminosa", "Cicatrizes e linhas suavizadas", "Poros menos evidentes"],
  },
  {
    name: "Peelings",
    photo: ["/procedimentos/peelings.jpg", "50% 35%", "50% 30%"] as const,
    full: "Peelings químicos",
    lead: "Renovação celular para uma pele mais uniforme e saudável.",
    who: "Quem quer tratar manchas, acne e marcas, poros dilatados, linhas finas ou textura. O tipo de peeling depende da avaliação.",
    duration: "Varia pelo tipo; mantida com skincare e fotoproteção.",
    result: "Progressivo, com possível descamação. Pode exigir mais de uma sessão.",
    gives: ["Manchas e acne tratadas", "Textura mais uniforme", "Mais luminosidade e viço"],
  },
  // TODO: a Dra. deve revisar os textos de PRP e i-PRF (e enviar fotos próprias para os dois)
  {
    name: "PRP",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 45%", "50% 55%"] as const,
    full: "PRP, plasma rico em plaquetas",
    lead: "Plasma rico em plaquetas, preparado a partir do seu próprio sangue.",
    who: "Quem busca melhorar a qualidade, a textura e a luminosidade da pele. A indicação é feita na avaliação.",
    duration: "Definida na avaliação, conforme a pele e o número de sessões.",
    result: "Gradual, ao longo das semanas. Não é imediato.",
    gives: ["Qualidade da pele", "Luminosidade", "Textura mais uniforme"],
  },
  {
    name: "i-PRF",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 25%", "50% 25%"] as const,
    full: "i-PRF, plasma rico em fibrina",
    lead: "Plasma rico em fibrina, também preparado a partir do seu próprio sangue.",
    who: "Quem busca cuidar da firmeza e da qualidade da pele com um componente do próprio organismo. A indicação é feita na avaliação.",
    duration: "Definida na avaliação, conforme a pele e o número de sessões.",
    result: "Gradual, ao longo das semanas. Não é imediato.",
    gives: ["Qualidade da pele", "Firmeza", "Luminosidade"],
  },
];

// Fios: detalhes de cada tipo. O "para quem" da tração é o texto enviado pela Dra.; os demais, e os prazos, vêm de
// pesquisa em fontes públicas. TODO: a Dra. deve revisar antes de publicar.
const FIO_INFO: Record<Fio, { who: string; duration: string; result: string }> = {
  lisos: {
    who: "Para quem tem flacidez leve, pele fina ou linhas superficiais e quer melhorar a firmeza e a qualidade da pele estimulando colágeno, sem tração.",
    duration: "De 8 a 12 meses, em média.",
    result: "Gradual, sem efeito de lifting imediato: a pele ganha firmeza entre 30 e 90 dias.",
  },
  tracao: {
    who: "Para quem apresenta flacidez leve a moderada e deseja melhorar a firmeza da pele, recuperar o suporte facial e estimular a produção natural de colágeno.",
    duration: "De 12 a 18 meses, em média.",
    result: "Sustentação percebida logo após a aplicação; o colágeno evolui entre 30 e 90 dias.",
  },
  multi: {
    who: "Para quem quer tratar sulcos e linhas mais marcadas, como entre as sobrancelhas, abaixo dos olhos e no bigode chinês.",
    duration: "De 9 a 12 meses, em média.",
    result: "Gradual: os vários filamentos concentram o estímulo de colágeno no sulco, com evolução entre 30 e 90 dias.",
  },
};
const FIO_ESCOLHA = "A escolha do fio depende do grau de flacidez, das características do rosto e dos objetivos de cada paciente.";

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
  const [topic, setTopic] = useState(0); // celular: um detalhe por vez, para a seção caber numa tela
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

  const legenda = i === 0 && on3d ? FIOS.find((f) => f.id === fio)!.legenda : SCENES[i].legenda;

  return (
    <Section id="procedimentos" compact wide topo>
      <Stagger>
        <Item className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="eyebrow kicker mb-[1.5vh] text-oliva">Procedimentos</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] baixo:text-[2rem] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] lg:text-[clamp(2.4rem,min(3.6vw,6.4vh),3.6rem)] leading-[0.95] tracking-tighter uppercase">
              Indicação precisa, <span className="text-caramelo">sempre.</span>
            </h2>
          </div>
          <p className="hidden max-w-[15rem] text-[0.8rem] leading-relaxed tall:block">
            Prazos são médias; na avaliação você recebe uma estimativa honesta para o seu caso.
          </p>
        </Item>

        <Item className="mt-[2vh] grid grid-cols-[minmax(0,1fr)] gap-[1.6vh] lg:mt-[4vh] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 xl:gap-10">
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
                    className={`group group relative flex h-11 baixo:h-10 min-w-[10.75rem] shrink-0 snap-start items-center justify-center gap-2 rounded-full border px-4 text-left whitespace-nowrap transition-all duration-500 lg:h-auto lg:w-auto lg:min-w-0 lg:justify-start lg:gap-3 lg:rounded-none lg:border-0 lg:border-b lg:border-caramelo/25 lg:px-0 lg:py-[1.45vh] ${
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
              className="group/card relative grid touch-pan-y overflow-hidden rounded-sm border border-vinho/10 bg-marfim p-3.5 text-vinho [--bh:clamp(6.5rem,15vh,9.5rem)] data-[alto]:[--bh:clamp(10rem,calc(100dvh-39rem),22rem)] max-[374px]:data-[alto]:[--bh:clamp(8.75rem,calc(100dvh-39rem),22rem)] [@media(max-height:700px)]:data-[alto]:[--bh:7rem] md:p-6 md:max-lg:data-[tres]:min-h-[min(31rem,50vh)] lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:[--stage:clamp(13rem,38vh,26rem)]"
            >
              {/* celular: a ilustração anatômica em quadro fixo (renderizado do próprio modelo 3D), sem o custo do WebGL
                  nem gesto disputando a rolagem; só o quadro do procedimento aberto é baixado */}
              <div className="relative col-start-1 row-start-1 -mx-3.5 -mt-3.5 mb-3.5 h-[var(--bh)] overflow-hidden border-b border-vinho/10 bg-[radial-gradient(120%_75%_at_50%_40%,#ffffff_0%,rgb(244_241_238/0.85)_55%,rgb(218_212_201/0.55)_100%)] short:hidden md:hidden">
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
                const x = k === 0 ? { ...p, ...FIO_INFO[fio] } : p;
                return (
                  <div
                    key={p.name}
                    role="tabpanel"
                    id={`proc-panel-${k}`}
                    aria-labelledby={`proc-tab-${k}`}
                    aria-hidden={!on}
                    className={`col-start-1 row-start-2 transition-[opacity,transform,visibility] duration-500 short:row-start-1 md:row-start-1 lg:pt-[calc(var(--stage)+1.1rem)] ${on ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0"}`}
                  >
                    <div className="flex gap-4 lg:block">
                    {/* foto padronizada em preto e branco (tablet) */}
                    <div className="relative order-last hidden w-[13rem] shrink-0 overflow-hidden rounded-sm transition-opacity duration-700 group-data-[anatomia]/card:opacity-0 md:block md:max-lg:group-data-[tres]/card:w-[17rem] lg:hidden">
                      <Image src={p.photo[0]} alt="" fill sizes="220px" style={{ objectPosition: p.photo[1] }} className="object-cover" />
                      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-vinho/60 via-transparent to-transparent" />
                      <span aria-hidden className="fat absolute bottom-3 left-4 text-5xl leading-none text-marfim/90">{num(k)}</span>
                    </div>
                    <div className="min-w-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6">
                    <p className="eyebrow text-caramelo max-md:hidden lg:hidden">{p.full}</p>
                    <h3 className="mt-1.5 max-w-md text-[0.95rem] leading-[1.15] tracking-tight lg:col-start-1 lg:row-start-1 lg:mt-0 lg:max-w-xl lg:text-[1.35rem] lg:max-xl:text-[1.1rem]">{p.lead}</h3>

                    {/* sem a anatomia 3D (que traz os botões), a escolha do tipo de fio fica no próprio texto */}
                    {k === 0 && !show3d && (
                      <div role="group" aria-label="Tipos de fio" className="mt-1.5 flex flex-wrap gap-1 lg:col-span-2">
                        {FIOS.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            aria-pressed={fio === f.id}
                            tabIndex={on ? 0 : -1}
                            onClick={() => setFio(f.id)}
                            className={`eyebrow rounded-full border px-3 py-2 !text-[0.55rem] transition-colors ${fio === f.id ? "border-caramelo bg-caramelo text-marfim" : "border-vinho/20 hover:border-caramelo"}`}
                          >
                            {f.nome}
                          </button>
                        ))}
                      </div>
                    )}

                    <div role="group" aria-label="Detalhes do procedimento" className="mt-1.5 grid grid-cols-3 border-b border-vinho/15 md:hidden">
                      {TOPICS.map((label, j) => (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={topic === j}
                          tabIndex={on ? 0 : -1}
                          onClick={() => setTopic(j)}
                          className={`eyebrow -mb-px min-h-11 border-b-2 !text-[0.6rem] transition-colors ${topic === j ? "border-caramelo text-caramelo" : "border-transparent text-vinho/60"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <dl className="text-[0.76rem] leading-relaxed max-md:min-h-[5.25rem] md:mt-3 md:border-t md:border-vinho/15 lg:col-span-2 lg:row-start-2 lg:mt-[1.8vh] lg:grid lg:grid-cols-[1.35fr_1fr_1.15fr] lg:gap-x-6 lg:border-t-0 lg:text-[0.74rem]">
                      {[x.who, x.duration, x.result].map((v, j) => (
                        <div key={TOPICS[j]} className={`grid-cols-1 gap-0.5 py-2.5 md:grid md:grid-cols-[5.6rem_minmax(0,1fr)] md:gap-3 md:border-b md:border-vinho/15 md:py-[0.75vh] lg:flex lg:flex-col lg:gap-1.5 lg:border-t lg:border-b-0 lg:pt-3 lg:pb-0 ${topic === j ? "grid" : "hidden"}`}>
                          <dt className="eyebrow !text-[0.55rem] text-caramelo max-md:sr-only">{TOPICS[j]}</dt>
                          <dd className="text-vinho/90">{v}</dd>
                        </div>
                      ))}
                      <div className="col-span-full mt-3 hidden grid-cols-[6.5rem_minmax(0,1fr)] gap-5 border-t border-vinho/15 pt-3 [@media(min-width:1280px)_and_(min-height:1000px)]:grid">
                        <dt className="eyebrow !text-[0.55rem] text-caramelo">Proporciona</dt>
                        <dd className="text-vinho/90">{p.gives.join(" · ")}</dd>
                      </div>
                    </dl>
                    {k === 0 && <p className="mt-1 text-[0.66rem] leading-snug text-vinho/75 lg:col-span-2 lg:mt-3 lg:text-[0.7rem]">{FIO_ESCOLHA}</p>}

                    <a
                      href={waLink(`Olá, Dra. Sandra! Gostaria de saber mais sobre ${p.full.toLowerCase()}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={on ? 0 : -1}
                      className="fat-sm link-draw mt-1 flex min-h-11 items-center justify-between md:mt-4 md:min-h-12 gap-3 border border-caramelo/40 px-4 text-sm text-caramelo transition-colors active:bg-caramelo/10 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:inline-flex lg:min-h-0 lg:justify-start lg:border-0 lg:px-0 lg:text-[0.8rem]"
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
                    sizes="(min-width: 1024px) 420px, 1px"
                    style={{ objectPosition: p.photo[2] }}
                    className={`scale-[1.04] object-cover mix-blend-multiply brightness-[1.04] contrast-[0.95] sepia-[0.3] transition-[opacity,scale] duration-1000 ${k === i ? "opacity-100" : "scale-[1.1] opacity-0"}`}
                  />
                ))}
                <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white/75 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#ece7e0]/95 to-transparent" />
                <p className="eyebrow absolute top-4 left-4 !text-[0.58rem] text-oliva">O procedimento</p>
                <p className="eyebrow absolute inset-x-4 bottom-4 !text-[0.58rem] leading-snug text-vinho/80">{procedures[i].full}</p>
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
                  <div aria-hidden className="eyebrow absolute top-4 left-4 !text-[0.66rem] md:!text-[0.5rem] lg:!text-[0.58rem]">
                    <p className="text-oliva">Anatomia 3D</p>
                    {/* dica de interação: some depois do primeiro arraste */}
                    <p className={`mt-1 text-vinho/45 transition-opacity duration-700 ${dragged ? "opacity-0" : "opacity-100"}`}>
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
                          onClick={() => setFio(f.id)}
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
