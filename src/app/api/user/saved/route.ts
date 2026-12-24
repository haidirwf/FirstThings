import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { requireUserSession } from "@/lib/user-auth";
import { getFirstZodError, savedToggleSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUserSession();
  if (auth.errorResponse) return auth.errorResponse;

  const rows = await prisma.savedListing.findMany({
    where: { userId: auth.session.uid },
    select: { listingId: true },
  });

  return NextResponse.json({ savedIds: rows.map((r) => r.listingId) });
}

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireUserSession();
  if (auth.errorResponse) return auth.errorResponse;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`saved:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = savedToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({
    where: { id: parsed.data.listingId },
    select: { id: true },
  });
  if (!listing) {
    return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });
  }

  const key = {
    userId_listingId: {
      userId: auth.session.uid,
      listingId: listing.id,
    },
  };

  const existing = await prisma.savedListing.findUnique({ where: key });
  if (existing) {
    await prisma.savedListing.delete({ where: key });
    return NextResponse.json({ saved: false });
  }

  await prisma.savedListing.create({
    data: { userId: auth.session.uid, listingId: listing.id },
  });
  return NextResponse.json({ saved: true }, { status: 201 });
}
