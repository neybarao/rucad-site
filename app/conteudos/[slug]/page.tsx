import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Hero from "@/app/components/Hero";
import Section from "@/app/components/Section";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import Faq from "@/app/components/Faq";
import CtaSection from "@/app/components/CtaSection";
import JsonLd from "@/app/components/JsonLd";
import ArticleCard from "@/app/components/ArticleCard";
import SectionHead from "@/app/components/SectionHead";
import ServiceModel from "@/app/components/ServiceModel";
import Toc from "@/app/components/Toc";
import { articles, getArticle } from "@/content/articles";
import { site } from "@/content/site-data";
import { pageMetadata, ORG_ID, WEBSITE_ID, ogImage, absoluteUrl } from "@/lib/seo";
import { anchorId, articleModel, articleTopic, readingMinutes, relatedTo } from "@/lib/topics";

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return pageMetadata({
    title: article.seoTitle,
    description: article.metaDescription,
    path: `/conteudos/${article.slug}/`,
    type: "article",
    image: ogImage(article.slug, article.title),
  });
}

export default async function ConteudoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const url = `${site.domain}/conteudos/${article.slug}/`;
  const updated = article.dateModified ?? article.datePublished;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    url,
    image: absoluteUrl(ogImage(article.slug, article.title).url),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "pt-BR",
    mainEntityOfPage: url,
    about: article.primaryKeyword,
    keywords: [article.primaryKeyword, ...article.secondaryKeywords].join(", "),
    ...(article.datePublished ? { datePublished: article.datePublished } : {}),
    ...(article.dateModified || article.datePublished ? { dateModified: article.dateModified ?? article.datePublished } : {}),
  };
  const toc = article.sections.map((s) => ({ id: anchorId(s.title), title: s.title }));

  return (
    <main>
      <Hero
        kicker={articleTopic(article).toUpperCase()}
        title={article.title}
        subtitle={article.hero.subtitle}
        compactTop
        visual={<ServiceModel slug={articleModel(article)} theme="dark" />}
      />
      <Breadcrumbs items={[
        { name: "Início", href: "/" },
        { name: "Conteúdos", href: "/conteudos" },
        { name: article.title, href: `/conteudos/${article.slug}` },
      ]} />

      <Section className="section--article">
        <div className="article">
          <aside className="article__aside">
            <Toc items={toc} />
          </aside>
          <article className="article__main">
            <p className="article__meta">
              {updated && <>Atualizado em <time dateTime={updated}>{formatDate(updated)}</time> · </>}
              {readingMinutes(article)} min de leitura
            </p>
            <p className="article__summary">{article.summary}</p>

            {article.sections.map((section, i) => (
              <section className="article__section reveal" id={toc[i].id} key={section.title}>
                <h2>{section.title}</h2>
                {section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}

            <div className="article__services reveal">
              <h2>Como a Rucad ajuda</h2>
              <ul>
                {article.relatedServices.map((service) => (
                  <li key={service.href}>
                    <Link href={service.href}>{service.label} <span aria-hidden="true">→</span></Link>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </Section>

      <Faq items={article.faq} />

      <Section className="section--muted">
        <SectionHead title="Continue lendo" />
        <div className="article-grid">
          {relatedTo(article, articles).map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </Section>

      <CtaSection title={article.cta.title} body={article.cta.body} message={article.cta.message} />

      <JsonLd data={articleLd} />
    </main>
  );
}
