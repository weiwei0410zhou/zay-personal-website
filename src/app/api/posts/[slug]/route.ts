import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getPostBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const authed = await isAuthenticated();
  const post = await getPostBySlug(decodeURIComponent(slug), authed);
  if (!post) {
    return NextResponse.json({ error: "文章不存在或未发布" }, { status: 404 });
  }
  return NextResponse.json({ item: post });
}
