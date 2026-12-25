"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "@/lib/three/lazy";

// Símbolo da marca em partículas 3D (lib/three/mount-symbol.ts).
export default function ParticleSymbol() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    return whenNear(host, async () => (await import("@/lib/three/mount-symbol")).mountSymbol(host));
  }, []);

  return <span ref={ref} className="psymbol" />;
}
