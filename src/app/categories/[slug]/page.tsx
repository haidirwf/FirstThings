import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { FilterBar } from "@/components/filter-bar";
import { ListingCard } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { prisma } from "@/lib/prisma";
import {
  getActiveCategories,
  getUserSavedIds,
  searchPublishedListings,
} from "@/lib/queries";
import { getUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    q?: string;
    type?: string;
    featured?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category || !category.isActive) return {};
  return {
    title: `${category.sidebarLabel} (${category.name})`,
    description: category.description,
    openGraph: {
      title: `${category.sidebarLabel} | FIRST THINGS.`,
      description: category.description,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const pageNum = Math.max(1, Number(sp.page ?? "1") || 1);

  const user = await getUserSession();

  const [categories, savedIds, currentCategory] = await Promise.all([
    getActiveCategories(),
    getUserSavedIds(user?.uid),
    prisma.category.findUnique({ where: { slug } }),
  ]);

  if (!currentCategory || !currentCategory.isActive) {
    notFound();
  }

  const savedSet = new Set(savedIds);
  const result = await searchPublishedListings({
    category: currentCategory.slug,
    q: typeof sp.q === "string" ? sp.q : undefined,
    type: typeof sp.type === "string" ? sp.type : undefined,
    featured: sp.featured === "true",
    sort: typeof sp.sort === "string" ? sp.sort : undefined,
    page: pageNum,
    pageSize: 16,
  });

  return (
    <SiteShell categories={categories} user={user}>
      <div className="space-y-8">
        <section className="mx-auto max-w-2xl text-center space-y-2">
          <p className="text-xs font-semibold text-brand">
            {currentCategory.name}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {currentCategory.sidebarLabel}
          </h1>
          <p className="font-serif italic text-lg text-muted">
            {currentCategory.description}
          </p>
        </section>

        <Suspense fallback={<div className="h-16 rounded-2xl bg-canvas animate-pulse" />}>
          <FilterBar categories={categories} hideCategorySelect />
        </Suspense>

        {result.items.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
              {result.items.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isSaved={savedSet.has(listing.id)}
                />
              ))}
            </div>
            <Pagination
              basePath={`/categories/${currentCategory.slug}`}
              page={result.page}
              totalPages={result.totalPages}
              searchParams={sp}
            />
          </>
        ) : (
          <div className="rounded-3xl border border-line bg-canvas p-14 text-center space-y-2">
            <p className="text-base font-bold text-ink">
              Belum ada item di kategori ini untuk filter tersebut
            </p>
            <p className="text-sm text-muted">
              Coba hapus sebagian filter.
            </p>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
