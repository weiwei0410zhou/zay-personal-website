import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { getDb } from "./db";

export const AUTH_COOKIE_NAME = "personal_site_admin_token";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    "local-dev-personal-website-secret-please-change-in-prod-2026";
  return new TextEncoder().encode(secret);
}

export async function createAdminToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyAdminToken(token);
}

export async function verifyAdminPassword(plainPassword: string): Promise<boolean> {
  const db = await getDb();
  const res = await db.execute("SELECT admin_password_hash FROM site_settings WHERE id = 1");
  const hash = res.rows[0]?.admin_password_hash;
  if (typeof hash !== "string" || !hash) return false;
  return bcrypt.compare(plainPassword, hash);
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const db = await getDb();
  const hash = await bcrypt.hash(newPassword, 10);
  await db.execute({
    sql: "UPDATE site_settings SET admin_password_hash = ?, updated_at = ? WHERE id = 1",
    args: [hash, new Date().toISOString()],
  });
}

export async function requireAdmin(): Promise<NextResponse | null> {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "未登录或会话已过期，请先登录管理后台" }, { status: 401 });
  }
  return null;
}
