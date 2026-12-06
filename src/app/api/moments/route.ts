import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, mapMoment } from "@/lib/db";
import { listMoments } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listMoments();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const content = String(body.content ?? "").trim();
    if (!content) return NextResponse.json({ error: "动态内容不能为空" }, { status: 400 });

    const db = await getDb();
    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO moments (content, images_json, mood, location, tags_json, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        content,
        JSON.stringify(Array.isArray(body.images) ? body.images.filter(Boolean) : []),
        String(body.mood ?? "灵感").trim(),
        String(body.location ?? "").trim(),
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : []),
        body.pinned ? 1 : 0,
        now,
        now,
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM moments WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });
    return NextResponse.json(
      { ok: true, item: mapMoment(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "发布动态失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: "缺少动态 ID" }, { status: 400 });

    const db = await getDb();
    const existing = await db.execute({ sql: "SELECT * FROM moments WHERE id = ?", args: [id] });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "动态不存在" }, { status: 404 });
    }
    const cur = mapMoment(existing.rows[0] as Record<string, unknown>);
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE moments SET content = ?, images_json = ?, mood = ?, location = ?, tags_json = ?, pinned = ?, updated_at = ?
            WHERE id = ?`,
      args: [
        body.content !== undefined ? String(body.content).trim() : cur.content,
        JSON.stringify(Array.isArray(body.images) ? body.images.filter(Boolean) : cur.images),
        body.mood !== undefined ? String(body.mood).trim() : cur.mood,
        body.location !== undefined ? String(body.location).trim() : cur.location,
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : cur.tags),
        body.pinned !== undefined ? (body.pinned ? 1 : 0) : cur.pinned ? 1 : 0,
        now,
        id,
      ],
    });

    const updated = await db.execute({ sql: "SELECT * FROM moments WHERE id = ?", args: [id] });
    return NextResponse.json({
      ok: true,
      item: mapMoment(updated.rows[0] as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "更新动态失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "缺少 ID" }, { status: 400 });
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM moments WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
