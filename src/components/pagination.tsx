import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  searchParams?: Record<string, string | undefined>;
}

export function Pagination({
  basePath,
  page,
  totalPages,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildHref(targetPage: number) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v && k !== "page") qs.set(k, v);
    }
    if (targetPage > 1) qs.set("page", String(targetPage));
    const str = qs.toString();
    return str ? `${basePath}?${str}` : basePath;
  }

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex items-center justify-center gap-2 pt-4"
    >
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-line bg-surface px-3 sm:px-3.5 text-xs font-bold text-ink hover:border-brand hover:text-brand transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-line bg-canvas px-3 sm:px-3.5 text-xs font-bold text-muted opacity-60"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </span>
      )}

      <span className="px-3 text-xs font-semibold text-muted tabular-nums">
        <span className="hidden sm:inline">Halaman </span>
        {page} / {totalPages}
      </span>

      {page < totalPages ? (
        <Link
          href={buildHref(page + 1)}
          aria-label="Halaman berikutnya"
          className="inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-line bg-surface px-3 sm:px-3.5 text-xs font-bold text-ink hover:border-brand hover:text-brand transition-colors"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border border-line bg-canvas px-3 sm:px-3.5 text-xs font-bold text-muted opacity-60"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
