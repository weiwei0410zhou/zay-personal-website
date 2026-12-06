"use client";

import { useState } from "react";
import { Download, ImagePlus, KeyRound, Save, Upload } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  storageMode: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminSettingsBackupTab({
  settings,
  storageMode,
  onRefresh,
  onNotify,
}: Props) {
  const [form, setForm] = useState({
    siteTitle: settings.siteTitle,
    ownerName: settings.ownerName,
    ownerRole: settings.ownerRole,
    tagline: settings.tagline,
    statusText: settings.statusText,
    statusEmoji: settings.statusEmoji,
    bio: settings.bio,
    location: settings.location,
    avatarUrl: settings.avatarUrl,
    email: settings.email,
    researchText: settings.researchInterests.join(", "),
    skillsText: settings.skills.join(", "),
    footerNote: settings.footerNote,
    socialLinksJson: JSON.stringify(settings.socialLinks, null, 2),
  });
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
          ownerRole: form.ownerRole,
          tagline: form.tagline,
          statusText: form.statusText,
          statusEmoji: form.statusEmoji,
          bio: form.bio,
          location: form.location,
          avatarUrl: form.avatarUrl,
          email: form.email,
          researchInterests: form.researchText
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
          skills: form.skillsText
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
          socialLinks,
          footerNote: form.footerNote,
        }),
      });
      if (!res.ok) return onNotify("保存站点设置失败");
      await onRefresh();
      onNotify("站点资料已实时更新，刷新前台即可生效！");
    } finally {
      setSaving(false);
    }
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
    const data = (await res.json()) as { error?: string; message?: string };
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
      ok?: boolean;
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
    onNotify("头像已上传，点击“保存站点资料”即可生效");
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 左侧个人资料与主页配置 */}
      <div className="glass-card space-y-3.5 p-6 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">个人资料与站点配置</h3>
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
            <Save className="h-3.5 w-3.5" /> 保存站点资料
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={form.siteTitle}
            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
            placeholder="网站标题（浏览器标签页与导航栏）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            placeholder="你的名字 / 昵称"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.ownerRole}
            onChange={(e) => setForm({ ...form, ownerRole: e.target.value })}
            placeholder="身份标签（如：AI 研究者 · 开发者）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="所在城市/地点"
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
            placeholder="状态 Emoji（如 ✨ / ☕）"
            className="rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            value={form.avatarUrl}
            onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
            placeholder="头像 URL（留空则显示精美渐变首字母）"
            className="flex-1 rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
          />
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
            <ImagePlus className="h-3.5 w-3.5" /> 上传头像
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

        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="个人简介"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />

        <input
          value={form.researchText}
          onChange={(e) => setForm({ ...form, researchText: e.target.value })}
          placeholder="研究方向（逗号分隔）"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />

        <input
          value={form.skillsText}
          onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
          placeholder="技能栈标签（逗号分隔）"
          className="w-full rounded-xl border border-slate-900/10 bg-white/80 px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60"
        />

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            社交与学术链接（JSON 数组）
          </label>
          <textarea
            rows={5}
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
            既支持将本地 Obsidian / VS Code 撰写的 `.md` 文件批量上传入库（自动识别 YAML Frontmatter），也可以一键下载包含所有文章、科研 BibTeX 与动态的整站 ZIP 备份包。
          </p>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-500/35 bg-blue-500/5 p-6 text-center transition hover:bg-blue-500/10">
            <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              点击选择或批量上传 .md 文件
            </span>
            <span className="mt-1 text-xs text-slate-500">
              支持多选；同 slug 自动增量更新
            </span>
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
            placeholder="当前原密码（本地默认 admin123456）"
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
