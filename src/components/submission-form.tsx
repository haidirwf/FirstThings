"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ChevronDown, Send } from "lucide-react";
import { LISTING_TYPES, LISTING_TYPE_LABELS } from "@/lib/utils";

interface CategoryOption {
  id: string;
  name: string;
  sidebarLabel: string;
}

export function SubmissionForm({
  categories,
  defaultName = "",
  defaultEmail = "",
}: {
  categories: CategoryOption[];
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [type, setType] = useState("PRODUCT");
  const [priceLabel, setPriceLabel] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [submitterName, setSubmitterName] = useState(defaultName);
  const [submitterContact, setSubmitterContact] = useState(defaultEmail);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          type,
          priceLabel: priceLabel || null,
          destinationUrl,
          imageUrl: imageUrl || null,
          description,
          submitterName,
          submitterContact: submitterContact || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim rekomendasi.");
        return;
      }
      setDone(true);
      setTitle("");
      setPriceLabel("");
      setDestinationUrl("");
      setImageUrl("");
      setDescription("");
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-base sm:text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none";
  const selectClass =
    "h-11 w-full appearance-none rounded-xl border border-line bg-canvas pl-3.5 pr-10 text-base sm:text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none cursor-pointer";

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-8 text-center space-y-4">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-extrabold text-ink">
          Rekomendasi diterima
        </h2>
        <p className="text-sm text-muted">
          Terima kasih sudah berbagi. Tim Persulungan akan meninjau sebelum ditayangkan.
        </p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-5 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
        >
          Kirim Rekomendasi Lain
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl rounded-3xl border border-line bg-surface p-5 sm:p-8 space-y-5"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-xs font-semibold text-brand-dark"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="sub-title" className="text-xs font-bold text-muted">
          Nama Produk / Tempat / Rekomendasi *
        </label>
        <input
          id="sub-title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Cardigan Rajut Tipis Warna Oat"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sub-cat" className="text-xs font-bold text-muted">
            Kategori *
          </label>
          <div className="relative">
            <select
              id="sub-cat"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={selectClass}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.sidebarLabel} ({c.name})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sub-type" className="text-xs font-bold text-muted">
            Tipe
          </label>
          <div className="relative">
            <select
              id="sub-type"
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sub-url" className="text-xs font-bold text-muted">
            Link Shopee / Website *
          </label>
          <input
            id="sub-url"
            type="url"
            required
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            placeholder="https://shopee.co.id/..."
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sub-price" className="text-xs font-bold text-muted">
            Harga (opsional)
          </label>
          <input
            id="sub-price"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
            placeholder="Rp125.000"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sub-img" className="text-xs font-bold text-muted">
          Link Foto (opsional, https://)
        </label>
        <input
          id="sub-img"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sub-desc" className="text-xs font-bold text-muted">
          Kenapa kamu merekomendasikannya? *
        </label>
        <textarea
          id="sub-desc"
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ceritakan singkat kelebihan atau pengalamanmu..."
          className="w-full rounded-xl border border-line bg-canvas p-3.5 text-base sm:text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sub-name" className="text-xs font-bold text-muted">
            Namamu / Nama Brand *
          </label>
          <input
            id="sub-name"
            required
            value={submitterName}
            onChange={(e) => setSubmitterName(e.target.value)}
            placeholder="Nama kamu"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sub-contact" className="text-xs font-bold text-muted">
            Instagram / Email (opsional)
          </label>
          <input
            id="sub-contact"
            value={submitterContact}
            onChange={(e) => setSubmitterContact(e.target.value)}
            placeholder="@username atau email"
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition-colors"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Mengirim..." : "Kirim Rekomendasi"}
      </button>
    </form>
  );
}
