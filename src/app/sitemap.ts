import type { MetadataRoute } from "next";
import { listPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://zay-personal-website.netlify.app").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/research`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/posts`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/moments`, lastModified: now, changeFrequency: "daily", priority: 0.75 },
    { url: `${SITE_URL}/collections`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/guestbook`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  try {
    const posts = await listPosts({ includeDrafts: false });
    const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${SITE_URL}/posts/${encodeURIComponent(p.slug)}`,
      lastModified: new Date(p.updatedAt || p.createdAt || now),
      changeFrequency: "monthly",
      priority: 0.8,
    }));
    return [...staticRoutes, ...postRoutes];
  } catch {
    return staticRoutes;
  }
}
