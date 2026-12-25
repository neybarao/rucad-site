export default function SectionHead({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <header className="shead" id={id}>
      <h2 className="section__title reveal">{title}</h2>
      {lead && <p className="section__lead reveal">{lead}</p>}
    </header>
  );
}
