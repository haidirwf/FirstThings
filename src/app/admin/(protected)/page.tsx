import Link from "next/link";
import {
  ArrowRight,
  Eye,
  FolderKanban,
  ListChecks,
  MousePointerClick,
  Plus,
  TrendingUp,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { getAnalyticsSummary } from "@/lib/queries";
import { formatCTR, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const summary = await getAnalyticsSummary(30);
  const topListings = summary.listingStats.slice(0, 5);
  const activeCategories = summary.categoryStats.filter((c) => c.isActive);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        meta="Ringkasan 30 hari terakhir"
        actions={
          <Link
            href="/admin/listings/new"
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            Tambah Listing
          </Link>
        }
      />

      {/* KPI Cards — tinggi seragam 2x2 mobile, 4 kolom desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-muted">
            <span>Listing Tayang</span>
            <ListChecks className="h-4 w-4 shrink-0 text-brand" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
            {formatNumber(summary.totalPublished)}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-muted">
            <span>Total Views</span>
            <Eye className="h-4 w-4 shrink-0 text-brand" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
            {formatNumber(summary.totalViews)}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-muted">
            <span>Outbound Clicks</span>
            <MousePointerClick className="h-4 w-4 shrink-0 text-brand" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-brand tabular-nums">
            {formatNumber(summary.totalClicks)}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-muted">
            <span>CTR</span>
            <TrendingUp className="h-4 w-4 shrink-0 text-brand" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
            {formatCTR(summary.totalClicks, summary.totalViews)}
          </p>
        </div>
      </div>

      {/* Two Column Insights */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-ink">
              Listing Paling Diminati
            </h2>
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline shrink-0"
            >
              Semua analitik
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-line">
            {topListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 text-sm"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/listings/${item.id}`}
                    className="font-bold text-ink hover:text-brand block leading-snug sm:truncate"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted">
                    {item.categoryName}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-xs tabular-nums">
                  <span className="text-muted">{item.views} views</span>
                  <span className="font-bold text-brand">{item.clicks} klik</span>
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-bold text-brand-dark">
                    {formatCTR(item.clicks, item.views)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5 min-w-0">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
            <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-brand" />
              Performa Kategori
            </h2>
            <div className="space-y-3">
              {activeCategories.map((cat) => {
                const pct =
                  summary.totalClicks > 0
                    ? Math.round((cat.clicks / summary.totalClicks) * 100)
                    : 0;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-ink truncate">{cat.sidebarLabel}</span>
                      <span className="text-muted tabular-nums shrink-0">
                        {cat.clicks} klik ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, pct)}%`,
                          backgroundColor: cat.accentColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-extrabold text-ink">
              Kata Kunci Populer
            </h2>
            {summary.topSearches.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {summary.topSearches.map((s) => (
                  <span
                    key={s.query}
                    className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink"
                  >
                    {s.query}{" "}
                    <span className="text-brand font-bold">({s.count})</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">Belum ada data pencarian.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
