import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getTotalVisits } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const visits = await getTotalVisits();
  return NextResponse.json({ visits });
}

export async function POST() {
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    await db.execute({
      sql: `INSERT INTO site_analytics (metric_key, metric_value, updated_at)
            VALUES ('total_visits', 1, ?)
            ON CONFLICT(metric_key) DO UPDATE SET metric_value = metric_value + 1, updated_at = ?`,
      args: [now, now],
    });
    const visits = await getTotalVisits();
    return NextResponse.json({ ok: true, visits });
  } catch (err) {
    return NextResponse.json(
      { error: "记录访问失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
