import { Link } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { pg } from "@/data/pages";
import { useDate, useMediaUrl, useTx, type NewsArticle } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";

export function NewsCard({ article }: { article: NewsArticle }) {
  const { tr } = useI18n();
  const tx = useTx();
  const date = useDate();
  const image = useMediaUrl(article.image_path);
  return (
    <Link to="/news/$slug" params={{ slug: article.slug }} className="group card-lift flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
      <span className="flex aspect-16/9 items-center justify-center overflow-hidden bg-surface text-primary/40">
        {image ? <img src={image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <Newspaper className="size-12" strokeWidth={1.25} aria-hidden="true" />}
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(pg.news.categories[article.category] ?? pg.news.categories["company"]!)} · {date(article.published_at)}</span>
        <span className="mt-3 font-display text-xl font-semibold text-heading">{tx(article.title)}</span>
        {tx(article.excerpt) && <span className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">{tx(article.excerpt)}</span>}
        <span className="mt-auto pt-5 text-sm font-bold text-heading group-hover:text-accent-foreground">{tr(pg.common.readMore)}</span>
      </span>
    </Link>
  );
}
