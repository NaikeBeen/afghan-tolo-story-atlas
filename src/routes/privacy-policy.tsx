import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { PageHero } from "@/components/site/Sections";
import { pg } from "@/data/pages";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  head: () => seo("Privacy Policy — Afghan Tolo Trading Company", "Privacy Policy of the Afghan Tolo Trading Company website."),
  component: LegalPage,
});

function LegalPage() {
  const { tr } = useI18n();
  return (
    <>
      <PageHero eyebrow={pg.nav.legal} title={pg.legal.privacyTitle} />
      <section className="container-page mt-14 max-w-3xl">
        <p className="flex items-start gap-3 rounded-2xl bg-brand-soft p-4 text-sm font-medium text-accent-foreground">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {tr(pg.legal.review)}
        </p>
        <div className="mt-10 space-y-10">
          {pg.legal.privacy.map((s, i) => (
            <div key={i}>
              <h2 className="text-2xl font-semibold">{tr(s.title)}</h2>
              <p className="mt-3 text-lg leading-relaxed text-foreground/85">{tr(s.text)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
