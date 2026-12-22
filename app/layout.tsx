import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { Providers } from "@/components/Providers";
import { EasterEgg } from "@/components/EasterEgg";
import { CookieNotice } from "@/components/CookieNotice";
import { DOC_SCROLL_UA } from "@/lib/scroller";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

// Tipografia do site: Bodoni Moda Regular nos títulos; Hanken Grotesk Light e Semi-Bold no corpo
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["300", "600"], variable: "--font-body", display: "swap" });
const display = Bodoni_Moda({ subsets: ["latin"], weight: ["400"], variable: "--font-title", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dra. Sandra Hretzko | Realçar o que já é seu",
    template: "%s",
  },
  description: "Harmonização orofacial natural em Pinhais: botox, preenchimentos, fios faciais e bioestimuladores com indicação precisa.",
  keywords: ["harmonização orofacial", "harmonização facial", "botox", "preenchimento labial", "fios faciais", "bioestimuladores", "Pinhais", "Curitiba", "dentista"],
  openGraph: {
    title: "Dra. Sandra Hretzko | Realçar o que já é seu",
    description: "Estética unida à naturalidade e ao propósito. Agende sua avaliação.",
    locale: "pt_BR",
    type: "website",
    siteName: "Dra. Sandra Hretzko",
  },
  twitter: { card: "summary_large_image" },
};

// Dados estruturados para o Google (consultório odontológico)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: site.name,
  description: "Harmonização orofacial natural: botox, preenchimentos, fios faciais e bioestimuladores.",
  telephone: `+${site.whatsappNumber}`,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua João Leopoldo Jacomel, 12066",
    addressLocality: "Pinhais",
    addressRegion: "PR",
    addressCountry: "BR",
  },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Thursday"], opens: "08:00", closes: "18:00" },
  ],
  sameAs: [`https://instagram.com/${site.instagram}`],
};

export const viewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <body>
        {/* Chrome, Firefox e Edge no iPhone: a página rola no documento para as barras do navegador não cobrirem o conteúdo (lib/scroller.ts) */}
        <script
          dangerouslySetInnerHTML={{
            // ?doc-scroll na URL força o modo em qualquer navegador, para testar no computador
            __html: `if(${DOC_SCROLL_UA}.test(navigator.userAgent)||/[?&]doc-scroll\\b/.test(location.search))document.documentElement.classList.add("doc-scroll")`,
          }}
        />
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-marfim focus:px-4 focus:py-2">
          Pular para o conteúdo
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Providers>
          {children}
          <EasterEgg />
        </Providers>
        <CookieNotice />
      </body>
    </html>
  );
}
