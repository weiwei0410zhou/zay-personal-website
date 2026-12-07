"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  FolderKanban,
  MessageSquareHeart,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { SearchResultEntry } from "@/app/api/search/route";
import { useLanguage } from "./LanguageProvider";

const TYPE_META: Record<
  SearchResultEntry["type"],
  { labelZh: string; labelEn: string; icon: typeof BookOpen }
> = {
  post: { labelZh: "文章", labelEn: "Post", icon: BookOpen },
  research: { labelZh: "科研", labelEn: "Research", icon: FlaskConical },
  project: { labelZh: "项目", labelEn: "Project", icon: FolderKanban },
  moment: { labelZh: "动态", labelEn: "Moment", icon: Sparkles },
  collection: { labelZh: "收藏", labelEn: "Curated", icon: Compass },
};

const QUICK_PAGES = [
  { href: "/research", zh: "前往：科研与学术作品", en: "Go to: Research & Publications" },
  { href: "/projects", zh: "前往：项目与作品集", en: "Go to: Projects & Portfolio" },
  { href: "/posts", zh: "前往：文章与学习笔记", en: "Go to: Writing & Notes" },
  { href: "/moments", zh: "前往：实时动态 / 碎碎念", en: "Go to: Live Moments" },
  { href: "/collections", zh: "前往：照片墙 / 书影音 / 收藏", en: "Go to: Gallery & Curated" },
  { href: "/guestbook", zh: "前往：访客留言板", en: "Go to: Guestbook" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = (await res.json()) as { results: SearchResultEntry[] };
          setResults(data.results || []);
        }
      } finally {
        setLoading(false);
      }
    }, 140);
    return () => clearTimeout(timer);
  }, [open, query]);

  if (!open) return null;

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 px-4 pt-[12vh] backdrop-blur-md"
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-card w-full max-w-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-900/10 px-4 py-3.5 dark:border-white/10">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("搜索文章、论文、项目、动态或收藏...", "Search posts, papers, projects, moments...")}
            className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-3">
          {!query.trim() && (
            <div className="mb-3">
              <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t("快速直达", "Quick Navigation")}
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {QUICK_PAGES.map((p) => (
                  <button
                    key={p.href}
                    type="button"
                    onClick={() => go(p.href)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <span>{t(p.zh, p.en)}</span>
                    <ArrowRight className="h-3 w-3 opacity-45" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {loading ? t("正在检索...", "Searching...") : t(`站内内容 (${results.length})`, `Results (${results.length})`)}
          </div>

          {results.length === 0 && !loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {t("没有找到相关内容，换个关键词试试吧", "No matching content found.")}
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const meta = TYPE_META[item.type];
                const Icon = meta.icon;
                return (
                  <button
                    key={`${item.type}-${idx}-${item.title}`}
                    type="button"
                    onClick={() => go(item.href)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-blue-500/10"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900/5 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {t(meta.labelZh, meta.labelEn)} · {item.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-900/10 px-4 py-2 text-[11px] text-slate-400 dark:border-white/10">
          <span className="inline-flex items-center gap-1">
            <MessageSquareHeart className="h-3 w-3" /> Spotlight Search
          </span>
          <span>ESC {t("关闭", "Close")}</span>
        </div>
      </div>
    </div>
  );
}
