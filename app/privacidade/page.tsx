import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de privacidade e cookies | Dra. Sandra Hretzko",
  description: "Como o site da Dra. Sandra Hretzko trata dados pessoais e cookies, conforme a LGPD.",
  alternates: { canonical: "/privacidade" },
};

// Aviso escrito com base no checklist de início (06/11/2026) e no que o código do site faz de fato.
// PENDENTE antes de publicar (a Dra. precisa informar ou aprovar):
// - razão social da empresa do CNPJ (o formulário trouxe só o número);
// - quem é o encarregado pelos dados (LGPD, art. 41) ou a confirmação de que o canal é o e-mail abaixo;
// - por quanto tempo guarda as conversas de WhatsApp de quem não vira paciente;
// - aprovação do texto pela Dra. (e, se ela quiser, pelo advogado ou pelo CRO).
const atualizado = "21 de dezembro de 2026";

const secoes: { titulo: string; paragrafos: string[]; lista?: string[] }[] = [
  {
    titulo: "Quem cuida dos seus dados",
    paragrafos: [
      `A responsável pelos dados pessoais tratados por este site é ${site.fullName} (${site.name}), ${site.profession.toLowerCase()}, CNPJ ${site.cnpj}, com consultório na ${site.address.join(", ")}.`,
      `Para qualquer assunto sobre os seus dados, escreva para ${site.email}.`,
    ],
  },
  {
    titulo: "O que este site coleta",
    paragrafos: [
      "Este site não tem formulário, cadastro nem área de login, e não usa cookies próprios de análise ou de publicidade.",
      "Como qualquer site, ele fica hospedado em um provedor (Vercel), que registra dados técnicos de cada acesso, como endereço IP, navegador, página visitada e horário. Esses registros servem para manter o site no ar e protegido contra abusos, com base no legítimo interesse (LGPD, art. 7º, IX).",
      "A sua escolha sobre o mapa do Google fica guardada no seu próprio navegador, e não é enviada para nós.",
    ],
  },
  {
    titulo: "Quando você fala conosco",
    paragrafos: [
      "Os botões de agendamento abrem o WhatsApp. A partir daí, a conversa acontece no WhatsApp, que segue as regras de privacidade da Meta.",
      "Usamos o que você enviar, como nome, telefone e a sua dúvida, para responder, marcar a sua avaliação e acompanhar o atendimento (LGPD, art. 7º, V). Guardamos essas mensagens pelo tempo necessário para isso e para cumprir obrigações legais.",
      "Pedimos que você não envie informações detalhadas de saúde por mensagem antes da consulta. Os dados de saúde do atendimento são dados sensíveis e ficam no prontuário, com o sigilo exigido pela LGPD e pelas normas da odontologia.",
    ],
  },
  {
    titulo: "Serviços de terceiros",
    paragrafos: ["Alguns recursos do site levam a serviços de outras empresas, que têm as suas próprias políticas de privacidade:"],
    lista: [
      "Google Maps: o mapa da seção Como chegar só carrega se você permitir. Depois disso, o Google pode gravar cookies e receber o seu endereço IP.",
      "Google Maps, Waze e Uber: os botões de rota abrem esses aplicativos com o endereço do consultório.",
      "WhatsApp e Instagram: os links abrem os perfis e conversas nesses aplicativos.",
    ],
  },
  {
    titulo: "Cookies",
    paragrafos: [
      "Cookies são pequenos arquivos que um site grava no seu navegador. Este site não grava cookies próprios. O único recurso que pode gravar cookies é o mapa do Google, e ele só aparece depois que você toca em Permitir o mapa ou em Mostrar o mapa.",
      "Você pode mudar de ideia quando quiser apagando os dados deste site nas configurações do seu navegador. Na próxima visita, o aviso aparece de novo.",
    ],
  },
  {
    titulo: "Fotos de antes e depois",
    paragrafos: [
      "As imagens de resultados só são publicadas com a autorização por escrito de cada paciente, assinada antes da foto, como pede a Resolução CFO nº 196/2019.",
    ],
  },
  {
    titulo: "Compartilhamento",
    paragrafos: [
      "Não vendemos nem alugamos dados pessoais. Eles só são compartilhados com os prestadores necessários para o site e o atendimento funcionarem, como a hospedagem, ou quando a lei exigir.",
      "A hospedagem pode guardar os registros técnicos em servidores fora do Brasil, com as garantias previstas na LGPD para transferência internacional.",
    ],
  },
  {
    titulo: "Os seus direitos",
    paragrafos: [`Pela LGPD (art. 18), você pode pedir, a qualquer momento, pelo e-mail ${site.email}:`],
    lista: [
      "a confirmação de que tratamos dados seus e o acesso a eles;",
      "a correção de dados incompletos, errados ou desatualizados;",
      "a anonimização, o bloqueio ou a eliminação de dados desnecessários ou tratados em desacordo com a lei;",
      "a portabilidade dos dados para outro profissional ou serviço;",
      "a informação sobre com quem os dados foram compartilhados;",
      "a revogação de um consentimento que você tenha dado.",
    ],
  },
  {
    titulo: "Segurança e alterações",
    paragrafos: [
      "O site usa conexão segura (HTTPS) e não guarda dados pessoais em banco de dados próprio.",
      "Se este aviso mudar, a nova versão será publicada nesta página, com a data de atualização. Se você achar que os seus dados não foram bem tratados, também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).",
    ],
  },
];

export default function Privacidade() {
  return (
    <main id="conteudo" className="mx-auto max-w-3xl px-6 py-12 md:px-12 md:py-20">
      <p className="eyebrow text-caramelo">Privacidade</p>
      <h1 className="mt-3 text-[clamp(2.2rem,8vw,4rem)] leading-[1.02]">
        Aviso de privacidade <span className="text-caramelo">e cookies.</span>
      </h1>
      <p className="mt-5 text-xs tracking-wide text-vinho/70 uppercase">Atualizado em {atualizado}</p>

      {secoes.map((s, i) => (
        <section key={s.titulo} aria-labelledby={`sec-${i}`}>
          <h2 id={`sec-${i}`} className="mt-12 mb-4 flex items-baseline gap-3 text-2xl leading-tight tracking-tight text-caramelo md:text-3xl">
            <span aria-hidden="true" className="text-sm text-oliva">
              {String(i + 1).padStart(2, "0")}
            </span>
            {s.titulo}
          </h2>
          {s.paragrafos.map((p) => (
            <p key={p} className="mt-4 text-base leading-[1.75]">
              {p}
            </p>
          ))}
          {s.lista && (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-[1.75] marker:text-caramelo">
              {s.lista.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
