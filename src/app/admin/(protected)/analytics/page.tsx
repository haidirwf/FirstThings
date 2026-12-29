import Link from "next/link";
import { Download } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { getAnalyticsSummary } from "@/lib/queries";
import { formatCTR, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const sp = await searchParams;
  const rawDays = Number(sp.days ?? "30");
  const days = [7, 30, 90].includes(rawDays) ? rawDays : 30;
  const summary = await getAnalyticsSummary(days);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analitik"
        meta={`${formatNumber(summary.totalViews)} views, ${formatNumber(summary.totalClicks)} klik (${formatCTR(summary.totalClicks, summary.totalViews)} CTR)`}
        actions={
          <>
            <div className="flex flex-1 items-center gap-1.5 sm:flex-initial">
              {[7, 30, 90].map((d) => (
                <Link
                  key={d}
                  href={`/admin/analytics?days=${d}`}
                  className={`inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-3 text-xs font-bold transition-colors sm:flex-initial sm:px-3.5 ${
                    days === d
                      ? "bg-ink text-white"
                      : "border border-line bg-surface text-ink hover:border-brand"
                  }`}
                >
                  {d} Hari
                </Link>
              ))}
            </div>
            <a
              href={`/api/analytics/export?days=${days}`}
              className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
          </>
        }
      />

      {/* Grafik Tren Harian (Views vs Klik) */}
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-ink">
            Tren Harian ({summary.dailyTrend.length} Hari Terakhir)
          </h2>
          <div className="flex items-center gap-4 text-[11px] font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-ink/20" />
              Views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-brand" />
              Klik
            </span>
          </div>
        </div>

        {(() => {
          const maxVal = Math.max(
            1,
            ...summary.dailyTrend.map((d) => Math.max(d.views, d.clicks))
          );
          return (
            <div className="overflow-x-auto pb-1">
              <div className="grid min-w-[440px] grid-cols-14 gap-1.5 sm:gap-2 items-end h-36 pt-2">
                {summary.dailyTrend.map((day) => {
                  const viewH = Math.max(4, Math.round((day.views / maxVal) * 100));
                  const clickH = Math.max(
                    day.clicks > 0 ? 6 : 2,
                    Math.round((day.clicks / maxVal) * 100)
                  );
                  return (
                    <div
                      key={day.date}
                      title={`${day.label}: ${day.views} views, ${day.clicks} klik`}
                      className="flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <div className="flex w-full flex-1 items-end justify-center gap-0.5">
                        <div
                          className="w-2.5 sm:w-3 rounded-t-sm bg-ink/20 transition-all"
                          style={{ height: `${viewH}%` }}
                        />
                        <div
                          className="w-2.5 sm:w-3 rounded-t-sm bg-brand transition-all"
                          style={{ height: `${clickH}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-muted truncate max-w-full">
                        {day.label.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Sumber & Kampanye */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink">Sumber Trafik</h2>
          <div className="divide-y divide-line text-xs">
            {summary.sourceStats.map((src) => (
              <div
                key={src.source}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span className="font-semibold text-ink">{src.source}</span>
                <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
                  <span className="text-muted">{src.views} views</span>
                  <span className="font-bold text-brand">{src.clicks} klik</span>
                  <span className="font-semibold text-ink">
                    {formatCTR(src.clicks, src.views)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-ink">Performa Kampanye</h2>
          {summary.campaignStats.length > 0 ? (
            <div className="divide-y divide-line text-xs">
              {summary.campaignStats.map((cmp) => (
                <div
                  key={cmp.campaign}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span className="font-mono font-semibold text-ink break-all sm:break-normal">
                    {cmp.campaign}
                  </span>
                  <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
                    <span className="text-muted">{cmp.views} views</span>
                    <span className="font-bold text-brand">{cmp.clicks} klik</span>
                    <span className="font-semibold text-ink">
                      {formatCTR(cmp.clicks, cmp.views)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">Belum ada event dengan parameter campaign.</p>
          )}
        </div>
      </div>

      {/* Kartu Mobile (< md) */}
      <div className="space-y-3 md:hidden">
        {summary.listingStats.map((row) => (
          <div
            key={row.id}
            className="rounded-2xl border border-line bg-surface p-4 space-y-3"
          >
            <div>
              <p className="text-sm font-bold text-ink leading-snug">{row.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {row.categoryName}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-canvas p-2.5 text-center text-xs tabular-nums">
              <div>
                <p className="text-[11px] font-semibold text-muted">Views</p>
                <p className="mt-0.5 font-bold text-ink">{row.views}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted">Klik</p>
                <p className="mt-0.5 font-bold text-brand">{row.clicks}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted">CTR</p>
                <p className="mt-0.5 font-bold text-ink">
                  {formatCTR(row.clicks, row.views)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabel Lengkap Desktop (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas/70 text-xs font-bold text-muted">
            <tr>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Views</th>
              <th className="px-4 py-3 text-right">Klik</th>
              <th className="px-4 py-3 text-right">CTR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-xs">
            {summary.listingStats.map((row) => (
              <tr key={row.id} className="hover:bg-canvas/40">
                <td className="px-4 py-3 font-bold text-ink">{row.title}</td>
                <td className="px-4 py-3 text-muted">{row.categoryName}</td>
                <td className="px-4 py-3 text-right tabular-nums text-ink">
                  {row.views}
                </td>
                <td className="px-4 py-3 text-right tabular-nums font-bold text-brand">
                  {row.clicks}
                </td>
                <td className="px-4 py-3 text-right tabular-nums font-bold text-ink">
                  {formatCTR(row.clicks, row.views)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
