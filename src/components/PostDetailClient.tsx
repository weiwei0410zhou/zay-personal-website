"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Eye, Heart, ListTree, Tag } from "lucide-react";
import type { PostItem } from "@/lib/types";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { useLanguage } from "./LanguageProvider";

interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export function PostDetailClient({ post }: { post: PostItem }) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [views, setViews] = useState(post.views);
  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);

  const headings = useMemo<TocHeading[]>(() => {
    const lines = post.content.split("\n");
    const list: TocHeading[] = [];
    for (const line of lines) {
      const m = /^(#{2,3})\s+(.+)$/.exec(line.trim());
      if (m) {
        const text = m[2].replace(/[*`]/g, "").trim();
        list.push({
          id: `heading-${list.length}`,
          text,
          level: m[1].length,
        });
      }
    }
    return list;
  }, [post.content]);

  // 给渲染后的 h2/h3 注入平滑跳转锚点 id
  useEffect(() => {
    const els = document.querySelectorAll(".prose-glass h2, .prose-glass h3");
    els.forEach((el, idx) => {
      el.id = `heading-${idx}`;
    });
  }, [post.content]);

  // 顶部阅读进度条监听
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 阅读量静默+1与本地已点赞状态恢复
  useEffect(() => {
    try {
      if (window.localStorage.getItem(`liked_post_${post.slug}`) === "1") {
        setLiked(true);
      }
    } catch {}

    void (async () => {
      try {
        const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}/interact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "view" }),
        });
        if (res.ok) {
          const data = (await res.json()) as { views: number; likes: number };
          setViews(data.views);
          setLikes(data.likes);
        }
      } catch {}
    })();
  }, [post.slug]);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikes((c) => c + 1);
    try {
      window.localStorage.setItem(`liked_post_${post.slug}`, "1");
      const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { likes: number };
        setLikes(data.likes);
      }
    } catch {}
  };

  const readMinutes = Math.max(1, Math.ceil(post.content.length / 450));

  return (
    <>
      {/* 顶部丝滑阅读进度条 */}
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-9">
          <Link
            href="/posts"
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-slate-700 transition hover:text-blue-600 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t("返回文章列表", "Back to Notes")}
          </Link>

          <header className="glass-card p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-violet-500/12 px-3 py-1 font-semibold text-violet-700 dark:bg-violet-400/20 dark:text-violet-300">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {post.createdAt.slice(0, 10)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {t(`约 ${readMinutes} 分钟`, `${readMinutes} min read`)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {views}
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

          {/* 底部点赞与留言引导 */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {t("觉得这篇文章有启发吗？", "Found this note helpful?")}
              </div>
              <div className="text-xs text-slate-500">
                {t("点个赞或前往留言板和我交流想法", "Leave a like or say hi in the guestbook")}
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleLike()}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition ${
                  liked
                    ? "bg-rose-500 text-white shadow-sm"
                    : "border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-rose-500 hover:text-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                }`}
              >
                <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
                <span>{liked ? t("已点赞", "Liked") : t("点赞", "Like")} · {likes}</span>
              </button>
              <Link
                href="/guestbook"
                className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-white dark:text-slate-900"
              >
                {t("去留言板", "Guestbook")}
              </Link>
            </div>
          </div>
        </article>

        {/* 右侧悬浮自动目录 TOC */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="glass-card sticky top-24 p-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <ListTree className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>{t("文章目录", "On this page")}</span>
            </div>
            {headings.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">{t("暂无小节目录", "No sections")}</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                    <a
                      href={`#${h.id}`}
                      className="block truncate text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
