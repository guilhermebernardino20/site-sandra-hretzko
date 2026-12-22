// Protocolos como a Dra. Sandra enviou (22/12/2026). Só foram corrigidos erros de digitação.
// Cada item: [tratamento, detalhe entre parênteses, objetivo].
// TODO: conferir as regras de publicidade do CFO.
export const protocolos = [
  {
    idade: "30+",
    objetivo: "Prevenir a perda precoce de colágeno e preservar as características naturais do rosto.",
    itens: [
      ["Toxina botulínica", "Botox", "Suavizar linhas de expressão, quando indicadas."],
      ["Bioestimulador de colágeno", "PLLA ou hidroxiapatita de cálcio", "Prevenção e melhora da qualidade da pele."],
      ["Microagulhamento com ativos", "PRP, PN, PDRN, exossomos, GHK-Cu", "Melhorar textura de superfície e estimular remodelação da pele. Para cada paciente há uma indicação, a analisar na avaliação."],
      ["Preenchimento com ácido hialurônico", "", "Pequenas correções de proporção e volume, quando necessárias."],
    ],
  },
  {
    idade: "40+",
    objetivo: "Combater a perda progressiva de colágeno, melhorar a firmeza e tratar os primeiros sinais de deslocamento dos compartimentos de gordura e perda de volume.",
    itens: [
      ["Toxina botulínica", "Botox", "Suavizar rugas de expressão e dinâmicas."],
      ["Bioestimulador de colágeno", "PLLA ou hidroxiapatita de cálcio", "Estimular colágeno e melhorar firmeza."],
      ["Fios de sustentação e lisos", "", "Casos selecionados de flacidez e indicação anatômica."],
      ["Preenchimento com ácido hialurônico", "", "Recuperar volumes e pontos de suporte perdidos."],
      ["Microagulhamento associado a ativos", "PRP, PN, PDRN, exossomos, GHK-Cu", "Melhorar textura e qualidade da pele."],
      ["Skinbooster", "", "Melhorar hidratação e viço."],
    ],
  },
  {
    idade: "50+",
    objetivo: "Tratar os sinais mais evidentes do envelhecimento, recuperar a qualidade dos tecidos e valorizar a estrutura facial sem perder a naturalidade.",
    itens: [
      ["Bioestimulador de colágeno", "PLLA ou hidroxiapatita de cálcio", "Estimular colágeno e melhorar densidade e firmeza."],
      ["Preenchimento com ácido hialurônico", "", "Reposição criteriosa de volume e suporte estrutural perdidos com a idade."],
      ["Toxina botulínica", "Botox", "Suavizar rugas dinâmicas."],
      ["Fios de sustentação e lisos", "", "Casos selecionados de flacidez, com indicação anatômica."],
      ["Microagulhamento com ativos e tecnologias como ultrassom microfocado", "PRP, exossomos, PDRN, PN, GHK-Cu", "Melhorar textura, manchas e qualidade cutânea. E também pontos profundos em SMAS."],
      ["Skinbooster", "", "Melhorar hidratação e características da pele."],
    ],
  },
] as const;
