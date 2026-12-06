import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, MessageCircle, Quote, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { company } from "@/data/company";
import type { L, Leader } from "@/data/types";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { SunRays } from "./SunRays";

/** Top band of every inner page. */
export function PageHero({ eyebrow, title, lead, children }: { eyebrow: L; title: L; lead?: L; children?: ReactNode }) {
  const { tr } = useI18n();
  return (
    <section className="relative overflow-hidden border-b bg-surface">
      <SunRays spin className="pointer-events-none absolute -end-24 -top-32 size-96 opacity-25" />
      <div className="container-page relative py-16 md:py-24">
        <p className="eyebrow animate-rise">{tr(eyebrow)}</p>
        <h1 className="mt-5 max-w-3xl animate-rise text-4xl leading-tight font-semibold md:text-6xl" style={{ "--delay": "80ms" } as React.CSSProperties}>
          {tr(title)}
        </h1>
        {lead && (
          <p className="mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-muted-foreground" style={{ "--delay": "160ms" } as React.CSSProperties}>
            {tr(lead)}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, lead, className }: { eyebrow?: L; title: L; lead?: L; className?: string }) {
  const { tr } = useI18n();
  return (
    <Reveal className={cn("max-w-2xl", className)}>
      {eyebrow && <p className="eyebrow">{tr(eyebrow)}</p>}
      <h2 className="mt-4 text-3xl leading-tight font-semibold md:text-[2.6rem]">{tr(title)}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{tr(lead)}</p>}
    </Reveal>
  );
}

/** Closing invitation to get in touch. */
export function CtaBand({ type = "distribution" }: { type?: string }) {
  const { tr } = useI18n();
  return (
    <section className="container-page mt-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-ink-foreground md:px-16 md:py-20">
          <SunRays spin className="pointer-events-none absolute -end-28 -bottom-40 size-[28rem] opacity-40" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl leading-tight font-semibold text-ink-foreground md:text-5xl">{tr(ui.home.ctaTitle)}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{tr(ui.home.ctaText)}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/contact" search={{ type }} className="btn btn-brand">
                {tr(ui.cta.partner)}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <a href={company.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-on-ink">
                <MessageCircle className="size-4" aria-hidden="true" />
                <span dir="ltr">{company.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** Neutral person illustration used until official portraits are supplied. */
export function LeaderPortrait({ className }: { className?: string }) {
  return (
    <div className={cn("relative isolate flex items-center justify-center overflow-hidden rounded-3xl bg-linear-to-br from-secondary via-surface to-brand-soft", className)} aria-hidden="true">
      <div className="absolute -end-12 -top-12 size-44 rounded-full bg-brand/10 blur-2xl" />
      <div className="absolute -start-16 -bottom-16 size-56 rounded-full bg-primary/10 blur-2xl" />
      <div className="relative flex size-36 items-center justify-center rounded-full border border-primary/10 bg-card/80 shadow-soft md:size-44">
        <div className="absolute inset-3 rounded-full border border-primary/10" />
        <UserRound className="relative size-20 text-primary md:size-24" strokeWidth={1.25} />
        <span className="absolute end-4 bottom-4 size-3 rounded-full bg-brand ring-4 ring-card" />
      </div>
    </div>
  );
}

export function LeaderMessage({ leader, flip = false, excerpt = false }: { leader: Leader; flip?: boolean; excerpt?: boolean }) {
  const { tr } = useI18n();
  const paragraphs = excerpt ? leader.message.slice(0, 1) : leader.message;
  return (
    <article id={leader.id} className={cn("grid scroll-mt-28 gap-8 rounded-[2rem] border bg-card p-6 shadow-soft md:gap-12 md:p-10", flip ? "md:grid-cols-[1fr_16rem]" : "md:grid-cols-[16rem_1fr]")}>
      <div className={cn(flip && "md:order-2")}>
        <LeaderPortrait className="aspect-4/5 w-full max-w-64" />
        <p className="mt-5 font-display text-xl font-semibold text-heading">{tr(leader.name)}</p>
        <p className="mt-1 text-sm font-semibold text-accent-foreground">{tr(leader.role)}</p>
      </div>
      <div className="flex flex-col">
        <Quote className="size-10 text-brand rtl:-scale-x-100" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-semibold md:text-3xl">{tr(leader.messageTitle)}</h3>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-foreground/85">
          {paragraphs.map((p, i) => (
            <p key={i}>{tr(p)}</p>
          ))}
        </div>
        {excerpt ? (
          <Link to="/about" hash={leader.id} className="mt-6 inline-flex items-center gap-2 font-bold text-heading hover:text-accent-foreground">
            {tr(ui.cta.readMessage)}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        ) : (
          <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
            {tr(ui.about.respectfully)}
            <span className="mt-1 block font-semibold text-heading">{tr(leader.signoff)}</span>
          </p>
        )}
      </div>
    </article>
  );
}

/** Equal-width process cards on wide screens; a connected vertical timeline below. */
export function Flow({ steps }: { steps: L[] }) {
  const { tr, num } = useI18n();
  return (
    <ol className="mt-8 grid gap-7 xl:grid-flow-col xl:auto-cols-fr xl:gap-5">
      {steps.map((s, i) => (
        <li key={i} className="relative min-w-0">
          <Reveal delay={i * 70} className="h-full">
            <div className="flex h-full min-h-20 items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft xl:min-h-44 xl:flex-col xl:items-start xl:gap-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-lg font-semibold text-ink-foreground">{num(i + 1)}</span>
              <span className="min-w-0 text-sm leading-relaxed font-semibold text-heading [overflow-wrap:anywhere] sm:text-base xl:text-sm">{tr(s)}</span>
            </div>
          </Reveal>
          {i < steps.length - 1 && (
            <span className="pointer-events-none absolute start-4 top-full flex h-7 w-10 items-center justify-center text-brand xl:start-auto xl:-end-5 xl:top-1/2 xl:h-5 xl:w-5 xl:-translate-y-1/2" aria-hidden="true">
              <ArrowDown className="size-4 xl:hidden" />
              <ArrowRight className="hidden size-4 xl:block rtl:rotate-180" />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
