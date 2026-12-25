"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "@/lib/three/lazy";

// Modelo 3D procedural (lib/three/service-models.ts). `slug` é o do serviço ou um
// dos modelos extras: "subestacao", "prontuario", "sede".
export default function ServiceModel({ slug, theme = "light" }: { slug: string; theme?: "light" | "dark" }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    return whenNear(host, async () => (await import("@/lib/three/mount-model")).mountModel(host, slug, theme));
  }, [slug, theme]);

  return <span ref={ref} className="smodel" />;
}
