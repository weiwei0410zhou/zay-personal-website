import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import { getPostBySlug } from "@/lib/queries";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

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

  const readMinutes = Math.max(1, Math.ceil(post.content.length / 450));

  return (
    <article className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/posts"
        className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-slate-700 transition hover:text-blue-600 dark:text-slate-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> 返回文章列表
      </Link>

      <header className="glass-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="rounded-full bg-violet-500/12 px-3 py-1 font-semibold text-violet-700 dark:bg-violet-400/20 dark:text-violet-300">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            发布于 {post.createdAt.slice(0, 10)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            约 {readMinutes} 分钟阅读
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {post.title}
        </h1>

        {post.summary && (
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {post.summary}
          </p>
        )}

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-white/10 dark:text-slate-300"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <section className="glass-card p-6 sm:p-10">
        <MarkdownRenderer content={post.content} />
      </section>
    </article>
  );
}
