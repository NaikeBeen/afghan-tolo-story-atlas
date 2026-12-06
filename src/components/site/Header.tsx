import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Globe, Menu, Moon, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getManufacturer, products } from "@/data/catalog";
import { company } from "@/data/company";
import { pg } from "@/data/pages";
import type { L } from "@/data/types";
import { ui } from "@/data/ui";
import { filterProducts } from "@/lib/catalog";
import { LANGS, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

type NavTo = "/" | "/about" | "/organization" | "/credentials" | "/quality-assurance" | "/careers" | "/products" | "/partners" | "/brands" | "/services" | "/distribution-network" | "/supply-chain" | "/clients" | "/news" | "/scientific-affairs" | "/business-cooperation" | "/contact";
interface NavItem { to: NavTo; label: L }
interface NavGroup { label: L; to?: NavTo; items?: NavItem[] }

/** Main menu: single links and grouped menus. */
export const NAV_GROUPS: NavGroup[] = [
  { label: ui.nav.home, to: "/" },
  { label: pg.nav.company, items: [
    { to: "/about", label: ui.nav.about },
    { to: "/organization", label: pg.nav.organization },
    { to: "/credentials", label: pg.nav.credentials },
    { to: "/quality-assurance", label: pg.nav.quality },
    { to: "/careers", label: pg.nav.careers },
  ] },
  { label: ui.nav.products, items: [
    { to: "/products", label: pg.nav.catalog },
    { to: "/partners", label: pg.nav.partners },
    { to: "/brands", label: ui.nav.brands },
    { to: "/services", label: ui.nav.services },
  ] },
  { label: pg.nav.networkGroup, items: [
    { to: "/distribution-network", label: pg.nav.distribution },
    { to: "/supply-chain", label: pg.nav.supplyChain },
    { to: "/clients", label: pg.nav.clients },
  ] },
  { label: pg.nav.media, items: [
    { to: "/news", label: pg.nav.news },
    { to: "/scientific-affairs", label: pg.nav.scientific },
  ] },
  { label: pg.nav.cooperation, to: "/business-cooperation" },
  { label: ui.nav.contact, to: "/contact" },
];

/** Every menu destination as one flat list. */
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => (g.to ? [{ to: g.to, label: g.label }] : (g.items ?? [])));

const navLink =
  "group relative rounded-full px-3 py-2 text-[0.9rem] font-semibold text-foreground/80 outline-hidden transition-colors hover:text-heading data-[status=active]:text-heading";
const mobileLink =
  "flex min-h-12 items-center justify-between rounded-2xl px-4 text-base font-semibold text-foreground transition-colors hover:bg-secondary data-[status=active]:bg-brand-soft data-[status=active]:text-accent-foreground";

const iconBtn =
  "inline-flex size-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-secondary";

function ThemeToggle() {
  const { tr } = useI18n();
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("at-theme", next ? "dark" : "light");
  };
  return (
    <button type="button" onClick={toggle} className={iconBtn} aria-label={tr(ui.a11y.theme)} aria-pressed={dark}>
      {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
    </button>
  );
}

function LanguageMenu() {
  const { lang, setLang, tr } = useI18n();
  const current = LANGS.find((x) => x.id === lang);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(iconBtn, "w-auto gap-1.5 px-3 text-sm font-semibold")} aria-label={tr(ui.a11y.language)}>
        <Globe className="size-5" aria-hidden="true" />
        <span>{current?.short}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40 rounded-xl">
        {LANGS.map((x) => (
          <DropdownMenuItem key={x.id} onSelect={() => setLang(x.id)} className="justify-between rounded-lg py-2.5" lang={x.id}>
            {x.label}
            {x.id === lang && <Check className="size-4 text-brand" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { tr } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const results = q.trim() ? filterProducts(products, { q, category: [], manufacturer: [], form: [], country: [], sort: "featured" }) : [];
  const close = () => {
    onOpenChange(false);
    setQ("");
  };
  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent className="top-[18%] translate-y-0 gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>{tr(ui.search.title)}</DialogTitle>
          <DialogDescription>{tr(ui.search.hint)}</DialogDescription>
        </DialogHeader>
        <form
          className="flex items-center gap-3 border-b px-5"
          onSubmit={(e) => {
            e.preventDefault();
            close();
            void navigate({ to: "/products", search: { q } });
          }}
        >
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr(ui.search.hint)}
            aria-label={tr(ui.search.title)}
            className="h-16 w-full bg-transparent pe-8 text-base outline-hidden placeholder:text-muted-foreground"
          />
        </form>
        {q.trim() !== "" && (
          <ul className="max-h-80 overflow-y-auto p-2">
            {results.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">{tr(ui.search.none)}</li>}
            {results.map((p) => (
              <li key={p.slug}>
                <Link
                  to="/products/$slug"
                  params={{ slug: p.slug }}
                  onClick={close}
                  className="flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-colors hover:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-heading" dir="ltr">{p.name}</span>
                    <span className="block truncate text-sm text-muted-foreground" dir="ltr">
                      {p.generic} · {getManufacturer(p.manufacturerId)?.name}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-brand rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Header() {
  const { tr, dir } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-300",
        scrolled ? "border-border bg-background/90 shadow-soft backdrop-blur-md" : "border-transparent bg-background",
      )}
    >
      <div className={cn("container-page flex items-center justify-between gap-3 transition-all duration-300", scrolled ? "h-16" : "h-20")}>
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label={tr(company.name)}>
          <Logo className={cn("transition-all duration-300", scrolled ? "h-11" : "h-14")} />
        </Link>

        <nav aria-label={tr(ui.a11y.mainNav)} className="hidden items-center gap-1 xl:flex">
          {NAV_GROUPS.map((g) =>
            g.to ? (
              <Link key={g.label.en} to={g.to} activeOptions={{ exact: g.to === "/" }} className={navLink}>
                {tr(g.label)}
                <span className="absolute inset-x-3 -bottom-0.5 h-0.5 origin-center scale-x-0 rounded-full bg-brand transition-transform duration-300 group-hover:scale-x-100 group-data-[status=active]:scale-x-100" />
              </Link>
            ) : (
              <DropdownMenu key={g.label.en}>
                <DropdownMenuTrigger className={cn(navLink, "inline-flex items-center gap-1 data-[state=open]:text-heading")}>
                  {tr(g.label)}
                  <ChevronDown className="size-4" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-56 rounded-2xl p-2">
                  {g.items?.map((item) => (
                    <DropdownMenuItem key={item.to} asChild className="cursor-pointer rounded-xl px-3 py-2.5 text-[0.925rem] font-semibold">
                      <Link to={item.to}>{tr(item.label)}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          )}
        </nav>

        <div className="flex items-center gap-0.5">
          <button type="button" className={iconBtn} aria-label={tr(ui.a11y.search)} onClick={() => setSearchOpen(true)}>
            <Search className="size-5" aria-hidden="true" />
          </button>
          <span className="hidden sm:inline-flex">
            <LanguageMenu />
          </span>
          <span className="hidden sm:inline-flex">
            <ThemeToggle />
          </span>
          <Link to="/contact" search={{ type: "product" }} className="btn btn-brand ms-2 hidden md:inline-flex">
            {tr(ui.cta.inquiry)}
          </Link>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger className={cn(iconBtn, "xl:hidden")} aria-label={tr(ui.a11y.menu)}>
              <Menu className="size-6" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex w-[88vw] max-w-sm flex-col gap-0 p-0">
              <SheetHeader className="border-b p-5">
                <SheetTitle className="flex items-center gap-3 font-display text-lg text-heading">
                  <Logo className="h-11" />
                  {tr(company.shortName)}
                </SheetTitle>
                <SheetDescription className="sr-only">{tr(ui.a11y.mainNav)}</SheetDescription>
              </SheetHeader>
              <nav aria-label={tr(ui.a11y.mainNav)} className="flex-1 overflow-y-auto p-3">
                {NAV_GROUPS.map((g) => (
                  <div key={g.label.en}>
                    {g.to ? (
                      <Link to={g.to} activeOptions={{ exact: g.to === "/" }} onClick={() => setMenuOpen(false)} className={mobileLink}>
                        {tr(g.label)}
                        <ArrowRight className="size-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    ) : (
                      <>
                        <p className="px-4 pt-4 pb-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">{tr(g.label)}</p>
                        {g.items?.map((item) => (
                          <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className={mobileLink}>
                            {tr(item.label)}
                            <ArrowRight className="size-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                          </Link>
                        ))}
                      </>
                    )}
                  </div>
                ))}
              </nav>
              <div className="space-y-3 border-t p-5">
                <div className="flex items-center justify-between">
                  <LanguageMenu />
                  <ThemeToggle />
                </div>
                <Link to="/contact" search={{ type: "product" }} onClick={() => setMenuOpen(false)} className="btn btn-brand w-full">
                  {tr(ui.cta.inquiry)}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
