"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ExternalLink, Trash2, X } from "lucide-react";
import { LISTING_TYPE_LABELS, formatDateID, isSafeHttpUrl } from "@/lib/utils";

export interface SubmissionRow {
  id: string;
  title: string;
  description: string;
  destinationUrl: string;
  priceLabel: string | null;
  type: string;
  categoryName: string;
  submitterName: string;
  submitterContact: string | null;
  status: string;
  createdAt: string;
}

export function SubmissionsManager({ rows }: { rows: SubmissionRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(id: string, action: "APPROVE" | "REJECT") {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal memproses kiriman.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Hapus kiriman ini?")) return;
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
        Belum ada kiriman rekomendasi masuk.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-xs font-semibold text-brand-dark">
          {error}
        </div>
      )}

      {rows.map((row) => (
        <div
          key={row.id}
          className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-ink">{row.title}</h3>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    row.status === "APPROVED"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : row.status === "REJECTED"
                      ? "bg-canvas text-muted border border-line"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {row.status === "APPROVED"
                    ? "Disetujui"
                    : row.status === "REJECTED"
                    ? "Ditolak"
                    : "Menunggu"}
                </span>
              </div>
              <p className="text-xs text-muted">
                {row.categoryName} / {LISTING_TYPE_LABELS[row.type] ?? row.type}
                {row.priceLabel ? ` / ${row.priceLabel}` : ""}
              </p>
            </div>
            <span className="text-xs text-muted shrink-0">
              {formatDateID(row.createdAt)}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-ink/90">{row.description}</p>

          <div className="flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 break-words text-xs text-muted">
              Pengirim: <strong className="text-ink">{row.submitterName}</strong>
              {row.submitterContact ? ` (${row.submitterContact})` : ""}
              {isSafeHttpUrl(row.destinationUrl) && (
                <a
                  href={row.destinationUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="ml-2 inline-flex items-center gap-1 whitespace-nowrap font-semibold text-brand hover:underline"
                >
                  Cek Link
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {row.status === "PENDING" && (
                <>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => handleAction(row.id, "APPROVE")}
                    className="inline-flex h-9 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50 transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Tayangkan
                  </button>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => handleAction(row.id, "REJECT")}
                    className="inline-flex h-9 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 text-xs font-bold text-ink hover:border-brand disabled:opacity-50 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Tolak
                  </button>
                </>
              )}
              <button
                type="button"
                disabled={busyId === row.id}
                onClick={() => handleDelete(row.id)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-muted hover:border-brand hover:text-brand disabled:opacity-50"
                aria-label="Hapus kiriman"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
