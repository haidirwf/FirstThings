import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const actionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
});

const DEFAULT_PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80";

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || `item-${crypto.randomBytes(3).toString("hex")}`;
  const existing = await prisma.listing.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!existing) return base;
  return `${base.slice(0, 72)}-${crypto.randomBytes(2).toString("hex")}`;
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
  const sub = await prisma.submission.findUnique({ where: { id } });
  if (!sub) {
    return NextResponse.json({ error: "Kiriman tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  }

  if (parsed.data.action === "REJECT") {
    await prisma.submission.update({
      where: { id },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ ok: true, status: "REJECTED" });
  }

  // APPROVE: otomatis jadikan Listing PUBLISHED
  const slug = await generateUniqueSlug(sub.title);
  const plain = sub.description.replace(/\s+/g, " ").trim();
  const excerpt = plain.length <= 160 ? plain : `${plain.slice(0, 157).trimEnd()}...`;

  const result = await prisma.$transaction(async (tx) => {
    const listing = await tx.listing.create({
      data: {
        slug,
        title: sub.title,
        excerpt,
        description: sub.description,
        imageUrl: sub.imageUrl || DEFAULT_PLACEHOLDER_IMAGE,
        type: sub.type,
        status: "PUBLISHED",
        isFeatured: false,
        priceLabel: sub.priceLabel,
        destinationUrl: sub.destinationUrl,
        destinationType: "AFFILIATE",
        categoryId: sub.categoryId,
        publishedAt: new Date(),
      },
    });
    await tx.submission.update({
      where: { id },
      data: { status: "APPROVED" },
    });
    return listing;
  });

  return NextResponse.json({ ok: true, status: "APPROVED", listingId: result.id });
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
  const sub = await prisma.submission.findUnique({ where: { id } });
  if (!sub) {
    return NextResponse.json({ error: "Kiriman tidak ditemukan." }, { status: 404 });
  }

  await prisma.submission.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
