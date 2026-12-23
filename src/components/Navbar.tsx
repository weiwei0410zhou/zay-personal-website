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
      {/* 1:1 参考图通栏深邃石墨黑顶栏 */}
      <header className="sticky top-0 z-40 border-b border-[#2a2f37] bg-[#181b20] text-[#e6edf3]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* 左侧：暖赤陶橙 ZW 方形徽标 + 站点标题 + 文字导航链接 */}
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-white transition hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#b45309] text-xs font-extrabold tracking-tight text-white shadow-sm">
                ZW
              </span>
              <span className="max-w-[170px] truncate sm:max-w-[230px]">{siteTitle}</span>
            </Link>

            <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-3 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                      active ? "text-white" : "text-[#9ca3af] hover:text-white"
                    }`}
                  >
                    <span>{t(item.zh, item.en)}</span>
                    {active && (
                      <span className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full bg-[#d97706]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* 右侧：深色搜索框按钮 + 双语/明暗切换 + 低调后台入口 */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="全站搜索"
              className="flex h-8 items-center justify-between gap-3 rounded-md border border-[#30363d] bg-[#22272e] px-3 text-xs text-[#8b949e] transition hover:border-[#6e7681] hover:text-[#e6edf3] sm:w-40"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{t("搜索…", "Search…")}</span>
              </span>
              <kbd className="hidden font-mono text-[10px] text-[#768390] sm:inline">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label="切换中英文"
              title="切换中英文 (ZH / EN)"
              className="flex h-8 items-center gap-1 rounded-md border border-[#30363d] bg-[#22272e] px-2 text-xs font-medium text-[#adbac7] transition hover:border-[#6e7681] hover:text-white"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === "zh" ? "EN" : "中"}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换浅色或深色模式"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#30363d] bg-[#22272e] text-[#adbac7] transition hover:border-[#6e7681] hover:text-white"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <Link
              href="/admin"
              title={t("进入管理后台", "Admin Dashboard")}
              className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#b45309]/70 bg-[#b45309]/20 px-2.5 text-xs font-medium whitespace-nowrap text-[#fbbf24] transition hover:bg-[#b45309] hover:text-white"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("后台", "Admin")}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 移动端与平板底部固定干净导航栏 */}
      <nav
        aria-label="移动端底部导航"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d8dee4] bg-white/95 backdrop-blur-md dark:border-[#30363d] dark:bg-[#161b22]/95 lg:hidden"
      >
        <div className="grid grid-cols-7 gap-0.5 px-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[10px] font-medium transition ${
                  active
                    ? "text-[#b45309] dark:text-[#f59e0b]"
                    : "text-slate-500 dark:text-slate-400"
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
