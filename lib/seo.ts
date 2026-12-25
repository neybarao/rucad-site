import type { Metadata } from "next";
import { site } from "@/content/site-data";

// IDs estáveis para ligar os blocos JSON-LD entre si (Organization, WebSite,
// Service, Article). Buscadores e LLMs usam isso para entender que tudo
// pertence à mesma entidade.
export const ORG_ID = `${site.domain}/#organization`;
export const WEBSITE_ID = `${site.domain}/#website`;

export const DEFAULT_OG_IMAGE = {
  url: "/og/rucad-og.jpg",
  width: 1200,
  height: 630,
  alt: "Rucad Engenharia: sua demanda, nossa solução.",
};

/** Imagem de compartilhamento própria da página, gerada no build por app/og/[file]. */
export function ogImage(name: string, alt: string) {
  return { url: `/og/${name}.png`, width: 1200, height: 630, alt };
}

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Rucad Engenharia, ${site.address}`)}`;

export const LOGO_URL = `${site.domain}/logo-rucad-512.png`;

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${site.domain}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetaInput = {
  /** Título curto; o template do layout acrescenta " · Rucad Engenharia". */
  title: string;
  description: string;
  /** Caminho com barra final, ex.: "/servicos/". Vira canonical e og:url. */
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: "website" | "article";
  /** Usa o título exatamente como está, sem template (home). */
  absoluteTitle?: boolean;
};

/** Bloco WebPage (ou subtipo) ligado ao site e à empresa. */
export function webPageLd(type: "AboutPage" | "CollectionPage" | "ContactPage", path: string, name: string, extra: Record<string, unknown> = {}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    inLanguage: "pt-BR",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    ...extra,
  };
}

/** Lista ordenada de páginas, para os índices de serviços e de conteúdos. */
export function itemListLd(items: { name: string; path: string }[]) {
  return {
    "@type": "ItemList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
  };
}

// No Next, o openGraph de uma página substitui o do layout por inteiro.
// Por isso toda página monta o bloco completo por aqui, com imagem e canonical.
export function pageMetadata({ title, description, path, image, type = "website", absoluteTitle }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${site.name}`;
  const img = image ?? DEFAULT_OG_IMAGE;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "pt_BR",
      siteName: site.name,
      url: path,
      title: fullTitle,
      description,
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [img.url],
    },
  };
}
