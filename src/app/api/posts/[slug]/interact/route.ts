import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const decoded = decodeURIComponent(slug);
    const body = (await request.json().catch(() => ({}))) as { action?: "view" | "like" };
    const action = body.action === "like" ? "like" : "view";

    const db = await getDb();
    if (action === "like") {
      await db.execute({
        sql: "UPDATE posts SET likes = likes + 1 WHERE slug = ?",
        args: [decoded],
      });
    } else {
      await db.execute({
        sql: "UPDATE posts SET views = views + 1 WHERE slug = ?",
        args: [decoded],
      });
    }

    const res = await db.execute({
      sql: "SELECT views, likes FROM posts WHERE slug = ? LIMIT 1",
      args: [decoded],
    });
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      views: Number(res.rows[0].views ?? 0),
      likes: Number(res.rows[0].likes ?? 0),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "互动记录失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
