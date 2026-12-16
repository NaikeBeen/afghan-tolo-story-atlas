import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { EmptyState, LoadError, LoadingCards, inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { NewsCard } from "@/components/site/NewsCard";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Sections";
import { pg } from "@/data/pages";
import { useContent, useTx } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/news/")({
  head: () => seo("News & Activities — Afghan Tolo Trading Company", "Official announcements, partnerships, new products and activities of Afghan Tolo Trading Company."),
  component: NewsPage,
});

function NewsPage() {
  const { tr } = useI18n();
  const tx = useTx();
  const { rows: loaded, loading, failed, retry } = useContent("news_articles");
  const rows = [...loaded].sort((a, b) => Number(b.featured) - Number(a.featured) || b.published_at.localeCompare(a.published_at));
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = rows.filter((a) => (!category || a.category === category) && (!needle || `${tx(a.title)} ${tx(a.excerpt)}`.toLowerCase().includes(needle)));
  return (
    <>
      <PageHero eyebrow={pg.news.eyebrow} title={pg.news.title} lead={pg.news.lead} />
      <section className="container-page mt-16">
        {rows.length > 0 && (
          <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_16rem]">
            <label className="relative block">
              <span className="sr-only">{tr(pg.common.search)}</span>
              <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(pg.common.search)} className={`${inputClass} ps-12`} />
            </label>
            <SearchableSelect
              label={tr(pg.partners.category)}
              value={category}
              onValueChange={setCategory}
              placeholder={tr(pg.common.all)}
              searchPlaceholder={tr(pg.common.search)}
              emptyText={tr(pg.common.noResults)}
              allowEmpty
              options={[...new Set(rows.map((article) => article.category))].map((item) => ({ value: item, label: tr(pg.news.categories[item] ?? pg.news.categories["company"]!) }))}
            />
          </div>
        )}
        {loading ? (
          <LoadingCards />
        ) : failed ? (
          <LoadError retry={retry} />
        ) : rows.length === 0 ? (
          <EmptyState title={pg.news.empty} text={pg.news.emptyText} />
        ) : shown.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">{tr(pg.common.noResults)}</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((a, i) => <Reveal key={a.id} delay={(i % 3) * 70}><NewsCard article={a} /></Reveal>)}
          </div>
        )}
      </section>
    </>
  );
}
