import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Download, FileText, Loader2, Search } from "lucide-react";
import { useState } from "react";
import { Badge, EmptyState, LoadError, LoadingCards, inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, PageHero } from "@/components/site/Sections";
import { company } from "@/data/company";
import { fx } from "@/data/extra";
import { pg } from "@/data/pages";
import { ui } from "@/data/ui";
import { expiryState, useContent, useDate, useTx, type CompanyDocument } from "@/lib/cms";
import { buildSampleDocumentPdf, openPdf } from "@/lib/catalog-pdf";
import { getDocumentUrl } from "@/lib/forms.functions";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/credentials")({
  head: () => seo("Company Credentials — Afghan Tolo Trading Company", "Registration, licences and official documents of Afghan Tolo Trading Company, a registered and licensed pharmaceutical trading company in Afghanistan since 2004."),
  component: CredentialsPage,
});

const layoutSample: CompanyDocument = {
  id: "sample-layout",
  sort_order: 0,
  title: fx.docs.sample,
  category: "other",
  issuing_authority: null,
  issue_date: null,
  expiry_date: null,
  description: fx.docs.demoOnly,
  language: "en",
  file_path: null,
  is_sample: true,
};

function DocumentCard({ doc }: { doc: CompanyDocument }) {
  const { tr } = useI18n();
  const tx = useTx();
  const date = useDate();
  const fetchUrl = useServerFn(getDocumentUrl);
  const open = useMutation({
    mutationFn: async (download: boolean) => {
      if (doc.is_sample && !doc.file_path) {
        openPdf(await buildSampleDocumentPdf(), "afghan-tolo-sample-document.pdf", download);
        return "ok" as const;
      }
      const result = await fetchUrl({ data: { id: doc.id } });
      if (!result.url) return "missing" as const;
      if (download) {
        try {
          const response = await fetch(result.url);
          if (response.ok) {
            openPdf(new Uint8Array(await response.arrayBuffer()), "afghan-tolo-document.pdf", true);
            return "ok" as const;
          }
        } catch {
          /* Signed links may block a second fetch; open the file directly. */
        }
      }
      window.open(result.url, "_blank", "noopener");
      return "ok" as const;
    },
  });
  const state = expiryState(doc.expiry_date);
  const canOpen = doc.is_sample || !!doc.file_path;
  return (
    <article className="card-lift relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-soft">
      {doc.is_sample && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-lg font-bold tracking-wide text-destructive/25 uppercase" aria-hidden="true">
          {tr(fx.docs.watermark)}
        </p>
      )}
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground"><FileText className="size-6" aria-hidden="true" /></span>
        <div className="flex flex-wrap justify-end gap-2">
          {doc.is_sample ? (
            <>
              <Badge tone="bad">{tr(fx.docs.sample)}</Badge>
              <Badge tone="muted">{tr(fx.docs.demoOnly)}</Badge>
            </>
          ) : (
            <Badge tone="good"><BadgeCheck className="me-1 size-3.5" aria-hidden="true" />{tr(pg.credentials.verified)}</Badge>
          )}
          {state === "expiring" && <Badge tone="info">{tr(pg.credentials.expiring)}</Badge>}
          {state === "expired" && <Badge tone="bad">{tr(pg.credentials.expired)}</Badge>}
        </div>
      </div>
      <p className="mt-5 text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(pg.credentials.categories[doc.category] ?? pg.credentials.categories["other"]!)}</p>
      <h3 className="mt-2 text-xl font-semibold">{tx(doc.title)}</h3>
      {tx(doc.description) && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tx(doc.description)}</p>}
      <dl className="mt-5 space-y-1.5 text-sm">
        {tx(doc.issuing_authority) && <div className="flex gap-2"><dt className="text-muted-foreground">{tr(pg.credentials.issuedBy)}:</dt><dd className="font-semibold text-heading">{tx(doc.issuing_authority)}</dd></div>}
        {doc.issue_date && <div className="flex gap-2"><dt className="text-muted-foreground">{tr(pg.credentials.issued)}:</dt><dd className="font-semibold text-heading">{date(doc.issue_date)}</dd></div>}
        {doc.expiry_date && <div className="flex gap-2"><dt className="text-muted-foreground">{tr(pg.credentials.expires)}:</dt><dd className="font-semibold text-heading">{date(doc.expiry_date)}</dd></div>}
        {doc.language && <div className="flex gap-2"><dt className="text-muted-foreground">{tr(fx.docs.language)}:</dt><dd className="font-semibold text-heading">{tr(fx.docs.langs[doc.language] ?? fx.docs.langs["en"]!)}</dd></div>}
      </dl>
      {canOpen && (
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <button type="button" className="btn btn-outline" disabled={open.isPending} onClick={() => open.mutate(false)}>
            {open.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {tr(pg.common.view)}
          </button>
          <button type="button" className="btn btn-outline" disabled={open.isPending} onClick={() => open.mutate(true)}>
            <Download className="size-4" aria-hidden="true" />
            {tr(fx.docs.download)}
          </button>
        </div>
      )}
      {open.data === "missing" && <p role="alert" className="mt-3 text-sm text-destructive">{tr(pg.credentials.unavailable)}</p>}
    </article>
  );
}

function CredentialsPage() {
  const { tr, num } = useI18n();
  const tx = useTx();
  const { rows, loading, failed, retry } = useContent("company_documents");
  const documents = rows.length > 0 ? rows : loading || failed ? [] : [layoutSample];
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(documents.map((d) => d.category))];
  const needle = q.trim().toLowerCase();
  const shown = documents.filter((d) => (!category || d.category === category) && (!needle || `${tx(d.title)} ${tx(d.issuing_authority)} ${tx(d.description)}`.toLowerCase().includes(needle)));
  return (
    <>
      <PageHero eyebrow={pg.credentials.eyebrow} title={pg.credentials.title} lead={pg.credentials.lead}>
        <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-ink-foreground">
          <BadgeCheck className="size-4 text-brand" aria-hidden="true" />
          {tr(ui.home.since)} {num(company.founded)}
        </p>
      </PageHero>
      <section className="container-page mt-16">
        {documents.length > 0 && (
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
              options={categories.map((item) => ({ value: item, label: tr(pg.credentials.categories[item] ?? pg.credentials.categories["other"]!) }))}
            />
          </div>
        )}
        {loading ? (
          <LoadingCards />
        ) : failed ? (
          <LoadError retry={retry} />
        ) : documents.length === 0 ? (
          <EmptyState title={pg.credentials.empty} text={pg.credentials.emptyText}>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{tr(pg.credentials.requestDoc)}</p>
            <Link to="/contact" search={{ type: "general" }} className="btn btn-primary mt-7">{tr(ui.cta.contact)}</Link>
          </EmptyState>
        ) : shown.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">{tr(pg.common.noResults)}</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((d, i) => <Reveal key={d.id} delay={(i % 3) * 70}><DocumentCard doc={d} /></Reveal>)}
          </div>
        )}
        {!loading && !failed && documents.some((d) => d.is_sample) && <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted-foreground">{tr(fx.docs.pendingNote)}</p>}
      </section>
      <CtaBand type="general" />
    </>
  );
}
