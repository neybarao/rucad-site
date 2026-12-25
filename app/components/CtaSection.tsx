import WhatsAppButton from "./WhatsAppButton";
import BrandMark from "./BrandMark";
import { site } from "@/content/site-data";

export default function CtaSection({ title, body, message }: { title: string; body?: string; message?: string }) {
  return (
    <section className="cta">
      <BrandMark className="cta__mark" />
      <div className="wrap cta__inner">
        <h2 className="cta__title reveal">
          {/* pergunta e resposta em linhas separadas */}
          {title.split(/(?<=\?) /).map((part) => <span key={part}>{part} </span>)}
        </h2>
        {body && <p className="cta__body reveal">{body}</p>}
        <div className="cta__actions reveal">
          <WhatsAppButton message={message} />
          <a className="btn btn--ghost" href={`tel:+${site.phoneRaw}`}>{site.phoneDisplay}</a>
        </div>
      </div>
    </section>
  );
}
