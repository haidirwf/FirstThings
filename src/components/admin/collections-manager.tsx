"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ExternalLink, Pencil, Plus, Save, Trash2, X } from "lucide-react";

export interface CollectionRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverImage: string | null;
  isFeatured: boolean;
  listingIds: string[];
}

export interface SimpleListingOption {
  id: string;
  title: string;
  categoryName: string;
}

export function CollectionsManager({
  collections,
  listings,
}: {
  collections: CollectionRow[];
  listings: SimpleListingOption[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCoverImage("");
    setIsFeatured(true);
    setSelectedIds([]);
    setError(null);
  }

  function startEdit(col: CollectionRow) {
    setEditingId(col.id);
    setTitle(col.title);
    setDescription(col.description);
    setCoverImage(col.coverImage ?? "");
    setIsFeatured(col.isFeatured);
    setSelectedIds(col.listingIds);
    setError(null);
  }

  function toggleListing(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/collections/${editingId}`
        : "/api/admin/collections";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          coverImage: coverImage || null,
          isFeatured,
          listingIds: selectedIds,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan koleksi.");
        return;
      }
      resetForm();
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Hapus koleksi "${name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/collections/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Gagal menghapus koleksi.");
      return;
    }
    if (editingId === id) resetForm();
    router.refresh();
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 rounded-2xl border border-line bg-surface p-5 space-y-4 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">
            {editingId ? "Edit Koleksi" : "Buat Koleksi Baru"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-brand"
            >
              <X className="h-3.5 w-3.5" />
              Batal
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-brand-border bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-dark">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted">Judul Koleksi *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Starter Pack Kerja Nyaman"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted">Deskripsi *</label>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi singkat koleksi..."
            className="w-full rounded-xl border border-line bg-canvas p-3 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted">Link Cover (opsional)</label>
          <input
            type="url"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="https://..."
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted">
            Pilih Item ({selectedIds.length} dipilih)
          </label>
          <div className="max-h-48 overflow-y-auto rounded-xl border border-line bg-canvas p-2 space-y-1">
            {listings.map((item) => {
              const checked = selectedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs hover:bg-surface cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleListing(item.id)}
                    className="h-4 w-4 accent-brand shrink-0"
                  />
                  <span className="font-semibold text-ink truncate">
                    {item.title}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          <span className="text-xs font-semibold text-ink">Tampilkan di Beranda</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {saving ? "Menyimpan..." : editingId ? "Perbarui Koleksi" : "Simpan Koleksi"}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {collections.map((col) => (
          <div
            key={col.id}
            className={`rounded-2xl border bg-surface p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 transition-colors ${
              editingId === col.id ? "border-brand" : "border-line"
            }`}
          >
            <div className="min-w-0 space-y-1">
              <h3 className="text-sm font-bold text-ink">{col.title}</h3>
              <p className="text-xs text-muted line-clamp-2">{col.description}</p>
              <p className="text-xs font-semibold text-brand pt-1">
                {col.listingIds.length} item
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-line pt-3 sm:border-0 sm:pt-0 shrink-0">
              <Link
                href={`/curated/${col.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-muted hover:text-ink hover:bg-canvas"
                aria-label="Lihat koleksi"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => startEdit(col)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink hover:border-brand hover:text-brand"
                aria-label={`Edit ${col.title}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(col.id, col.title)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-dark"
                aria-label={`Hapus ${col.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
