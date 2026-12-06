import { Link, useLocation } from "@tanstack/react-router";
import { Scale, X } from "lucide-react";
import { ui, fill } from "@/data/ui";
import { useCompare } from "@/lib/compare";
import { useI18n } from "@/lib/i18n";

/** Floating bar that follows the visitor once they pick products to compare. */
export function CompareBar() {
  const { tr, num } = useI18n();
  const { slugs, clear } = useCompare();
  const pathname = useLocation({ select: (l) => l.pathname });
  if (slugs.length === 0 || pathname === "/compare") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 px-4">
      <div className="pointer-events-auto mx-auto flex w-full max-w-md animate-rise items-center justify-between gap-3 rounded-full bg-ink py-2 ps-5 pe-2 text-ink-foreground shadow-lift">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <Scale className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{fill(tr(ui.compare.bar), num(slugs.length))}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <Link to="/compare" className="btn btn-brand min-h-10 px-4 py-2 text-sm">{tr(ui.compare.open)}</Link>
          <button type="button" onClick={clear} aria-label={tr(ui.compare.clear)} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-ink-foreground/10">
            <X className="size-4" aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  );
}
