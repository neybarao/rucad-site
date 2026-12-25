import Link from "next/link";
import type { Metadata } from "next";
import Hero from "./components/Hero";
import StatsBar from "./components/StatsBar";
import EnergyPath from "./components/EnergyPath";
import Section from "./components/Section";
import SectionHead from "./components/SectionHead";
import ServicesGrid from "./components/ServicesGrid";
import Pillars from "./components/Pillars";
import ProcessSteps from "./components/ProcessSteps";
import ArticleCard from "./components/ArticleCard";
import CtaSection from "./components/CtaSection";
import Marquee from "./components/Marquee";
import Faq from "./components/Faq";
import WhatsAppButton from "./components/WhatsAppButton";
import { homeFaq } from "@/content/home-faq";
import { articles } from "@/content/articles";
import { site } from "@/content/site-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Rucad Engenharia · Engenharia elétrica em Campo Grande, MS",
  description:
    "Projeto elétrico e SPDA, laudos, redes, subestações e usinas solares em MS e estados vizinhos. Engenharia elétrica com responsável técnico do começo ao fim.",
  path: "/",
  absoluteTitle: true,
});

const homeSteps = [
  { title: "Contato e levantamento", body: "A gente vai até o local, entende a demanda e avalia as condições." },
  { title: "Proposta e projeto", body: "Você recebe uma proposta detalhada, com escopo, prazo e responsável técnico claros." },
  { title: "Execução", body: "Nossa equipe executa com equipamento próprio e acompanhamento técnico." },
  { title: "Documentação e entrega", body: "ART, laudos e a resolução da burocracia com a concessionária. Obra pronta para operar." },
];

// guias em destaque: um por público (indústria, produtor rural, obras)
const featured = ["laudo-nr-10", "projeto-eletrico-rural", "checklist-instalacao-subestacao"];

export default function Home() {
  return (
    <main>
      <Hero
        title={"Sua demanda,\nnossa solução."}
        subtitle={"Projeto, execução e laudo com responsável técnico\ndefinido desde o primeiro dia."}
        bgImage={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/hero-bg`}
        actions={<>
          <WhatsAppButton />
          <Link className="btn btn--ghost" href="/servicos">Ver serviços</Link>
        </>}
      />
      <StatsBar stats={site.stats} />
      <EnergyPath />
      <Marquee />

      <Section>
        <SectionHead title="Serviços" />
        <ServicesGrid />
      </Section>

      <Section dark>
        <SectionHead title="Por que a Rucad" />
        <Pillars />
      </Section>

      <Section>
        <SectionHead title="Como funciona" />
        <ProcessSteps steps={homeSteps} />
      </Section>

      <Section className="section--muted">
        <div className="shead shead--row">
          <h2 className="section__title reveal">Guias para decidir com segurança</h2>
          <Link className="btn btn--ghost reveal" href="/conteudos">Ver todos os guias</Link>
        </div>
        <div className="article-grid">
          {articles.filter((a) => featured.includes(a.slug)).map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </Section>

      <Faq items={homeFaq} />

      <CtaSection
        title="Tem uma demanda elétrica? A gente resolve."
        body="Fale com um engenheiro da Rucad. Levantamento no local e proposta com prazo e responsável técnico definidos."
      />
    </main>
  );
}
