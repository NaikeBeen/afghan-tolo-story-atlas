import logo from "@/assets/afghan-tolo-logo.png";
import { cn } from "@/lib/utils";

/** Original transparent artwork; a fine edge keeps its blue details readable on ink. */
export function Logo({ className, onInk = false }: { className?: string; onInk?: boolean }) {
  return (
    <span className={cn("site-logo inline-flex shrink-0 items-center justify-center", onInk && "site-logo-on-ink", className)}>
      <img src={logo} alt="Afghan Tolo Trading Company" width={162} height={148} className="h-full w-auto object-contain" fetchPriority="high" />
    </span>
  );
}
