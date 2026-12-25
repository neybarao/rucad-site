"use client";

import { useEffect, useState } from "react";

type Item = { id: string; title: string };

// Índice do artigo. Os links funcionam sem JavaScript; o JS só marca a seção atual.
export default function Toc({ items }: { items: Item[] }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target.id);
        else seen.delete(e.target.id);
      }
      const first = items.find((i) => seen.has(i.id));
      if (first) setActive(first.id);
    }, { rootMargin: "-15% 0px -55% 0px" });
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className="toc" aria-label="Neste guia">
      <p className="toc__title">Neste guia</p>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>{i.title}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
