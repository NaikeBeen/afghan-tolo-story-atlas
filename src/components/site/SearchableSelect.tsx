import { ChevronDown, Search } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { inputClass } from "@/components/site/Cms";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface SearchableOption {
  value: string;
  label: string;
}

/** How many choices are in view when the list opens. The rest are reached by scrolling. */
const VISIBLE_OPTIONS = 10;

/**
 * A form dropdown that opens with a search box and a list ten rows tall.
 * Choosing a row writes its value; the closed control shows the chosen label.
 */
export function SearchableSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Choose…",
  searchPlaceholder = "Search…",
  emptyText = "Nothing matches your search.",
  allowEmpty = false,
  disabled = false,
  invalid = false,
  label,
  className,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Offers the placeholder again, which clears the current choice. */
  allowEmpty?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Accessible name when the control has no visible label. */
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selected = options.find((option) => option.value === value);
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? options.filter((option) => option.label.toLowerCase().includes(needle) || option.value.toLowerCase().includes(needle))
    : options;

  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const row = list?.children[active] as HTMLElement | undefined;
    if (!list || !row) return;
    if (active === 0) {
      list.scrollTop = 0;
      return;
    }
    const rowTop = row.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    const rowBottom = rowTop + row.getBoundingClientRect().height;
    if (rowTop < list.scrollTop) list.scrollTop = rowTop;
    else if (rowBottom > list.scrollTop + list.clientHeight) list.scrollTop = rowBottom - list.clientHeight;
  }, [active, open, filtered.length]);

  const pick = (next: string) => {
    onValueChange(next);
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[active];
      if (option) pick(option.value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
        setOpen(next);
        if (next) {
          setQuery("");
          const index = options.findIndex((option) => option.value === value);
          setActive(index >= 0 ? index : 0);
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={label}
          className={cn(inputClass, "flex items-center justify-between gap-3 text-start disabled:cursor-not-allowed disabled:opacity-60", !selected && "text-muted-foreground", className)}
        >
          <span className="min-w-0 truncate">{selected?.label ?? placeholder}</span>
          <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        data-searchable-select=""
        align="start"
        sideOffset={8}
        className="w-(--radix-popover-trigger-width) rounded-2xl border bg-card p-2 text-foreground shadow-soft"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          searchRef.current?.focus();
        }}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-controls={listId}
            aria-activedescendant={filtered[active] ? `${listId}-option-${active}` : undefined}
            className="w-full rounded-xl border border-input bg-background py-2.5 ps-9 pe-3 text-sm outline-hidden placeholder:text-muted-foreground focus:border-brand"
          />
        </div>
        {allowEmpty && value !== "" && needle === "" && (
          <button type="button" className="mt-1 flex h-11 w-full items-center rounded-xl px-3 text-start text-sm text-muted-foreground hover:bg-secondary" onClick={() => pick("")}>
            {placeholder}
          </button>
        )}
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="mt-1 overflow-x-hidden overflow-y-auto [overflow-anchor:none]"
          style={{ maxHeight: `calc(${VISIBLE_OPTIONS} * 2.75rem)` }}
        >
          {filtered.map((option, index) => (
            <li key={option.value} id={`${listId}-option-${index}`} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                title={option.label}
                className={cn(
                  "flex h-11 w-full items-center rounded-xl px-3 text-start text-sm",
                  index === active ? "bg-brand-soft text-heading" : "hover:bg-secondary",
                  option.value === value && "font-semibold",
                )}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(option.value)}
              >
                <span className="min-w-0 truncate">{option.label}</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="px-3 py-4 text-sm text-muted-foreground">{emptyText}</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
