"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Compass,
  Eye,
  FlaskConical,
  FolderKanban,
  Lock,
  LogOut,
  MessageSquareHeart,
  Settings,
  Sparkles,
} from "lucide-react";
import type {
  CollectionItem,
  GuestbookItem,
  IpVisitRecord,
  MomentItem,
  PostItem,
  ProjectItem,
  ResearchItem,
  SiteSettings,
  VisitAnalyticsSummary,
} from "@/lib/types";
import { AdminPostsTab } from "./AdminPostsTab";
import { AdminResearchProjectsTab } from "./AdminResearchProjectsTab";
import { AdminMomentsCollectionsTab } from "./AdminMomentsCollectionsTab";
import { AdminSettingsBackupTab } from "./AdminSettingsBackupTab";
import { AdminGuestbookTab } from "./AdminGuestbookTab";
import { AdminAnalyticsTab } from "./AdminAnalyticsTab";

type TabKey =
  | "moments"
  | "posts"
  | "research"
  | "projects"
  | "collections"
  | "guestbook"
  | "analytics"
  | "settings";

const ADMIN_TABS: Array<{ key: TabKey; label: string; icon: typeof Sparkles }> = [
  { key: "moments", label: "发动态", icon: Sparkles },
  { key: "posts", label: "文章笔记", icon: BookOpen },
  { key: "research", label: "科研作品", icon: FlaskConical },
  { key: "projects", label: "项目集", icon: FolderKanban },
  { key: "collections", label: "照片/收藏", icon: Compass },
  { key: "guestbook", label: "留言管理", icon: MessageSquareHeart },
  { key: "analytics", label: "访问明细", icon: Activity },
  { key: "settings", label: "资料与备份", icon: Settings },
];

export function AdminDashboard() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [storageMode, setStorageMode] = useState("local-sqlite");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("moments");
  const [toast, setToast] = useState("");

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [research, setResearch] = useState<ResearchItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [moments, setMoments] = useState<MomentItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookItem[]>([]);
  const [analytics, setAnalytics] = useState<VisitAnalyticsSummary>({
    dailyVisitors: 0,
    monthlyVisitors: 0,
    totalVisitors: 0,
    totalViews: 0,
    currentIpMasked: "",
    currentIpHits: 0,
  });
  const [topIps, setTopIps] = useState<IpVisitRecord[]>([]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    const [sRes, pRes, rRes, prRes, mRes, cRes, gRes, aRes] = await Promise.all([
      fetch("/api/admin/settings"),
      fetch("/api/posts?all=1"),
      fetch("/api/research"),
      fetch("/api/projects"),
      fetch("/api/moments"),
      fetch("/api/collections"),
      fetch("/api/guestbook"),
      fetch("/api/analytics?details=1"),
    ]);
    if (sRes.ok) setSettings(((await sRes.json()) as { settings: SiteSettings }).settings);
    if (pRes.ok) setPosts(((await pRes.json()) as { items: PostItem[] }).items);
    if (rRes.ok) setResearch(((await rRes.json()) as { items: ResearchItem[] }).items);
    if (prRes.ok) setProjects(((await prRes.json()) as { items: ProjectItem[] }).items);
    if (mRes.ok) setMoments(((await mRes.json()) as { items: MomentItem[] }).items);
    if (cRes.ok) setCollections(((await cRes.json()) as { items: CollectionItem[] }).items);
    if (gRes.ok) setGuestbook(((await gRes.json()) as { items: GuestbookItem[] }).items);
    if (aRes.ok) {
      const aData = (await aRes.json()) as VisitAnalyticsSummary & { topIps?: IpVisitRecord[] };
      setAnalytics({
        dailyVisitors: aData.dailyVisitors ?? 0,
        monthlyVisitors: aData.monthlyVisitors ?? 0,
        totalVisitors: aData.totalVisitors ?? 0,
        totalViews: aData.totalViews ?? 0,
        currentIpMasked: aData.currentIpMasked ?? "",
        currentIpHits: aData.currentIpHits ?? 0,
      });
      setTopIps(aData.topIps || []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = (await res.json()) as { authenticated: boolean; storageMode: string };
        setAuthed(data.authenticated);
        setStorageMode(data.storageMode || "local-sqlite");
        if (data.authenticated) {
          await loadAll();
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setLoginError(data.error || "登录失败");
      return;
    }
    setAuthed(true);
    setPassword("");
    await loadAll();
    notify("欢迎回来！所有更改均会秒级实时生效");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
  };

  if (checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-card px-8 py-5 text-sm text-slate-500">正在检查后台会话...</div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto mt-12 max-w-md space-y-4">
        <Link
          href="/"
          className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 返回个人主页
        </Link>

        <form onSubmit={handleLogin} className="glass-card space-y-4 p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">登录个人管理后台</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              支持手机与电脑端随时实时更新动态、文章、科研作品、学术时间线与照片墙。
            </p>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入管理员密码"
            autoFocus
            className="w-full rounded-xl border border-slate-900/10 bg-white/85 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          {loginError && <p className="text-xs font-medium text-red-500">{loginError}</p>}
          <button
            type="submit"
            className="w-full rounded-full bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            进入实时控制中心
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed top-5 right-5 z-50 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl dark:bg-white dark:text-slate-900">
          {toast}
        </div>
      )}

      {/* 后台顶部控制栏 + 数据看板 */}
      <header className="glass-card space-y-4 p-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 查看前台
            </Link>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white">
                实时内容管理后台 V2.0
              </h1>
              <p className="text-[11px] text-slate-500">
                支持 Ctrl+V 粘贴截图上传 · 草稿防丢 · 秒级云端同步
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/5 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-red-500/10 hover:text-red-600 dark:bg-white/10 dark:text-slate-300"
          >
            <LogOut className="h-3.5 w-3.5" /> 退出登录
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
          <div className="rounded-xl bg-blue-500/8 px-3.5 py-2.5">
            <div className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <Eye className="h-3 w-3" /> 今日访客
            </div>
            <div className="mt-0.5 text-lg font-bold text-blue-600 dark:text-blue-400">
              {analytics.dailyVisitors}
            </div>
          </div>
          <div className="rounded-xl bg-violet-500/8 px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500">本月访客</div>
            <div className="mt-0.5 text-lg font-bold text-violet-600 dark:text-violet-400">
              {analytics.monthlyVisitors}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/8 px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500">总访客人数</div>
            <div className="mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {analytics.totalVisitors}
            </div>
          </div>
          <div className="rounded-xl bg-amber-500/10 px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500">总访问次数</div>
            <div className="mt-0.5 text-lg font-bold text-amber-600 dark:text-amber-400">
              {analytics.totalViews}
            </div>
          </div>
          <div className="rounded-xl bg-slate-500/8 px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500">科研 / 文章</div>
            <div className="mt-0.5 text-lg font-bold text-slate-700 dark:text-slate-200">
              {research.length} / {posts.length}
            </div>
          </div>
          <div className="rounded-xl bg-pink-500/8 px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500">访客留言</div>
            <div className="mt-0.5 text-lg font-bold text-pink-600 dark:text-pink-400">
              {guestbook.length}
            </div>
          </div>
        </div>
      </header>

      {/* 模块切换胶囊栏 */}
      <div className="glass-pill flex flex-wrap gap-1.5 rounded-2xl p-1.5">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "posts" && (
        <AdminPostsTab posts={posts} onRefresh={loadAll} onNotify={notify} />
      )}
      {activeTab === "research" && (
        <AdminResearchProjectsTab
          mode="research"
          research={research}
          projects={projects}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}
      {activeTab === "projects" && (
        <AdminResearchProjectsTab
          mode="projects"
          research={research}
          projects={projects}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}
      {activeTab === "moments" && (
        <AdminMomentsCollectionsTab
          mode="moments"
          moments={moments}
          collections={collections}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}
      {activeTab === "collections" && (
        <AdminMomentsCollectionsTab
          mode="collections"
          moments={moments}
          collections={collections}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}
      {activeTab === "guestbook" && (
        <AdminGuestbookTab guestbook={guestbook} onRefresh={loadAll} onNotify={notify} />
      )}
      {activeTab === "analytics" && (
        <AdminAnalyticsTab summary={analytics} topIps={topIps} onRefresh={loadAll} />
      )}
      {activeTab === "settings" && settings && (
        <AdminSettingsBackupTab
          settings={settings}
          storageMode={storageMode}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}
    </div>
  );
}
