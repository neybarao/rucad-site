type Step = { title: string; body: string };

// Etapas ligadas por uma linha que se energiza conforme a página rola (só CSS).
export default function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className={`steps steps--${steps.length}`}>
      {steps.map((s, i) => (
        <li className="step reveal" key={s.title}>
          <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="step__title">{s.title}</h3>
          <p className="step__body">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
