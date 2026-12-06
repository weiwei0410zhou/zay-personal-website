"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  FlaskConical,
  FolderKanban,
  Home,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/", label: "主页", icon: Home },
  { href: "/research", label: "科研", icon: FlaskConical },
  { href: "/projects", label: "项目", icon: FolderKanban },
  { href: "/posts", label: "文章", icon: BookOpen },
  { href: "/moments", label: "动态", icon: Sparkles },
  { href: "/collections", label: "收藏", icon: Compass },
];

export function Navbar({ siteTitle }: { siteTitle: string }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  // 管理后台有独立顶部栏，不叠加前台双导航
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* 桌面端顶部悬浮磨砂胶囊导航 */}
      <header className="sticky top-0 z-40 px-4 pt-4 pb-2">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link
            href="/"
            className="glass-pill flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-semibold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-sm">
              L
            </span>
            <span className="max-w-[180px] truncate sm:max-w-[240px]">{siteTitle}</span>
          </Link>

          <nav
            aria-label="主导航"
            className="glass-pill hidden items-center gap-1 rounded-full p-1.5 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="glass-pill flex items-center gap-1 rounded-full p-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换浅色或深色模式"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>后台</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 移动端底部固定磨砂标签栏 */}
      <nav
        aria-label="移动端底部导航"
        className="fixed inset-x-3 bottom-3 z-40 md:hidden"
      >
        <div className="glass-pill grid grid-cols-6 gap-1 rounded-2xl p-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
