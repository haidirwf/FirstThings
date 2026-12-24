import crypto from "crypto";
import { NextResponse } from "next/server";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { getFirstZodError, listingInputSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function buildExcerpt(description: string): string {
  const plain = description.replace(/\s+/g, " ").trim();
  if (plain.length <= 160) return plain;
  return `${plain.slice(0, 157).trimEnd()}...`;
}

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || `item-${crypto.randomBytes(3).toString("hex")}`;
  const existing = await prisma.listing.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!existing) return base;
  return `${base.slice(0, 72)}-${crypto.randomBytes(2).toString("hex")}`;
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const listings = await prisma.listing.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { id: true, name: true, sidebarLabel: true } },
    },
  });

  return NextResponse.json({ listings });
}

export async function POST(request: Request) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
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
    const slug = await generateUniqueSlug(data.title);
    const created = await prisma.listing.create({
      data: {
        title: data.title,
        slug,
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
        locationLabel: null,
        destinationUrl: data.destinationUrl,
        destinationType: "AFFILIATE",
        affiliateTag: null,
        categoryId: data.categoryId,
        brandId: null,
        publishedAt:
          data.status === "SCHEDULED"
            ? data.publishedAt ?? new Date()
            : data.status === "PUBLISHED"
            ? data.publishedAt ?? new Date()
            : null,
      },
    });

    return NextResponse.json({ listing: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan listing baru." },
      { status: 500 }
    );
  }
}
