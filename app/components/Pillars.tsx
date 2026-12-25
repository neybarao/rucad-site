type Pillar = { title: string; body: string };

const brandPillars: Pillar[] = [
  { title: "Técnica", body: "Corpo técnico qualificado e equipamentos próprios. Cada obra tem responsável técnico e ART. Sem improviso." },
  { title: "Confiável", body: "Prazo e responsável definidos desde o dia 1." },
  { title: "Ousada", body: "Enquanto outros param, a Rucad continua. É assim que se constrói referência." },
];

export default function Pillars({ items = brandPillars }: { items?: Pillar[] }) {
  return (
    <div className={`pillars pillars--${items.length}`}>
      {items.map((p) => (
        <div className="pillar reveal" key={p.title}>
          <h3 className="pillar__title">{p.title}</h3>
          <p className="pillar__body">{p.body}</p>
        </div>
      ))}
    </div>
  );
}
