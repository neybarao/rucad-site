type Props = {
  kicker?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  dark?: boolean;
  compactTop?: boolean;
  /** caminho sem extensão: usa <nome>.avif/.webp/.jpg e <nome>-mobile.avif/.webp */
  bgImage?: string;
  /** ilustração no lado direito (ex.: modelo 3D do serviço) */
  visual?: React.ReactNode;
};

export default function Hero({ kicker, title, subtitle, actions, dark = true, compactTop = false, bgImage, visual }: Props) {
  const classes = ["hero"];
  if (dark) classes.push("hero--dark");
  if (compactTop) classes.push("hero--compact");
  if (bgImage) classes.push("hero--image");
  if (visual) classes.push("hero--visual");
  return (
    <section className={classes.join(" ")}>
      {bgImage && (
        <picture>
          <source media="(max-width: 860px)" type="image/avif" srcSet={`${bgImage}-mobile.avif`} />
          <source media="(max-width: 860px)" type="image/webp" srcSet={`${bgImage}-mobile.webp`} />
          <source type="image/avif" srcSet={`${bgImage}.avif`} />
          <source type="image/webp" srcSet={`${bgImage}.webp`} />
          <img className="hero__bg" src={`${bgImage}.jpg`} alt="" width={1920} height={1085} fetchPriority="high" decoding="async" />
        </picture>
      )}
      {bgImage && <div className="hero__overlay" aria-hidden />}
      <div className="wrap hero__inner">
        {kicker && <p className="hero__kicker hero__in">{kicker}</p>}
        <h1 className="hero__title hero__in">{title}</h1>
        <p className="hero__subtitle hero__in">{subtitle}</p>
        {actions && <div className="hero__actions hero__in">{actions}</div>}
      </div>
      {visual && (
        <div className="hero__visual" data-model-hover aria-hidden="true">
          {visual}
        </div>
      )}
    </section>
  );
}
