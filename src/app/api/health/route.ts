import { NextResponse } from "next/server";
import { getDb, isCloudDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasTursoUrl = Boolean(process.env.TURSO_DATABASE_URL?.trim());
  const hasTursoToken = Boolean(process.env.TURSO_AUTH_TOKEN?.trim());
  const hasAdminPassword = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const hasAuthSecret = Boolean(process.env.AUTH_SECRET?.trim());

  try {
    const db = await getDb();
    const res = await db.execute("SELECT site_title FROM site_settings WHERE id = 1");
    return NextResponse.json({
      ok: true,
      mode: isCloudDatabase() ? "cloud-turso-web" : "local-sqlite",
      env: { hasTursoUrl, hasTursoToken, hasAdminPassword, hasAuthSecret },
      siteTitle: String(res.rows[0]?.site_title ?? ""),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: isCloudDatabase() ? "cloud-turso-web" : "local-sqlite",
        env: { hasTursoUrl, hasTursoToken, hasAdminPassword, hasAuthSecret },
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}
