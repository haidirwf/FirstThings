import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { analyticsViewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`view:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = analyticsViewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  const listing = await prisma.listing.findFirst({
    where: { id: parsed.data.listingId, status: "PUBLISHED" },
    select: { id: true },
  });

  if (!listing) {
    return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
  }

  const source = (parsed.data.source ?? "detail")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 64) || "detail";
  const campaign = parsed.data.campaign
    ? parsed.data.campaign.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 64)
    : null;

  await prisma.analyticsEvent.create({
    data: {
      listingId: listing.id,
      eventType: "VIEW",
      source,
      campaign: campaign || null,
    },
  });

  return NextResponse.json({ ok: true });
}
