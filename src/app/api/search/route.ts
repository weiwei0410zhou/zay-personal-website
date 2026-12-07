import { NextResponse } from "next/server";
import {
  listCollections,
  listMoments,
  listPosts,
  listProjects,
  listResearch,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export interface SearchResultEntry {
  type: "post" | "research" | "project" | "moment" | "collection";
  title: string;
  subtitle: string;
  href: string;
}

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") || "").trim().toLowerCase();
  const [posts, research, projects, moments, collections] = await Promise.all([
    listPosts({ includeDrafts: false }),
    listResearch(),
    listProjects(),
    listMoments(),
    listCollections(),
  ]);

  const results: SearchResultEntry[] = [];

  for (const p of posts) {
    if (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        type: "post",
        title: p.title,
        subtitle: `${p.category} · ${p.createdAt.slice(0, 10)}`,
        href: `/posts/${encodeURIComponent(p.slug)}`,
      });
    }
  }

  for (const r of research) {
    if (
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.venue.toLowerCase().includes(q) ||
      r.highlight.toLowerCase().includes(q) ||
      r.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        type: "research",
        title: r.title,
        subtitle: `${r.venue} · ${r.year} · ${r.status}`,
        href: "/research",
      });
    }
  }

  for (const pr of projects) {
    if (
      !q ||
      pr.title.toLowerCase().includes(q) ||
      pr.tagline.toLowerCase().includes(q) ||
      pr.techStack.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        type: "project",
        title: pr.title,
        subtitle: pr.tagline,
        href: "/projects",
      });
    }
  }

  for (const m of moments) {
    if (!q || m.content.toLowerCase().includes(q) || m.mood.toLowerCase().includes(q)) {
      results.push({
        type: "moment",
        title: m.content.slice(0, 48) + (m.content.length > 48 ? "…" : ""),
        subtitle: `#${m.mood || "动态"} · ${m.createdAt.slice(0, 10)}`,
        href: "/moments",
      });
    }
  }

  for (const c of collections) {
    if (!q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)) {
      results.push({
        type: "collection",
        title: c.title,
        subtitle: `${c.category} · ${c.subtitle}`,
        href: "/collections",
      });
    }
  }

  return NextResponse.json({ results: results.slice(0, 20) });
}
