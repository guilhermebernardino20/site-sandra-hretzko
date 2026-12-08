"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { tabKeys } from "@/lib/tabKeys";
import { Section } from "./Section";
import { Item, Stagger } from "./Motion";
import { waLink } from "@/lib/site";

// Conteúdo: checklist respondido pela Dra. Sandra em 06/11/2026.
// TODO: revisar com a Dra. e conferir as regras de publicidade do CFO antes de publicar.
const procedures = [
  {
    name: "Fios faciais",
    photo: ["/procedimentos/fios-faciais.jpg", "50% 28%"] as const,
    full: "Fios faciais",
    lead: "Sustentação e estímulo do colágeno da própria pele.",
    who: "Quem tem flacidez leve a moderada. A indicação depende da avaliação facial e do tipo de fio.",
    duration: "De 12 a 24 meses, conforme o tipo de fio.",
    result: "A sustentação aparece logo nos fios de tração; o colágeno evolui entre 30 e 90 dias.",
    gives: ["Melhor sustentação dos tecidos", "Pele mais firme", "Contorno facial valorizado"],
  },
  {
    name: "Botox",
    photo: ["/procedimentos/botox.jpg", "50% 40%"] as const,
    full: "Botox (toxina botulínica)",
    lead: "Suaviza linhas de expressão e previne que elas se aprofundem.",
    who: "Quem quer suavizar rugas e linhas de expressão (testa, entre as sobrancelhas, pés de galinha) ou preveni-las.",
    duration: "De 3 a 6 meses.",
    result: "Primeiros efeitos em 3 a 5 dias, máximo em 10 a 15 dias. Retorno no 15º dia para avaliar retoque.",
    gives: ["Linhas de expressão suavizadas", "Aparência descansada e natural", "Marcas que não se aprofundam"],
  },
  {
    name: "Preenchimento labial",
    photo: ["/procedimentos/preenchimento-labial.jpg", "50% 62%"] as const,
    full: "Preenchimento labial",
    lead: "Volume e contorno na medida certa, respeitando o seu sorriso.",
    who: "Quem deseja melhorar formato, volume ou definição, recuperar volume perdido ou corrigir pequenas assimetrias.",
    duration: "De 8 a 12 meses.",
    result: "Visível na hora, com inchaço nos primeiros dias. Resultado mais próximo do definitivo em 15 a 30 dias.",
    gives: ["Mais definição e contorno", "Proporção e simetria", "Hidratação e valorização do sorriso"],
  },
  {
    name: "Olheira",
    photo: ["/procedimentos/olheira.jpg", "50% 25%"] as const,
    full: "Preenchimento de olheira",
    lead: "Suaviza a sombra abaixo dos olhos para um olhar mais descansado.",
    who: "Quem tem depressão no sulco lacrimal que dá aspecto cansado. Nem toda olheira se trata com preenchimento: a indicação é na avaliação.",
    duration: "De 9 a 18 meses.",
    result: "Recuperação rápida. Pode ficar um roxinho, que sai em até 15 dias.",
    gives: ["Menos sombra sob os olhos", "Transição suave com a bochecha", "Olhar leve e rejuvenescido"],
  },
  {
    name: "Mandíbula",
    photo: ["/procedimentos/mandibula.jpg", "50% 62%"] as const,
    full: "Preenchimento de mandíbula",
    lead: "Mais definição para o contorno do rosto e a transição para o pescoço.",
    who: "Quem busca definir a linha da mandíbula, melhorar a proporção do rosto ou recuperar contornos perdidos com a idade.",
    duration: "De 12 a 18 meses.",
    result: "Visível na hora, com inchaço nos primeiros dias. Avaliação final em 15 a 30 dias.",
    gives: ["Contorno mais definido", "Proporção facial harmoniosa", "Aspecto estruturado e elegante"],
  },
  {
    name: "Full Face",
    photo: ["/procedimentos/full-face.jpg", "50% 35%"] as const,
    full: "Preenchimento Full Face",
    lead: "Harmonização do rosto como um todo, com volumes recuperados em pontos estratégicos.",
    who: "Quem quer equilibrar proporções, recuperar volume e sustentação. O planejamento é individual para cada rosto.",
    duration: "De 12 a 24 meses, conforme a região e o produto.",
    result: "Visível na hora, com inchaço nos primeiros dias. Mais próximo do definitivo entre 15 e 30 dias.",
    gives: ["Volumes perdidos recuperados", "Melhor sustentação e contornos", "Aparência descansada e natural"],
  },
  {
    name: "Bioestimuladores",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 30%"] as const,
    full: "Bioestimuladores de colágeno",
    lead: "Firmeza que vem de dentro, de forma gradual e natural.",
    who: "Quem tem flacidez, perda de firmeza ou de qualidade da pele, ou quer prevenir os sinais do envelhecimento. Inclui o do próprio sangue.",
    duration: "De 18 a 24 meses.",
    result: "Sem efeito imediato: primeiros resultados entre 30 e 60 dias, máximo entre 3 e 6 meses.",
    gives: ["Mais firmeza e elasticidade", "Textura e qualidade da pele", "Sem alterar os seus traços"],
  },
  {
    name: "Microagulhamento",
    photo: ["/procedimentos/microagulhamento.jpg", "40% 45%"] as const,
    full: "Microagulhamento com ativos",
    lead: "Renovação da pele com ativos escolhidos para cada necessidade.",
    who: "Quem quer tratar manchas, poros dilatados, cicatrizes de acne, linhas finas ou textura irregular.",
    duration: "Progressiva, com manutenção conforme o protocolo.",
    result: "A evolução costuma aparecer entre 30 e 90 dias.",
    gives: ["Pele mais uniforme e luminosa", "Cicatrizes e linhas suavizadas", "Poros menos evidentes"],
  },
  {
    name: "Peelings",
    photo: ["/procedimentos/peelings.jpg", "50% 35%"] as const,
    full: "Peelings químicos",
    lead: "Renovação celular para uma pele mais uniforme e saudável.",
    who: "Quem quer tratar manchas, acne e marcas, poros dilatados, linhas finas ou textura. O tipo de peeling depende da avaliação.",
    duration: "Varia pelo tipo; mantida com skincare e fotoproteção.",
    result: "Progressivo, com possível descamação. Pode exigir mais de uma sessão.",
    gives: ["Manchas e acne tratadas", "Textura mais uniforme", "Mais luminosidade e viço"],
  },
];

export function Procedures() {
  const [i, setI] = useState(0);
  
  return (
    <Section id="procedimentos">
      <Stagger>
        <Item className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-[1.5vh] text-oliva">Procedimentos</p>
            <h2 className="text-[clamp(2.1rem,min(9.6vw,7.4vh),5.4rem)] md:text-[clamp(2.1rem,min(5.6vw,7.4vh),5.4rem)] leading-[0.95] tracking-tighter uppercase">
              Indicação precisa, <span className="text-caramelo">sempre.</span>
            </h2>
          </div>
          <p className="hidden max-w-xs text-sm tall:block">
            Prazos são médias; na avaliação você recebe uma estimativa honesta para o seu caso.
          </p>
        </Item>

        <Item className="mt-[2.4vh] grid grid-cols-[minmax(0,1fr)] gap-[1.8vh] md:grid-cols-12 md:gap-10 lg:gap-14">
          {/* Lista (desktop) / abas rolantes (celular) */}
          <div className="min-w-0 md:col-span-4">
            <div role="tablist" aria-label="Procedimentos" aria-orientation="vertical" className="-mx-6 flex snap-x gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-col md:gap-0 md:overflow-visible md:border-t md:border-vinho/15 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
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
                    className={`group relative flex h-10 shrink-0 snap-start items-center gap-2.5 border px-4 text-left whitespace-nowrap transition-colors duration-500 md:h-auto md:gap-4 md:border-0 md:border-b md:border-vinho/15 md:px-0 md:py-[1.15vh] ${
                      on ? "border-vinho bg-vinho text-marfim md:bg-transparent md:text-vinho" : "border-vinho/20 text-vinho/70 hover:text-vinho"
                    }`}
                  >
                    {/* filete que marca a opção ativa (desktop) */}
                    <span aria-hidden className={`absolute top-0 left-0 hidden h-full w-px bg-caramelo transition-transform duration-500 md:block ${on ? "scale-y-100" : "scale-y-0"}`} />
                    <span className={`eyebrow tabular-nums !text-[0.6rem] transition-all duration-500 md:pl-0 ${on ? "text-marfim md:pl-4 md:text-caramelo" : "text-oliva group-hover:md:pl-2"}`}>{String(k + 1).padStart(2, "0")}</span>
                    <span className="fat-sm text-[0.78rem] md:text-[0.95rem]">{x.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detalhe: todos os painéis ocupam a mesma célula, então a altura não pula ao trocar */}
          <div className="min-w-0 md:col-span-8">
            <div className="relative grid md:h-full">
              {procedures.map((p, k) => {
                const on = k === i;
                return (
                  <div
                    key={p.name}
                    role="tabpanel"
                    id={`proc-panel-${k}`}
                    aria-labelledby={`proc-tab-${k}`}
                    aria-hidden={!on}
                    className={`col-start-1 row-start-1 grid gap-[1.2vh] transition-[opacity,transform,visibility] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-8 ${
                      on ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
                    }`}
                  >
                    {/* foto padronizada em preto e branco */}
                    <figure className="relative h-[9vh] overflow-hidden rounded-sm short:hidden md:h-auto md:min-h-[36vh]">
                      <Image src={p.photo[0]} alt="" fill sizes="(min-width: 768px) 26vw, 90vw" style={{ objectPosition: p.photo[1] }} className="object-cover" />
                      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-vinho/55 via-transparent to-transparent" />
                      <span aria-hidden className="font-display absolute bottom-3 left-4 text-4xl leading-none text-marfim md:bottom-5 md:left-5 md:text-6xl">
                        {String(k + 1).padStart(2, "0")}
                      </span>
                    </figure>

                    <div className="flex min-w-0 flex-col">
                      <p className="eyebrow flex items-center gap-3 text-caramelo">
                        {p.full}
                        <span aria-hidden className="hidden text-vinho/40 md:inline">
                          {String(k + 1).padStart(2, "0")} / {String(procedures.length).padStart(2, "0")}
                        </span>
                      </p>
                      <h3 className="mt-[0.8vh] text-[1rem] leading-[1.12] md:text-[clamp(1.15rem,1.55vw,1.6rem)]">{p.lead}</h3>

                      {/* ficha técnica em linhas, como uma tabela editorial */}
                      <dl className="mt-[1.4vh] border-t border-vinho/15 text-[0.76rem] leading-snug md:text-[0.8rem]">
                        {[
                          ["Para quem", p.who],
                          ["Duração", p.duration],
                          ["Resultado", p.result],
                        ].map(([label, v]) => (
                          <div key={label} className="grid grid-cols-[6.2rem_minmax(0,1fr)] gap-3 border-b border-vinho/15 py-[0.7vh] md:grid-cols-[7.5rem_minmax(0,1fr)] md:py-[1vh]">
                            <dt className="eyebrow !text-[0.56rem] text-caramelo">{label}</dt>
                            <dd className="text-vinho/90">{v}</dd>
                          </div>
                        ))}
                        <div className="hidden grid-cols-[7.5rem_minmax(0,1fr)] gap-3 border-b border-vinho/15 py-[1vh] tall:grid">
                          <dt className="eyebrow !text-[0.56rem] text-caramelo">Proporciona</dt>
                          <dd className="text-vinho/90">{p.gives.join(" · ")}</dd>
                        </div>
                      </dl>

                      <a
                        href={waLink(`Olá, Dra. Sandra! Gostaria de saber mais sobre ${p.full.toLowerCase()}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={on ? 0 : -1}
                        className="fat-sm group mt-[1.6vh] inline-flex w-fit items-center gap-3 border border-vinho px-5 py-3 text-[0.68rem] text-vinho transition-colors duration-500 hover:bg-vinho hover:text-marfim md:mt-auto"
                      >
                        Perguntar sobre {p.name.toLowerCase()}
                        <ArrowUpRight aria-hidden size={14} strokeWidth={1.75} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Item>

      </Stagger>
    </Section>
  );
}
