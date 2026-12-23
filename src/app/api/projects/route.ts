import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, mapProject } from "@/lib/db";
import { listProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listProjects();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    if (!title) return NextResponse.json({ error: "项目名称不能为空" }, { status: 400 });

    const db = await getDb();
    const dup = await db.execute({
      sql: "SELECT id FROM projects WHERE title = ? LIMIT 1",
      args: [title],
    });
    if (dup.rows.length > 0) {
      return NextResponse.json({ error: "已存在相同名称的项目，请直接编辑原条目" }, { status: 409 });
    }
    const now = new Date().toISOString();
    const res = await db.execute({
      sql: `INSERT INTO projects (title, tagline, description, tech_stack_json, category, cover_url, demo_url, repo_url, status, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        title,
        String(body.tagline ?? "").trim(),
        String(body.description ?? "").trim(),
        JSON.stringify(Array.isArray(body.techStack) ? body.techStack.filter(Boolean) : []),
        String(body.category ?? "工程项目").trim() || "工程项目",
        String(body.coverUrl ?? "").trim(),
        String(body.demoUrl ?? "").trim(),
        String(body.repoUrl ?? "").trim(),
        String(body.status ?? "持续迭代"),
        body.pinned ? 1 : 0,
        now,
        now,
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM projects WHERE id = ?",
      args: [Number(res.lastInsertRowid)],
    });
    return NextResponse.json(
      { ok: true, item: mapProject(created.rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "创建项目失败", detail: err instanceof Error ? err.message : String(err) },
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
    if (!id) return NextResponse.json({ error: "缺少项目 ID" }, { status: 400 });

    const db = await getDb();
    const existing = await db.execute({ sql: "SELECT * FROM projects WHERE id = ?", args: [id] });
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 });
    }
    const cur = mapProject(existing.rows[0] as Record<string, unknown>);
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE projects SET
        title = ?, tagline = ?, description = ?, tech_stack_json = ?, category = ?,
        cover_url = ?, demo_url = ?, repo_url = ?, status = ?, pinned = ?, updated_at = ?
      WHERE id = ?`,
      args: [
        body.title !== undefined ? String(body.title).trim() : cur.title,
        body.tagline !== undefined ? String(body.tagline).trim() : cur.tagline,
        body.description !== undefined ? String(body.description).trim() : cur.description,
        JSON.stringify(Array.isArray(body.techStack) ? body.techStack.filter(Boolean) : cur.techStack),
        body.category !== undefined ? String(body.category).trim() : cur.category,
        body.coverUrl !== undefined ? String(body.coverUrl).trim() : cur.coverUrl,
        body.demoUrl !== undefined ? String(body.demoUrl).trim() : cur.demoUrl,
        body.repoUrl !== undefined ? String(body.repoUrl).trim() : cur.repoUrl,
        body.status !== undefined ? String(body.status) : cur.status,
        body.pinned !== undefined ? (body.pinned ? 1 : 0) : cur.pinned ? 1 : 0,
        now,
        id,
      ],
    });

    const updated = await db.execute({ sql: "SELECT * FROM projects WHERE id = ?", args: [id] });
    return NextResponse.json({
      ok: true,
      item: mapProject(updated.rows[0] as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "更新项目失败", detail: err instanceof Error ? err.message : String(err) },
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
  await db.execute({ sql: "DELETE FROM projects WHERE id = ?", args: [id] });
  return NextResponse.json({ ok: true });
}
