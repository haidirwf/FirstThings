import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoriesTagsManager } from "@/components/admin/categories-tags-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { listings: true } } },
  });

  const activeCount = categories.filter((c) => c.isActive).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kategori"
        meta={`${activeCount} aktif dari ${categories.length} kategori`}
      />

      <CategoriesTagsManager
        categories={categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          sidebarLabel: c.sidebarLabel,
          description: c.description,
          accentColor: c.accentColor,
          sortOrder: c.sortOrder,
          isActive: c.isActive,
          listingCount: c._count.listings,
        }))}
      />
    </div>
  );
}
