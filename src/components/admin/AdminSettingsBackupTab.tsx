"use client";

import { useState } from "react";
import { Download, ImagePlus, KeyRound, Palette, Plus, Save, Trash2, Upload } from "lucide-react";
import type { AccentTheme, SiteSettings, TimelineEntry } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  storageMode: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ACCENT_OPTIONS: Array<{ key: AccentTheme; label: string; dot: string }> = [
  { key: "ocean", label: "苹果蓝", dot: "bg-blue-500" },
  { key: "violet", label: "极光紫", dot: "bg-violet-500" },
  { key: "emerald", label: "翡翠绿", dot: "bg-emerald-500" },
  { key: "amber", label: "暖日落", dot: "bg-amber-500" },
];

export function AdminSettingsBackupTab({
  settings,
  storageMode,
  onRefresh,
  onNotify,
}: Props) {
  const [form, setForm] = useState({
    siteTitle: settings.siteTitle,
    ownerName: settings.ownerName,
    ownerNameEn: settings.ownerNameEn,
    ownerRole: settings.ownerRole,
    ownerRoleEn: settings.ownerRoleEn,
    tagline: settings.tagline,
    statusText: settings.statusText,
    statusEmoji: settings.statusEmoji,
    bio: settings.bio,
    bioEn: settings.bioEn,
    location: settings.location,
    avatarUrl: settings.avatarUrl,
    cvUrl: settings.cvUrl,
    email: settings.email,
    accentTheme: settings.accentTheme,
    researchText: settings.researchInterests.join(", "),
    skillsText: settings.skills.join(", "),
    footerNote: settings.footerNote,
    socialLinksJson: JSON.stringify(settings.socialLinks, null, 2),
  });
  const [timeline, setTimeline] = useState<TimelineEntry[]>(settings.timeline || []);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [importResult, setImportResult] = useState("");

  const saveSettings = async () => {
    setSaving(true);
    try {
      let socialLinks = settings.socialLinks;
      try {
        socialLinks = JSON.parse(form.socialLinksJson);
      } catch {
        onNotify("社交链接 JSON 格式不正确，请检查后再保存");
        return;
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteTitle: form.siteTitle,
          ownerName: form.ownerName,
          ownerNameEn: form.ownerNameEn,
          ownerRole: form.ownerRole,
          ownerRoleEn: form.ownerRoleEn,
          tagline: form.tagline,
          statusText: form.statusText,
          statusEmoji: form.statusEmoji,
          bio: form.bio,
          bioEn: form.bioEn,
          location: form.location,
          avatarUrl: form.avatarUrl,
          cvUrl: form.cvUrl,
          email: form.email,
          accentTheme: form.accentTheme,
          researchInterests: form.researchText
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
          skills: form.skillsText
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
          socialLinks,
          timeline,
          footerNote: form.footerNote,
        }),
      });
      if (!res.ok) return onNotify("保存站点设置失败");
      document.documentElement.setAttribute("data-accent", form.accentTheme);
      await onRefresh();
      onNotify("站点资料、双语与时间线已实时更新！");
    } finally {
      setSaving(false);
    }
  };

  const addTimelineNode = () => {
    setTimeline((prev) => [
      {
        period: "2026",
        title: "新经历 / 奖项名称",
        titleEn: "",
        organization: "所在院校或机构",
        organizationEn: "",
        description: "简短描述你的研究或成就",
        descriptionEn: "",
        type: "experience",
      },
      ...prev,
    ]);
  };

  const updateTimelineNode = (idx: number, patch: Partial<TimelineEntry>) => {
    setTimeline((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const removeTimelineNode = (idx: number) => {
    setTimeline((prev) => prev.filter((_, i) => i !== idx));
  };

  const changePassword = async () => {
    if (!currentPassword || newPassword.length < 6) {
      return onNotify("请输入当前密码，且新密码至少 6 位");
    }
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) return onNotify(data.error || "修改密码失败");
    setCurrentPassword("");
    setNewPassword("");
    onNotify("管理员密码修改成功！");
  };

  const handleImportMarkdown = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    const res = await fetch("/api/admin/markdown/import", {
      method: "POST",
      body: fd,
    });
    const data = (await res.json()) as {
      count?: number;
      results?: Array<{ title: string; action: string }>;
      error?: string;
    };
    if (!res.ok) {
      onNotify(data.error || "Markdown 导入失败");
      return;
    }
    const summary = (data.results || [])
      .map((r) => `${r.action === "created" ? "新增" : "更新"}：${r.title}`)
      .join("；");
    setImportResult(`成功同步 ${data.count} 篇：${summary}`);
    await onRefresh();
    onNotify(`成功导入 ${data.count} 篇 Markdown 文章`);
  };

  const handleUploadAvatar = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) return onNotify(data.error || "头像上传失败");
    setForm((prev) => ({ ...prev, avatarUrl: data.url! }));
    onNotify("头像已上传，点击“保存全部站点设置”即可生效");
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 左侧个人资料、双语、主题色与时间线 */}
      <div className="glass-card space-y-4 p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold">个人资料 · 中英双语 · 学术时间线</h3>
            <p className="text-xs text-slate-500">
              当前存储引擎：{storageMode === "cloud-turso" ? "云端 Turso 实时数据库" : "本地 SQLite (data/site.db)"}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSettings()}
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Save className="h-3.5 w-3.5" /> 保存全部站点设置
          </button>
        </div>

        {/* 主题光晕色切换 */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-900/5 p-3 dark:bg-white/5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Palette className="h-3.5 w-3.5" /> 液态玻璃主题色：
          </span>
          {ACCENT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setForm({ ...form, accentTheme: opt.key })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                form.accentTheme === opt.key
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "bg-white/80 text-slate-600 dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`} />
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={form.siteTitle}
            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
            placeholder="网站标题（导航栏与标签页）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="所在城市/地点"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            placeholder="中文姓名 / 昵称"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerNameEn}
            onChange={(e) => setForm({ ...form, ownerNameEn: e.target.value })}
            placeholder="英文姓名（切换 EN 模式显示）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerRole}
            onChange={(e) => setForm({ ...form, ownerRole: e.target.value })}
            placeholder="中文身份标签"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerRoleEn}
            onChange={(e) => setForm({ ...form, ownerRoleEn: e.target.value })}
            placeholder="英文身份标签 (EN)"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.statusText}
            onChange={(e) => setForm({ ...form, statusText: e.target.value })}
            placeholder="当前状态文案"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.statusEmoji}
            onChange={(e) => setForm({ ...form, statusEmoji: e.target.value })}
            placeholder="状态 Emoji（如 🔬 / ✨）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <input
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="头像 URL"
              className="flex-1 rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
            />
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
              <ImagePlus className="h-3.5 w-3.5" /> 头像
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadAvatar(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <input
            value={form.cvUrl}
            onChange={(e) => setForm({ ...form, cvUrl: e.target.value })}
            placeholder="个人简历 CV 链接（填入后首页自动出现下载按钮）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="中文个人简介"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
        <textarea
          rows={3}
          value={form.bioEn}
          onChange={(e) => setForm({ ...form, bioEn: e.target.value })}
          placeholder="英文个人简介 (English Bio)"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={form.researchText}
            onChange={(e) => setForm({ ...form, researchText: e.target.value })}
            placeholder="研究方向（逗号分隔）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.skillsText}
            onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
            placeholder="技能栈（逗号分隔）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        {/* 教育 / 科研 / 荣誉时间线可视化编辑 */}
        <div className="space-y-2.5 border-t border-slate-900/10 pt-4 dark:border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">教育背景 · 科研经历 · 荣誉时间线</span>
            <button
              type="button"
              onClick={addTimelineNode}
              className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900"
            >
              <Plus className="h-3 w-3" /> 添加节点
            </button>
          </div>
          {timeline.map((item, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-2xl border border-slate-900/8 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.type}
                  onChange={(e) =>
                    updateTimelineNode(idx, { type: e.target.value as TimelineEntry["type"] })
                  }
                  className="rounded-lg border border-slate-900/10 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-slate-900"
                >
                  <option value="education">教育</option>
                  <option value="experience">科研/经历</option>
                  <option value="award">荣誉奖项</option>
                </select>
                <input
                  value={item.period}
                  onChange={(e) => updateTimelineNode(idx, { period: e.target.value })}
                  placeholder="时间段（如 2024 – 至今）"
                  className="w-36 rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-slate-900"
                />
                <input
                  value={item.organization}
                  onChange={(e) => updateTimelineNode(idx, { organization: e.target.value })}
                  placeholder="院校 / 机构"
                  className="flex-1 rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => removeTimelineNode(idx)}
                  className="rounded-lg p-1 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                value={item.title}
                onChange={(e) => updateTimelineNode(idx, { title: e.target.value })}
                placeholder="学位 / 职位 / 奖项名称"
                className="w-full rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-slate-900"
              />
              <input
                value={item.description}
                onChange={(e) => updateTimelineNode(idx, { description: e.target.value })}
                placeholder="简介说明"
                className="w-full rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-slate-900"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            社交与学术链接（JSON 数组）
          </label>
          <textarea
            rows={4}
            value={form.socialLinksJson}
            onChange={(e) => setForm({ ...form, socialLinksJson: e.target.value })}
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 p-3 font-mono text-xs dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        <input
          value={form.footerNote}
          onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
          placeholder="页脚签名"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />
      </div>

      {/* 右侧：Markdown 双向同步中心 + 安全密码修改 */}
      <div className="space-y-5 lg:col-span-5">
        <div className="glass-card space-y-4 p-6">
          <h3 className="text-base font-bold">Markdown 双向导入与整站备份</h3>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            支持批量上传本地 `.md` 文档入库，或一键下载包含所有文章、科研 BibTeX 与动态的整站 ZIP 备份包。
          </p>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-500/35 bg-blue-500/5 p-6 text-center transition hover:bg-blue-500/10">
            <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              点击选择或批量上传 .md 文件
            </span>
            <span className="mt-1 text-xs text-slate-500">支持多选；同 slug 自动增量更新</span>
            <input
              type="file"
              accept=".md,text/markdown"
              multiple
              className="hidden"
              onChange={(e) => {
                void handleImportMarkdown(e.target.files);
                e.target.value = "";
              }}
            />
          </label>

          {importResult && (
            <div className="rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              {importResult}
            </div>
          )}

          <a
            href="/api/admin/markdown/export"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
          >
            <Download className="h-4 w-4" /> 一键导出整站 Markdown 备份包 (.zip)
          </a>
        </div>

        <div className="glass-card space-y-3 p-6">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold">修改后台管理员密码</h3>
          </div>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="当前原密码"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="新密码（至少 6 位）"
            className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <button
            type="button"
            onClick={() => void changePassword()}
            className="w-full rounded-full border border-slate-900/15 bg-white/80 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            更新管理员密码
          </button>
        </div>
      </div>
    </div>
  );
}
