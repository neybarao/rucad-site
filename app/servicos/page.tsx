import type { Metadata } from "next";
import { pageMetadata, webPageLd, itemListLd, ogImage } from "@/lib/seo";
import Hero from "@/app/components/Hero";
import Section from "@/app/components/Section";
import ServicesGrid from "@/app/components/ServicesGrid";
import CtaSection from "@/app/components/CtaSection";
import EnergyScene from "@/app/components/EnergyScene";
import JsonLd from "@/app/components/JsonLd";
import { services } from "@/content/services";
import Breadcrumbs from "@/app/components/Breadcrumbs";

export const metadata: Metadata = pageMetadata({
  title: "Serviços de engenharia elétrica",
  description:
    "Projetos e SPDA, laudos e ensaios, construção de redes e subestações, eficiência energética e usinas solares. Conheça as soluções da Rucad Engenharia.",
  path: "/servicos/",
  image: ogImage("servicos", "Serviços de engenharia elétrica da Rucad"),
});

export default function ServicosIndex() {
  return (
    <main>
      <Hero
        kicker="SERVIÇOS"
        title="Serviços de engenharia elétrica"
        subtitle="Um portfólio completo para quem precisa de energia funcionando com segurança e dentro das normas. Projetamos, executamos e documentamos. Escolha a frente que resolve a sua demanda."
        compactTop
        visual={<EnergyScene mode="loop" />}
      />
      <Breadcrumbs items={[{ name: "Início", href: "/" }, { name: "Serviços", href: "/servicos" }]} />
      <Section>
        <ServicesGrid />
      </Section>
      <CtaSection
        title="Não sabe qual serviço precisa? A gente identifica."
        body="Você fala com a gente uma vez e a Rucad organiza a solução completa."
      />

      <JsonLd
        data={webPageLd("CollectionPage", "/servicos/", "Serviços de engenharia elétrica", {
          mainEntity: itemListLd(services.map((s) => ({ name: s.title, path: `/servicos/${s.slug}/` }))),
        })}
      />
    </main>
  );
}
