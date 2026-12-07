"use client";

import { useState } from "react";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import type { ProjectItem, ResearchItem } from "@/lib/types";

interface Props {
  mode: "research" | "projects";
  research: ResearchItem[];
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const EMPTY_RESEARCH = {
  id: 0,
  title: "",
  authors: "",
  venue: "",
  year: new Date().getFullYear(),
  status: "Published" as ResearchItem["status"],
  highlight: "",
  abstract: "",
  tagsText: "",
  teaserUrl: "",
  pdfUrl: "",
  codeUrl: "",
  projectUrl: "",
  bibtex: "",
  pinned: false,
};

const EMPTY_PROJECT = {
  id: 0,
  title: "",
  tagline: "",
  description: "",
  techStackText: "",
  category: "工程项目",
  coverUrl: "",
  demoUrl: "",
  repoUrl: "",
  status: "持续迭代" as ProjectItem["status"],
  pinned: false,
};

export function AdminResearchProjectsTab({
  mode,
  research,
  projects,
  onRefresh,
  onNotify,
}: Props) {
  const [rForm, setRForm] = useState(EMPTY_RESEARCH);
  const [pForm, setPForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);

  if (mode === "research") {
    const saveResearch = async () => {
      if (!rForm.title.trim()) return onNotify("请填写论文或成果标题");
      setSaving(true);
      try {
        const res = await fetch("/api/research", {
          method: rForm.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...rForm,
            id: rForm.id || undefined,
            tags: rForm.tagsText
              .split(/[,，]/)
              .map((s) => s.trim())
              .filter(Boolean),
          }),
        });
        if (!res.ok) return onNotify("保存失败");
        await onRefresh();
        setRForm(EMPTY_RESEARCH);
        onNotify("科研成果已实时更新");
      } finally {
        setSaving(false);
      }
    };

    const deleteResearch = async (id: number) => {
      if (!window.confirm("确认删除该科研成果？")) return;
      await fetch(`/api/research?id=${id}`, { method: "DELETE" });
      await onRefresh();
      onNotify("已删除科研成果");
    };

    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card space-y-3 p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">科研与作品 ({research.length})</h3>
            <button
              type="button"
              onClick={() => setRForm(EMPTY_RESEARCH)}
              className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> 新增成果
            </button>
          </div>
          <div className="space-y-2">
            {research.map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  setRForm({
                    id: item.id,
                    title: item.title,
                    authors: item.authors,
                    venue: item.venue,
                    year: item.year,
                    status: item.status,
                    highlight: item.highlight,
                    abstract: item.abstract,
                    tagsText: item.tags.join(", "),
                    teaserUrl: item.teaserUrl,
                    pdfUrl: item.pdfUrl,
                    codeUrl: item.codeUrl,
                    projectUrl: item.projectUrl,
                    bibtex: item.bibtex,
                    pinned: item.pinned,
                  })
                }
                className={`cursor-pointer rounded-2xl border p-3 transition ${
                  rForm.id === item.id
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-slate-900/5 bg-white/60 dark:border-white/10 dark:bg-white/5"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="line-clamp-2 text-sm font-semibold">{item.title}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {item.venue} · {item.year} · {item.status}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void deleteResearch(item.id);
                    }}
                    className="rounded-lg p-1 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card space-y-3 p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">{rForm.id ? "编辑科研成果" : "新增科研成果"}</h3>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveResearch()}
              className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" /> 保存
            </button>
          </div>
          <input
            value={rForm.title}
            onChange={(e) => setRForm({ ...rForm, title: e.target.value })}
            placeholder="论文 / 学术作品标题 *"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <div className="flex items-center gap-2">
            <input
              value={rForm.teaserUrl}
              onChange={(e) => setRForm({ ...rForm, teaserUrl: e.target.value })}
              placeholder="论文配图 Teaser URL（可右侧一键上传框架图/效果图）"
              className="flex-1 rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
              <ImagePlus className="h-3.5 w-3.5" /> 上传配图
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                    const data = (await res.json()) as { url?: string; error?: string };
                    if (res.ok && data.url) {
                      setRForm((prev) => ({ ...prev, teaserUrl: data.url! }));
                      onNotify("论文配图已上传");
                    } else {
                      onNotify(data.error || "上传失败");
                    }
                  }
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={rForm.venue}
              onChange={(e) => setRForm({ ...rForm, venue: e.target.value })}
              placeholder="期刊 / 会议（如 IEEE TMI）"
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
            />
            <input
              type="number"
              value={rForm.year}
              onChange={(e) => setRForm({ ...rForm, year: Number(e.target.value) })}
              placeholder="年份"
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
            />
            <select
              value={rForm.status}
              onChange={(e) =>
                setRForm({ ...rForm, status: e.target.value as ResearchItem["status"] })
              }
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
            >
              <option value="Published">Published</option>
              <option value="Preprint">Preprint</option>
              <option value="Under Review">Under Review</option>
              <option value="Award">Award</option>
              <option value="Project">Project</option>
            </select>
          </div>
          <input
            value={rForm.authors}
            onChange={(e) => setRForm({ ...rForm, authors: e.target.value })}
            placeholder="作者列表"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={rForm.highlight}
            onChange={(e) => setRForm({ ...rForm, highlight: e.target.value })}
            placeholder="一句话核心亮点（中文总结）"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <textarea
            rows={3}
            value={rForm.abstract}
            onChange={(e) => setRForm({ ...rForm, abstract: e.target.value })}
            placeholder="摘要 Abstract"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <div className="flex items-center gap-2">
            <input
              value={rForm.teaserUrl}
              onChange={(e) => setRForm({ ...rForm, teaserUrl: e.target.value })}
              placeholder="论文配图 Teaser URL（可右侧一键上传框架图/效果图）"
              className="flex-1 rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
              <ImagePlus className="h-3.5 w-3.5" /> 上传配图
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                    const data = (await res.json()) as { url?: string; error?: string };
                    if (res.ok && data.url) {
                      setRForm((prev) => ({ ...prev, teaserUrl: data.url! }));
                      onNotify("论文配图已上传");
                    } else {
                      onNotify(data.error || "上传失败");
                    }
                  }
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={rForm.pdfUrl}
              onChange={(e) => setRForm({ ...rForm, pdfUrl: e.target.value })}
              placeholder="PDF 链接"
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
            <input
              value={rForm.codeUrl}
              onChange={(e) => setRForm({ ...rForm, codeUrl: e.target.value })}
              placeholder="Code 仓库链接"
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
            <input
              value={rForm.projectUrl}
              onChange={(e) => setRForm({ ...rForm, projectUrl: e.target.value })}
              placeholder="项目主页链接"
              className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
          </div>
          <input
            value={rForm.tagsText}
            onChange={(e) => setRForm({ ...rForm, tagsText: e.target.value })}
            placeholder="关键词标签（逗号分隔）"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <textarea
            rows={4}
            value={rForm.bibtex}
            onChange={(e) => setRForm({ ...rForm, bibtex: e.target.value })}
            placeholder="BibTeX 引用代码"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 font-mono text-xs dark:border-white/10 dark:bg-slate-900/60"
          />
          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={rForm.pinned}
              onChange={(e) => setRForm({ ...rForm, pinned: e.target.checked })}
            />
            标记为代表作（首页优先展示）
          </label>
        </div>
      </div>
    );
  }

  // 项目管理模式
  const saveProject = async () => {
    if (!pForm.title.trim()) return onNotify("请填写项目名称");
    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: pForm.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pForm,
          id: pForm.id || undefined,
          techStack: pForm.techStackText
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (!res.ok) return onNotify("保存项目失败");
      await onRefresh();
      setPForm(EMPTY_PROJECT);
      onNotify("项目已实时更新");
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (id: number) => {
    if (!window.confirm("确认删除该项目？")) return;
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
    await onRefresh();
    onNotify("项目已删除");
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="glass-card space-y-3 p-4 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">项目集 ({projects.length})</h3>
          <button
            type="button"
            onClick={() => setPForm(EMPTY_PROJECT)}
            className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> 新增项目
          </button>
        </div>
        <div className="space-y-2">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() =>
                setPForm({
                  id: p.id,
                  title: p.title,
                  tagline: p.tagline,
                  description: p.description,
                  techStackText: p.techStack.join(", "),
                  category: p.category,
                  coverUrl: p.coverUrl,
                  demoUrl: p.demoUrl,
                  repoUrl: p.repoUrl,
                  status: p.status,
                  pinned: p.pinned,
                })
              }
              className={`cursor-pointer rounded-2xl border p-3 transition ${
                pForm.id === p.id
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-slate-900/5 bg-white/60 dark:border-white/10 dark:bg-white/5"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">{p.title}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{p.tagline}</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void deleteProject(p.id);
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card space-y-3 p-5 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">{pForm.id ? "编辑项目" : "新增项目"}</h3>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveProject()}
            className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" /> 保存
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={pForm.title}
            onChange={(e) => setPForm({ ...pForm, title: e.target.value })}
            placeholder="项目名称 *"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <select
            value={pForm.status}
            onChange={(e) =>
              setPForm({ ...pForm, status: e.target.value as ProjectItem["status"] })
            }
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          >
            <option value="已上线">已上线</option>
            <option value="持续迭代">持续迭代</option>
            <option value="开源工具">开源工具</option>
            <option value="归档">归档</option>
          </select>
        </div>
        <input
          value={pForm.tagline}
          onChange={(e) => setPForm({ ...pForm, tagline: e.target.value })}
          placeholder="一句话简介"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <textarea
          rows={4}
          value={pForm.description}
          onChange={(e) => setPForm({ ...pForm, description: e.target.value })}
          placeholder="详细亮点说明"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={pForm.category}
            onChange={(e) => setPForm({ ...pForm, category: e.target.value })}
            placeholder="分类（如：全栈产品、开源工具）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={pForm.techStackText}
            onChange={(e) => setPForm({ ...pForm, techStackText: e.target.value })}
            placeholder="技术栈（逗号分隔）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={pForm.demoUrl}
            onChange={(e) => setPForm({ ...pForm, demoUrl: e.target.value })}
            placeholder="在线访问链接"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={pForm.repoUrl}
            onChange={(e) => setPForm({ ...pForm, repoUrl: e.target.value })}
            placeholder="GitHub 仓库链接"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>
      </div>
    </div>
  );
}
