import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ListingsTable } from "@/components/admin/listings-table";
import { prisma } from "@/lib/prisma";
import { getListingEventCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminListingsPage() {
  const listings = await prisma.listing.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: {
      category: { select: { sidebarLabel: true } },
    },
  });

  const counts = await getListingEventCounts(listings.map((l) => l.id));

  const rows = listings.map((l) => {
    const stat = counts.get(l.id) ?? { views: 0, clicks: 0 };
    return {
      id: l.id,
      slug: l.slug,
      title: l.title,
      imageUrl: l.imageUrl,
      type: l.type,
      status: l.status,
      isFeatured: l.isFeatured,
      categoryName: l.category.sidebarLabel,
      views: stat.views,
      clicks: stat.clicks,
    };
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Listing"
        meta={`${rows.length} item tersimpan`}
        actions={
          <Link
            href="/admin/listings/new"
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            Tambah Listing
          </Link>
        }
      />

      <ListingsTable rows={rows} />
    </div>
  );
}
