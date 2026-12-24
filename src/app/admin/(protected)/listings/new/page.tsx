import { ListingForm } from "@/components/admin/listing-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewListingPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, sidebarLabel: true },
  });

  return <ListingForm mode="create" categories={categories} />;
}
