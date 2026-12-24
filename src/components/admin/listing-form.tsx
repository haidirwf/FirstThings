"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, ChevronDown, Save, Upload } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  LISTING_STATUSES,
  LISTING_STATUS_LABELS,
  LISTING_TYPES,
  LISTING_TYPE_LABELS,
} from "@/lib/utils";

export interface ListingFormOption {
  id: string;
  name: string;
  sidebarLabel?: string;
}

export interface ListingFormInitial {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
  categoryId: string;
  type: string;
  status: string;
  isFeatured: boolean;
  isDeal: boolean;
  dealLabel: string;
  publishedAt: string;
  priceLabel: string;
}

interface ListingFormProps {
  mode: "create" | "edit";
  initial?: ListingFormInitial;
  categories: ListingFormOption[];
}

export function ListingForm({ mode, initial, categories }: ListingFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [destinationUrl, setDestinationUrl] = useState(initial?.destinationUrl ?? "");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  );
  const [priceLabel, setPriceLabel] = useState(initial?.priceLabel ?? "");
  const [type, setType] = useState(initial?.type ?? "PRODUCT");
  const [status, setStatus] = useState(initial?.status ?? "PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isDeal, setIsDeal] = useState(initial?.isDeal ?? false);
  const [dealLabel, setDealLabel] = useState(initial?.dealLabel ?? "");
  const [publishedAt, setPublishedAt] = useState(initial?.publishedAt ?? "");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadNotice(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Gagal mengunggah foto.");
        return;
      }
      setImageUrl(data.url);
      setUploadNotice("Foto berhasil diunggah.");
    } catch {
      setError("Gagal mengunggah foto ke server.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const endpoint =
        mode === "edit" && initial?.id
          ? `/api/admin/listings/${initial.id}`
          : "/api/admin/listings";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          imageUrl,
          destinationUrl,
          categoryId,
          type,
          status,
          isFeatured,
          isDeal,
          dealLabel: isDeal ? dealLabel || null : null,
          publishedAt:
            status === "SCHEDULED" && publishedAt
              ? new Date(publishedAt).toISOString()
              : null,
          priceLabel: priceLabel || null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan item.");
        return;
      }

      router.push("/admin/listings");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat menyimpan item.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none";
  const selectClass =
    "h-11 w-full appearance-none rounded-xl border border-line bg-canvas pl-3.5 pr-10 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none cursor-pointer";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-8">
      <AdminPageHeader
        title={mode === "edit" ? "Edit Listing" : "Tambah Listing"}
        backSlot={
          <Link
            href="/admin/listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Listing
          </Link>
        }
        actions={
          <button
            type="submit"
            disabled={saving || uploading}
            className="hidden sm:inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors"
          >
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        }
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-medium text-brand-dark"
        >
          {error}
        </div>
      )}

      {uploadNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {uploadNotice}
        </div>
      )}

      <div className="max-w-3xl rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
        {/* 1. Foto */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold text-muted" htmlFor="imageUrl">
            Foto *
          </label>

          {imageUrl && (
            <div className="overflow-hidden rounded-xl border border-line bg-canvas max-w-xs aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Preview foto"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-border bg-brand-soft px-4 text-xs font-bold text-brand-dark hover:bg-brand hover:text-white transition-colors">
              <Upload className="h-4 w-4 shrink-0" />
              {uploading ? "Mengunggah..." : "Unggah Foto"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            <input
              id="imageUrl"
              type="text"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Atau tempel link foto https://..."
              className="h-11 flex-1 rounded-xl border border-line bg-canvas px-3.5 text-base sm:text-xs text-ink focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {/* 2. Judul */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted" htmlFor="title">
            Judul *
          </label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Kemeja Linen Rileks"
            className={inputClass}
          />
        </div>

        {/* 3. Deskripsi */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted" htmlFor="description">
            Deskripsi *
          </label>
          <textarea
            id="description"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi singkat produk atau rekomendasi..."
            className="w-full rounded-xl border border-line bg-canvas p-3.5 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>

        {/* 4. Link Shopee / Tujuan */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted" htmlFor="destinationUrl">
            Link Shopee / Tujuan *
          </label>
          <input
            id="destinationUrl"
            type="url"
            required
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            placeholder="https://shopee.co.id/..."
            className={inputClass}
          />
        </div>

        {/* 5. Kategori & Harga */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="categoryId">
              Kategori *
            </label>
            <div className="relative">
              <select
                id="categoryId"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={selectClass}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.sidebarLabel ? `${cat.sidebarLabel} (${cat.name})` : cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="priceLabel">
              Harga
            </label>
            <input
              id="priceLabel"
              value={priceLabel}
              onChange={(e) => setPriceLabel(e.target.value)}
              placeholder="Rp125.000"
              className={inputClass}
            />
          </div>
        </div>

        {/* 6. Tipe & Status */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="type">
              Tipe Item
            </label>
            <div className="relative">
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={selectClass}
              >
                {LISTING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {LISTING_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="status">
              Status
            </label>
            <div className="relative">
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={selectClass}
              >
                {LISTING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {LISTING_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted" />
            </div>
          </div>
        </div>

        {/* Jadwal Tayang (hanya tampil saat Status = Terjadwal) */}
        {status === "SCHEDULED" && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="publishedAt">
              Jadwal Tayang *
            </label>
            <input
              id="publishedAt"
              type="datetime-local"
              required
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {/* 7. Sulung Picks & Promo */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-5 w-5 accent-brand"
            />
            <span className="text-sm font-semibold text-ink">
              Sulung Picks
            </span>
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isDeal}
              onChange={(e) => setIsDeal(e.target.checked)}
              className="h-5 w-5 accent-brand"
            />
            <span className="text-sm font-semibold text-ink">
              Tandai Promo
            </span>
          </label>
        </div>

        {isDeal && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted" htmlFor="dealLabel">
              Label Promo
            </label>
            <input
              id="dealLabel"
              value={dealLabel}
              onChange={(e) => setDealLabel(e.target.value)}
              placeholder="Contoh: Diskon 30% / Flash Deal"
              className={inputClass}
            />
          </div>
        )}
      </div>

      {/* Tombol Simpan Mobile */}
      <div className="sm:hidden">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors shadow-sm"
        >
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}
