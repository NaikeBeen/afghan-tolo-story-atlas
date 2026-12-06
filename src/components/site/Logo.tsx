import logo from "@/assets/afghan-tolo-logo.png.asset.json";
import { cn } from "@/lib/utils";

/** The official Afghan Tolo logo, shown on a light tile so it keeps its colours in dark mode. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center justify-center rounded-2xl bg-stage p-1.5 shadow-soft", className)}>
      <img src={logo.url} alt="Afghan Tolo Trading Company" width={162} height={148} className="h-full w-auto" fetchPriority="high" />
    </span>
  );
}
