import type { Article } from "@/content/articles";

// Tema curto e modelo 3D de cada artigo.
const TOPICS: Record<string, string> = {
  "projetos-eletricos-spda": "Projeto e SPDA",
  "ensaios-comissionamento-laudos": "Ensaios e laudos",
  "construcao-manutencao-redes": "Redes e subestações",
  "eficiencia-energetica": "Eficiência energética",
  "ufv-fotovoltaica": "Energia solar",
  "eletropostos-recarga-veiculos-eletricos": "Eletropostos",
};

const MODELS: Record<string, string> = {
  "checklist-instalacao-subestacao": "subestacao",
  "projeto-eletrico-rural": "construcao-manutencao-redes",
  "laudo-nr-10": "prontuario",
  "rede-eletrica-loteamento": "construcao-manutencao-redes",
  "comissionamento-subestacao": "ensaios-comissionamento-laudos",
  "manutencao-subestacao": "subestacao",
  "laudo-spda": "projetos-eletricos-spda",
  "art-projeto-eletrico": "prontuario",
  "atraso-eletrico-obras-industriais": "subestacao",
  "mercado-livre-energia-infraestrutura": "eficiencia-energetica",
};

const mainService = (a: Article) => a.relatedServices[0]?.href.split("/").pop() ?? "";

export const articleTopic = (a: Article) => TOPICS[mainService(a)] ?? "Conteúdo técnico";
export const articleModel = (a: Article) => MODELS[a.slug] ?? (mainService(a) || "prontuario");

/** Tempo de leitura estimado, a 200 palavras por minuto. */
export function readingMinutes(a: Article): number {
  const text = [a.summary, ...a.sections.flatMap((s) => [s.title, ...s.body]), ...a.faq.flatMap((f) => [f.q, f.a])].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

/** Id de âncora a partir do título da seção. */
export function anchorId(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Outros artigos, os que dividem mais serviços primeiro. */
export function relatedTo(article: Article, all: Article[], count = 3): Article[] {
  const own = new Set(article.relatedServices.map((s) => s.href));
  const score = (a: Article) => a.relatedServices.filter((s) => own.has(s.href)).length;
  return all
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}

/** Artigos de um serviço: primeiro os que têm esse serviço como principal. */
export function articlesForService(slug: string, all: Article[]): Article[] {
  const href = `/servicos/${slug}`;
  const rank = (a: Article) => a.relatedServices.findIndex((s) => s.href === href);
  return all.filter((a) => rank(a) >= 0).sort((a, b) => rank(a) - rank(b));
}
