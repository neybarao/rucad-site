import Link from "next/link";
import type { Article } from "@/content/articles";
import { articleTopic, readingMinutes } from "@/lib/topics";

export default function ArticleCard({ article, featured = false, as: Heading = "h3" }: { article: Article; featured?: boolean; as?: "h2" | "h3" }) {
  return (
    <Link className={`article-card reveal ${featured ? "article-card--featured" : ""}`} href={`/conteudos/${article.slug}`}>
      <span className="article-card__kicker">{articleTopic(article)}</span>
      <Heading>{article.title}</Heading>
      <p>{article.metaDescription}</p>
      <span className="article-card__cta">
        Ler guia <span className="article-card__time">{readingMinutes(article)} min</span>
        <span className="article-card__arrow" aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
