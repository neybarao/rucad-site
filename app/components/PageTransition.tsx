"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

// Transição entre páginas com a View Transitions API. Sem suporte no navegador,
// a troca é imediata.
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page" exit="page" default="none">
      <div id="conteudo" tabIndex={-1}>{children}</div>
    </ViewTransition>
  );
}
