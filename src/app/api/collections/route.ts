import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, mapCollection } from "@/lib/db";
import { listCollections } from "@/lib/queries";
import type { CollectionType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rawType = new URL(request.url).searchParams.get("type");
  const type =
    rawType === "photo" || rawType === "media" || rawType === "bookmark"
      ? (rawType as CollectionType)
      : undefined;
  const items = await listCollections(type);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    const type = String(body.type ?? "bookmark");
    if (!title) return NextResponse.json({ error: "标题不能为空" }, { status: 400 });
    if (!["photo", "media", "bookmark"].includes(type)) {
      return NextResponse.json({ error: "不支持的收藏类型" }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO collections (type, title, subtitle, description, image_url, link_url, category, rating, status, meta_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        type,
        title,
        String(body.subtitle ?? "").trim(),
        String(body.description ?? "").trim(),
        String(body.imageUrl ?? "").trim(),
        String(body.linkUrl ?? "").trim(),
        String(body.category ?? "精选").trim(),
        Math.min(5, Math.max(1, Number(body.rating) || 5)),
        String(body.status ?? "推荐").trim(),
        JSON.stringify(typeof body.meta === "object" && body.meta ? body.meta : {}),
        now,
        now,
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM collections WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });
    return NextResponse.json(
      { ok: true, item: mapCollection(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "添加收藏失败", detail: err instanceof Error ? err.message : String(err) },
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
    if (!id) return NextResponse.json({ error: "缺少 ID" }, { status: 400 });

    const db = await getDb();
    const existing = await db.execute({
      sql: "SELECT * FROM collections WHERE id = ?",
      args: [id],
    });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "记录不存在" }, { status: 404 });
    }
    const cur = mapCollection(existing.rows[0] as Record<string, unknown>);
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE collections SET
        type = ?, title = ?, subtitle = ?, description = ?, image_url = ?, link_url = ?,
        category = ?, rating = ?, status = ?, meta_json = ?, updated_at = ?
      WHERE id = ?`,
      args: [
        body.type !== undefined ? String(body.type) : cur.type,
        body.title !== undefined ? String(body.title).trim() : cur.title,
        body.subtitle !== undefined ? String(body.subtitle).trim() : cur.subtitle,
        body.description !== undefined ? String(body.description).trim() : cur.description,
        body.imageUrl !== undefined ? String(body.imageUrl).trim() : cur.imageUrl,
        body.linkUrl !== undefined ? String(body.linkUrl).trim() : cur.linkUrl,
        body.category !== undefined ? String(body.category).trim() : cur.category,
        body.rating !== undefined ? Math.min(5, Math.max(1, Number(body.rating) || 5)) : cur.rating,
        body.status !== undefined ? String(body.status).trim() : cur.status,
        JSON.stringify(typeof body.meta === "object" && body.meta ? body.meta : cur.meta),
        now,
        id,
      ],
    });

    const updated = await db.execute({
      sql: "SELECT * FROM collections WHERE id = ?",
      args: [id],
    });
    return NextResponse.json({
      ok: true,
      item: mapCollection(updated.rows[0] as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "更新收藏失败", detail: err instanceof Error ? err.message : String(err) },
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
  await db.execute({ sql: "DELETE FROM collections WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
