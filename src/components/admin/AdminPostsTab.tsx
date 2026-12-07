"use client";

import { useEffect, useState } from "react";
import { Eye, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import type { PostItem } from "@/lib/types";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

const DRAFT_KEY = "personal_site_post_draft_v2";

interface Props {
  posts: PostItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  id: 0,
  title: "",
  slug: "",
  summary: "",
  category: "随笔笔记",
  tagsText: "",
  coverUrl: "",
  content: "## 开始写作\n\n支持 **Markdown**、代码块与 LaTeX 公式 $E = mc^2$。",
  pinned: false,
  published: true,
};

export function AdminPostsTab({ posts, onRefresh, onNotify }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [draftHint, setDraftHint] = useState("");

  // 启动时恢复未发布的新文章草稿
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as typeof EMPTY_FORM;
        if (parsed && parsed.id === 0 && (parsed.title || parsed.content !== EMPTY_FORM.content)) {
          setForm(parsed);
          setDraftHint("已恢复上次未发布草稿");
        }
      }
    } catch {}
  }, []);

  // 自动将新建草稿实时保护到本地浏览器
  useEffect(() => {
    if (form.id !== 0) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        if (form.title.trim()) setDraftHint("草稿已自动保存");
      } catch {}
    }, 600);
    return () => clearTimeout(timer);
  }, [form]);

  const handlePasteImage = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          onNotify("检测到剪贴板截图，正在上传...");
          await handleUploadImage(file);
        }
        return;
      }
    }
  };

  const selectPost = (p: PostItem) => {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      category: p.category,
      tagsText: p.tags.join(", "),
      coverUrl: p.coverUrl,
      content: p.content,
      pinned: p.pinned,
      published: p.published,
    });
  };

  const handleUploadImage = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      onNotify(data.error || "图片上传失败");
      return;
    }
    setForm((prev) => ({
      ...prev,
      content: `${prev.content}\n\n![图片说明](${data.url})\n`,
    }));
    onNotify("图片已上传并插入到文章正文");
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      onNotify("请填写文章标题");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        id: form.id || undefined,
        title: form.title,
        slug: form.slug,
        summary: form.summary,
        category: form.category,
        tags: form.tagsText
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean),
        coverUrl: form.coverUrl,
        content: form.content,
        pinned: form.pinned,
        published: form.published,
      };
      const res = await fetch("/api/posts", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { item?: PostItem; error?: string };
      if (!res.ok) {
        onNotify(data.error || "保存失败");
        return;
      }
      if (data.item) selectPost(data.item);
      try {
        window.localStorage.removeItem(DRAFT_KEY);
        setDraftHint("");
      } catch {}
      await onRefresh();
      onNotify(form.id ? "文章已实时更新" : "新文章已实时发布");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("确认删除这篇文章吗？")) return;
    await fetch(`/api/posts?id=${id}`, { method: "DELETE" });
    if (form.id === id) setForm(EMPTY_FORM);
    await onRefresh();
    onNotify("文章已删除");
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 左侧文章列表 */}
      <div className="glass-card space-y-3 p-4 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            文章列表 ({posts.length})
          </h3>
          <button
            type="button"
            onClick={() => setForm(EMPTY_FORM)}
            className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" /> 新建文章
          </button>
        </div>

        <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
          {posts.map((p) => (
            <div
              key={p.id}
              onClick={() => selectPost(p)}
              className={`cursor-pointer rounded-2xl border p-3 transition ${
                form.id === p.id
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-slate-900/5 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-white/5"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {p.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                    <span>{p.category}</span>
                    <span>·</span>
                    <span>{p.published ? "已发布" : "草稿"}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleDelete(p.id);
                  }}
                  aria-label="删除文章"
                  className="rounded-lg p-1 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 右侧 Markdown 分栏实时编辑器 */}
      <div className="glass-card space-y-4 p-5 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {form.id ? `编辑文章 #${form.id}` : "撰写新文章"}
            </h3>
            {draftHint && (
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {draftHint}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-200">
              <ImagePlus className="h-3.5 w-3.5" />
              插图
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadImage(file);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? "隐藏预览" : "实时预览"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "保存中..." : "实时保存发布"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="文章标题 *"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="URL 路径 slug（留空自动生成）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="分类（如：科研笔记、随笔）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.tagsText}
            onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            placeholder="标签（逗号分隔，如：AI, 论文, 思考）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        <input
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          placeholder="一句话摘要（展示在文章列表卡片）"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
        />

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            公开发布
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
            />
            置顶显示
          </label>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${showPreview ? "xl:grid-cols-2" : ""}`}>
          <textarea
            rows={15}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            onPaste={(e) => void handlePasteImage(e)}
            placeholder="使用 Markdown 撰写正文...（支持直接 Ctrl+V 粘贴剪贴板截图自动上传！）"
            className="w-full rounded-2xl border border-slate-900/10 bg-white/85 p-4 font-mono text-xs leading-relaxed outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/70"
          />
          {showPreview && (
            <div className="max-h-[420px] overflow-y-auto rounded-2xl border border-slate-900/10 bg-white/65 p-4 dark:border-white/10 dark:bg-slate-900/40">
              <MarkdownRenderer content={form.content} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
