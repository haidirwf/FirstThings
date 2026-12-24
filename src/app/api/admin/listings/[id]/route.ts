import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFirstZodError, listingInputSchema } from "@/lib/validators";

const quickToggleSchema = z.object({
  quickToggle: z.literal(true),
  isFeatured: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export const dynamic = "force-dynamic";

function buildExcerpt(description: string): string {
  const plain = description.replace(/\s+/g, " ").trim();
  if (plain.length <= 160) return plain;
  return `${plain.slice(0, 157).trimEnd()}...`;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing) {
    return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ listing });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    select: { id: true, status: true, publishedAt: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  // Dukungan quick toggle 1 klik dari daftar listing CMS
  const quickParsed = quickToggleSchema.safeParse(body);
  if (quickParsed.success) {
    const qData = quickParsed.data;
    const updated = await prisma.listing.update({
      where: { id },
      data: {
        ...(qData.isFeatured !== undefined ? { isFeatured: qData.isFeatured } : {}),
        ...(qData.status !== undefined
          ? {
              status: qData.status,
              publishedAt:
                qData.status === "PUBLISHED"
                  ? existing.publishedAt ?? new Date()
                  : existing.publishedAt,
            }
          : {}),
      },
    });
    return NextResponse.json({ listing: updated });
  }

  const parsed = listingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 400 });
  }

  try {
    const updated = await prisma.listing.update({
      where: { id },
      data: {
        title: data.title,
        excerpt: buildExcerpt(data.description),
        description: data.description,
        imageUrl: data.imageUrl,
        type: data.type,
        status: data.status,
        isFeatured: data.isFeatured,
        isDeal: data.isDeal,
        dealLabel: data.isDeal ? data.dealLabel : null,
        dealExpiry: data.isDeal ? data.dealExpiry : null,
        priceLabel: data.priceLabel,
        destinationUrl: data.destinationUrl,
        categoryId: data.categoryId,
        publishedAt:
          data.status === "SCHEDULED"
            ? data.publishedAt ?? existing.publishedAt ?? new Date()
            : data.status === "PUBLISHED"
            ? data.publishedAt ?? existing.publishedAt ?? new Date()
            : existing.publishedAt,
      },
    });

    return NextResponse.json({ listing: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui listing." },
      { status: 500 }
    );
  }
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
  const existing = await prisma.listing.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
  }

  try {
    await prisma.listing.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus listing." }, { status: 500 });
  }
}
