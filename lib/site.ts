// Edite aqui os dados reais da Dra. Sandra antes de publicar.
export const site = {
  name: "Dra. Sandra Hretzko",
  fullName: "Sandra Mara Hretzko",
  profession: "Cirurgiã-dentista",
  field: "Harmonização orofacial",
  // Fonte: checklist de início respondido em 06/11/2026
  whatsappNumber: "5541995055924", // TODO: confirmar — no formulário o telefone veio como 4199055924 (um dígito a menos)
  whatsappMessage: "Olá, Dra. Sandra! Gostaria de agendar uma avaliação.",
  instagram: "drasandrahretzko",
  cro: "", // TODO: número e UF do CRO (ex.: "CRO-PR 00000") — não foi informado no formulário
  cnpj: "34.296.794/0001-02",
  address: ["Rua João Leopoldo Jacomel, 12066", "Pinhais, PR"], // TODO: CEP, bairro, sala e ponto de referência
  hours: "Terças e quintas, das 8h às 18h",
  parking: "Estacionamento na frente",
  email: "ssandrahretzko@gmail.com", // TODO: trocar pelo e-mail do consultório quando for criado
  founded: "Odontologia pela PUC-PR, 1998",
} as const;

const mapsQuery = "Rua João Leopoldo Jacomel, 12066, Pinhais, PR, Brasil"; // TODO: incluir CEP quando disponível
export const maps = {
  query: mapsQuery,
  embed: `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&z=16&output=embed`,
  open: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`,
  route: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery)}`,
  waze: `https://waze.com/ul?q=${encodeURIComponent(mapsQuery)}&navigate=yes`,
  uber: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff%5Bnickname%5D=${encodeURIComponent("Dra. Sandra Hretzko")}&dropoff%5Bformatted_address%5D=${encodeURIComponent(mapsQuery)}`,
} as const;

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappMessage)}`;

/** Endereço público do site (compartilhamento, sitemap). Com domínio próprio, definir NEXT_PUBLIC_SITE_URL. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

/** Link do WhatsApp com mensagem específica (ex.: por procedimento). */
export const waLink = (message: string) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;

/** Fotos reais da Dra. Sandra (public/images). */
export const photos = {
  hero: "/images/dra-sandra-inicio.jpg", // de perfil, fundo vinho (Realçar o que já é seu)
  experience: "/images/dra-sandra-experiencia.jpg", // sentada, painel de madeira (Como ser recebida em casa)
  about: "/images/dra-sandra-sobre.jpg", // atendendo uma paciente (Ciência com propósito)
  desk: "/images/dra-sandra-mesa.jpg", // retrato pequeno de autoria no blog
} as const;
