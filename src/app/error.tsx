"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md space-y-5 rounded-3xl border border-line bg-surface p-8 shadow-xs">
        <h1 className="text-xl font-extrabold text-ink">
          Terjadi gangguan sementara
        </h1>
        <p className="text-sm text-muted">
          Silakan muat ulang halaman atau kembali ke Beranda.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-canvas px-4 text-xs font-bold text-ink hover:border-brand transition-colors"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
