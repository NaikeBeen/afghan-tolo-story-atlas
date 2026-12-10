import { Inbox, RefreshCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { pg } from "@/data/pages";
import type { L } from "@/data/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Shown wherever the company has not published content yet. */
export function EmptyState({ title, text, children }: { title: L; text?: L; children?: ReactNode }) {
  const { tr } = useI18n();
  return (
    <div className="flex flex-col items-center rounded-[2rem] border border-dashed bg-card px-6 py-14 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground">
        <Inbox className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-2xl font-semibold">{tr(title)}</h3>
      {text && <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">{tr(text)}</p>}
      {children}
    </div>
  );
}

/** Placeholder cards shown while content is being read. */
export function LoadingCards({ count = 3 }: { count?: number }) {
  const { tr } = useI18n();
  return (
    <div role="status" aria-label={tr(pg.common.loading)} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse rounded-3xl border bg-card p-6 motion-reduce:animate-none">
          <div className="size-12 rounded-2xl bg-muted" />
          <div className="mt-5 h-4 w-1/3 rounded-full bg-muted" />
          <div className="mt-3 h-6 w-3/4 rounded-full bg-muted" />
          <div className="mt-4 h-4 w-full rounded-full bg-muted" />
          <div className="mt-2 h-4 w-2/3 rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}

/** Shown when content could not be read (no connection, timeout or a server problem). */
export function LoadError({ retry, className }: { retry: () => void; className?: string }) {
  const { tr } = useI18n();
  return (
    <div role="alert" className={cn("flex flex-col items-center rounded-[2rem] border border-dashed bg-card px-6 py-12 text-center", className)}>
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <WifiOff className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">{tr(pg.common.loadError)}</p>
      <button type="button" className="btn btn-outline mt-6" onClick={retry}>
        <RefreshCw className="size-4" aria-hidden="true" />
        {tr(pg.common.retry)}
      </button>
    </div>
  );
}

const tones = {
  good: "bg-brand-soft text-accent-foreground",
  info: "bg-secondary text-secondary-foreground",
  muted: "border border-dashed border-input text-muted-foreground",
  bad: "bg-destructive/10 text-destructive",
};

export function Badge({ tone = "info", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap", tones[tone], className)}>{children}</span>;
}

export const inputClass =
  "w-full rounded-2xl border border-input bg-background px-4 py-3 text-base outline-hidden transition-colors placeholder:text-muted-foreground focus:border-brand aria-invalid:border-destructive";
