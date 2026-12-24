import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { listPosts } from "@/lib/queries";
import { PostsListClient } from "@/components/PostsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "文章与科研笔记",
  description: "周伟伟（大连理工大学）关于计算病理、虚拟染色、最优传输与目标检测的科研与技术笔记。",
  alternates: { canonical: "/posts" },
};

export default async function PostsPage() {
  const items = await listPosts({ includeDrafts: false });

  return (
    <div className="space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
          <BookOpen className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Writing & Notes</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          文章与学习笔记
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          支持 Markdown、LaTeX 数学公式与代码高亮；既可在网页后台实时撰写，也可导入本地 `.md` 文档。
        </p>
      </section>

      <PostsListClient items={items} />
    </div>
  );
}
