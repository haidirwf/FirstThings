import { SiteShell } from "@/components/site-shell";
import { ListingCard } from "@/components/listing-card";
import {
  getActiveCategories,
  getDealsListings,
  getUserSavedIds,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const user = await getUserSession();

  const [categories, deals, savedIds] = await Promise.all([
    getActiveCategories(),
    getDealsListings(32),
    getUserSavedIds(user?.uid),
  ]);

  const savedSet = new Set(savedIds);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-10">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Promo &amp; Penawaran
          </h1>
          <p className="font-serif italic text-lg text-muted">
            {deals.length} penawaran aktif pilihan Persulungan
          </p>
        </div>

        {deals.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
            {deals.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isSaved={savedSet.has(listing.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-canvas p-14 text-center text-sm text-muted">
            Belum ada promo aktif saat ini.
          </div>
        )}
      </div>
    </SiteShell>
  );
}
