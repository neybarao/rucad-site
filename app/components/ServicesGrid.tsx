import ServiceCard from "./ServiceCard";
import { services } from "@/content/services";

export default function ServicesGrid() {
  return (
    <div className="sgrid">
      {services.map((s, i) => <ServiceCard key={s.slug} service={s} index={i} />)}
    </div>
  );
}
