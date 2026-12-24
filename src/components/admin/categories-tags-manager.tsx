"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  sidebarLabel: string;
  description: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  listingCount: number;
}

export function CategoriesTagsManager({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggleCategory(cat: CategoryRow) {
    setError(null);
    setTogglingId(cat.id);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal memperbarui status kategori.");
        return;
      }
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-medium text-brand-dark">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-line bg-surface p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.accentColor }}
                />
                <h3 className="text-sm font-bold text-ink">
                  {cat.sidebarLabel}
                </h3>
                <span className="text-xs text-muted">({cat.name})</span>
              </div>
              <p className="text-xs leading-relaxed text-muted">{cat.description}</p>
              <p className="text-[11px] font-semibold text-ink/70 pt-1">
                {cat.listingCount} listing
              </p>
            </div>

            <button
              type="button"
              disabled={togglingId === cat.id}
              onClick={() => toggleCategory(cat)}
              className={`h-10 w-full sm:w-24 shrink-0 rounded-xl px-4 text-xs font-bold transition-colors ${
                cat.isActive
                  ? "bg-brand text-white hover:bg-brand-dark"
                  : "border border-line bg-canvas text-muted hover:border-brand hover:text-brand"
              }`}
            >
              {cat.isActive ? "Aktif" : "Nonaktif"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
