import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, mapGuestbook } from "@/lib/db";
import { listGuestbook } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listGuestbook();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      nickname?: string;
      website?: string;
      content?: string;
    };
    const nickname = String(body.nickname ?? "").trim().slice(0, 40);
    const website = String(body.website ?? "").trim().slice(0, 160);
    const content = String(body.content ?? "").trim().slice(0, 500);

    if (!nickname || !content) {
      return NextResponse.json({ error: "请填写昵称和留言内容" }, { status: 400 });
    }
    if (website && !/^https?:\/\//i.test(website)) {
      return NextResponse.json({ error: "主页链接请以 http:// 或 https:// 开头" }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO guestbook (nickname, website, content, reply, created_at) VALUES (?, ?, ?, '', ?)`,
      args: [nickname, website, content, now],
    });
    const created = await db.execute({
      sql: "SELECT * FROM guestbook WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });

    return NextResponse.json(
      { ok: true, item: mapGuestbook(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "提交留言失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as { id?: number; reply?: string };
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "缺少留言 ID" }, { status: 400 });

  const db = await getDb();
  await db.execute({
    sql: "UPDATE guestbook SET reply = ? WHERE id = ?",
    args: [String(body.reply ?? "").trim().slice(0, 500), id],
  });
  const updated = await db.execute({ sql: "SELECT * FROM guestbook WHERE id = ?", args: [id] });
  return NextResponse.json({
    ok: true,
    item: mapGuestbook(updated.rows[0] as Record<string, unknown>),
  });
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "缺少留言 ID" }, { status: 400 });

  const db = await getDb();
  await db.execute({ sql: "DELETE FROM guestbook WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
