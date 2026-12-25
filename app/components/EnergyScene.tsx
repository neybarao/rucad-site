"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "@/lib/three/lazy";

// Cena do caminho da energia (lib/three/mount-energy.ts). A etapa acesa vai para
// data-station no elemento [data-energy] mais próximo; o CSS destaca a legenda.
export default function EnergyScene({ mode }: { mode: "scroll" | "loop" }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const root = host.closest<HTMLElement>("[data-energy]");
    return whenNear(host, async () =>
      (await import("@/lib/three/mount-energy")).mountEnergy(host, mode, (i) => {
        if (root) root.dataset.station = String(i);
      }),
    );
  }, [mode]);

  return <span ref={ref} className="energy__scene" aria-hidden="true" />;
}
