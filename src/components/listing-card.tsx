import Link from "next/link";
import { LISTING_TYPE_LABELS, formatPriceLabel } from "@/lib/utils";
import { SaveButton } from "@/components/save-button";
import { SafeImage } from "@/components/safe-image";

export interface ListingCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  type: string;
  isFeatured: boolean;
  isDeal?: boolean;
  dealLabel?: string | null;
  priceLabel: string | null;
  locationLabel: string | null;
  category: {
    name: string;
    slug: string;
    sidebarLabel: string;
    accentColor: string;
  };
  brand: {
    name: string;
  } | null;
}

export function ListingCard({
  listing,
  isSaved = false,
}: {
  listing: ListingCardData;
  isSaved?: boolean;
}) {
  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const displayPrice = formatPriceLabel(listing.priceLabel);

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-canvas ring-1 ring-inset ring-black/5">
        <Link href={`/listings/${listing.slug}`} className="block h-full w-full">
          <SafeImage
            src={listing.imageUrl}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {listing.isDeal && (
            <span className="rounded-lg bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              {listing.dealLabel || "Promo"}
            </span>
          )}
          {listing.isFeatured && !listing.isDeal && (
            <span className="rounded-lg bg-surface/95 px-2.5 py-1 text-[11px] font-bold text-brand shadow-xs backdrop-blur-xs">
              Sulung Picks
            </span>
          )}
        </div>

        <SaveButton
          listingId={listing.id}
          initialSaved={isSaved}
          className="absolute right-3 top-3"
        />
      </div>

      <Link
        href={`/listings/${listing.slug}`}
        className="mt-3 flex flex-1 flex-col text-left"
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted">
          <span className="truncate">{listing.category.sidebarLabel}</span>
          <span className="shrink-0 text-muted/75">{typeLabel}</span>
        </div>

        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink group-hover:text-brand transition-colors">
          {listing.title}
        </h3>

        {displayPrice && (
          <p className="mt-2 text-[15px] font-bold tracking-tight tabular-nums text-ink">
            {displayPrice}
          </p>
        )}
      </Link>
    </article>
  );
}
