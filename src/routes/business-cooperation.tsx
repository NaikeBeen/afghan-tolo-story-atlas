import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Factory, FlaskConical, Hospital, Store, Truck, type LucideIcon } from "lucide-react";
import { DynamicForm } from "@/components/site/DynamicForm";
import { PageHero } from "@/components/site/Sections";
import { pg } from "@/data/pages";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

const KINDS = ["representation", "wholesale", "healthcare", "manufacturer", "scientific"] as const;
type Kind = (typeof KINDS)[number];
const isKind = (v: unknown): v is Kind => KINDS.some((k) => k === v);
const icons: Record<Kind, LucideIcon> = { representation: Truck, wholesale: Store, healthcare: Hospital, manufacturer: Factory, scientific: FlaskConical };

export const Route = createFileRoute("/business-cooperation")({
  validateSearch: (search: Record<string, unknown>): { form?: string; province?: string } => ({
    ...(typeof search["form"] === "string" ? { form: search["form"] } : {}),
    ...(typeof search["province"] === "string" ? { province: search["province"] } : {}),
  }),
  head: () => seo("Business Cooperation — Afghan Tolo Trading Company", "Apply online for distribution representation, wholesale purchase, hospital supply, manufacturer partnership or scientific product information from Afghan Tolo."),
  component: CooperationPage,
});

function CooperationPage() {
  const { tr } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const active: Kind = isKind(search.form) ? search.form : "representation";
  return (
    <>
      <PageHero eyebrow={pg.coop.eyebrow} title={pg.coop.title} lead={pg.coop.lead} />
      <section className="container-page mt-16 grid items-start gap-8 lg:grid-cols-[20rem_1fr]">
        <div role="tablist" aria-label={tr(pg.coop.eyebrow)} className="grid gap-3">
          {KINDS.map((k) => {
            const IconCmp = icons[k];
            return (
              <button key={k} type="button" role="tab" aria-selected={active === k} onClick={() => void navigate({ to: ".", search: { form: k }, resetScroll: false })}
                className={cn("flex items-start gap-4 rounded-3xl border p-5 text-start transition-colors", active === k ? "border-brand bg-brand-soft" : "bg-card hover:border-brand")}>
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", active === k ? "bg-brand text-brand-foreground" : "bg-secondary text-secondary-foreground")}>
                  <IconCmp className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-heading">{tr(pg.coop.forms[k].title)}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{tr(pg.coop.forms[k].text)}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div role="tabpanel" className="rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
          <h2 className="mb-8 text-3xl font-semibold">{tr(pg.coop.forms[active].title)}</h2>
          <DynamicForm key={active} form={active} {...(search.province && active === "representation" ? { preset: { province: search.province } } : {})} />
        </div>
      </section>
    </>
  );
}
