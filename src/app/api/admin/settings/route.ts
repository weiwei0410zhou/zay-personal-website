import { NextResponse } from "next/server";
import { requireAdmin, updateAdminPassword, verifyAdminPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSiteSettings } from "@/lib/queries";
import type { SocialLink } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as {
      siteTitle?: string;
      ownerName?: string;
      ownerRole?: string;
      tagline?: string;
      statusText?: string;
      statusEmoji?: string;
      bio?: string;
      location?: string;
      avatarUrl?: string;
      email?: string;
      researchInterests?: string[];
      skills?: string[];
      socialLinks?: SocialLink[];
      footerNote?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    // 如果包含修改密码请求，先校验原密码
    if (body.newPassword) {
      if (body.newPassword.length < 6) {
        return NextResponse.json({ error: "新密码长度至少 6 位" }, { status: 400 });
      }
      const valid = await verifyAdminPassword(String(body.currentPassword ?? ""));
      if (!valid) {
        return NextResponse.json({ error: "当前原密码不正确" }, { status: 400 });
      }
      await updateAdminPassword(body.newPassword);
      if (!body.siteTitle && !body.ownerName) {
        return NextResponse.json({ ok: true, message: "管理员密码已更新" });
      }
    }

    const current = await getSiteSettings();
    const now = new Date().toISOString();
    const db = await getDb();

    await db.execute({
      sql: `UPDATE site_settings SET
        site_title = ?,
        owner_name = ?,
        owner_role = ?,
        tagline = ?,
        status_text = ?,
        status_emoji = ?,
        bio = ?,
        location = ?,
        avatar_url = ?,
        email = ?,
        research_interests_json = ?,
        skills_json = ?,
        social_links_json = ?,
        footer_note = ?,
        updated_at = ?
      WHERE id = 1`,
      args: [
        body.siteTitle ?? current.siteTitle,
        body.ownerName ?? current.ownerName,
        body.ownerRole ?? current.ownerRole,
        body.tagline ?? current.tagline,
        body.statusText ?? current.statusText,
        body.statusEmoji ?? current.statusEmoji,
        body.bio ?? current.bio,
        body.location ?? current.location,
        body.avatarUrl ?? current.avatarUrl,
        body.email ?? current.email,
        JSON.stringify(body.researchInterests ?? current.researchInterests),
        JSON.stringify(body.skills ?? current.skills),
        JSON.stringify(body.socialLinks ?? current.socialLinks),
        body.footerNote ?? current.footerNote,
        now,
      ],
    });

    const updated = await getSiteSettings();
    return NextResponse.json({ ok: true, settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: "保存站点设置失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
