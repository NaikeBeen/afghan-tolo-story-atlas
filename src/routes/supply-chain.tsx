import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { CtaBand, Flow, PageHero, SectionHeading } from "@/components/site/Sections";
import { domesticPath, importPath } from "@/data/network";
import { pg } from "@/data/pages";
import type { L } from "@/data/types";
import { ui } from "@/data/ui";
import { useContent, type ContentBlock } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/supply-chain")({
  head: () => seo("Supply Chain — Afghan Tolo Trading Company", "How medicines move from international manufacturers through import, the central warehouse and distribution to authorised pharmacies and hospitals in Afghanistan."),
  component: SupplyChainPage,
});

// Stages entered in the management panel replace the built-in ones.
const stages = (blocks: ContentBlock[], page: string, fallback: L[]): L[] => {
  const own = blocks.filter((b) => b.page === page);
  if (own.length === 0) return fallback;
  return own.map((b) => { const en = b.title?.en || b.title?.fa || b.title?.ps || ""; return { en, fa: b.title?.fa || en, ps: b.title?.ps || en }; });
};

function SupplyChainPage() {
  const { tr } = useI18n();
  const blocks = useContent("content_blocks").rows;
  return (
    <>
      <PageHero eyebrow={pg.supply.eyebrow} title={pg.supply.title} lead={pg.supply.lead} />
      <section className="container-page mt-20">
        <SectionHeading eyebrow={pg.supply.stageImport} title={ui.network.importTitle} />
        <Flow steps={stages(blocks, "supply_chain_import", importPath)} />
        <p className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-soft p-4 text-sm font-medium text-accent-foreground">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {tr(ui.network.importNote)}
        </p>
      </section>
      <section className="mt-20 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading eyebrow={pg.supply.stageDomestic} title={ui.network.domesticTitle} />
          <Flow steps={stages(blocks, "supply_chain_domestic", domesticPath)} />
          <p className="mt-8 text-sm text-muted-foreground">{tr(pg.common.illustrative)}</p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
