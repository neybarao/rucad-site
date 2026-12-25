import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, webPageLd, ogImage } from "@/lib/seo";
import Hero from "@/app/components/Hero";
import Section from "@/app/components/Section";
import StatsBar from "@/app/components/StatsBar";
import ProcessSteps from "@/app/components/ProcessSteps";
import CtaSection from "@/app/components/CtaSection";
import Marquee from "@/app/components/Marquee";
import Pillars from "@/app/components/Pillars";
import SectionHead from "@/app/components/SectionHead";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import ParticleSymbol from "@/app/components/ParticleSymbol";
import { site } from "@/content/site-data";
import { services } from "@/content/services";
import { about } from "@/content/about";

export const metadata: Metadata = pageMetadata({
  title: "Sobre a Rucad, engenharia elétrica em MS",
  description:
    "Empresa de engenharia elétrica de Campo Grande (MS): projeto, execução, ensaios e laudos em baixa e média tensão, com ART e equipe própria.",
  path: "/sobre/",
  image: ogImage("sobre", "Sobre a Rucad Engenharia"),
});

export default function Sobre() {
  return (
    <main>
      <Hero
        kicker="SOBRE A RUCAD"
        title="Engenharia elétrica, do projeto à energização."
        subtitle="A Rucad projeta, executa, ensaia e documenta instalações elétricas de baixa e média tensão para indústrias, construtoras, distribuidoras e propriedades rurais."
        visual={<ParticleSymbol />}
      />

      <Breadcrumbs items={[{ name: "Início", href: "/" }, { name: "Sobre", href: "/sobre" }]} />

      <Section>
        <div className="profile">
          <div>
            <h2 className="section__title reveal">Perfil da empresa</h2>
            <p className="section__lead reveal">{about.intro}</p>
            <p className="section__lead reveal">{about.scope}</p>
          </div>
          <dl className="factsheet reveal">
            <div><dt>Sede</dt><dd>{site.address}</dd></div>
            <div><dt>Área de atendimento</dt><dd>{site.serviceArea.display}</dd></div>
            <div><dt>Horário</dt><dd>{site.hours.display}</dd></div>
            <div><dt>CNPJ</dt><dd>{site.cnpj}</dd></div>
            <div><dt>Responsabilidade técnica</dt><dd>ART em todos os serviços técnicos</dd></div>
          </dl>
        </div>
      </Section>

      <StatsBar stats={site.stats} />

      <Section>
        <SectionHead title="Áreas de atuação" />
        <ul className="caps">
          {services.map((s) => (
            <li className="reveal" key={s.slug}>
              <Link href={`/servicos/${s.slug}`} className="caps__row">
                <h3 className="caps__title">{s.title}</h3>
                <span className="caps__summary">{s.cardSummary}</span>
                <span className="caps__arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section className="section--muted">
        <SectionHead title="Como trabalhamos" />
        <ProcessSteps steps={about.steps} />
      </Section>

      <Section dark>
        <SectionHead title="Compromissos em cada contrato" />
        <Pillars items={about.commitments} />
      </Section>

      <Section className="section--clients">
        <h2 className="section__title reveal">Empresas que já contrataram a Rucad</h2>
      </Section>
      <Marquee />

      <CtaSection
        title="Fale com a engenharia da Rucad."
        body="Levantamento no local e proposta com escopo, prazo e responsável técnico definidos."
      />

      <JsonLd data={webPageLd("AboutPage", "/sobre/", "Sobre a Rucad Engenharia")} />
    </main>
  );
}
