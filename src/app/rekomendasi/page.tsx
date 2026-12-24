import { SiteShell } from "@/components/site-shell";
import { SubmissionForm } from "@/components/submission-form";
import { getActiveCategories } from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function SubmitRecommendationPage() {
  const [categories, user] = await Promise.all([
    getActiveCategories(),
    getUserSession(),
  ]);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-8">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Usulkan Rekomendasi
          </h1>
          <p className="font-serif italic text-lg text-muted">
            Punya produk, tempat, atau ide seru untuk komunitas Persulungan?
          </p>
        </div>

        <SubmissionForm
          categories={categories}
          defaultName={user?.name ?? ""}
          defaultEmail={user?.email ?? ""}
        />
      </div>
    </SiteShell>
  );
}
