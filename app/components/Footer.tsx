import Link from "next/link";
import { site } from "@/content/site-data";
import { services } from "@/content/services";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <Link href="/" className="header__logo" aria-label="Rucad Engenharia"><Logo height={38} /></Link>
          <p className="footer__slogan">{site.slogan}</p>
        </div>
        <nav aria-label="Serviços">
          <p className="footer__heading">Serviços</p>
          {services.map((s) => (
            <Link key={s.slug} href={`/servicos/${s.slug}`}>{s.title}</Link>
          ))}
        </nav>
        <nav aria-label="Empresa">
          <p className="footer__heading">Empresa</p>
          <Link href="/conteudos">Conteúdos</Link>
          <Link href="/sobre">Sobre</Link>
          <Link href="/contato">Contato</Link>
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </nav>
        <div className="footer__contact">
          <p className="footer__heading">Contato</p>
          <a href={`tel:+${site.phoneRaw}`}>{site.phoneDisplay}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <p>{site.address}</p>
          <p>{site.hours.display}</p>
          <p>CNPJ: {site.cnpj}</p>
        </div>
      </div>
      <div className="wrap footer__bottom">© {new Date().getFullYear()} {site.name}</div>
    </footer>
  );
}
