import { NextResponse } from "next/server";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { collectionInputSchema, getFirstZodError } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.collection.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Koleksi tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = collectionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const uniqueListingIds = Array.from(new Set(parsed.data.listingIds));
  const validListings =
    uniqueListingIds.length > 0
      ? await prisma.listing.findMany({
          where: { id: { in: uniqueListingIds } },
          select: { id: true },
        })
      : [];

  const updated = await prisma.$transaction(async (tx) => {
    await tx.collectionListing.deleteMany({ where: { collectionId: id } });
    return tx.collection.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        coverImage: parsed.data.coverImage,
        isFeatured: parsed.data.isFeatured,
        listings: {
          create: validListings.map((l, idx) => ({
            listingId: l.id,
            sortOrder: idx,
          })),
        },
      },
    });
  });

  return NextResponse.json({ collection: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.collection.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Koleksi tidak ditemukan." }, { status: 404 });
  }

  await prisma.collection.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
