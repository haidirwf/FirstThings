import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { ListingCard } from "@/components/listing-card";
import { SafeImage } from "@/components/safe-image";
import { SaveButton } from "@/components/save-button";
import { ShareButton } from "@/components/share-button";
import { ViewTracker } from "@/components/view-tracker";
import { prisma } from "@/lib/prisma";
import { getActiveCategories, getRelatedListings, getUserSavedIds } from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";
import {
  LISTING_TYPE_LABELS,
  formatDateID,
  formatPriceLabel,
  getDestinationCtaLabel,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ListingDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await prisma.listing.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, imageUrl: true, status: true },
  });
  if (!listing || listing.status === "DRAFT" || listing.status === "ARCHIVED") {
    return {};
  }
  return {
    title: listing.title,
    description: listing.excerpt,
    openGraph: {
      title: `${listing.title} | FIRST THINGS.`,
      description: listing.excerpt,
      images: [{ url: listing.imageUrl, alt: listing.title }],
    },
  };
}

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { slug } = await params;

  const user = await getUserSession();

  const [categories, savedIds, listing] = await Promise.all([
    getActiveCategories(),
    getUserSavedIds(user?.uid),
    prisma.listing.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        tags: { include: { tag: true } },
      },
    }),
  ]);

  const now = new Date();
  const isLive =
    listing &&
    listing.category.isActive &&
    ((listing.status === "PUBLISHED" &&
      (!listing.publishedAt || listing.publishedAt <= now)) ||
      (listing.status === "SCHEDULED" &&
        Boolean(listing.publishedAt && listing.publishedAt <= now)));

  if (!isLive) {
    notFound();
  }

  const savedSet = new Set(savedIds);

  const related = await getRelatedListings(
    listing.id,
    listing.categoryId,
    4
  );

  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const ctaLabel = getDestinationCtaLabel(listing.destinationType, listing.type);
  const paragraphs = listing.description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <SiteShell categories={categories} user={user}>
      <ViewTracker listingId={listing.id} source="detail" />

      <div className="space-y-10">
        <div>
          <Link
            href={`/categories/${listing.category.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke {listing.category.sidebarLabel}
          </Link>
        </div>

        {/* Konten Utama Detail */}
        <article className="mx-auto max-w-5xl overflow-hidden rounded-2xl sm:rounded-3xl border border-line bg-surface shadow-sm">
          <div className="grid lg:grid-cols-12 lg:items-start">
            {/* Gambar */}
            <div className="p-4 pb-0 sm:p-6 sm:pb-0 lg:col-span-5 lg:p-7">
              <div className="relative aspect-[4/3] sm:aspect-square lg:aspect-[4/5] w-full max-h-[320px] sm:max-h-[400px] lg:max-h-[460px] overflow-hidden rounded-2xl bg-canvas">
                <SafeImage
                  src={listing.imageUrl}
                  alt={listing.title}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5 flex flex-wrap gap-2">
                  {listing.isDeal && (
                    <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                      {listing.dealLabel || "Promo"}
                    </span>
                  )}
                  {listing.isFeatured && (
                    <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                      Sulung Picks
                    </span>
                  )}
                  <span className="rounded-full bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink">
                    {typeLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Info & CTA */}
            <div className="flex flex-col p-5 sm:p-7 lg:col-span-7 lg:pl-2 lg:py-7 lg:pr-8">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Link
                  href={`/categories/${listing.category.slug}`}
                  className="rounded-full bg-brand-soft px-3 py-1 font-bold text-brand-dark border border-brand-border hover:bg-brand hover:text-white transition-colors"
                >
                  {listing.category.sidebarLabel}
                </Link>
                {listing.publishedAt && (
                  <span className="text-muted">
                    {formatDateID(listing.publishedAt)}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
                {listing.title}
              </h1>

              {/* Price highlight */}
              {listing.priceLabel && (
                <div className="mt-5 rounded-2xl bg-canvas p-4 border border-line">
                  <p className="text-xs font-semibold text-muted">
                    Estimasi Harga
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold tabular-nums text-ink">
                    {formatPriceLabel(listing.priceLabel)}
                  </p>
                </div>
              )}

              {/* Deskripsi Lengkap */}
              <div className="mt-6 space-y-3 text-sm leading-relaxed text-ink/90">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Tombol CTA Outbound (via /go/[slug]) + Simpan */}
              <div className="mt-8 pt-6 border-t border-line space-y-3">
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={`/go/${listing.slug}?source=detail`}
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className="inline-flex h-12 w-full sm:flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-sm hover:bg-brand-dark transition-colors"
                  >
                    {ctaLabel}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <div className="grid grid-cols-2 gap-2.5 sm:flex">
                    <SaveButton
                      listingId={listing.id}
                      initialSaved={savedSet.has(listing.id)}
                      variant="button"
                      className="w-full sm:w-32"
                    />
                    <ShareButton title={listing.title} className="w-full sm:w-32" />
                  </div>
                </div>

                {listing.destinationType === "AFFILIATE" && (
                  <p className="text-center text-xs text-muted">
                    Tautan affiliate tanpa biaya tambahan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Rekomendasi Terkait */}
        {related.length > 0 && (
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-brand">
                Mungkin Kamu Juga Suka
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                Rekomendasi Terkait
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {related.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  isSaved={savedSet.has(item.id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
