"use client";

import { useState } from "react";
import { Bookmark, Camera, ExternalLink, Film, Star, X } from "lucide-react";
import type { CollectionItem, CollectionType } from "@/lib/types";

const TABS: Array<{ key: CollectionType; label: string; icon: typeof Camera }> = [
  { key: "photo", label: "照片墙", icon: Camera },
  { key: "media", label: "书影音", icon: Film },
  { key: "bookmark", label: "资源收藏", icon: Bookmark },
];

export function CollectionsClient({ items }: { items: CollectionItem[] }) {
  const [tab, setTab] = useState<CollectionType>("photo");
  const [lightbox, setLightbox] = useState<CollectionItem | null>(null);

  const filtered = items.filter((i) => i.type === tab);

  return (
    <div className="space-y-5">
      <div className="glass-pill inline-flex flex-wrap gap-1 rounded-full p-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          const count = items.filter((i) => i.type === t.key).length;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500">
          该栏目暂无内容，登录后可在管理后台随时上传添加。
        </div>
      ) : tab === "photo" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="glass-card glass-card-hover group overflow-hidden text-left"
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-56 flex-col items-center justify-center bg-gradient-to-br from-sky-400/20 via-indigo-400/15 to-pink-400/20 p-6 text-center">
                  <Camera className="h-8 w-8 text-slate-500/70" />
                  <span className="mt-2 text-xs text-slate-500 dark:text-slate-300">
                    后台上传图片后将在此呈现高清相片
                  </span>
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <span className="text-[11px] text-slate-400">{item.category}</span>
                </div>
                {item.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.subtitle}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      ) : tab === "media" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article key={item.id} className="glass-card glass-card-hover flex gap-4 p-5">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-28 w-20 shrink-0 rounded-xl object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-amber-400/20">
                  <Film className="h-6 w-6 text-slate-500" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-violet-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                    {item.category} · {item.status}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.linkUrl || "#"}
              target="_blank"
              rel="noreferrer"
              className="glass-card glass-card-hover flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                    {item.category}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* 照片灯箱弹窗 */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setLightbox(null)}
        >
          <div
            className="glass-card relative max-h-[90vh] w-full max-w-2xl overflow-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="关闭大图预览"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/10 text-slate-700 hover:bg-slate-900/20 dark:bg-white/10 dark:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {lightbox.imageUrl && (
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                className="max-h-[60vh] w-full rounded-2xl object-contain"
              />
            )}
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              {lightbox.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lightbox.subtitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lightbox.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
