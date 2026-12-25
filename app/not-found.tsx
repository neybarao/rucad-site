import type { Metadata } from "next";
import Link from "next/link";
import Hero from "./components/Hero";
import WhatsAppButton from "./components/WhatsAppButton";
import ServiceModel from "./components/ServiceModel";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <main>
      <Hero
        kicker="ERRO 404"
        title="Esta página está sem energia."
        subtitle="O endereço mudou ou não existe mais. Veja os serviços ou fale com a gente pelo WhatsApp."
        visual={<ServiceModel slug="construcao-manutencao-redes" theme="dark" />}
        actions={<>
          <Link className="btn btn--primary" href="/servicos">Ver serviços</Link>
          <WhatsAppButton variant="ghost" />
        </>}
      />
    </main>
  );
}
