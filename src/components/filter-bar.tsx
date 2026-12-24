"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { LISTING_TYPES, LISTING_TYPE_LABELS } from "@/lib/utils";

interface FilterBarProps {
  categories: { slug: string; name: string; sidebarLabel: string }[];
  hideCategorySelect?: boolean;
}

export function FilterBar({
  categories,
  hideCategorySelect = false,
}: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const currentCategory = searchParams.get("category") ?? "";
  const currentType = searchParams.get("type") ?? "";
  const currentSort = searchParams.get("sort") ?? "latest";
  const currentFeatured = searchParams.get("featured") === "true";

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    updateParams({ q: q.trim() || null });
  }

  const hasFilters = Boolean(
    searchParams.get("q") ||
      (!hideCategorySelect && currentCategory) ||
      currentType ||
      currentFeatured ||
      (currentSort && currentSort !== "latest")
  );

  const selectClass =
    "h-10 w-full sm:w-auto appearance-none rounded-xl border border-line bg-surface pl-3.5 pr-9 text-xs font-semibold text-ink hover:border-line-strong focus:border-brand focus:outline-none cursor-pointer transition-colors";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-canvas/60 p-3 sm:p-3.5 lg:flex-row lg:items-center lg:justify-between">
      <form onSubmit={handleSubmit} className="relative w-full lg:max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari produk, tempat, atau ide..."
          className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-20 text-base sm:text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1.5 h-7 rounded-lg bg-brand px-3.5 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
        >
          Cari
        </button>
      </form>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={() => updateParams({ featured: currentFeatured ? null : "true" })}
          className={`h-10 rounded-xl px-4 text-xs font-bold transition-colors ${
            currentFeatured
              ? "bg-brand text-white"
              : "border border-brand-border bg-surface text-brand hover:bg-brand-soft"
          }`}
        >
          Sulung Picks
        </button>

        {!hideCategorySelect && (
          <div className="relative">
            <select
              value={currentCategory}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className={selectClass}
              aria-label="Filter kategori"
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.sidebarLabel}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted" />
          </div>
        )}

        <div className="relative">
          <select
            value={currentType}
            onChange={(e) => updateParams({ type: e.target.value || null })}
            className={selectClass}
            aria-label="Filter tipe"
          >
            <option value="">Semua Tipe</option>
            {LISTING_TYPES.map((t) => (
              <option key={t} value={t}>
                {LISTING_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted" />
        </div>

        <div className="relative">
          <select
            value={currentSort}
            onChange={(e) =>
              updateParams({ sort: e.target.value === "latest" ? null : e.target.value })
            }
            className={selectClass}
            aria-label="Urutkan hasil"
          >
            <option value="latest">Terbaru</option>
            <option value="views">Paling Dilihat</option>
            <option value="clicks">Paling Diminati</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted" />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              router.push(pathname);
            }}
            className="col-span-2 sm:col-span-1 inline-flex h-10 items-center justify-center gap-1 rounded-xl px-3 text-xs font-bold text-brand hover:bg-brand-soft transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
