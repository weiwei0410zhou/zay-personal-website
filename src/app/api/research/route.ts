import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, mapResearch } from "@/lib/db";
import { listResearch } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listResearch();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "论文/成果标题不能为空" }, { status: 400 });
    }

    const db = await getDb();
    const dup = await db.execute({
      sql: "SELECT id FROM research_items WHERE title = ? LIMIT 1",
      args: [title],
    });
    if (dup.rows.length > 0) {
      return NextResponse.json({ error: "已存在相同标题的科研成果，请直接编辑原条目" }, { status: 409 });
    }
    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO research_items (title, authors, venue, year, status, abstract, highlight, tags_json, teaser_url, pdf_url, code_url, project_url, bibtex, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        title,
        String(body.authors ?? "").trim(),
        String(body.venue ?? "").trim(),
        Number(body.year) || new Date().getFullYear(),
        String(body.status ?? "Published"),
        String(body.abstract ?? "").trim(),
        String(body.highlight ?? "").trim(),
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : []),
        String(body.teaserUrl ?? "").trim(),
        String(body.pdfUrl ?? "").trim(),
        String(body.codeUrl ?? "").trim(),
        String(body.projectUrl ?? "").trim(),
        String(body.bibtex ?? "").trim(),
        body.pinned ? 1 : 0,
        now,
        now,
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM research_items WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });
    return NextResponse.json(
      { ok: true, item: mapResearch(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "创建科研成果失败", detail: err instanceof Error ? err.message : String(err) },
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
    if (!id) return NextResponse.json({ error: "缺少成果 ID" }, { status: 400 });

    const db = await getDb();
    const existing = await db.execute({
      sql: "SELECT * FROM research_items WHERE id = ?",
      args: [id],
    });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "科研成果不存在" }, { status: 404 });
    }
    const cur = mapResearch(existing.rows[0] as Record<string, unknown>);
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE research_items SET
        title = ?, authors = ?, venue = ?, year = ?, status = ?, abstract = ?, highlight = ?,
        tags_json = ?, teaser_url = ?, pdf_url = ?, code_url = ?, project_url = ?, bibtex = ?, pinned = ?, updated_at = ?
      WHERE id = ?`,
      args: [
        body.title !== undefined ? String(body.title).trim() : cur.title,
        body.authors !== undefined ? String(body.authors).trim() : cur.authors,
        body.venue !== undefined ? String(body.venue).trim() : cur.venue,
        body.year !== undefined ? Number(body.year) : cur.year,
        body.status !== undefined ? String(body.status) : cur.status,
        body.abstract !== undefined ? String(body.abstract).trim() : cur.abstract,
        body.highlight !== undefined ? String(body.highlight).trim() : cur.highlight,
        JSON.stringify(Array.isArray(body.tags) ? body.tags.filter(Boolean) : cur.tags),
        body.teaserUrl !== undefined ? String(body.teaserUrl).trim() : cur.teaserUrl,
        body.pdfUrl !== undefined ? String(body.pdfUrl).trim() : cur.pdfUrl,
        body.codeUrl !== undefined ? String(body.codeUrl).trim() : cur.codeUrl,
        body.projectUrl !== undefined ? String(body.projectUrl).trim() : cur.projectUrl,
        body.bibtex !== undefined ? String(body.bibtex).trim() : cur.bibtex,
        body.pinned !== undefined ? (body.pinned ? 1 : 0) : cur.pinned ? 1 : 0,
        now,
        id,
      ],
    });

    const updated = await db.execute({
      sql: "SELECT * FROM research_items WHERE id = ?",
      args: [id],
    });
    return NextResponse.json({
      ok: true,
      item: mapResearch(updated.rows[0] as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "更新科研成果失败", detail: err instanceof Error ? err.message : String(err) },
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
  await db.execute({ sql: "DELETE FROM research_items WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
