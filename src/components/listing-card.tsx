"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { LISTING_TYPE_LABELS, formatPriceLabel } from "@/lib/utils";
import { SaveButton } from "@/components/save-button";
import { SafeImage } from "@/components/safe-image";
import { ListingModal } from "@/components/listing-modal";

export interface ListingCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  description?: string;
  imageUrl: string;
  type: string;
  destinationType?: string;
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
  const [modalOpen, setModalOpen] = useState(false);
  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const displayPrice = formatPriceLabel(listing.priceLabel);
  const accentLabel = listing.isDeal
    ? listing.dealLabel || "Promo"
    : listing.isFeatured
      ? "Sulung Picks"
      : null;

  function handleOpen(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setModalOpen(true);
  }

  return (
    <>
      <article className="group relative flex flex-col transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-canvas ring-1 ring-inset ring-black/5 transition-shadow duration-300 group-hover:ring-brand-border group-hover:shadow-sm">
          <Link
            href={`/listings/${listing.slug}`}
            onClick={handleOpen}
            className="block h-full w-full"
          >
            <SafeImage
              src={listing.imageUrl}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-300 ease-out group-hover:scale-x-100"
          />

          <SaveButton
            listingId={listing.id}
            initialSaved={isSaved}
            className={`absolute right-2.5 top-2.5 sm:right-3 sm:top-3 transition-opacity duration-200 focus-visible:opacity-100 ${
              isSaved
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            }`}
          />
        </div>

        <Link
          href={`/listings/${listing.slug}`}
          onClick={handleOpen}
          className="mt-2.5 sm:mt-3 flex flex-1 flex-col text-left"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-medium text-muted">
            <span className="truncate">{listing.category.sidebarLabel}</span>
            {accentLabel ? (
              <span className="shrink-0 font-semibold text-brand">
                {accentLabel}
              </span>
            ) : (
              <span className="shrink-0 text-muted/75">{typeLabel}</span>
            )}
          </div>

          <h3 className="mt-1 line-clamp-2 text-[13px] sm:text-sm font-semibold leading-snug text-ink group-hover:text-brand transition-colors">
            {listing.title}
          </h3>

          {displayPrice && (
            <p className="mt-1 text-[15px] sm:text-[17px] font-bold leading-tight tracking-tight tabular-nums text-ink">
              {displayPrice}
            </p>
          )}
        </Link>
      </article>

      {modalOpen && (
        <ListingModal
          listing={listing}
          isSaved={isSaved}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
