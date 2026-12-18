import type { Fio } from "@/components/anatomy/scenes";

// Texto dos procedimentos, como a Dra. Sandra enviou (17/12/2026): não reescrever nem resumir sem o pedido dela.
// Só foram corrigidos erros de digitação (acento, espaço, ponto final).
// TODO: conferir as regras de publicidade do CFO antes de publicar.

export type Pergunta = {
  /** rótulo curto do botão no celular */
  curto: string;
  pergunta: string;
  /** um item por parágrafo */
  texto?: string[];
  lista?: string[];
  /** trechos com subtítulo (linha do tempo do fio de tração) */
  etapas?: { titulo: string; texto: string }[];
};

const paraQuem = (...texto: string[]): Pergunta => ({ curto: "Para quem", pergunta: "Para quem é indicado?", texto });
// frase que a Dra. pediu em todos os procedimentos (a composição e estrutura, só nos fios)
const DEPENDE = "Dependendo da resposta individual do paciente.";
const DEPENDE_FIO = "Dependendo da resposta individual do paciente e da composição e estrutura do fio.";
const prazo = (texto: string[]): Pergunta => ({ curto: "Duração", pergunta: "Quanto tempo dura o resultado?", texto });
const duracao = (...texto: string[]) => prazo([...texto, DEPENDE]);
const efeito = (...texto: string[]): Pergunta => ({ curto: "Efeito", pergunta: "Qual é o efeito desejado?", texto });
const doi = (...texto: string[]): Pergunta => ({ curto: "Dói?", pergunta: "O procedimento dói?", texto });
const quando = (pergunta: string, ...texto: string[]): Pergunta => ({ curto: "Resultado", pergunta, texto });
const proporciona = (pergunta: string, lista: string[], ...texto: string[]): Pergunta => ({ curto: "Benefícios", pergunta, lista, texto });

export type Procedimento = {
  name: string;
  /** nome corrido: legenda da foto e mensagem do WhatsApp */
  full: string;
  /** título do cartão */
  titulo: string;
  /** [arquivo, posição no tablet, posição no computador] */
  photo: readonly [string, string, string];
  perguntas: Pergunta[];
};

/**
 * Fios: o que muda na resposta conforme o tipo escolhido (textos da Dra., 17/12/2026).
 * A chave é o rótulo curto da pergunta; o que não está aqui usa a resposta geral dos fios.
 */
export const RESPOSTAS_FIO: Partial<Record<Fio, { nome: string; abre: string; respostas: Record<string, Pick<Pergunta, "texto" | "etapas">> }>> = {
  lisos: {
    nome: "Fios lisos",
    abre: "Efeito",
    respostas: { Efeito: { texto: ["Bioestimulando o colágeno."] } },
  },
  tracao: {
    nome: "Fios de tração",
    abre: "Resultado",
    respostas: {
      Resultado: {
        etapas: [
          {
            titulo: "Imediatamente após a aplicação",
            texto:
              "Os fios de tração promovem sustentação mecânica. Suas garras ou espículas se prendem aos tecidos, permitindo reposicionar determinadas estruturas e produzir efeito lifting imediato.",
          },
          { titulo: "De 2 a 6 meses", texto: "O fio passa por degradação progressiva. Enquanto isso, ocorre remodelação do tecido e formação de fibras colágenas." },
        ],
      },
      Duração: { texto: ["De 6 a 18 meses. Dependendo da resposta individual do paciente e da composição e estrutura do fio."] },
    },
  },
};

export const PROCEDIMENTOS: Procedimento[] = [
  {
    name: "Fios faciais",
    full: "Fios faciais",
    titulo: "Fios Faciais – Sustentação e Bioestimulação de Colágeno",
    photo: ["/procedimentos/fios-faciais.jpg", "50% 28%", "50% 38%"],
    perguntas: [
      paraQuem(
        "Os fios faciais são indicados para pessoas que apresentam flacidez leve a moderada e desejam melhorar a firmeza, a sustentação e a qualidade da pele. Também podem ser utilizados para estimular a produção de colágeno, auxiliando no tratamento dos sinais do envelhecimento. A indicação depende da avaliação facial e do tipo de fio escolhido.",
      ),
      prazo([
        "A durabilidade varia conforme o tipo de fio, o material utilizado, o grau de flacidez e a resposta individual do organismo. Em geral, os efeitos podem durar de 12 a 24 meses, podendo variar de acordo com a técnica e o objetivo do tratamento.",
        DEPENDE_FIO,
      ]),
      efeito(
        "O objetivo é melhorar a sustentação dos tecidos, estimular a produção natural de colágeno e proporcionar uma pele com aspecto mais firme e rejuvenescido. Dependendo do tipo de fio, também é possível promover um efeito de reposicionamento dos tecidos, melhorando o contorno facial.",
      ),
      doi(
        "O procedimento é realizado com anestesia local para proporcionar mais conforto. Durante a aplicação, o paciente pode sentir pressão, tração ou um leve desconforto. Nos dias seguintes, pode ocorrer sensibilidade na região tratada.",
      ),
      quando(
        "Em quanto tempo aparece o resultado e quando chega ao efeito final?",
        "O resultado de sustentação pode ser percebido imediatamente após a aplicação dos fios de tração, embora possa haver inchaço inicial. Já o estímulo de colágeno acontece gradualmente, ao longo das semanas seguintes.",
        "A evolução do resultado pode ser observada entre 30 e 90 dias, conforme o tipo de fio e a resposta individual do organismo.",
      ),
      proporciona("O que os fios faciais vão proporcionar?", [
        "Melhora da sustentação dos tecidos faciais.",
        "Estímulo à produção natural de colágeno.",
        "Melhora da firmeza e qualidade da pele.",
        "Auxílio no tratamento da flacidez.",
        "Valorização do contorno facial.",
        "Rejuvenescimento e melhora da aparência da pele.",
        "Em determinados casos, efeito de reposicionamento dos tecidos.",
      ]),
    ],
  },
  {
    name: "Botox",
    full: "Botox (toxina botulínica)",
    titulo: "Botox",
    photo: ["/procedimentos/botox.jpg", "50% 40%", "50% 38%"],
    perguntas: [
      paraQuem(
        "A toxina botulínica é indicada para pessoas que desejam suavizar rugas e linhas de expressão causadas pela movimentação dos músculos faciais, como os pés de galinha, as linhas da testa e entre as sobrancelhas. Também pode ser utilizada de forma preventiva, ajudando a evitar que essas marcas se tornem mais profundas com o passar do tempo.",
      ),
      duracao("Em média, o efeito dura de 3 a 6 meses, dependendo do organismo, da musculatura, da dose aplicada e dos hábitos individuais de cada paciente."),
      efeito(
        "O objetivo é suavizar as linhas de expressão, prevenir o aprofundamento das rugas e proporcionar uma aparência mais descansada e rejuvenescida, mantendo a naturalidade e respeitando as expressões faciais.",
      ),
      doi(
        "As aplicações são realizadas com agulhas muito finas e costumam ser bem toleradas. Usamos pomadinha anestésica. O paciente pode sentir pequenas picadas ou um leve desconforto durante o procedimento.",
      ),
      quando(
        "Em quanto tempo começa a fazer efeito e quando chega ao resultado final?",
        "Os primeiros efeitos costumam aparecer entre 3 e 5 dias após a aplicação. O resultado evolui gradualmente e o efeito máximo geralmente é observado entre 10 e 15 dias. No 15º dia marcamos um retorno pra avaliar a necessidade de retoque.",
      ),
      proporciona("O que a toxina botulínica vai proporcionar?", [
        "Suavização das rugas e linhas de expressão.",
        "Prevenção do aprofundamento das marcas de expressão.",
        "Aparência mais descansada e rejuvenescida.",
        "Suavização das marcas da testa, entre as sobrancelhas e ao redor dos olhos.",
      ]),
    ],
  },
  {
    name: "Preenchimento labial",
    full: "Preenchimento labial",
    titulo: "Preenchimento Labial",
    photo: ["/procedimentos/preenchimento-labial.jpg", "50% 62%", "50% 52%"],
    perguntas: [
      paraQuem(
        "O preenchimento labial é indicado para pessoas que desejam melhorar o formato dos lábios, aumentar o volume, definir o contorno ou recuperar o volume perdido com o passar do tempo. Também é uma excelente opção para quem possui lábios naturalmente finos ou deseja melhorar pequenas assimetrias, respeitando sempre as características individuais.",
      ),
      duracao("Em média, o resultado dura de 12 a 18 meses, podendo variar conforme o organismo, o tipo de produto utilizado, a quantidade aplicada e o metabolismo de cada paciente."),
      efeito(
        "O objetivo é proporcionar lábios mais definidos, hidratados e volumosos na medida certa. O tratamento permite melhorar o contorno, valorizar o arco do cupido, equilibrar proporções e trazer mais harmonia ao sorriso.",
      ),
      doi(
        "O procedimento é geralmente bem tolerado. Utilizamos anestesia para proporcionar mais conforto durante a aplicação. Pode haver uma leve sensibilidade ou desconforto, que varia de acordo com cada paciente.",
      ),
      quando(
        "Em quanto tempo aparece o resultado e quando chega ao resultado final?",
        "O resultado pode ser observado imediatamente após a aplicação. Porém, nos primeiros dias, é comum apresentar inchaço e, eventualmente, pequenos hematomas (roxo).",
        "A acomodação do produto e a redução do inchaço acontecem gradualmente. O resultado mais próximo do definitivo costuma ser observado após 15 a 30 dias.",
      ),
      proporciona("O que o preenchimento labial vai proporcionar?", [
        "Mais volume e definição aos lábios.",
        "Contorno labial mais evidente e delicado.",
        "Melhora da proporção e simetria entre os lábios.",
        "Mais hidratação e sustentação.",
        "Valorização do sorriso e da harmonia facial.",
        "Recuperação do volume perdido com o envelhecimento.",
      ]),
    ],
  },
  {
    name: "Olheira",
    full: "Preenchimento de olheira",
    titulo: "Preenchimento de Olheira",
    photo: ["/procedimentos/olheira.jpg", "50% 25%", "50% 17%"],
    perguntas: [
      paraQuem(
        "O preenchimento de olheiras é indicado para pessoas que apresentam depressões na região abaixo dos olhos, o chamado sulco lacrimal, que criam sombras e dão um aspecto de olhar cansado ou envelhecido. É uma opção para quem deseja suavizar essa região e conquistar uma aparência mais descansada e harmoniosa. A indicação depende de uma avaliação individualizada, pois nem todos os tipos de olheiras são tratados com preenchimento.",
      ),
      duracao(
        "A durabilidade varia de acordo com o organismo, o produto utilizado e as características individuais de cada paciente. Em média, os resultados podem durar de 9 a 18 meses, podendo variar de pessoa para pessoa.",
      ),
      efeito(
        "O objetivo é suavizar a profundidade da região abaixo dos olhos, melhorar a transição entre a pálpebra inferior e a bochecha e reduzir o aspecto de sombra causado pela depressão. O resultado desejado é um olhar mais descansado, leve e rejuvenescido, preservando a naturalidade.",
      ),
      doi(
        "É um procedimento geralmente bem tolerado. Pode haver um leve desconforto durante a aplicação, mas utilizamos recursos para proporcionar mais conforto ao paciente. A sensibilidade varia de pessoa para pessoa.",
      ),
      proporciona(
        "O que o preenchimento vai proporcionar?",
        [
          "Suavização do aspecto de olheiras profundas.",
          "Melhora da depressão abaixo dos olhos.",
          "Redução da aparência de cansaço causada pelas sombras.",
          "Transição mais harmoniosa entre a região dos olhos e as maçãs do rosto.",
          "Aparência mais descansada, leve e rejuvenescida.",
        ],
        "O tratamento pode proporcionar:",
      ),
      { curto: "Recuperação", pergunta: "Como é a recuperação?", texto: ["É rápida mas pode ficar algum roxinho que sai em 15 dias."] },
    ],
  },
  {
    name: "Mandíbula",
    full: "Preenchimento de mandíbula",
    titulo: "Preenchimento de Contorno Mandíbula com Ácido Hialurônico",
    photo: ["/procedimentos/mandibula.jpg", "50% 62%", "50% 50%"],
    perguntas: [
      paraQuem(
        "O preenchimento mandibular é indicado para pessoas que desejam melhorar a definição do contorno do rosto, evidenciar a linha da mandíbula, melhorar a proporção facial ou recuperar a sustentação e os contornos que foram perdidos com o envelhecimento. Também pode ser indicado para quem possui pouca definição mandibular naturalmente.",
      ),
      duracao("Em média, o resultado dura de 12 a 18 meses, podendo variar conforme o organismo, o produto utilizado, a quantidade aplicada e as características individuais de cada paciente."),
      efeito(
        "O objetivo é proporcionar maior definição e estrutura ao contorno mandibular, valorizando o desenho do rosto e melhorando a transição entre a face e o pescoço. O resultado pode trazer um aspecto mais definido, elegante e harmonioso, respeitando as proporções faciais de cada pessoa.",
      ),
      doi(
        "O procedimento é geralmente bem tolerado. Utilizamos anestesia para proporcionar mais conforto durante a aplicação. O paciente pode sentir uma leve pressão ou desconforto em alguns pontos, dependendo da sensibilidade individual.",
      ),
      quando(
        "Em quanto tempo aparece o resultado e quando chega ao efeito final?",
        "O resultado pode ser observado imediatamente após a aplicação. Entretanto, pode ocorrer inchaço e pequenos hematomas nos primeiros dias.",
        "Com a redução do inchaço e a acomodação dos tecidos, o resultado fica mais evidente e natural. A avaliação do resultado final costuma ser realizada após 15 a 30 dias.",
      ),
      proporciona("O que o preenchimento mandibular vai proporcionar?", [
        "Maior definição do contorno da mandíbula.",
        "Valorização do desenho e da estrutura facial.",
        "Melhora da harmonia e das proporções do rosto.",
        "Mais definição na transição entre rosto e pescoço.",
        "Recuperação de contornos perdidos com o envelhecimento.",
        "Um aspecto mais estruturado e elegante.",
      ]),
    ],
  },
  {
    name: "Full Face",
    full: "Preenchimento Full Face",
    titulo: "Preenchimento com Ácido Hialurônico Full Face (toda face)",
    photo: ["/procedimentos/full-face.jpg", "50% 35%", "50% 34%"],
    perguntas: [
      paraQuem(
        "O Full Face é indicado para pessoas que desejam melhorar a harmonia facial como um todo, recuperar volumes perdidos com o envelhecimento, melhorar a sustentação e valorizar os contornos do rosto. É especialmente interessante para quem apresenta sinais de envelhecimento, perda de definição ou deseja equilibrar as proporções faciais. O planejamento é individualizado, de acordo com as necessidades e características de cada paciente.",
      ),
      duracao(
        "A durabilidade varia conforme os produtos utilizados, as regiões tratadas, a quantidade aplicada e o metabolismo de cada paciente. Em geral, os resultados podem durar de 12 a 24 meses, sendo que algumas regiões podem apresentar durabilidade diferente de outras.",
      ),
      efeito(
        "O objetivo é promover uma harmonização global da face, recuperando volumes estratégicos, melhorando a sustentação e valorizando os contornos faciais. O tratamento busca suavizar sinais do envelhecimento, equilibrar proporções e proporcionar uma aparência mais descansada, rejuvenescida e natural.",
      ),
      doi(
        "O procedimento é geralmente bem tolerado. Utilizamos anestesia nos pontos necessários e produtos que podem conter anestésico em sua composição, proporcionando mais conforto durante as aplicações. Pode haver leve desconforto, sensibilidade ou pressão em algumas regiões.",
      ),
      quando(
        "Em quanto tempo aparece o resultado e quando chega ao efeito final?",
        "Os resultados podem ser observados imediatamente após as aplicações. Entretanto, é comum ocorrer inchaço, sensibilidade e pequenos hematomas nos primeiros dias.",
        "A redução do inchaço e a acomodação dos produtos acontecem gradualmente. O resultado fica mais próximo do definitivo entre 15 e 30 dias, podendo variar conforme as regiões tratadas e a resposta individual.",
      ),
      proporciona("O que o Full Face vai proporcionar?", [
        "Recuperação de volumes perdidos com o envelhecimento.",
        "Melhora da sustentação e dos contornos faciais.",
        "Harmonização das proporções do rosto.",
        "Suavização de sulcos e depressões.",
        "Valorização de pontos estratégicos da face.",
        "Aparência mais descansada e rejuvenescida.",
        "Mais equilíbrio, definição e harmonia facial.",
      ]),
    ],
  },
  {
    name: "Bioestimuladores",
    full: "Bioestimuladores de colágeno",
    titulo: "Bioestimuladores de Colágeno",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 30%", "50% 40%"],
    perguntas: [
      paraQuem(
        "Os bioestimuladores de colágeno são indicados para pessoas que apresentam flacidez, perda de firmeza, redução da qualidade da pele ou desejam prevenir e tratar os sinais do envelhecimento. São excelentes aliados para quem busca melhorar a sustentação e a firmeza facial de maneira gradual e natural.",
      ),
      duracao(
        "A durabilidade varia conforme o produto utilizado, a resposta individual do organismo, a idade e os hábitos de cada paciente. Em média, os resultados podem durar de 18 a 24 meses, podendo variar de acordo com o bioestimulador e o protocolo realizado.",
      ),
      efeito(
        "O objetivo é estimular a produção natural de colágeno, melhorando progressivamente a firmeza, a elasticidade e a qualidade da pele. O tratamento ajuda a combater a flacidez, proporcionando uma aparência mais firme, saudável e rejuvenescida, sem alterar os traços naturais do rosto.",
      ),
      doi(
        "O procedimento é geralmente bem tolerado. Utilizamos anestesia para proporcionar mais conforto durante a aplicação. Pode haver uma leve sensibilidade, pressão ou desconforto nas regiões tratadas, além de possível inchaço nos primeiros dias.",
      ),
      quando(
        "Em quanto tempo começa a fazer efeito e quando chega ao resultado final?",
        "Diferentemente dos preenchimentos, os bioestimuladores não apresentam um resultado imediato de rejuvenescimento. O efeito acontece gradualmente, conforme o organismo produz novas fibras de colágeno.",
        "Os primeiros resultados costumam ser percebidos entre 30 e 60 dias, com evolução progressiva. O resultado pode atingir seu potencial máximo entre 3 e 6 meses, dependendo do produto e da resposta individual.",
      ),
      proporciona("O que os bioestimuladores de colágeno vão proporcionar?", [
        "Estímulo à produção natural de colágeno.",
        "Melhora da firmeza e elasticidade da pele.",
        "Redução da flacidez facial.",
        "Melhora da textura e qualidade da pele.",
        "Mais sustentação e resistência aos tecidos.",
        "Prevenção e tratamento dos sinais do envelhecimento.",
        "Aparência mais firme, saudável e rejuvenescida.",
      ]),
    ],
  },
  {
    name: "Microagulhamento",
    full: "Microagulhamento com ativos",
    titulo: "Microagulhamento",
    photo: ["/procedimentos/microagulhamento.jpg", "40% 45%", "50% 52%"],
    perguntas: [
      paraQuem(
        "O microagulhamento é indicado para pessoas que desejam melhorar a qualidade da pele, tratar manchas, poros dilatados, cicatrizes de acne, linhas finas, irregularidades na textura e sinais de envelhecimento. Os ativos utilizados são escolhidos individualmente, conforme as necessidades e características da pele de cada paciente.",
      ),
      duracao(
        "Os resultados podem ser progressivos e duradouros, dependendo da condição inicial da pele, dos ativos utilizados e do número de sessões realizadas. Em geral, são recomendadas sessões conforme um protocolo individualizado, podendo ser necessárias manutenções para preservar os resultados.",
      ),
      efeito(
        "O objetivo é estimular a renovação da pele e a produção de colágeno, melhorar a textura, suavizar marcas e promover uma aparência mais uniforme, luminosa e saudável. O microagulhamento também favorece a permeação de ativos específicos, potencializando o tratamento de acordo com cada necessidade.",
      ),
      doi(
        "O desconforto varia conforme a sensibilidade do paciente e a profundidade utilizada. Quando indicado, utilizamos anestésico tópico para proporcionar mais conforto durante o procedimento. É possível sentir pequenas pontadas ou uma sensação de ardência.",
      ),
      quando(
        "Em quanto tempo aparecem os resultados?",
        "Algumas melhorias na luminosidade e na textura podem ser percebidas após a recuperação inicial da pele. Já os resultados relacionados à produção de colágeno e à melhora de cicatrizes e linhas finas acontecem gradualmente, ao longo das semanas seguintes.",
        "A evolução costuma ser percebida entre 30 e 90 dias, dependendo do objetivo do tratamento e do protocolo realizado.",
      ),
      proporciona("O que o microagulhamento com ativos vai proporcionar?", [
        "Estímulo à produção natural de colágeno.",
        "Melhora da textura e da qualidade da pele.",
        "Suavização de linhas finas.",
        "Auxílio no tratamento de cicatrizes de acne.",
        "Melhora da aparência dos poros dilatados.",
        "Auxílio na uniformização do tom da pele.",
        "Mais luminosidade e viço.",
        "Potencialização do tratamento com ativos específicos para cada necessidade.",
      ]),
    ],
  },
  {
    name: "Peelings",
    full: "Peelings químicos",
    titulo: "Peelings Químicos",
    photo: ["/procedimentos/peelings.jpg", "50% 35%", "50% 30%"],
    perguntas: [
      paraQuem(
        "Os peelings são indicados para pessoas que desejam melhorar a qualidade da pele, tratar manchas, melasma (em protocolos específicos), acne, marcas de acne, poros dilatados, linhas finas e irregularidades na textura. A escolha do tipo de peeling depende de uma avaliação individualizada, considerando as características e necessidades de cada pele.",
      ),
      duracao(
        "A durabilidade varia conforme o tipo de peeling, a profundidade do tratamento, a condição inicial da pele e os cuidados realizados em casa. Os resultados podem ser mantidos por mais tempo com uma rotina adequada de skincare, fotoproteção e sessões de manutenção, quando indicadas.",
      ),
      efeito(
        "O objetivo é promover a renovação celular, melhorar a textura e uniformizar o tom da pele. O tratamento auxilia na redução de manchas, no controle da acne, na suavização de marcas e na melhora da luminosidade, proporcionando uma pele com aparência mais uniforme, saudável e revitalizada.",
      ),
      doi(
        "O desconforto depende do tipo de peeling e da concentração dos ativos utilizados. Durante a aplicação, o paciente pode sentir ardência, formigamento ou uma sensação temporária de calor. A intensidade varia conforme a sensibilidade individual e o tipo de tratamento.",
      ),
      quando(
        "Em quanto tempo aparecem os resultados?",
        "Alguns resultados, como a melhora da luminosidade e da textura, podem ser percebidos após a recuperação da pele. Dependendo do tipo de peeling, pode ocorrer descamação nos dias seguintes, como parte do processo de renovação.",
        "Os resultados relacionados às manchas, acne e linhas finas acontecem progressivamente, podendo exigir mais de uma sessão. O tempo de recuperação e a evolução variam conforme a profundidade e o tipo de peeling realizado.",
      ),
      proporciona("O que os peelings vão proporcionar?", [
        "Renovação celular e melhora da qualidade da pele.",
        "Auxílio no tratamento de manchas e hiperpigmentações.",
        "Melhora da textura e uniformidade da pele.",
        "Suavização de linhas finas.",
        "Auxílio no controle da acne e da oleosidade.",
        "Melhora da aparência dos poros.",
        "Mais luminosidade, viço e aspecto saudável.",
      ]),
    ],
  },
  // PRP e i-PRF não vieram no texto de 17/12: ficaram como estavam.
  // TODO: a Dra. deve enviar (ou revisar) os textos e as fotos dos dois
  {
    name: "PRP",
    full: "PRP, plasma rico em plaquetas",
    titulo: "Plasma rico em plaquetas, preparado a partir do seu próprio sangue.",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 45%", "50% 55%"],
    perguntas: [
      paraQuem("Quem busca melhorar a qualidade, a textura e a luminosidade da pele. A indicação é feita na avaliação."),
      duracao("Definida na avaliação, conforme a pele e o número de sessões."),
      quando("Em quanto tempo aparece o resultado?", "Gradual, ao longo das semanas. Não é imediato."),
      proporciona("O que o PRP vai proporcionar?", ["Qualidade da pele.", "Luminosidade.", "Textura mais uniforme."]),
    ],
  },
  {
    name: "i-PRF",
    full: "i-PRF, plasma rico em fibrina",
    titulo: "Plasma rico em fibrina, também preparado a partir do seu próprio sangue.",
    photo: ["/procedimentos/bioestimuladores.jpg", "50% 25%", "50% 25%"],
    perguntas: [
      paraQuem("Quem busca cuidar da firmeza e da qualidade da pele com um componente do próprio organismo. A indicação é feita na avaliação."),
      duracao("Definida na avaliação, conforme a pele e o número de sessões."),
      quando("Em quanto tempo aparece o resultado?", "Gradual, ao longo das semanas. Não é imediato."),
      proporciona("O que o i-PRF vai proporcionar?", ["Qualidade da pele.", "Firmeza.", "Luminosidade."]),
    ],
  },
];
