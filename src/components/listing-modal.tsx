"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, X } from "lucide-react";
import { SafeImage } from "@/components/safe-image";
import { SaveButton } from "@/components/save-button";
import { ShareButton } from "@/components/share-button";
import {
  LISTING_TYPE_LABELS,
  formatPriceLabel,
  getDestinationCtaLabel,
} from "@/lib/utils";
import type { ListingCardData } from "@/components/listing-card";

interface ListingModalProps {
  listing: ListingCardData;
  isSaved: boolean;
  onClose: () => void;
}

export function ListingModal({ listing, isSaved, onClose }: ListingModalProps) {
  const viewSentRef = useRef(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    if (!viewSentRef.current) {
      viewSentRef.current = true;
      fetch("/api/analytics/view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id, source: "modal" }),
        keepalive: true,
      }).catch(() => {});
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [listing.id, onClose]);

  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const ctaLabel = getDestinationCtaLabel(
    listing.destinationType ?? "EXTERNAL",
    listing.type
  );
  const displayPrice = formatPriceLabel(listing.priceLabel);
  const fullText = listing.description?.trim() || listing.excerpt;
  const paragraphs = fullText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${listing.id}`}
    >
      {/* Backdrop */}
      <div
        className="animate-backdrop-in fixed inset-0 bg-ink/50 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Konten Modal */}
      <div className="animate-modal-in relative z-10 w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-line bg-surface shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup"
          className="sticky sm:absolute right-3 top-3 sm:right-4 sm:top-4 float-right sm:float-none z-20 m-3 sm:m-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-sm hover:border-brand hover:text-brand transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid sm:grid-cols-12 sm:items-start clear-both">
          {/* Gambar */}
          <div className="p-4 pb-0 pt-0 sm:p-6 sm:col-span-5">
            <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full max-h-[300px] sm:max-h-[400px] overflow-hidden rounded-2xl bg-canvas">
              <SafeImage
                src={listing.imageUrl}
                alt={listing.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Info & CTA */}
          <div className="flex flex-col p-5 pt-4 sm:p-6 sm:pl-0 sm:pr-10 sm:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <Link
                href={`/categories/${listing.category.slug}`}
                onClick={onClose}
                className="rounded-full bg-brand-soft px-2.5 py-1 text-brand-dark border border-brand-border hover:bg-brand hover:text-white transition-colors"
              >
                {listing.category.sidebarLabel}
              </Link>
              <span className="text-muted">{typeLabel}</span>
              {listing.isDeal && (
                <span className="text-brand">{listing.dealLabel || "Promo"}</span>
              )}
              {!listing.isDeal && listing.isFeatured && (
                <span className="text-brand">Sulung Picks</span>
              )}
            </div>

            <h2
              id={`modal-title-${listing.id}`}
              className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-ink sm:text-2xl"
            >
              {listing.title}
            </h2>

            {displayPrice && (
              <p className="mt-2 text-lg font-extrabold tabular-nums text-ink">
                {displayPrice}
              </p>
            )}

            <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink/85">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-line space-y-2.5">
              <a
                href={`/go/${listing.slug}?source=modal`}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm hover:bg-brand-dark transition-colors"
              >
                {ctaLabel}
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <SaveButton
                  listingId={listing.id}
                  initialSaved={isSaved}
                  variant="button"
                  className="h-10 w-full text-xs"
                />
                <ShareButton
                  title={listing.title}
                  url={`/listings/${listing.slug}`}
                  className="h-10 w-full text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-muted">
                <span>
                  {listing.destinationType === "AFFILIATE"
                    ? "Tautan affiliate tanpa biaya tambahan."
                    : ""}
                </span>
                <Link
                  href={`/listings/${listing.slug}`}
                  onClick={onClose}
                  className="font-semibold text-ink/80 hover:text-brand transition-colors whitespace-nowrap"
                >
                  Halaman penuh
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
