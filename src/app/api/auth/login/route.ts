import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, createAdminToken, verifyAdminPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = String(body.password ?? "");
    if (!password) {
      return NextResponse.json({ error: "请输入管理员密码" }, { status: 400 });
    }

    const ok = await verifyAdminPassword(password);
    if (!ok) {
      return NextResponse.json({ error: "密码错误，请重试" }, { status: 401 });
    }

    const token = await createAdminToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: "登录失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
