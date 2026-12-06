import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Share2 } from "lucide-react";
import { toast } from "sonner";
import { NewsCard } from "@/components/site/NewsCard";
import { pg } from "@/data/pages";
import { useContent, useDate, useMediaUrl, useTx, type NewsArticle } from "@/lib/cms";
import { getArticle } from "@/lib/forms.functions";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: async () => JSON.parse((await getArticle({ data: { slug } })).json) as NewsArticle | null,
    staleTime: 60_000,
  });

function Missing() {
  const { tr } = useI18n();
  return (
    <div className="container-page py-24 text-center">
      <p className="text-lg text-muted-foreground">{tr(pg.news.notFound)}</p>
      <Link to="/news" className="btn btn-primary mt-6">{tr(pg.news.allNews)}</Link>
    </div>
  );
}

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!article) throw notFound();
    return { title: article.title?.en || article.title?.fa || "News", excerpt: article.excerpt?.en || article.excerpt?.fa || "" };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(`${loaderData.title} — Afghan Tolo News`, loaderData.excerpt || "News from Afghan Tolo Trading Company.", [{ property: "og:type", content: "article" }])
      : seo("News — Afghan Tolo", "News from Afghan Tolo Trading Company.", [{ name: "robots", content: "noindex" }]),
  errorComponent: Missing,
  notFoundComponent: Missing,
  component: ArticlePage,
});

function ArticlePage() {
  const { tr } = useI18n();
  const tx = useTx();
  const date = useDate();
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery(articleQuery(slug));
  const image = useMediaUrl(article?.image_path);
  const others = useContent("news_articles").rows;
  if (!article) return <Missing />;
  const related = others.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 3);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: tx(article.title), url }).catch(() => undefined);
    else {
      await navigator.clipboard.writeText(url);
      toast.success(tr(pg.news.copied));
    }
  };
  return (
    <>
      <article className="container-page max-w-3xl pt-12 md:pt-16">
        <Link to="/news" className="inline-flex items-center gap-2 text-sm font-bold text-heading hover:text-accent-foreground">
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {tr(pg.news.allNews)}
        </Link>
        <p className="mt-8 text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(pg.news.categories[article.category] ?? pg.news.categories["company"]!)}</p>
        <h1 className="mt-3 text-4xl leading-tight font-semibold md:text-5xl">{tx(article.title)}</h1>
        <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <time dateTime={article.published_at}>{date(article.published_at)}</time>
          {article.author && <span>{article.author}</span>}
          <button type="button" onClick={() => void share()} className="inline-flex min-h-11 items-center gap-2 font-bold text-heading hover:text-accent-foreground">
            <Share2 className="size-4" aria-hidden="true" />
            {tr(pg.news.share)}
          </button>
        </p>
        {image && <img src={image} alt="" className="mt-8 aspect-16/9 w-full rounded-3xl object-cover" />}
        <div className="mt-8 text-lg leading-relaxed whitespace-pre-line text-foreground/85">{tx(article.body) || tx(article.excerpt)}</div>
      </article>
      {related.length > 0 && (
        <section className="container-page mt-20">
          <h2 className="text-3xl font-semibold">{tr(pg.news.related)}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{related.map((a) => <NewsCard key={a.id} article={a} />)}</div>
        </section>
      )}
    </>
  );
}
