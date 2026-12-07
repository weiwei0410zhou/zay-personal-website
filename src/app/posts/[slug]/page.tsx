import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/queries";
import { PostDetailClient } from "@/components/PostDetailClient";

export const dynamic = "force-dynamic";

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
