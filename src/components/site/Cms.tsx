import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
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
