import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export const MAX_COMPARE = 4;
const STORAGE_KEY = "at-compare";

interface Compare {
  slugs: string[];
  has: (slug: string) => boolean;
  /** Returns false when the list is already full. */
  toggle: (slug: string) => boolean;
  clear: () => void;
}

const CompareContext = createContext<Compare | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(stored)) setSlugs(stored.filter((s): s is string => typeof s === "string").slice(0, MAX_COMPARE));
    } catch {
      // ignore unreadable storage
    }
  }, []);

  const save = useCallback((next: string[]) => {
    setSlugs(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const value = useMemo<Compare>(
    () => ({
      slugs,
      has: (slug) => slugs.includes(slug),
      toggle: (slug) => {
        if (slugs.includes(slug)) {
          save(slugs.filter((s) => s !== slug));
          return true;
        }
        if (slugs.length >= MAX_COMPARE) return false;
        save([...slugs, slug]);
        return true;
      },
      clear: () => save([]),
    }),
    [slugs, save],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): Compare {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider");
  return ctx;
}
