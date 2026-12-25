import type { Faq as FaqItem } from "@/content/services";
import JsonLd from "./JsonLd";

// Perguntas em <details>: abre sem JavaScript, o texto está sempre no HTML e a
// busca da página do navegador encontra as respostas fechadas.
export default function Faq({ items, title = "Perguntas frequentes" }: { items: FaqItem[]; title?: string }) {
  return (
    <section className="section" id="perguntas">
      <div className="wrap split">
        <h2 className="section__title split__title reveal">{title}</h2>
        <div className="faq">
          {items.map((it, i) => (
            <details className="faq__item reveal" key={it.q} open={i === 0}>
              <summary className="faq__q">
                <h3>{it.q}</h3>
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p className="faq__a">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </section>
  );
}
