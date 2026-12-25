import Link from "next/link";
import JsonLd from "./JsonLd";
import { site } from "@/content/site-data";

type Crumb = { name: string; href: string };

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${site.domain}${c.href.endsWith("/") ? c.href : `${c.href}/`}`,
    })),
  };
  return (
    <div className="crumbs-bar">
      <nav className="crumbs wrap" aria-label="Você está em">
        {items.map((c, i) => (
          <span key={c.href}>
            {i > 0 && <span className="crumbs__sep">/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page">{c.name}</span>
            ) : (
              <Link href={c.href}>{c.name}</Link>
            )}
          </span>
        ))}
      </nav>
      <JsonLd data={ld} />
    </div>
  );
}
