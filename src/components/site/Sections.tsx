import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Quote } from "lucide-react";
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

/** Monogram portrait used until official portraits are supplied. */
export function Monogram({ leader, className }: { leader: Leader; className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden rounded-3xl bg-ink", className)} aria-hidden="true">
      <SunRays className="absolute -end-1/4 -top-1/4 size-full opacity-60" />
      <span className="relative font-display text-5xl font-semibold tracking-tight text-ink-foreground md:text-6xl" dir="ltr">{leader.initials}</span>
    </div>
  );
}

export function LeaderMessage({ leader, flip = false, excerpt = false }: { leader: Leader; flip?: boolean; excerpt?: boolean }) {
  const { tr } = useI18n();
  const paragraphs = excerpt ? leader.message.slice(0, 1) : leader.message;
  return (
    <article id={leader.id} className={cn("grid scroll-mt-28 gap-8 rounded-[2rem] border bg-card p-6 shadow-soft md:gap-12 md:p-10", flip ? "md:grid-cols-[1fr_16rem]" : "md:grid-cols-[16rem_1fr]")}>
      <div className={cn(flip && "md:order-2")}>
        <Monogram leader={leader} className="aspect-4/5 w-full max-w-64" />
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
