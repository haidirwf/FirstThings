import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ListingCard } from "@/components/listing-card";
import { ShareButton } from "@/components/share-button";
import {
  getActiveCategories,
  getCollectionBySlug,
  getUserSavedIds,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return {};
  return {
    title: collection.title,
    description: collection.description,
    openGraph: {
      title: `${collection.title} | FIRST THINGS.`,
      description: collection.description,
      ...(collection.coverImage
        ? { images: [{ url: collection.coverImage, alt: collection.title }] }
        : {}),
    },
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getUserSession();

  const [categories, collection, savedIds] = await Promise.all([
    getActiveCategories(),
    getCollectionBySlug(slug),
    getUserSavedIds(user?.uid),
  ]);

  if (!collection) {
    notFound();
  }

  const savedSet = new Set(savedIds);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/curated"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Semua Koleksi
          </Link>
          <ShareButton title={collection.title} className="h-9 px-3.5 text-xs" />
        </div>

        <section className="mx-auto max-w-2xl text-center space-y-2">
          <p className="text-xs font-semibold text-brand">
            {collection.listings.length} item
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {collection.title}
          </h1>
          <p className="font-serif italic text-lg text-muted">
            {collection.description}
          </p>
        </section>

        {collection.listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
            {collection.listings.map(({ listing }) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isSaved={savedSet.has(listing.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-canvas p-14 text-center text-sm text-muted">
            Belum ada item di koleksi ini.
          </div>
        )}
      </div>
    </SiteShell>
  );
}
