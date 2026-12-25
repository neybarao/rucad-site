import type { Metadata } from "next";
import { pageMetadata, webPageLd, ogImage, MAPS_URL } from "@/lib/seo";
import Hero from "@/app/components/Hero";
import Section from "@/app/components/Section";
import WhatsAppButton from "@/app/components/WhatsAppButton";
import ProcessSteps from "@/app/components/ProcessSteps";
import SectionHead from "@/app/components/SectionHead";
import JsonLd from "@/app/components/JsonLd";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import ServiceModel from "@/app/components/ServiceModel";
import { whatsappUrl } from "@/lib/whatsapp";
import { site } from "@/content/site-data";

export const metadata: Metadata = pageMetadata({
  title: "Contato e orçamento",
  description:
    "Fale com a Rucad Engenharia pelo WhatsApp (67) 99650-6767, de segunda a sexta, das 7h30 às 17h30. Levantamento no local e proposta com ART.",
  path: "/contato/",
  image: ogImage("contato", "Contato da Rucad Engenharia"),
});

const channels = [
  { label: "WhatsApp", value: site.phoneDisplay, note: "Canal mais rápido para orçamentos", href: whatsappUrl(site.phoneRaw, "Olá, gostaria de um orçamento."), external: true },
  { label: "Telefone", value: site.phoneDisplay, note: "Ligações no horário de atendimento", href: `tel:+${site.phoneRaw}`, external: false },
  { label: "E-mail", value: site.email, note: "Para envio de projetos, plantas e documentos", href: `mailto:${site.email}?subject=${encodeURIComponent("Solicitação de orçamento")}`, external: false },
  { label: "Instagram", value: "@rucadengenharia", note: "Obras e novidades", href: site.social.instagram, external: true },
  { label: "LinkedIn", value: "Rucad Engenharia", note: "Página institucional", href: site.social.linkedin, external: true },
];

const nextSteps = [
  { title: "Atendimento técnico", body: "Quem responde entende de engenharia elétrica e já avalia o que a demanda exige." },
  { title: "Levantamento no local", body: "Quando a demanda pede avaliação em campo, a visita técnica é agendada." },
  { title: "Proposta formal", body: "Escopo, prazo, valor e responsável técnico definidos por escrito." },
];

const briefing = [
  "Tipo de serviço: projeto, obra, laudo, manutenção ou usina solar",
  "Local da obra: cidade e, se rural, a propriedade",
  "Carga ou potência aproximada, se souber",
  "Fotos do padrão de entrada, quadro ou subestação",
  "Documentos existentes: projetos, laudos ou ARTs anteriores",
  "Prazo desejado ou data limite da obra",
];

export default function Contato() {
  return (
    <main>
      <Hero
        kicker="CONTATO"
        title="Fale com a engenharia da Rucad."
        subtitle={`Atendimento de segunda a sexta, das 7h30 às 17h30. Para orçamentos, o canal mais rápido é o WhatsApp.`}
        actions={
          <>
            <WhatsAppButton message="Olá, gostaria de um orçamento." />
            <a className="btn btn--ghost" href={`mailto:${site.email}?subject=${encodeURIComponent("Solicitação de orçamento")}`}>Enviar e-mail</a>
          </>
        }
        visual={<ServiceModel slug="sede" theme="dark" />}
      />
      <Breadcrumbs items={[{ name: "Início", href: "/" }, { name: "Contato", href: "/contato" }]} />

      <Section>
        <div className="contact">
          <div>
            <h2 className="section__title reveal">Canais de atendimento</h2>
            <ul className="channels">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    className="channels__row"
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <span className="channels__label">{c.label}</span>
                    <span className="channels__value">{c.value}</span>
                    <span className="channels__note">{c.note}</span>
                    <span className="channels__arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <aside className="office reveal">
            <p className="office__kicker">SEDE</p>
            <address className="office__address">
              Rucad Engenharia
              <br />
              {site.addressStreet}
              <br />
              Aero Rancho, {site.addressLocality} ({site.addressRegion})
              <br />
              CEP {site.postalCode}
            </address>
            <dl className="office__facts">
              <div><dt>Horário</dt><dd>{site.hours.display}</dd></div>
              <div><dt>Área de atendimento</dt><dd>{site.serviceArea.display}</dd></div>
              <div><dt>CNPJ</dt><dd>{site.cnpj}</dd></div>
            </dl>
            <a className="btn btn--ghost office__map" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
              Ver no Google Maps
            </a>
          </aside>
        </div>
      </Section>

      <Section className="section--muted">
        <div className="contact contact--split">
          <div>
            <SectionHead title="O que acontece depois do contato" />
            <ProcessSteps steps={nextSteps} />
          </div>
          <div className="briefing reveal">
            <h2 className="briefing__title">Para agilizar o orçamento, envie:</h2>
            <ul className="briefing__list">
              {briefing.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <JsonLd data={webPageLd("ContactPage", "/contato/", "Contato e orçamento · Rucad Engenharia")} />
    </main>
  );
}
