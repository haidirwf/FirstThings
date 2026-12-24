import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SubmissionsManager } from "@/components/admin/submissions-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage() {
  const submissions = await prisma.submission.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      category: { select: { sidebarLabel: true } },
    },
  });

  const pendingCount = submissions.filter((s) => s.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kiriman"
        meta={`${pendingCount} menunggu tinjauan`}
      />

      <SubmissionsManager
        rows={submissions.map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          destinationUrl: s.destinationUrl,
          priceLabel: s.priceLabel,
          type: s.type,
          categoryName: s.category.sidebarLabel,
          submitterName: s.submitterName,
          submitterContact: s.submitterContact,
          status: s.status,
          createdAt: s.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
