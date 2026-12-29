import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

/**
 * Filter listing yang sah tampil ke publik:
 * - status PUBLISHED (dengan publishedAt null atau <= sekarang)
 * - ATAU status SCHEDULED yang sudah melewati waktu jadwal (publishedAt <= sekarang)
 */
export function liveListingWhere() {
  const now = new Date();
  return {
    category: { isActive: true },
    OR: [
      { status: "PUBLISHED", publishedAt: null },
      { status: "PUBLISHED", publishedAt: { lte: now } },
      { status: "SCHEDULED", publishedAt: { lte: now } },
    ],
  };
}

export const getActiveCategories = unstable_cache(
  async () => {
    const now = new Date();
    return prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: {
            listings: {
              where: {
                OR: [
                  { status: "PUBLISHED", publishedAt: null },
                  { status: "PUBLISHED", publishedAt: { lte: now } },
                  { status: "SCHEDULED", publishedAt: { lte: now } },
                ],
              },
            },
          },
        },
      },
    });
  },
  ["active-categories"],
  { revalidate: 60 }
);

export const getUpcomingCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      where: { isActive: false },
      orderBy: { sortOrder: "asc" },
    });
  },
  ["upcoming-categories"],
  { revalidate: 60 }
);

export const getFeaturedListings = unstable_cache(
  async (limit = 8) => {
    return prisma.listing.findMany({
      where: {
        ...liveListingWhere(),
        isFeatured: true,
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        category: true,
        brand: true,
      },
    });
  },
  ["featured-listings"],
  { revalidate: 60 }
);

export const getLatestListings = unstable_cache(
  async (limit = 16) => {
    return prisma.listing.findMany({
      where: liveListingWhere(),
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        category: true,
        brand: true,
      },
    });
  },
  ["latest-listings"],
  { revalidate: 60 }
);

export const getDealsListings = unstable_cache(
  async (limit = 32) => {
    const now = new Date();
    return prisma.listing.findMany({
      where: {
        AND: [
          liveListingWhere(),
          { isDeal: true },
          {
            OR: [{ dealExpiry: null }, { dealExpiry: { gte: now } }],
          },
        ],
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: limit,
      include: {
        category: true,
        brand: true,
      },
    });
  },
  ["deals-listings"],
  { revalidate: 60 }
);

export const getPublishedCollections = unstable_cache(
  async (limit = 12) => {
    return prisma.collection.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        _count: { select: { listings: true } },
      },
    });
  },
  ["published-collections"],
  { revalidate: 60 }
);

export const getCollectionBySlug = unstable_cache(
  async (slug: string) => {
    const now = new Date();
    return prisma.collection.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        listings: {
          orderBy: { sortOrder: "asc" },
          where: {
            listing: {
              category: { isActive: true },
              OR: [
                { status: "PUBLISHED", publishedAt: null },
                { status: "PUBLISHED", publishedAt: { lte: now } },
                { status: "SCHEDULED", publishedAt: { lte: now } },
              ],
            },
          },
          include: {
            listing: {
              include: { category: true, brand: true },
            },
          },
        },
      },
    });
  },
  ["collection-by-slug"],
  { revalidate: 60 }
);

export async function getUserSavedIds(userId: string | undefined): Promise<string[]> {
  if (!userId) return [];
  const rows = await prisma.savedListing.findMany({
    where: { userId },
    select: { listingId: true },
  });
  return rows.map((r) => r.listingId);
}

export async function getUserSavedListings(userId: string) {
  const rows = await prisma.savedListing.findMany({
    where: {
      userId,
      listing: liveListingWhere(),
    },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        include: { category: true, brand: true },
      },
    },
  });
  return rows.map((r) => r.listing);
}

export async function getPersonalizedListings(userId: string, limit = 4) {
  const saved = await prisma.savedListing.findMany({
    where: { userId },
    select: {
      listingId: true,
      listing: { select: { categoryId: true } },
    },
  });

  if (saved.length === 0) return [];

  const savedIds = saved.map((s) => s.listingId);
  const categoryIds = Array.from(new Set(saved.map((s) => s.listing.categoryId)));

  return prisma.listing.findMany({
    where: {
      AND: [
        liveListingWhere(),
        { id: { notIn: savedIds } },
        { categoryId: { in: categoryIds } },
      ],
    },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    take: limit,
    include: {
      category: true,
      brand: true,
    },
  });
}

/**
 * Helper agregasi DB-level (groupBy) agar tidak menarik ribuan baris analyticsEvents ke RAM.
 */
export async function getListingEventCounts(
  listingIds: string[],
  since?: Date
): Promise<Map<string, { views: number; clicks: number }>> {
  const map = new Map<string, { views: number; clicks: number }>();
  if (listingIds.length === 0) return map;

  const grouped = await prisma.analyticsEvent.groupBy({
    by: ["listingId", "eventType"],
    where: {
      listingId: { in: listingIds },
      ...(since ? { createdAt: { gte: since } } : {}),
    },
    _count: { _all: true },
  });

  for (const row of grouped) {
    const entry = map.get(row.listingId) ?? { views: 0, clicks: 0 };
    if (row.eventType === "VIEW") entry.views = row._count._all;
    else if (row.eventType === "CLICK") entry.clicks = row._count._all;
    map.set(row.listingId, entry);
  }
  return map;
}

export interface SearchListingsParams {
  q?: string;
  category?: string;
  type?: string;
  featured?: boolean;
  deal?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

async function runSearchPublishedListings(params: SearchListingsParams) {
  const q = params.q?.trim().slice(0, 100) ?? "";
  const categorySlug = params.category?.trim();
  const type = params.type?.trim().toUpperCase();
  const pageSize = Math.min(Math.max(params.pageSize ?? 16, 4), 48);
  const page = Math.max(params.page ?? 1, 1);

  const validTypes = new Set(["PRODUCT", "PLACE", "SERVICE", "EXPERIENCE", "CONTENT"]);

  const where = {
    AND: [
      liveListingWhere(),
      ...(categorySlug ? [{ category: { slug: categorySlug } }] : []),
      ...(type && validTypes.has(type) ? [{ type }] : []),
      ...(params.featured ? [{ isFeatured: true }] : []),
      ...(params.deal ? [{ isDeal: true }] : []),
      ...(q
        ? [
            {
              OR: [
                { title: { contains: q, mode: "insensitive" as const } },
                { excerpt: { contains: q, mode: "insensitive" as const } },
                { description: { contains: q, mode: "insensitive" as const } },
              ],
            },
          ]
        : []),
    ],
  };

  const isMetricSort = params.sort === "views" || params.sort === "clicks";

  const [total, rawListings] = await Promise.all([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      // Jika sort berdasarkan views/clicks, ambil kandidat dulu lalu sort via groupBy
      skip: isMetricSort ? 0 : (page - 1) * pageSize,
      take: isMetricSort ? 200 : pageSize,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
      include: {
        category: true,
        brand: true,
      },
    }),
  ]);

  const counts = isMetricSort
    ? await getListingEventCounts(rawListings.map((l) => l.id))
    : new Map<string, { views: number; clicks: number }>();

  let enriched = rawListings.map((l) => {
    const stat = counts.get(l.id) ?? { views: 0, clicks: 0 };
    return { ...l, views: stat.views, clicks: stat.clicks };
  });

  if (params.sort === "views") {
    enriched.sort((a, b) => b.views - a.views);
    enriched = enriched.slice((page - 1) * pageSize, page * pageSize);
  } else if (params.sort === "clicks") {
    enriched.sort((a, b) => b.clicks - a.clicks);
    enriched = enriched.slice((page - 1) * pageSize, page * pageSize);
  }

  return {
    items: enriched,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

const cachedBrowseListings = unstable_cache(
  async (params: SearchListingsParams) => runSearchPublishedListings(params),
  ["browse-listings"],
  { revalidate: 60 }
);

export async function searchPublishedListings(params: SearchListingsParams) {
  const q = params.q?.trim() ?? "";
  if (q.length > 0) {
    return runSearchPublishedListings(params);
  }
  return cachedBrowseListings(params);
}

export const getListingBySlug = unstable_cache(
  async (slug: string) => {
    return prisma.listing.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
      },
    });
  },
  ["listing-by-slug"],
  { revalidate: 60 }
);

export const getRelatedListings = unstable_cache(
  async (listingId: string, categoryId: string, limit = 4) => {
    return prisma.listing.findMany({
      where: {
        AND: [
          liveListingWhere(),
          { id: { not: listingId } },
          { categoryId },
        ],
      },
      take: limit,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      include: {
        category: true,
        brand: true,
      },
    });
  },
  ["related-listings"],
  { revalidate: 60 }
);

export async function getAnalyticsSummary(days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    totalPublished,
    totalDraft,
    totalScheduled,
    totalActiveCategories,
    pendingSubmissions,
    listingGroups,
    sourceGroups,
    campaignGroups,
    listings,
    categories,
    searchLogs,
    recentTrendEvents,
  ] = await Promise.all([
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.listing.count({ where: { status: "DRAFT" } }),
    prisma.listing.count({ where: { status: "SCHEDULED" } }),
    prisma.category.count({ where: { isActive: true } }),
    prisma.submission.count({ where: { status: "PENDING" } }),
    prisma.analyticsEvent.groupBy({
      by: ["listingId", "eventType"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["source", "eventType"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["campaign", "eventType"],
      where: { createdAt: { gte: since }, campaign: { not: null } },
      _count: { _all: true },
    }),
    prisma.listing.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true, brand: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.searchLog.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.analyticsEvent.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - Math.min(days, 14) * 24 * 60 * 60 * 1000),
        },
      },
      select: { eventType: true, createdAt: true },
    }),
  ]);

  let totalViews = 0;
  let totalClicks = 0;
  const perListing = new Map<string, { views: number; clicks: number }>();

  for (const row of listingGroups) {
    const entry = perListing.get(row.listingId) ?? { views: 0, clicks: 0 };
    if (row.eventType === "VIEW") {
      entry.views = row._count._all;
      totalViews += row._count._all;
    } else if (row.eventType === "CLICK") {
      entry.clicks = row._count._all;
      totalClicks += row._count._all;
    }
    perListing.set(row.listingId, entry);
  }

  const perSource = new Map<string, { views: number; clicks: number }>();
  for (const row of sourceGroups) {
    const key = row.source || "direct";
    const entry = perSource.get(key) ?? { views: 0, clicks: 0 };
    if (row.eventType === "VIEW") entry.views = row._count._all;
    else if (row.eventType === "CLICK") entry.clicks = row._count._all;
    perSource.set(key, entry);
  }

  const perCampaign = new Map<string, { views: number; clicks: number }>();
  for (const row of campaignGroups) {
    if (!row.campaign) continue;
    const entry = perCampaign.get(row.campaign) ?? { views: 0, clicks: 0 };
    if (row.eventType === "VIEW") entry.views = row._count._all;
    else if (row.eventType === "CLICK") entry.clicks = row._count._all;
    perCampaign.set(row.campaign, entry);
  }

  const listingStats = listings
    .map((l) => {
      const s = perListing.get(l.id) ?? { views: 0, clicks: 0 };
      return {
        id: l.id,
        slug: l.slug,
        title: l.title,
        status: l.status,
        type: l.type,
        destinationType: l.destinationType,
        affiliateTag: l.affiliateTag,
        categoryName: l.category.name,
        categoryId: l.categoryId,
        brandName: l.brand?.name ?? "-",
        views: s.views,
        clicks: s.clicks,
        ctr: s.views > 0 ? (s.clicks / s.views) * 100 : 0,
      };
    })
    .sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  const categoryStats = categories.map((cat) => {
    const catListings = listingStats.filter((l) => l.categoryId === cat.id);
    const views = catListings.reduce((sum, l) => sum + l.views, 0);
    const clicks = catListings.reduce((sum, l) => sum + l.clicks, 0);
    return {
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      sidebarLabel: cat.sidebarLabel,
      isActive: cat.isActive,
      accentColor: cat.accentColor,
      listingCount: catListings.length,
      views,
      clicks,
      ctr: views > 0 ? (clicks / views) * 100 : 0,
    };
  });

  const searchMap = new Map<string, { query: string; count: number; avgResults: number }>();
  for (const log of searchLogs) {
    const key = log.query.trim().toLowerCase();
    if (!key) continue;
    const prev = searchMap.get(key) ?? { query: key, count: 0, avgResults: 0 };
    const totalRes = prev.avgResults * prev.count + log.resultsCount;
    prev.count += 1;
    prev.avgResults = totalRes / prev.count;
    searchMap.set(key, prev);
  }
  const topSearches = Array.from(searchMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const sourceStats = Array.from(perSource.entries())
    .map(([source, val]) => ({
      source,
      views: val.views,
      clicks: val.clicks,
      ctr: val.views > 0 ? (val.clicks / val.views) * 100 : 0,
    }))
    .sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  const campaignStats = Array.from(perCampaign.entries())
    .map(([campaign, val]) => ({
      campaign,
      views: val.views,
      clicks: val.clicks,
      ctr: val.views > 0 ? (val.clicks / val.views) * 100 : 0,
    }))
    .sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  // Tren harian (maks 14 hari terakhir untuk grafik)
  const trendDays = Math.min(days, 14);
  const dailyMap = new Map<string, { date: string; label: string; views: number; clicks: number }>();
  for (let i = trendDays - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(d);
    dailyMap.set(key, { date: key, label, views: 0, clicks: 0 });
  }
  for (const ev of recentTrendEvents) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (!bucket) continue;
    if (ev.eventType === "VIEW") bucket.views += 1;
    else if (ev.eventType === "CLICK") bucket.clicks += 1;
  }
  const dailyTrend = Array.from(dailyMap.values());

  return {
    days,
    totalPublished,
    totalDraft,
    totalScheduled,
    totalActiveCategories,
    pendingSubmissions,
    totalViews,
    totalClicks,
    ctr: totalViews > 0 ? (totalClicks / totalViews) * 100 : 0,
    listingStats,
    categoryStats,
    topSearches,
    sourceStats,
    campaignStats,
    dailyTrend,
  };
}
