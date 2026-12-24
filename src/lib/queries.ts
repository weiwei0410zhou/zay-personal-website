import {
  getDb,
  mapCollection,
  mapGuestbook,
  mapMoment,
  mapPost,
  mapProject,
  mapResearch,
  mapSiteSettings,
} from "./db";
import { getVisitAnalyticsSummary } from "./analytics";
import type {
  CollectionItem,
  CollectionType,
  GuestbookItem,
  MomentItem,
  PostItem,
  ProjectItem,
  ResearchItem,
  SiteOverviewData,
  SiteSettings,
} from "./types";

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await getDb();
  const res = await db.execute("SELECT * FROM site_settings WHERE id = 1");
  return mapSiteSettings(res.rows[0] as Record<string, unknown>);
}

export async function listPosts(options?: {
  includeDrafts?: boolean;
  category?: string;
  tag?: string;
  query?: string;
}): Promise<PostItem[]> {
  const db = await getDb();
  const res = await db.execute(
    options?.includeDrafts
      ? "SELECT * FROM posts ORDER BY pinned DESC, created_at DESC"
      : "SELECT * FROM posts WHERE published = 1 ORDER BY pinned DESC, created_at DESC"
  );
  let items = res.rows.map((r) => mapPost(r as Record<string, unknown>));

  if (options?.category && options.category !== "全部") {
    items = items.filter((p) => p.category === options.category);
  }
  if (options?.tag) {
    items = items.filter((p) => p.tags.includes(options.tag!));
  }
  if (options?.query) {
    const q = options.query.toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }
  return items;
}

export async function getPostBySlug(slug: string, includeDrafts = false): Promise<PostItem | null> {
  const db = await getDb();
  const res = await db.execute({
    sql: includeDrafts
      ? "SELECT * FROM posts WHERE slug = ? LIMIT 1"
      : "SELECT * FROM posts WHERE slug = ? AND published = 1 LIMIT 1",
    args: [slug],
  });
  if (res.rows.length === 0) return null;
  return mapPost(res.rows[0] as Record<string, unknown>);
}

export async function listResearch(): Promise<ResearchItem[]> {
  const db = await getDb();
  const res = await db.execute(
    "SELECT * FROM research_items ORDER BY pinned DESC, year DESC, created_at DESC"
  );
  return res.rows.map((r) => mapResearch(r as Record<string, unknown>));
}

export async function listProjects(): Promise<ProjectItem[]> {
  const db = await getDb();
  const res = await db.execute(
    "SELECT * FROM projects ORDER BY pinned DESC, created_at DESC"
  );
  return res.rows.map((r) => mapProject(r as Record<string, unknown>));
}

export async function listMoments(): Promise<MomentItem[]> {
  const db = await getDb();
  const res = await db.execute(
    "SELECT * FROM moments ORDER BY pinned DESC, created_at DESC"
  );
  return res.rows.map((r) => mapMoment(r as Record<string, unknown>));
}

export async function listCollections(type?: CollectionType): Promise<CollectionItem[]> {
  const db = await getDb();
  const res = type
    ? await db.execute({
        sql: "SELECT * FROM collections WHERE type = ? ORDER BY created_at DESC",
        args: [type],
      })
    : await db.execute("SELECT * FROM collections ORDER BY created_at DESC");
  return res.rows.map((r) => mapCollection(r as Record<string, unknown>));
}

export async function listGuestbook(): Promise<GuestbookItem[]> {
  const db = await getDb();
  const res = await db.execute("SELECT * FROM guestbook ORDER BY created_at DESC LIMIT 100");
  return res.rows.map((r) => mapGuestbook(r as Record<string, unknown>));
}

export async function getTotalVisits(): Promise<number> {
  const db = await getDb();
  const res = await db.execute(
    "SELECT metric_value FROM site_analytics WHERE metric_key = 'total_visits'"
  );
  return Number(res.rows[0]?.metric_value ?? 1);
}

export async function getSiteOverview(): Promise<SiteOverviewData> {
  const [settings, posts, research, projects, moments, collections, guestbook, analytics] =
    await Promise.all([
      getSiteSettings(),
      listPosts({ includeDrafts: false }),
      listResearch(),
      listProjects(),
      listMoments(),
      listCollections(),
      listGuestbook(),
      getVisitAnalyticsSummary(),
    ]);

  const patents = research.filter(
    (r) => r.status === "Award" || r.venue.includes("专利") || r.tags.some((t) => t.includes("专利"))
  ).length;
  const papers = Math.max(0, research.length - patents);
  const firstAuthorPapers = research.filter(
    (r) => r.authors.includes("第一作者") || r.tags.some((t) => t.includes("第一作者"))
  ).length;

  return {
    settings,
    stats: {
      posts: posts.length,
      research: research.length,
      papers,
      patents,
      firstAuthorPapers,
      projects: projects.length,
      moments: moments.length,
      collections: collections.length,
      guestbook: guestbook.length,
      visits: analytics.totalViews,
      dailyVisitors: analytics.dailyVisitors,
      monthlyVisitors: analytics.monthlyVisitors,
      totalVisitors: analytics.totalVisitors,
    },
    featuredPosts: posts.slice(0, 3),
    featuredResearch: research.slice(0, 4),
    featuredProjects: projects.slice(0, 3),
    recentMoments: moments.slice(0, 3),
    recentPhotos: collections.filter((c) => c.type === "photo").slice(0, 4),
  };
}
