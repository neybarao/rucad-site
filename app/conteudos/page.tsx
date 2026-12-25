import type { Metadata } from "next";
import { pageMetadata, webPageLd, itemListLd, ogImage } from "@/lib/seo";
import Hero from "@/app/components/Hero";
import Section from "@/app/components/Section";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import CtaSection from "@/app/components/CtaSection";
import ArticleCard from "@/app/components/ArticleCard";
import JsonLd from "@/app/components/JsonLd";
import ServiceModel from "@/app/components/ServiceModel";
import { articles } from "@/content/articles";

export const metadata: Metadata = pageMetadata({
  title: "Conteúdos de engenharia elétrica",
  description:
    "Guias técnicos da Rucad sobre subestações, laudos, SPDA, redes elétricas, energia rural e conformidade para empresas e propriedades.",
  path: "/conteudos/",
  image: ogImage("conteudos", "Guias técnicos da Rucad Engenharia"),
});

export default function ConteudosIndex() {
  return (
    <main>
      <Hero
        kicker="CONTEÚDOS"
        title="Guias técnicos para decidir com segurança."
        subtitle="Conteúdos para quem precisa contratar engenharia elétrica, entender documentos, reduzir risco de obra e manter a operação em conformidade."
        compactTop
        visual={<ServiceModel slug="prontuario" theme="dark" />}
      />
      <Breadcrumbs items={[{ name: "Início", href: "/" }, { name: "Conteúdos", href: "/conteudos" }]} />
      <Section>
        <div className="article-grid">
          {articles.map((a, i) => <ArticleCard key={a.slug} article={a} as="h2" featured={i === 0} />)}
        </div>
      </Section>
      <CtaSection
        title="Tem uma demanda técnica?"
        body="Fale com a Rucad para entender o caminho certo: projeto, laudo, execução, regularização ou manutenção."
      />

      <JsonLd
        data={webPageLd("CollectionPage", "/conteudos/", "Conteúdos de engenharia elétrica", {
          mainEntity: itemListLd(articles.map((a) => ({ name: a.title, path: `/conteudos/${a.slug}/` }))),
        })}
      />
    </main>
  );
}
