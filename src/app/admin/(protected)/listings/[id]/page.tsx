import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/listing-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [listing, categories] = await Promise.all([
    prisma.listing.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, sidebarLabel: true },
    }),
  ]);

  if (!listing) {
    notFound();
  }

  return (
    <ListingForm
      mode="edit"
      categories={categories}
      initial={{
        id: listing.id,
        title: listing.title,
        description: listing.description,
        imageUrl: listing.imageUrl,
        destinationUrl: listing.destinationUrl,
        categoryId: listing.categoryId,
        type: listing.type,
        status: listing.status,
        isFeatured: listing.isFeatured,
        isDeal: listing.isDeal,
        dealLabel: listing.dealLabel ?? "",
        publishedAt: listing.publishedAt
          ? new Date(listing.publishedAt.getTime() - listing.publishedAt.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)
          : "",
        priceLabel: listing.priceLabel ?? "",
      }}
    />
  );
}
