"use client";

import { useState } from "react";
import { ImagePlus, Send, Trash2 } from "lucide-react";
import type { CollectionItem, CollectionType, MomentItem } from "@/lib/types";

interface Props {
  mode: "moments" | "collections";
  moments: MomentItem[];
  collections: CollectionItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminMomentsCollectionsTab({
  mode,
  moments,
  collections,
  onRefresh,
  onNotify,
}: Props) {
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("灵感");
  const [location, setLocation] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const [cForm, setCForm] = useState({
    type: "photo" as CollectionType,
    title: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    category: "光影日常",
    rating: 5,
    status: "精选",
  });

  const uploadImage = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      onNotify(data.error || "图片上传失败");
      return null;
    }
    return data.url;
  };

  if (mode === "moments") {
    const postMoment = async () => {
      if (!content.trim()) return onNotify("写点什么再发布吧");
      setSending(true);
      try {
        const res = await fetch("/api/moments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content,
            mood,
            location,
            images,
            tags: tagsText
              .split(/[,，]/)
              .map((s) => s.trim())
              .filter(Boolean),
          }),
        });
        if (!res.ok) return onNotify("发布动态失败");
        setContent("");
        setImages([]);
        setTagsText("");
        await onRefresh();
        onNotify("动态已秒级发布上线！");
      } finally {
        setSending(false);
      }
    };

    const deleteMoment = async (id: number) => {
      if (!window.confirm("确认删除这条动态？")) return;
      await fetch(`/api/moments?id=${id}`, { method: "DELETE" });
      await onRefresh();
      onNotify("动态已删除");
    };

    return (
      <div className="space-y-5">
        <div className="glass-card space-y-3 p-5">
          <h3 className="text-sm font-bold">随手发一条实时动态 / 碎碎念</h3>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onPaste={async (e) => {
              const items = e.clipboardData?.items;
              if (!items) return;
              for (const item of Array.from(items)) {
                if (item.type.startsWith("image/")) {
                  e.preventDefault();
                  const file = item.getAsFile();
                  if (file) {
                    onNotify("正在上传剪贴板截图...");
                    const url = await uploadImage(file);
                    if (url) {
                      setImages((prev) => [...prev, url]);
                      onNotify("截图已上传并添加到配图");
                    }
                  }
                  return;
                }
              }
            }}
            placeholder="此刻在想什么？（支持直接 Ctrl+V 粘贴截图作为动态配图）"
            className="w-full rounded-2xl border border-slate-900/10 bg-white/85 p-3.5 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {images.map((url, idx) => (
                <img
                  key={`${url}-${idx}`}
                  src={url}
                  alt="待发布图片"
                  className="h-16 w-16 rounded-xl object-cover"
                />
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="心情/频道"
                className="w-24 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-slate-900/60"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="地点（可选）"
                className="w-28 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-slate-900/60"
              />
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="标签（逗号分隔）"
                className="w-36 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-slate-900/60"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs font-medium dark:border-white/10 dark:bg-white/10">
                <ImagePlus className="h-3.5 w-3.5" /> 配图
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImage(file);
                      if (url) setImages((prev) => [...prev, url]);
                    }
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void postMoment()}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Send className="h-3.5 w-3.5" /> 立即发布
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {moments.map((m) => (
            <div key={m.id} className="glass-card flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="text-xs text-slate-500">
                  #{m.mood} · {m.createdAt.slice(0, 16).replace("T", " ")}
                  {m.location ? ` · ${m.location}` : ""}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed">{m.content}</p>
              </div>
              <button
                type="button"
                onClick={() => void deleteMoment(m.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 照片墙 / 书影音 / 书签收藏管理
  const addCollection = async () => {
    if (!cForm.title.trim()) return onNotify("请填写标题");
    setSending(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cForm),
      });
      if (!res.ok) return onNotify("添加失败");
      setCForm({ ...cForm, title: "", subtitle: "", description: "", imageUrl: "", linkUrl: "" });
      await onRefresh();
      onNotify("收藏项已实时上架");
    } finally {
      setSending(false);
    }
  };

  const deleteCollection = async (id: number) => {
    if (!window.confirm("确认删除这项收藏？")) return;
    await fetch(`/api/collections?id=${id}`, { method: "DELETE" });
    await onRefresh();
    onNotify("已删除");
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="glass-card space-y-3 p-5 lg:col-span-5">
        <h3 className="text-sm font-bold">新增照片 / 书影音 / 资源收藏</h3>
        <select
          value={cForm.type}
          onChange={(e) => setCForm({ ...cForm, type: e.target.value as CollectionType })}
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        >
          <option value="photo">照片墙（Photo）</option>
          <option value="media">书影音（Book / Movie）</option>
          <option value="bookmark">资源书签（Bookmark）</option>
        </select>
        <input
          value={cForm.title}
          onChange={(e) => setCForm({ ...cForm, title: e.target.value })}
          placeholder="标题 *"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <input
          value={cForm.subtitle}
          onChange={(e) => setCForm({ ...cForm, subtitle: e.target.value })}
          placeholder="副标题（如：作者/拍摄时间地点）"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            value={cForm.category}
            onChange={(e) => setCForm({ ...cForm, category: e.target.value })}
            placeholder="分类"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={cForm.status}
            onChange={(e) => setCForm({ ...cForm, status: e.target.value })}
            placeholder="状态（已读/推荐/精选）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            value={cForm.imageUrl}
            onChange={(e) => setCForm({ ...cForm, imageUrl: e.target.value })}
            placeholder="图片 URL 或右侧直接上传"
            className="flex-1 rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
          />
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
            <ImagePlus className="h-3.5 w-3.5" /> 上传
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const url = await uploadImage(file);
                  if (url) setCForm((prev) => ({ ...prev, imageUrl: url }));
                }
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <input
          value={cForm.linkUrl}
          onChange={(e) => setCForm({ ...cForm, linkUrl: e.target.value })}
          placeholder="外部跳转链接（书签/豆瓣/官网等）"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <textarea
          rows={3}
          value={cForm.description}
          onChange={(e) => setCForm({ ...cForm, description: e.target.value })}
          placeholder="简评或配文"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <button
          type="button"
          disabled={sending}
          onClick={() => void addCollection()}
          className="w-full rounded-full bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          立即添加并实时生效
        </button>
      </div>

      <div className="glass-card space-y-2.5 p-5 lg:col-span-7">
        <h3 className="text-sm font-bold">已有收藏 ({collections.length})</h3>
        <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
          {collections.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/5 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                    {c.type}
                  </span>
                  <span className="truncate text-sm font-semibold">{c.title}</span>
                </div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{c.subtitle || c.description}</div>
              </div>
              <button
                type="button"
                onClick={() => void deleteCollection(c.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
