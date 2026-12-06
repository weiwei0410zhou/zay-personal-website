"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Pin, Search, Tag } from "lucide-react";
import type { PostItem } from "@/lib/types";

export function PostsListClient({ items }: { items: PostItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [selectedTag, setSelectedTag] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["全部", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (selectedCategory !== "全部" && p.category !== selectedCategory) return false;
      if (selectedTag && !p.tags.includes(selectedTag)) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.summary.toLowerCase().includes(q) &&
        !p.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, selectedCategory, selectedTag]);

  return (
    <div className="space-y-5">
      <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文章标题、摘要或标签..."
            className="w-full rounded-full border border-slate-900/10 bg-white/80 py-2 pr-4 pl-10 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {selectedTag && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>当前筛选标签：</span>
          <button
            type="button"
            onClick={() => setSelectedTag("")}
            className="rounded-full bg-blue-600 px-2.5 py-0.5 text-white"
          >
            #{selectedTag} ×
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500">
          没有找到匹配的文章，试试更换关键词或前往后台发布新文章。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="glass-card glass-card-hover flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-violet-500/12 px-2.5 py-0.5 font-medium text-violet-700 dark:bg-violet-400/20 dark:text-violet-300">
                      {post.category}
                    </span>
                    {post.pinned && (
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                        <Pin className="h-3 w-3" /> 置顶
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {post.createdAt.slice(0, 10)}
                  </span>
                </div>

                <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="group block">
                  <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {post.summary}
                  </p>
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-900/5 pt-3 dark:border-white/10">
                {post.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag === selectedTag ? "" : tag)}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs text-slate-600 transition hover:bg-blue-600 hover:text-white dark:bg-white/10 dark:text-slate-300"
                  >
                    <Tag className="h-2.5 w-2.5" />
                    {tag}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
