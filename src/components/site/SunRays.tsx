import { cn } from "@/lib/utils";

/** Decorative sunrise rays echoing the Afghan Tolo logo ("Tolo" means sunrise). */
export function SunRays({ className, spin = false }: { className?: string; spin?: boolean }) {
  const rays = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn("text-brand", spin && "animate-sun", className)}>
      {rays.map((i) => (
        <polygon key={i} points="100,8 103.2,62 96.8,62" fill="currentColor" opacity={i % 2 === 0 ? 0.9 : 0.5} transform={`rotate(${(360 / rays.length) * i} 100 100)`} />
      ))}
    </svg>
  );
}
