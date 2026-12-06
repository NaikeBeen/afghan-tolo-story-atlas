import logo from "@/assets/afghan-tolo-logo.png";
import logoOnInk from "@/assets/afghan-tolo-logo-on-ink.png";
import { cn } from "@/lib/utils";

/** Transparent artwork with a white-T variant for dark surfaces, without shadows. */
export function Logo({ className, onInk = false }: { className?: string; onInk?: boolean }) {
  return (
    <span className={cn("site-logo inline-flex shrink-0 items-center justify-center", onInk && "site-logo-on-ink", className)}>
      <img src={onInk ? logoOnInk : logo} alt="Afghan Tolo Trading Company" width={162} height={148} className={cn("h-full w-auto object-contain", !onInk && "dark:hidden")} fetchPriority="high" />
      {!onInk && <img src={logoOnInk} alt="Afghan Tolo Trading Company" width={162} height={148} className="hidden h-full w-auto object-contain dark:block" fetchPriority="high" />}
    </span>
  );
}
