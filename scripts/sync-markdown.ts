import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getDb, slugify } from "../src/lib/db";

// 本地 Markdown 文件夹一键同步入库脚本：npm run sync:md
async function main() {
  const mdDir = path.resolve(process.cwd(), "data", "markdown");
  if (!fs.existsSync(mdDir)) {
    console.log("未找到 data/markdown 目录，已自动创建。");
    fs.mkdirSync(mdDir, { recursive: true });
    return;
  }

  const files = fs.readdirSync(mdDir).filter((f) => f.toLowerCase().endsWith(".md"));
  if (files.length === 0) {
    console.log("data/markdown 目录下暂无 .md 文件。");
    return;
  }

  const db = await getDb();
  const now = new Date().toISOString();
  let createdCount = 0;
  let updatedCount = 0;

  for (const filename of files) {
    const raw = fs.readFileSync(path.join(mdDir, filename), "utf-8");
    const parsed = matter(raw);
    const fm = parsed.data as Record<string, unknown>;
    const baseName = filename.replace(/\.md$/i, "");
    const title = String(fm.title || baseName).trim();
    const slug = slugify(String(fm.slug || baseName || title));
    const summary =
      String(fm.summary || fm.description || "").trim() ||
      parsed.content.replace(/[#>*`\n]/g, " ").trim().slice(0, 120);
    const category = String(fm.category || "随笔笔记").trim();
    const tags = Array.isArray(fm.tags)
      ? fm.tags.map((t) => String(t).trim()).filter(Boolean)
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
      updatedCount++;
      console.log(`[更新] ${slug} — ${title}`);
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
      createdCount++;
      console.log(`[新增] ${slug} — ${title}`);
    }
  }

  console.log(`\n同步完成：新增 ${createdCount} 篇，更新 ${updatedCount} 篇。`);
}

main().catch((err) => {
  console.error("同步失败：", err);
  process.exit(1);
});
