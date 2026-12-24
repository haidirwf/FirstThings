import crypto from "crypto";
import { NextResponse } from "next/server";
import { assertSameOrigin, requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { collectionInputSchema, getFirstZodError } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || `koleksi-${crypto.randomBytes(3).toString("hex")}`;
  const existing = await prisma.collection.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!existing) return base;
  return `${base.slice(0, 72)}-${crypto.randomBytes(2).toString("hex")}`;
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const collections = await prisma.collection.findMany({
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      listings: { select: { listingId: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ collections });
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

  const slug = await generateUniqueSlug(parsed.data.title);
  const created = await prisma.collection.create({
    data: {
      slug,
      title: parsed.data.title,
      description: parsed.data.description,
      coverImage: parsed.data.coverImage,
      isFeatured: parsed.data.isFeatured,
      status: "PUBLISHED",
      listings: {
        create: validListings.map((l, idx) => ({
          listingId: l.id,
          sortOrder: idx,
        })),
      },
    },
  });

  return NextResponse.json({ collection: created }, { status: 201 });
}
