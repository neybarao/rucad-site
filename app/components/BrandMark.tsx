import { MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand-mark";

export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={MARK_VIEWBOX} aria-hidden="true">
      {MARK_PATHS.map((d) => <path key={d.slice(0, 12)} d={d} />)}
    </svg>
  );
}
