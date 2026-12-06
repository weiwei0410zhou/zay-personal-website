import { NextResponse } from "next/server";
import { isAuthenticated, requireAdmin } from "@/lib/auth";
import { getDb, mapPost, slugify } from "@/lib/db";
import { listPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeDrafts = searchParams.get("all") === "1" && (await isAuthenticated());
    const category = searchParams.get("category") ?? undefined;
    const tag = searchParams.get("tag") ?? undefined;
    const query = searchParams.get("q") ?? undefined;
    const items = await listPosts({ includeDrafts, category, tag, query });
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: "加载文章失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as {
      title?: string;
      slug?: string;
      summary?: string;
      content?: string;
      category?: string;
      tags?: string[];
      coverUrl?: string;
      pinned?: boolean;
      published?: boolean;
    };

    const title = String(body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "文章标题不能为空" }, { status: 400 });
    }

    const db = await getDb();
    let slug = slugify(body.slug?.trim() || title);
    const dup = await db.execute({ sql: "SELECT id FROM posts WHERE slug = ?", args: [slug] });
    if (dup.rows.length > 0) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO posts (slug, title, summary, content, category, tags_json, cover_url, pinned, published, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        slug,
        title,
        String(body.summary ?? "").trim(),
        String(body.content ?? ""),
        String(body.category ?? "随笔笔记").trim() || "随笔笔记",
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : []),
        String(body.coverUrl ?? "").trim(),
        body.pinned ? 1 : 0,
        body.published === false ? 0 : 1,
        now,
        now,
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM posts WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });

    return NextResponse.json(
      { ok: true, item: mapPost(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "创建文章失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as {
      id?: number;
      title?: string;
      slug?: string;
      summary?: string;
      content?: string;
      category?: string;
      tags?: string[];
      coverUrl?: string;
      pinned?: boolean;
      published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "缺少文章 ID" }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db.execute({ sql: "SELECT * FROM posts WHERE id = ?", args: [id] });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 });
    }

    const cur = mapPost(existing.rows[0] as Record<string, unknown>);
    const nextTitle = body.title !== undefined ? String(body.title).trim() : cur.title;
    const nextSlug = body.slug !== undefined && body.slug.trim() ? slugify(body.slug) : cur.slug;
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE posts SET slug = ?, title = ?, summary = ?, content = ?, category = ?, tags_json = ?, cover_url = ?, pinned = ?, published = ?, updated_at = ?
            WHERE id = ?`,
      args: [
        nextSlug,
        nextTitle,
        body.summary !== undefined ? String(body.summary).trim() : cur.summary,
        body.content !== undefined ? String(body.content) : cur.content,
        body.category !== undefined ? String(body.category).trim() : cur.category,
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : cur.tags),
        body.coverUrl !== undefined ? String(body.coverUrl).trim() : cur.coverUrl,
        body.pinned !== undefined ? (body.pinned ? 1 : 0) : cur.pinned ? 1 : 0,
        body.published !== undefined ? (body.published ? 1 : 0) : cur.published ? 1 : 0,
        now,
        id,
      ],
    });

    const updated = await db.execute({ sql: "SELECT * FROM posts WHERE id = ?", args: [id] });
    return NextResponse.json({
      ok: true,
      item: mapPost(updated.rows[0] as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "更新文章失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "缺少文章 ID" }, { status: 400 });
  }

  const db = await getDb();
  await db.execute({ sql: "DELETE FROM posts WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
