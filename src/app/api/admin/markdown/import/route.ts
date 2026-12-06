import matter from "gray-matter";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, slugify } from "@/lib/db";

export const dynamic = "force-dynamic";

interface ImportFilePayload {
  filename: string;
  raw: string;
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const contentType = request.headers.get("content-type") || "";
    const files: ImportFilePayload[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const entries = formData.getAll("files");
      for (const entry of entries) {
        if (entry instanceof File) {
          files.push({ filename: entry.name, raw: await entry.text() });
        }
      }
    } else {
      const body = (await request.json()) as { files?: ImportFilePayload[] };
      if (Array.isArray(body.files)) {
        files.push(...body.files);
      }
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "请至少提供一个 Markdown (.md) 文件" }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const results: Array<{ slug: string; title: string; action: "created" | "updated" }> = [];

    for (const file of files) {
      const parsed = matter(file.raw);
      const fm = parsed.data as Record<string, unknown>;
      const baseName = file.filename.replace(/\.md$/i, "");
      const title = String(fm.title || baseName || "未命名文章").trim();
      const slug = slugify(String(fm.slug || baseName || title));
      const summary =
        String(fm.summary || fm.description || "").trim() ||
        parsed.content.replace(/[#>*`\n]/g, " ").trim().slice(0, 120);
      const category = String(fm.category || "随笔笔记").trim();
      const tags = Array.isArray(fm.tags)
        ? fm.tags.map((t) => String(t).trim()).filter(Boolean)
        : typeof fm.tags === "string"
        ? fm.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
      const coverUrl = String(fm.coverUrl || fm.cover || "").trim();
      const pinned = fm.pinned ? 1 : 0;
      const published = fm.published === false ? 0 : 1;

      const existing = await db.execute({ sql: "SELECT id FROM posts WHERE slug = ?", args: [slug] });
      if (existing.rows.length > 0) {
        await db.execute({
          sql: `UPDATE posts SET title = ?, summary = ?, content = ?, category = ?, tags_json = ?, cover_url = ?, pinned = ?, published = ?, updated_at = ?
                WHERE slug = ?`,
          args: [
            title,
            summary,
            parsed.content.trim(),
            category,
            JSON.stringify(tags),
            coverUrl,
            pinned,
            published,
            now,
            slug,
          ],
        });
        results.push({ slug, title, action: "updated" });
      } else {
        await db.execute({
          sql: `INSERT INTO posts (slug, title, summary, content, category, tags_json, cover_url, pinned, published, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            slug,
            title,
            summary,
            parsed.content.trim(),
            category,
            JSON.stringify(tags),
            coverUrl,
            pinned,
            published,
            now,
            now,
          ],
        });
        results.push({ slug, title, action: "created" });
      }
    }

    return NextResponse.json({
      ok: true,
      count: results.length,
      results,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "导入 Markdown 失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
