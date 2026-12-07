"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  FlaskConical,
  FolderKanban,
  Home,
  Languages,
  MessageSquareHeart,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";

const NAV_ITEMS = [
  { href: "/", zh: "主页", en: "Home", icon: Home },
  { href: "/research", zh: "科研", en: "Research", icon: FlaskConical },
  { href: "/projects", zh: "项目", en: "Projects", icon: FolderKanban },
  { href: "/posts", zh: "文章", en: "Notes", icon: BookOpen },
  { href: "/moments", zh: "动态", en: "Moments", icon: Sparkles },
  { href: "/collections", zh: "收藏", en: "Curated", icon: Compass },
  { href: "/guestbook", zh: "留言", en: "Guestbook", icon: MessageSquareHeart },
];

export function Navbar({ siteTitle }: { siteTitle: string }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const openSearch = () => {
    window.dispatchEvent(new Event("open-command-palette"));
  };

  return (
    <>
      {/* 桌面端顶部悬浮液态玻璃胶囊导航 */}
      <header className="sticky top-0 z-40 px-4 pt-4 pb-2">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5">
          <Link
            href="/"
            className="glass-pill flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-semibold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-sm">
              W
            </span>
            <span className="max-w-[140px] truncate sm:max-w-[200px]">{siteTitle}</span>
          </Link>

          <nav
            aria-label="主导航"
            className="glass-pill hidden items-center gap-0.5 rounded-full p-1.5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t(item.zh, item.en)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="glass-pill flex shrink-0 items-center gap-1 rounded-full p-1.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="全站搜索"
              title="全站搜索 (Ctrl+K)"
              className="flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden rounded border border-slate-900/10 px-1 py-0.5 text-[10px] text-slate-400 sm:inline dark:border-white/15">
                ⌘K
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label="切换中英文"
              title="切换中英文 (ZH / EN)"
              className="flex h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === "zh" ? "EN" : "中"}</span>
            </button>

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
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition hover:bg-blue-700"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{t("后台", "Admin")}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 移动端与平板底部固定磨砂胶囊导航 */}
      <nav
        aria-label="移动端底部导航"
        className="fixed inset-x-2.5 bottom-3 z-40 lg:hidden"
      >
        <div className="glass-pill grid grid-cols-7 gap-0.5 rounded-2xl p-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate">{t(item.zh, item.en)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
