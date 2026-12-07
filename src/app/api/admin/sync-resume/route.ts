import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { applyRealResumeProfile, getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// 管理员手动一键同步真实简历数据到当前数据库
export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const db = await getDb();
  await applyRealResumeProfile(db);
  return NextResponse.json({ ok: true, message: "已将完整真实学术简历与课题内容同步至数据库" });
}
