import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { getActiveCategories, getPublishedCollections } from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export default async function CuratedPage() {
  const [categories, collections, user] = await Promise.all([
    getActiveCategories(),
    getPublishedCollections(24),
    getUserSession(),
  ]);

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-10">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Koleksi Kurasi
          </h1>
          <p className="font-serif italic text-lg text-muted">
            Daftar pilihan dan panduan tematik dari Persulungan
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {collections.map((col) => (
            <Link
              key={col.id}
              href={`/curated/${col.slug}`}
              className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all hover:-translate-y-0.5 hover:border-brand-border hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-canvas">
                {col.coverImage && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={col.coverImage}
                    alt={col.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-6 space-y-2">
                <p className="text-xs font-semibold text-brand">
                  {col._count.listings} item
                </p>
                <h2 className="text-xl font-extrabold tracking-tight text-ink group-hover:text-brand-dark transition-colors">
                  {col.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {col.description}
                </p>
                <span className="inline-flex items-center gap-1.5 pt-2 text-xs font-bold text-brand">
                  Buka koleksi
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
