import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getAnalyticsSummary } from "@/lib/queries";
import { csvCell } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const rawDays = Number(url.searchParams.get("days") ?? "30");
  const days = Number.isFinite(rawDays)
    ? Math.min(Math.max(Math.round(rawDays), 1), 365)
    : 30;

  const summary = await getAnalyticsSummary(days);

  const header = [
    "Judul Listing",
    "Kategori",
    "Tipe",
    "Status",
    "Views",
    "Outbound Clicks",
    "CTR (%)",
  ]
    .map(csvCell)
    .join(",");

  const rows = summary.listingStats.map((row) =>
    [
      row.title,
      row.categoryName,
      row.type,
      row.status,
      row.views,
      row.clicks,
      row.ctr.toFixed(1),
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [header, ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="first-things-analytics-${days}d.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
