import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import JsonLd from "./components/JsonLd";
import AnimationProvider from "./components/AnimationProvider";
import PageTransition from "./components/PageTransition";
import LoadingScreen from "./components/LoadingScreen";
import { site } from "@/content/site-data";
import { services } from "@/content/services";
import { ORG_ID, WEBSITE_ID, DEFAULT_OG_IMAGE, LOGO_URL, MAPS_URL, absoluteUrl } from "@/lib/seo";

// ID de medição do Google Analytics 4 (fluxo web de rucadengenharia.com.br)
const GA_ID = "G-06LN2VLVMW";

// Publicado numa subpasta (BASE_PATH), o site é uma prévia para aprovação:
// fica fora dos buscadores e não conta visitas no Analytics.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const isPreview = basePath !== "";

// Fontes servidas pelo próprio site (pacotes @fontsource), sem depender do Google
// Fonts no build. "swap" com fallback ajustado: a fonte da marca sempre aparece.
const anek = localFont({
  src: "../node_modules/@fontsource-variable/anek-latin/files/anek-latin-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-anek",
  display: "swap",
});
const dmSans = localFont({
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${site.domain}${basePath}`),
  title: {
    default: "Rucad Engenharia · Soluções em engenharia elétrica",
    template: "%s · Rucad Engenharia",
  },
  description:
    "Projetos, laudos, redes de distribuição, subestações e usinas solares. Engenharia elétrica que entrega no prazo, com responsável técnico do começo ao fim.",
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE.url] },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  robots: isPreview
    ? { index: false, follow: false }
    : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#062141" };

// Entidade principal do site. ProfessionalService é um subtipo de LocalBusiness,
// o que ajuda tanto no Google (painel/local) quanto em respostas de IA que
// precisam saber quem é a empresa, onde fica e o que faz.
const orgLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["ProfessionalService", "Organization"],
      "@id": ORG_ID,
      name: site.name,
      legalName: site.name,
      url: `${site.domain}/`,
      logo: { "@type": "ImageObject", url: LOGO_URL, width: 512, height: 512 },
      image: absoluteUrl(DEFAULT_OG_IMAGE.url),
      description:
        "Empresa de engenharia elétrica de Campo Grande (MS), com atendimento em Mato Grosso do Sul e estados vizinhos: projeto elétrico e SPDA, laudos e ensaios, construção e manutenção de redes e subestações, eficiência energética, usinas fotovoltaicas e eletropostos.",
      slogan: site.slogan,
      telephone: `+${site.phoneRaw}`,
      email: site.email,
      taxID: site.cnpj,
      areaServed: site.serviceArea.states.map((name) => ({ "@type": "State", name, containedInPlace: { "@type": "Country", name: "Brasil" } })),
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: site.hours.days.map((d) => `https://schema.org/${d}`),
        opens: site.hours.opens,
        closes: site.hours.closes,
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: site.addressStreet,
        addressLocality: site.addressLocality,
        addressRegion: site.addressRegion,
        postalCode: site.postalCode,
        addressCountry: "BR",
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: `+${site.phoneRaw}`,
        email: site.email,
        availableLanguage: "pt-BR",
        areaServed: "BR",
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: site.hours.days.map((d) => `https://schema.org/${d}`),
          opens: site.hours.opens,
          closes: site.hours.closes,
        },
      },
      knowsAbout: [
        "Projeto elétrico",
        "SPDA",
        "Laudo elétrico",
        "Comissionamento elétrico",
        "NR-10",
        "Redes de distribuição de baixa e média tensão",
        "Subestações de média tensão",
        "Eficiência energética",
        "Usinas fotovoltaicas",
        "Eletropostos",
        "Recarga de caminhões elétricos",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços de engenharia elétrica",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${site.domain}/servicos/${s.slug}/#service`,
            name: s.title,
            url: `${site.domain}/servicos/${s.slug}/`,
          },
        })),
      },
      hasMap: MAPS_URL,
      sameAs: [site.social.instagram, site.social.linkedin, site.social.google],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${site.domain}/`,
      name: site.name,
      inLanguage: "pt-BR",
      publisher: { "@id": ORG_ID },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${anek.variable} ${dmSans.variable}`}>
      <head>
        {/* Google tag (gtag.js), GA4. O Google pede a tag logo depois de <head> em todas as páginas;
            como este layout envolve o site inteiro, ela entra em todas. */}
        {!isPreview && <>
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`,
          }}
        />
        </>}
      </head>
      <body>
        {/* antes da primeira pintura: tela de abertura só na 1ª página da visita */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement;if(sessionStorage.getItem('rucad-loader')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('no-loader')}else{d.classList.add('loader-on');sessionStorage.setItem('rucad-loader','1')}}catch(e){}",
          }}
        />
        <LoadingScreen />
        <AnimationProvider />
        <JsonLd data={orgLd} />
        <a className="skip" href="#conteudo">Ir para o conteúdo</a>
        <Header />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </body>
    </html>
  );
}
