import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ListingCard } from "@/components/listing-card";
import {
  getActiveCategories,
  getPersonalizedListings,
  getUserSavedListings,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const user = await getUserSession();
  if (!user) {
    redirect("/masuk?next=/tersimpan");
  }

  const [categories, savedListings, recommended] = await Promise.all([
    getActiveCategories(),
    getUserSavedListings(user.uid),
    getPersonalizedListings(user.uid, 4),
  ]);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-14">
        <section className="space-y-8">
          <div className="mx-auto max-w-2xl text-center space-y-1.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Tersimpan
            </h1>
            <p className="font-serif italic text-lg text-muted">
              Halo {user.name}, {savedListings.length} item tersimpan
            </p>
          </div>

          {savedListings.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {savedListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} isSaved />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-canvas p-14 text-center space-y-4">
              <p className="text-base font-bold text-ink">
                Belum ada item yang disimpan
              </p>
              <Link
                href="/discover"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
              >
                Jelajahi Kurasi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>

        {recommended.length > 0 && (
          <section className="space-y-8 border-t border-line pt-12">
            <div className="mx-auto max-w-2xl text-center space-y-1.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Untuk Kamu
              </h2>
              <p className="font-serif italic text-lg text-muted">
                Dipilih sesuai kategori yang kamu simpan
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {recommended.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
