import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSafeHttpUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

function sanitizeTag(input: string | null, fallback: string): string {
  if (!input) return fallback;
  const cleaned = input.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 64);
  return cleaned || fallback;
}

/**
 * Affiliate & Outbound Redirect Handler (/go/[slug]).
 * Keamanan:
 * - TIDAK pernah membaca URL tujuan dari query param (anti Open Redirect).
 * - Hanya mengizinkan redirect ke listing berstatus PUBLISHED dengan protokol http/https.
 * - Dilindungi rate limiter per IP untuk mencegah click flooding.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`go:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba beberapa saat lagi." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug) || slug.length > 90) {
    return NextResponse.json({ error: "Tautan tidak ditemukan." }, { status: 404 });
  }

  const listing = await prisma.listing.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      publishedAt: true,
      destinationUrl: true,
      category: { select: { isActive: true } },
    },
  });

  const now = new Date();
  const isLive =
    listing &&
    listing.category.isActive &&
    ((listing.status === "PUBLISHED" &&
      (!listing.publishedAt || listing.publishedAt <= now)) ||
      (listing.status === "SCHEDULED" &&
        Boolean(listing.publishedAt && listing.publishedAt <= now)));

  if (!isLive) {
    return NextResponse.json({ error: "Tautan tidak ditemukan." }, { status: 404 });
  }

  if (!isSafeHttpUrl(listing.destinationUrl)) {
    return NextResponse.json({ error: "URL tujuan tidak valid." }, { status: 400 });
  }

  const url = new URL(request.url);
  const source = sanitizeTag(url.searchParams.get("source"), "direct");
  const campaign = url.searchParams.get("campaign")
    ? sanitizeTag(url.searchParams.get("campaign"), "")
    : null;
  const referrerHeader = request.headers.get("referer");
  const referrer = referrerHeader ? referrerHeader.slice(0, 255) : null;

  try {
    await prisma.analyticsEvent.create({
      data: {
        listingId: listing.id,
        eventType: "CLICK",
        source,
        campaign: campaign || null,
        referrer,
      },
    });
  } catch {
    // Tetap redirect meski pencatatan klik gagal
  }

  const response = NextResponse.redirect(listing.destinationUrl, 302);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
