import { expect, test } from "vitest";
import { articles } from "@/content/articles";
import { services } from "@/content/services";
import { anchorId, articleTopic, articlesForService, relatedTo } from "@/lib/topics";
import { generateStaticParams } from "@/app/og/[file]/route";
import sitemap from "@/app/sitemap";

test("anchorId tira acentos e pontuação", () => {
  expect(anchorId("1. Prontuário e documentação técnica")).toBe("1-prontuario-e-documentacao-tecnica");
});

test.each(articles)("artigo $slug tem âncoras únicas, tema e leituras relacionadas", (a) => {
  const ids = a.sections.map((s) => anchorId(s.title));
  expect(new Set(ids).size).toBe(ids.length);
  expect(articleTopic(a)).not.toBe("Conteúdo técnico");
  const related = relatedTo(a, articles);
  expect(related).toHaveLength(3);
  expect(related).not.toContain(a);
});

test("artigos de um serviço: os que têm o serviço como principal vêm primeiro", () => {
  const href = "/servicos/projetos-eletricos-spda";
  const ranks = articlesForService("projetos-eletricos-spda", articles).map((a) => a.relatedServices.findIndex((s) => s.href === href));
  expect(ranks).toEqual([...ranks].sort((x, y) => x - y));
});

test("toda página de serviço e artigo tem imagem de compartilhamento", () => {
  const files = generateStaticParams().map((p) => p.file);
  for (const { slug } of [...services, ...articles]) expect(files).toContain(`${slug}.png`);
});

test("sitemap usa a data real do artigo, não a do build", () => {
  const map = sitemap();
  for (const a of articles) {
    const entry = map.find((e) => e.url.endsWith(`/conteudos/${a.slug}/`));
    expect(entry?.lastModified).toBe(a.dateModified ?? a.datePublished);
  }
});
