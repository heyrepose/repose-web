"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpLeft,
  Clock,
  Search,
  Tag,
  TrendingUp,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { ProductCardItem } from "@repose/api-types";
import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import {
  clearRecentSearches,
  getRecentSearches,
  trackRecentSearch,
} from "@/lib/history";
import { cn, formatAed } from "@/lib/utils";

const FALLBACK_TRENDING = ["Leather", "Silk", "Blazer", "Loafers", "Burberry"];

type Option = {
  key: string;
  group: string;
  label: string;
  icon?: ReactNode;
  /** Product rows show a photo and price instead of an icon. */
  product?: ProductCardItem;
  run: () => void;
};

type Props = {
  /** The search already applied, shown in the field. */
  query?: string;
  size?: "md" | "lg";
  /** Lists suggestions in the page instead of in a floating panel. */
  inline?: boolean;
  autoFocus?: boolean;
  /** Called after the box has sent the visitor somewhere. */
  onDone?: () => void;
  className?: string;
};

/** The part of `text` that matches what was typed, in bold. */
function Highlight({ text, term }: { text: string; term: string }) {
  const at = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-bold text-primary">
        {text.slice(at, at + term.length)}
      </strong>
      {text.slice(at + term.length)}
    </>
  );
}

/**
 * Site search: recent and trending terms before typing; matching categories,
 * brands and items while typing. Works with the arrow keys, Enter and Escape.
 */
export function SearchBox({
  query = "",
  size = "md",
  inline,
  autoFocus,
  onDone,
  className,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(query);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(Boolean(inline));
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => setText(query), [query]);

  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(text.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    if (open) setRecent(getRecentSearches());
  }, [open]);

  useEffect(() => setActive(-1), [term, open]);

  const typing = term.length >= 2;

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      apiFetch<Array<{ id: string; name: string; slug: string }>>(
        "/categories",
        { skipAuth: true },
      ),
    enabled: open,
    staleTime: 5 * 60_000,
  });

  const { data: feed } = useQuery({
    queryKey: ["feed", "home", "tags"],
    queryFn: () =>
      apiFetch<{ trendingTags?: string[] }>("/feed/home", { skipAuth: true }),
    enabled: open,
    staleTime: 60_000,
  });

  const results = useQuery({
    queryKey: ["search", "suggest", term],
    queryFn: () =>
      apiFetchWithMeta<ProductCardItem[]>(
        `/search?q=${encodeURIComponent(term)}&limit=4`,
        { skipAuth: true },
      ),
    enabled: open && typing,
    staleTime: 60_000,
  });

  function finish() {
    if (!inline) setOpen(false);
    inputRef.current?.blur();
    onDone?.();
  }

  function go(href: string) {
    finish();
    router.push(href);
  }

  /** Runs a text search, keeping any filters already set on the results page. */
  function search(value: string) {
    const q = value.trim();
    const params = new URLSearchParams(
      pathname === "/search" ? window.location.search : "",
    );
    params.delete("sort");
    if (q) {
      trackRecentSearch(q);
      params.set("q", q);
      params.set("sort", "relevance");
    } else {
      params.delete("q");
    }
    setText(q);
    const qs = params.toString();
    go(qs ? `/search?${qs}` : "/search");
  }

  const options: Option[] = [];
  if (!text.trim()) {
    for (const value of recent.slice(0, 5)) {
      options.push({
        key: `recent-${value}`,
        group: "Recent searches",
        label: value,
        icon: <Clock className="h-4 w-4" />,
        run: () => search(value),
      });
    }
    const trending = feed?.trendingTags?.length
      ? feed.trendingTags
      : FALLBACK_TRENDING;
    for (const value of trending.slice(0, 5)) {
      options.push({
        key: `trending-${value}`,
        group: "Trending",
        label: value,
        icon: <TrendingUp className="h-4 w-4" />,
        run: () => search(value),
      });
    }
  } else {
    options.push({
      key: "search",
      group: "",
      label: text.trim(),
      icon: <Search className="h-4 w-4" />,
      run: () => search(text),
    });
    if (typing) {
      const needle = term.toLowerCase();
      for (const c of categories ?? []) {
        if (c.slug === "kids" || !c.name.toLowerCase().startsWith(needle)) {
          continue;
        }
        options.push({
          key: `category-${c.slug}`,
          group: "Categories",
          label: c.name,
          icon: <ArrowUpLeft className="h-4 w-4 rotate-90" />,
          run: () => go(`/category/${c.slug}`),
        });
      }
      const facets = results.data?.meta?.facets as
        | { brand?: Array<{ value: string }> }
        | undefined;
      const brands = (facets?.brand ?? [])
        .filter((b) => b.value.toLowerCase().includes(needle))
        .slice(0, 3);
      for (const { value } of brands) {
        options.push({
          key: `brand-${value}`,
          group: "Brands",
          label: value,
          icon: <Tag className="h-4 w-4" />,
          run: () => go(`/search?brand=${encodeURIComponent(value)}`),
        });
      }
      for (const product of results.data?.data ?? []) {
        options.push({
          key: `item-${product.id}`,
          group: "Items",
          label: product.title ?? "Listing",
          product,
          run: () => {
            trackRecentSearch(term);
            go(`/listing/${product.id}`);
          },
        });
      }
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const chosen = open ? options[active] : undefined;
    if (chosen) chosen.run();
    else search(text);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      // -1 means "back in the field".
      const count = options.length + 1;
      setActive((i) => ((i + 1 + step + count) % count) - 1);
    } else if (e.key === "Escape" && open && !inline) {
      e.preventDefault();
      setOpen(false);
    }
  }

  const searching = typing && results.isFetching && !results.data;
  const nothing =
    typing && !results.isFetching && results.data?.data.length === 0;
  const expanded = open && options.length > 0;

  return (
    <div
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!inline && !e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <form
        onSubmit={onSubmit}
        role="search"
        className={cn(
          "flex items-center rounded-pill border bg-surface pl-4 pr-1 transition-[border-color,box-shadow]",
          "border-card-border hover:border-[#c9c1b2] focus-within:border-primary focus-within:shadow-[0_0_0_4px_rgba(214,228,218,0.7)]",
          size === "lg" ? "h-[52px]" : "h-11",
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoFocus={autoFocus}
          value={text}
          maxLength={100}
          placeholder="Search brands, items or styles"
          aria-label="Search listings"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            expanded && active >= 0 ? `${listId}-${active}` : undefined
          }
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          // The pill shows the focus ring for the whole field.
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-text outline-none placeholder:text-muted focus-visible:outline-none md:text-sm"
        />
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText("");
              setOpen(true);
              inputRef.current?.focus();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-text"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="Search"
          className={cn(
            "ml-1 flex shrink-0 items-center justify-center rounded-full bg-primary text-surface transition-transform active:scale-95",
            size === "lg" ? "h-11 w-11" : "h-9 w-9",
          )}
        >
          <Search className="h-4 w-4" aria-hidden />
        </button>
      </form>

      {open ? (
        <div
          // Keeps the cursor in the field while choosing with a mouse.
          onMouseDown={(e) => e.preventDefault()}
          className={cn(
            "text-left",
            inline
              ? "-ml-12 mt-2"
              : "absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(70vh,520px)] overflow-y-auto rounded-[16px] border border-card-border bg-surface py-2 shadow-[0_16px_40px_rgba(0,0,0,0.14)]",
          )}
        >
          <ul id={listId} role="listbox" aria-label="Search suggestions">
            {options.map((option, i) => {
              const heading =
                option.group && option.group !== options[i - 1]?.group;
              return (
                <li key={option.key} role="presentation">
                  {heading ? (
                    <div className="flex items-center justify-between px-4 pb-1 pt-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                        {option.group}
                      </span>
                      {option.group === "Recent searches" ? (
                        <button
                          type="button"
                          onClick={() => {
                            clearRecentSearches();
                            setRecent([]);
                          }}
                          className="min-h-[32px] text-xs font-semibold text-primary hover:underline"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  <div
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onClick={option.run}
                    onMouseMove={() => setActive(i)}
                    className={cn(
                      "flex min-h-[44px] cursor-pointer items-center gap-3 px-4 py-1.5 text-sm",
                      i === active && "bg-accent-soft",
                    )}
                  >
                    {option.product ? (
                      <>
                        <span className="relative h-12 w-[38px] shrink-0 overflow-hidden rounded-[8px] bg-accent-soft">
                          {option.product.mainImageUrl ? (
                            <Image
                              src={option.product.mainImageUrl}
                              alt=""
                              fill
                              sizes="38px"
                              className="object-cover"
                            />
                          ) : null}
                        </span>
                        <span className="line-clamp-2 min-w-0 flex-1">
                          <Highlight text={option.label} term={term} />
                        </span>
                        {option.product.priceAed ? (
                          <span className="shrink-0 text-xs font-bold">
                            {formatAed(option.product.priceAed)}
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <>
                        <span className="text-muted" aria-hidden>
                          {option.icon}
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {option.key === "search" ? (
                            <>
                              Search for{" "}
                              <strong className="font-bold text-primary">
                                “{option.label}”
                              </strong>
                            </>
                          ) : (
                            <Highlight text={option.label} term={term} />
                          )}
                        </span>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p role="status" className="text-sm text-muted">
            {searching ? (
              <span className="block px-4 py-3">Searching…</span>
            ) : nothing ? (
              <span className="block px-4 py-3">
                No items match yet. Try a brand or a simpler word.
              </span>
            ) : null}
          </p>
        </div>
      ) : null}
    </div>
  );
}
