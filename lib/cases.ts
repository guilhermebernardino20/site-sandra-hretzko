/**
 * Casos de antes e depois (quantos quiser: o site mostra uma fileira rolável com todos).
 *
 * COMO ADICIONAR UM CASO NOVO: coloque public/casos/caso-N-antes.jpg e caso-N-depois.jpg
 * (mesmo enquadramento, proporção 3:2) e acrescente real(N, { procedure }) à lista.
 * `patient`, `time` e `quote` são opcionais: preencha só com dados reais, e o depoimento
 * só com o texto autorizado pela pessoa.
 *
 * TODO antes de publicar: confirmar o procedimento de cada caso com a Dra. Sandra, o termo de uso
 * de imagem (TCLE) assinado de cada paciente e as regras de publicidade do CFO.
 */
export type Case = {
  id: string;
  procedure: string;
  before: string;
  after: string;
  /** descrição do que se vê nas fotos (texto do site, não é fala de paciente) */
  note?: string;
  patient?: string;
  time?: string;
  quote?: string;
};

/** Caso com fotos: usa /casos/caso-N-antes.jpg e /casos/caso-N-depois.jpg. */
export const real = (n: number, c: Omit<Case, "id" | "before" | "after">): Case => ({
  ...c,
  id: `caso-${n}`,
  before: `/casos/caso-${n}-antes.jpg`,
  after: `/casos/caso-${n}-depois.jpg`,
});

export const cases: Case[] = [
  real(1, { procedure: "Botox", note: "As linhas da testa aparecem suavizadas, e o desenho das sobrancelhas e o olhar continuam os mesmos." }),
  real(2, { procedure: "Preenchimento labial", note: "Lábios com mais volume e brilho, mantendo o formato do sorriso." }),
  real(3, { procedure: "Preenchimento de mandíbula", note: "De perfil, a linha entre o queixo e o pescoço aparece mais definida." }),
  real(4, { procedure: "Botox", note: "A testa aparece mais lisa, com o olhar aberto e natural." }),
  real(5, { procedure: "Preenchimento labial", note: "Mais volume e contorno nos lábios, vistos de três quartos." }),
];
