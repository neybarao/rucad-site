import Hero from "./Hero";
import Section from "./Section";
import ProcessSteps from "./ProcessSteps";
import Faq from "./Faq";
import CtaSection from "./CtaSection";
import Breadcrumbs from "./Breadcrumbs";
import Pillars from "./Pillars";
import SectionHead from "./SectionHead";
import ArticleCard from "./ArticleCard";
import WhatsAppButton from "./WhatsAppButton";
import JsonLd from "./JsonLd";
import { site } from "@/content/site-data";
import { articles } from "@/content/articles";
import type { Service } from "@/content/services";
import { articlesForService } from "@/lib/topics";
import { ORG_ID, absoluteUrl } from "@/lib/seo";
import { getServiceImagePath } from "@/lib/service-media";
import ServiceModel from "./ServiceModel";

export default function ServicePage({ service }: { service: Service }) {
  const related = articlesForService(service.slug, articles).slice(0, 3);
  const url = `${site.domain}/servicos/${service.slug}/`;
  const imagePath = getServiceImagePath(service.slug);
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    serviceType: service.seoTitle,
    provider: { "@id": ORG_ID },
    areaServed: site.serviceArea.states.map((name) => ({ "@type": "State", name })),
    description: service.intro,
    url,
    ...(imagePath ? { image: absoluteUrl(imagePath) } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `O que inclui: ${service.title}`,
      itemListElement: service.includes.map((item) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item },
      })),
    },
  };

  return (
    <main>
      <Hero
        kicker={service.hero.kicker}
        title={service.title}
        subtitle={service.hero.subtitle}
        compactTop
        visual={<ServiceModel slug={service.slug} theme="dark" />}
        actions={<WhatsAppButton message={`Olá, tenho interesse em ${service.title}.`} />}
      />
      <Breadcrumbs items={[
        { name: "Início", href: "/" },
        { name: "Serviços", href: "/servicos" },
        { name: service.title, href: `/servicos/${service.slug}` },
      ]} />

      <Section>
        <p className="service__intro reveal">{service.intro}</p>
        <div className="service__cols">
          <div>
            <h2 className="service__sub reveal">O que está incluído</h2>
            <ul className="service__includes">
              {service.includes.map((it) => <li className="reveal" key={it}>{it}</li>)}
            </ul>
          </div>
          <div className="service__apps reveal">
            <h2 className="service__sub">Aplicações</h2>
            <p>{service.applications}</p>
          </div>
        </div>
      </Section>

      <Section dark>
        <SectionHead title="Como funciona" />
        <ProcessSteps steps={service.steps} />
      </Section>

      <Section>
        <SectionHead title="Por que a Rucad" />
        <Pillars items={service.differentials} />
      </Section>

      {related.length > 0 && (
        <Section className="section--muted">
          <SectionHead title="Guias sobre o tema" />
          <div className="article-grid">
            {related.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </Section>
      )}

      <Faq items={service.faq} />

      <CtaSection title={service.cta.title} body={service.cta.body} message={`Olá, tenho interesse em ${service.title}.`} />

      <JsonLd data={serviceLd} />
    </main>
  );
}
