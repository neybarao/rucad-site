import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { services } from "@/content/services";
import { articles } from "@/content/articles";
import { MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand-mark";
import { articleTopic } from "@/lib/topics";

// Imagens de compartilhamento (WhatsApp, LinkedIn), geradas no build a partir dos
// títulos: /og/<slug>.png. A home usa a foto em public/og/rucad-og.jpg.
export const dynamic = "force-static";
export const dynamicParams = false;

const cards: Record<string, { kicker: string; title: string }> = {
  servicos: { kicker: "Serviços", title: "Serviços de engenharia elétrica" },
  conteudos: { kicker: "Conteúdos", title: "Guias técnicos para decidir com segurança" },
  sobre: { kicker: "Sobre a Rucad", title: "Engenharia elétrica, do projeto à energização" },
  contato: { kicker: "Contato", title: "Fale com a engenharia da Rucad" },
  ...Object.fromEntries(services.map((s) => [s.slug, { kicker: "Serviço", title: s.title }])),
  ...Object.fromEntries(articles.map((a) => [a.slug, { kicker: articleTopic(a), title: a.title }])),
};

export function generateStaticParams() {
  return Object.keys(cards).map((name) => ({ file: `${name}.png` }));
}

const font = (weight: 600 | 700) =>
  readFile(path.join(process.cwd(), `node_modules/@fontsource/anek-latin/files/anek-latin-latin-${weight}-normal.woff`));

function Mark({ size, color }: { size: number; color: string }) {
  return (
    <svg width={(size * 41) / 49} height={size} viewBox={MARK_VIEWBOX}>
      {MARK_PATHS.map((d) => <path key={d.slice(0, 12)} d={d} fill={color} />)}
    </svg>
  );
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const card = cards[file.replace(/\.png$/, "")];
  const [semibold, bold] = await Promise.all([font(600), font(700)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#062141", color: "#fff", fontFamily: "Anek" }}>
        <div style={{ position: "absolute", right: -70, top: -40, display: "flex" }}><Mark size={760} color="#0B386F" /></div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 38, fontWeight: 700 }}>
          <Mark size={76} color="#FDF24E" />
          <span style={{ marginLeft: 24 }}>Rucad Engenharia</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 32, fontWeight: 600, color: "#FDF24E", marginBottom: 16 }}>{card.kicker}</div>
          <div style={{ fontSize: card.title.length > 50 ? 66 : 80, fontWeight: 700, lineHeight: 1.05, maxWidth: 960 }}>{card.title}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Anek", data: semibold, weight: 600 },
        { name: "Anek", data: bold, weight: 700 },
      ],
    },
  );
}
