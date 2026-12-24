import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CollectionsManager } from "@/components/admin/collections-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const [collections, listings] = await Promise.all([
    prisma.collection.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        listings: {
          orderBy: { sortOrder: "asc" },
          select: { listingId: true },
        },
      },
    }),
    prisma.listing.findMany({
      where: { status: { in: ["PUBLISHED", "SCHEDULED"] } },
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        category: { select: { sidebarLabel: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Koleksi"
        meta={`${collections.length} koleksi kurasi`}
      />

      <CollectionsManager
        collections={collections.map((c) => ({
          id: c.id,
          slug: c.slug,
          title: c.title,
          description: c.description,
          coverImage: c.coverImage,
          isFeatured: c.isFeatured,
          listingIds: c.listings.map((l) => l.listingId),
        }))}
        listings={listings.map((l) => ({
          id: l.id,
          title: l.title,
          categoryName: l.category.sidebarLabel,
        }))}
      />
    </div>
  );
}
