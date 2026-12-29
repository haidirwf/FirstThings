"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, ExternalLink, Pencil, Search, Sparkles, Trash2 } from "lucide-react";
import {
  LISTING_STATUSES,
  LISTING_STATUS_LABELS,
  LISTING_TYPE_LABELS,
} from "@/lib/utils";

export interface AdminListingRow {
  id: string;
  slug: string;
  title: string;
  imageUrl: string;
  type: string;
  status: string;
  isFeatured: boolean;
  categoryName: string;
  views: number;
  clicks: number;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
        status === "PUBLISHED"
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
          : status === "SCHEDULED"
          ? "bg-sky-50 text-sky-700 border border-sky-200"
          : status === "DRAFT"
          ? "bg-amber-50 text-amber-700 border border-amber-200"
          : "bg-canvas text-muted border border-line"
      }`}
    >
      {LISTING_STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function ListingsTable({ rows }: { rows: AdminListingRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleQuickToggle(
    id: string,
    patch: { isFeatured?: boolean; status?: "DRAFT" | "PUBLISHED" }
  ) {
    setError(null);
    setTogglingId(id);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quickToggle: true, ...patch }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal memperbarui listing.");
        return;
      }
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setTogglingId(null);
    }
  }

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.status !== statusFilter) return false;
      if (
        q &&
        !row.title.toLowerCase().includes(q) &&
        !row.categoryName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, query, statusFilter]);

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Hapus listing "${title}" secara permanen?`)) return;
    setError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal menghapus listing.");
        return;
      }
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat menghapus listing.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-medium text-brand-dark">
          {error}
        </div>
      )}

      {/* Bar Cari & Filter Status CMS */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau kategori..."
            className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-base sm:text-xs text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>

        <div className="relative w-full sm:w-44">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status listing"
            className="h-10 w-full appearance-none rounded-xl border border-line bg-surface pl-3.5 pr-9 text-xs font-semibold text-ink focus:border-brand focus:outline-none cursor-pointer"
          >
            <option value="">Semua Status</option>
            {LISTING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {LISTING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted" />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
          Tidak ada listing yang cocok.
        </div>
      ) : (
        <>
          {/* Tampilan Kartu Mobile (< md) */}
          <div className="space-y-3 md:hidden">
            {filteredRows.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl border border-line bg-surface p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-canvas ring-1 ring-inset ring-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={row.imageUrl}
                      alt={row.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink leading-snug line-clamp-2">
                        {row.title}
                      </h3>
                      <button
                        type="button"
                        disabled={togglingId === row.id}
                        onClick={() =>
                          handleQuickToggle(row.id, {
                            status: row.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                          })
                        }
                        aria-label="Ubah status tayang atau draf"
                        className="shrink-0 disabled:opacity-50"
                      >
                        <StatusBadge status={row.status} />
                      </button>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <span className="truncate">
                        {row.categoryName} / {LISTING_TYPE_LABELS[row.type] ?? row.type}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex items-center gap-3.5 text-xs tabular-nums">
                    <span className="text-muted">
                      <strong className="text-ink">{row.views}</strong> views
                    </span>
                    <span className="text-muted">
                      <strong className="text-brand">{row.clicks}</strong> klik
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={togglingId === row.id}
                      onClick={() =>
                        handleQuickToggle(row.id, {
                          isFeatured: !row.isFeatured,
                        })
                      }
                      aria-label="Toggle Sulung Picks"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors disabled:opacity-50 ${
                        row.isFeatured
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line text-muted"
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                    </button>
                    {row.status === "PUBLISHED" && (
                      <Link
                        href={`/listings/${row.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-muted active:bg-canvas"
                        aria-label="Lihat halaman publik"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    )}
                    <Link
                      href={`/admin/listings/${row.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-bold text-ink active:border-brand"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(row.id, row.title)}
                      disabled={deletingId === row.id}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-dark disabled:opacity-50"
                      aria-label="Hapus listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tampilan Tabel Desktop (>= md) */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas/70 text-xs font-bold text-muted">
                <tr>
                  <th className="px-4 py-3.5">Listing</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Tipe</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Views</th>
                  <th className="px-4 py-3.5 text-right">Klik</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-canvas/40 transition-colors">
                    <td className="px-4 py-3 max-w-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-canvas ring-1 ring-inset ring-black/5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={row.imageUrl}
                            alt={row.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex items-center gap-1.5">
                          <span className="font-bold text-ink truncate">{row.title}</span>
                          {row.isFeatured && (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand" />
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-ink">
                      {row.categoryName}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {LISTING_TYPE_LABELS[row.type] ?? row.type}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={togglingId === row.id}
                        onClick={() =>
                          handleQuickToggle(row.id, {
                            status: row.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                          })
                        }
                        title="Klik untuk ubah status Tayang / Draf"
                        className="cursor-pointer disabled:opacity-50"
                      >
                        <StatusBadge status={row.status} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-xs text-ink">
                      {row.views}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-xs font-bold text-brand">
                      {row.clicks}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={togglingId === row.id}
                          onClick={() =>
                            handleQuickToggle(row.id, {
                              isFeatured: !row.isFeatured,
                            })
                          }
                          title={
                            row.isFeatured
                              ? "Hapus dari Sulung Picks"
                              : "Jadikan Sulung Picks"
                          }
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors disabled:opacity-50 ${
                            row.isFeatured
                              ? "border-brand bg-brand-soft text-brand"
                              : "border-line text-muted hover:border-brand hover:text-brand"
                          }`}
                          aria-label="Toggle Sulung Picks"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                        </button>
                        {row.status === "PUBLISHED" && (
                          <Link
                            href={`/listings/${row.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:text-ink hover:bg-canvas"
                            aria-label="Lihat halaman publik"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/listings/${row.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink hover:border-brand hover:text-brand"
                          aria-label="Edit listing"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id, row.title)}
                          disabled={deletingId === row.id}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:border-brand hover:bg-brand-soft hover:text-brand-dark disabled:opacity-50"
                          aria-label="Hapus listing"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
