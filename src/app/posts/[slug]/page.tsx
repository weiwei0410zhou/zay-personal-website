import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/queries";
import { PostDetailClient } from "@/components/PostDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug), false);
  if (!post) return { title: "文章未找到" };
  return {
    title: post.title,
    description: post.summary || post.content.slice(0, 140),
    alternates: { canonical: `/posts/${encodeURIComponent(post.slug)}` },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug), false);
  if (!post) {
    notFound();
  }
  return <PostDetailClient post={post} />;
}
