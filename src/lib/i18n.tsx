import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { L, Lang } from "@/data/types";

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "en", label: "English", short: "EN" },
  { id: "fa", label: "دری", short: "دری" },
  { id: "ps", label: "پښتو", short: "پښتو" },
];

/** The language visitors see first. */
export const DEFAULT_LANG: Lang = "en";
const STORAGE_KEY = "at-lang";
const isLang = (v: unknown): v is Lang => v === "en" || v === "fa" || v === "ps";
export const dirOf = (lang: Lang) => (lang === "en" ? "ltr" : "rtl");

interface I18n {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  /** Pick the current language from a translated text. */
  tr: (text: L) => string;
  /** Format a number in the current language's digits. */
  num: (n: number) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) setLangState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<I18n>(() => {
    const locale = lang === "en" ? "en-US" : lang === "fa" ? "fa-AF" : "ps-AF";
    return {
      lang,
      dir: dirOf(lang),
      setLang,
      tr: (text) => text[lang],
      num: (n) => new Intl.NumberFormat(locale, { useGrouping: false }).format(n),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider");
  return ctx;
}
