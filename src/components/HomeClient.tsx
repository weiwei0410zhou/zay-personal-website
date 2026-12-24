"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  FileDown,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquareHeart,
  Pin,
  Sparkles,
} from "lucide-react";
import type {
  ResearchItem,
  SiteOverviewData,
  TimelineEntry,
  VisitAnalyticsSummary,
} from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

const PINNED_STYLES = [
  { bar: "top-bar-blue", dot: "bg-blue-600" },
  { bar: "top-bar-purple", dot: "bg-violet-600" },
  { bar: "top-bar-green", dot: "bg-emerald-600" },
  { bar: "top-bar-amber", dot: "bg-[#b45309]" },
];

function extractShortVenue(venue: string): string {
  const clean = venue.split("(")[0].split("（")[0].split(",")[0].trim();
  if (clean.length > 32) {
    if (clean.includes("Biomedical Signal Processing")) return "BSPC";
    return clean.slice(0, 30) + "…";
  }
  return clean || "Publication";
}

function extractRoleSummary(item: ResearchItem): string {
  const parts: string[] = [];
  if (item.authors.includes("第一作者") || item.tags.includes("第一作者")) {
    parts.push("第一作者");
  } else if (item.authors.includes("第三作者")) {
    parts.push("第三作者");
  } else if (item.authors.includes("第七作者")) {
    parts.push("合作发表");
  } else if (item.venue.includes("专利")) {
    parts.push("第二发明人");
  } else {
    parts.push(item.status);
  }

  const ifMatch = item.venue.match(/IF\s*=\s*[\d.]+/i);
  if (ifMatch) {
    parts.push(ifMatch[0].replace("=", " "));
  } else if (item.venue.includes("CCF B")) {
    parts.push("CCF B · 会议论文");
  } else if (item.venue.includes("专利")) {
    parts.push("国家发明专利");
  } else {
    parts.push(`${item.year}`);
  }
  return parts.join(" · ");
}

function renderTimelineIcon(type: TimelineEntry["type"]) {
  switch (type) {
    case "education":
      return <GraduationCap className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />;
    case "award":
      return <Award className="h-3.5 w-3.5 text-[#b45309] dark:text-amber-400" />;
    default:
      return <Briefcase className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />;
  }
}

export function HomeClient({ data }: { data: SiteOverviewData }) {
  const { lang, t } = useLanguage();
  const [copiedEmail, setCopiedEmail] = useState("");
  const {
    settings,
    stats,
    featuredPosts,
    featuredResearch,
    recentMoments,
  } = data;

  const [visitStats, setVisitStats] = useState<VisitAnalyticsSummary>({
    dailyVisitors: stats.dailyVisitors || 0,
    monthlyVisitors: stats.monthlyVisitors || 0,
    totalVisitors: stats.totalVisitors || 0,
    totalViews: stats.visits || 1,
    currentIpMasked: "",
    currentIpHits: 0,
  });

  useEffect(() => {
    if (typeof window !== "undefined" && window.__SITE_ANALYTICS__) {
      setVisitStats(window.__SITE_ANALYTICS__);
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<VisitAnalyticsSummary>).detail;
      if (detail) setVisitStats(detail);
    };
    window.addEventListener("site-analytics-updated", handler);
    return () => window.removeEventListener("site-analytics-updated", handler);
  }, []);

  const emailLinks = settings.socialLinks.filter(
    (l) => l.icon === "mail" || l.url.startsWith("mailto:")
  );
  const profileLinks = settings.socialLinks.filter(
    (l) => l.icon !== "mail" && !l.url.startsWith("mailto:")
  );

  const copyAddr = async (addr: string) => {
    try {
      await navigator.clipboard.writeText(addr);
      setCopiedEmail(addr);
      setTimeout(() => setCopiedEmail((cur) => (cur === addr ? "" : cur)), 1600);
    } catch {}
  };

  const displayName =
    lang === "en" && settings.ownerNameEn ? settings.ownerNameEn : settings.ownerName;
  const displayBio = lang === "en" && settings.bioEn ? settings.bioEn : settings.bio;
  const displayRole =
    lang === "en" && settings.ownerRoleEn ? settings.ownerRoleEn : settings.ownerRole;

  const shortStatus =
    settings.statusText.length > 18 ? "计算病理 · 生成式 AI" : settings.statusText;

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* ==================== 左侧：GitHub 学术个人侧栏 ==================== */}
      <aside className="space-y-5 lg:col-span-3">
        {/* 超大圆形头像 + 暖赤陶棕外环 + 悬浮状态小胶囊 */}
        <div className="relative mx-auto w-56 sm:w-60 lg:mx-0 lg:w-full">
          <div className="aspect-square w-full overflow-hidden rounded-full border-[2.5px] border-[#b45309] bg-[#e5e7eb] shadow-sm dark:border-[#d97706] dark:bg-[#21262d]">
            {settings.avatarUrl ? (
              <img
                src={settings.avatarUrl === "/avatar.jpg" ? "/avatar.jpg?v=2" : settings.avatarUrl}
                alt={`${settings.ownerName} (${settings.ownerNameEn}) - 大连理工大学个人主页`}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-center text-sm text-[#6b7280] dark:text-[#8b949e]">
                <span className="font-medium">{t("个人照片", "Profile Photo")}</span>
                <span className="mt-1 text-[11px] opacity-75">
                  {t("可在后台一键上传", "Upload in Admin")}
                </span>
              </div>
            )}
          </div>

          <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-[#d8dee4] bg-white px-3 py-1 text-xs font-medium text-[#1f2328] shadow-sm dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="max-w-[140px] truncate">{shortStatus}</span>
          </div>
        </div>

        {/* 姓名与定位 */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f2328] dark:text-white">
            {displayName}
          </h1>
          {settings.ownerNameEn && lang === "zh" && (
            <p className="mt-0.5 text-base font-normal text-[#59636e] dark:text-[#8b949e]">
              {settings.ownerNameEn}
            </p>
          )}
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#59636e] dark:text-[#8b949e]">
            {displayRole}
          </p>
        </div>

        {/* 两枚通栏主次操作按钮（严格动态精确计数） */}
        <div className="space-y-2.5">
          <Link
            href="/research"
            className="flex w-full items-center justify-center rounded-lg bg-[#b45309] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#9a3412]"
          >
            {t(`查看科研作品 (${stats.research})`, `Publications (${stats.research})`)}
          </Link>
          <Link
            href="/posts"
            className="flex w-full items-center justify-center rounded-lg border border-[#d8dee4] bg-white px-4 py-2.5 text-sm font-semibold text-[#1f2328] transition hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3] dark:hover:bg-[#1c2128]"
          >
            {t(`文章笔记 (${stats.posts})`, `Writing & Notes (${stats.posts})`)}
          </Link>
          {settings.cvUrl && (
            <a
              href={settings.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#d8dee4] bg-[#f6f8fa] px-4 py-2 text-xs font-semibold text-[#1f2328] transition hover:border-[#b45309] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3]"
            >
              <FileDown className="h-3.5 w-3.5" />
              {t("下载 PDF 简历 (CV)", "Download CV")}
            </a>
          )}
        </div>

        {/* 分割线 + 学术身份信息 + 暖橙链接 */}
        <div className="space-y-2.5 border-t border-[#d8dee4] pt-4 text-[13px] text-[#59636e] dark:border-[#30363d] dark:text-[#8b949e]">
          {settings.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#b45309]" />
              <span>{settings.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 shrink-0 text-[#1f2328] dark:text-[#e6edf3]" />
            <span>{t("生物医学工程硕士 · 2023–2026", "M.S. Biomedical Engineering · 2023–2026")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{t("2026 年度校优秀硕士学位论文", "2026 DUT Outstanding Thesis")}</span>
          </div>

          {/* 学术主页链接（GitHub / Google Scholar / ORCID） */}
          {profileLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-2 text-[13px] font-medium">
              {profileLinks.map((link, idx) => (
                <span key={`${link.label}-${idx}`} className="inline-flex items-center gap-2">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#b45309] transition hover:underline dark:text-[#f59e0b]"
                  >
                    {link.label}
                  </a>
                  {idx < profileLinks.length - 1 && <span className="text-[#8b949e]">·</span>}
                </span>
              ))}
            </div>
          )}

          {/* ORCID 编号清晰展示（若已配置完整 ORCID URL） */}
          {profileLinks.some((l) => l.url.includes("orcid.org/00")) && (
            <div className="text-[11.5px] font-mono text-[#59636e] dark:text-[#8b949e]">
              ORCID:{" "}
              {profileLinks
                .find((l) => l.url.includes("orcid.org/00"))
                ?.url.replace(/^https?:\/\/orcid\.org\//i, "")}
            </div>
          )}

          {/* 联系邮箱卡片组（支持直接发信与一键复制） */}
          {emailLinks.length > 0 && (
            <div className="space-y-1.5 border-t border-[#d8dee4] pt-3.5 dark:border-[#30363d]">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                <Mail className="h-3.5 w-3.5 text-[#b45309]" />
                <span>{t("联系邮箱", "Emails")}</span>
              </div>
              <div className="space-y-1.5">
                {emailLinks.map((item, idx) => {
                  const addr = item.url.replace(/^mailto:/i, "");
                  const isCopied = copiedEmail === addr;
                  return (
                    <div
                      key={`${addr}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#d8dee4] bg-white px-2.5 py-1.5 text-[11.5px] dark:border-[#30363d] dark:bg-[#161b22]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-medium text-[#8b949e]">{item.label}</div>
                        <a
                          href={item.url}
                          className="block truncate font-mono text-[11.5px] text-[#1f2328] hover:text-[#b45309] hover:underline dark:text-[#e6edf3]"
                        >
                          {addr}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyAddr(addr)}
                        title={t("复制邮箱", "Copy email")}
                        className="shrink-0 rounded p-1 text-[#59636e] transition hover:bg-[#f6f8fa] hover:text-[#b45309] dark:text-[#8b949e] dark:hover:bg-[#21262d]"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== 右侧：主内容区 ==================== */}
      <div className="space-y-6 lg:col-span-9">
        {/* 1. README 个人介绍卡片 + Shields.io 双色徽章 */}
        <section className="glass-card p-6">
          <h2 className="text-lg font-bold tracking-tight text-[#1f2328] dark:text-white">
            👋 {t(`你好，我是${settings.ownerName}`, `Hi, I'm ${displayName}`)}
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.85] text-[#374151] dark:text-[#c9d1d9]">
            {displayBio}
          </p>

          {/* Shields.io 风格双色学术徽章条 */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex overflow-hidden rounded text-[11px] font-semibold">
              <span className="bg-[#4b5563] px-2 py-0.5 text-white">DUT</span>
              <span className="bg-[#2563eb] px-2 py-0.5 text-white">
                {t("生物医学工程", "Biomedical Eng")}
              </span>
            </span>
            <span className="inline-flex overflow-hidden rounded text-[11px] font-semibold">
              <span className="bg-[#4b5563] px-2 py-0.5 text-white">
                {t("优硕论文", "Best Thesis")}
              </span>
              <span className="bg-[#16a34a] px-2 py-0.5 text-white">2026</span>
            </span>
            <span className="inline-flex overflow-hidden rounded text-[11px] font-semibold">
              <span className="bg-[#4b5563] px-2 py-0.5 text-white">
                {t("最高 IF", "Top IF")}
              </span>
              <span className="bg-[#7c3aed] px-2 py-0.5 text-white">18.0</span>
            </span>
            <span className="inline-flex overflow-hidden rounded text-[11px] font-semibold">
              <span className="bg-[#4b5563] px-2 py-0.5 text-white">
                {t("一作论文", "1st Author")}
              </span>
              <span className="bg-[#b45309] px-2 py-0.5 text-white">
                {stats.firstAuthorPapers} {t("篇", "papers")}
              </span>
            </span>
          </div>
        </section>

        {/* 2. 顶部 3px 彩条 4 列精确统计卡片 */}
        <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <Link href="/research" className="glass-card glass-card-hover top-bar-blue p-4">
            <div className="text-2xl font-bold text-[#2563eb] dark:text-blue-400">
              {stats.research}
            </div>
            <div className="mt-1 text-xs text-[#59636e] dark:text-[#8b949e]">
              {t("科研作品", "Research Works")}
            </div>
          </Link>

          <Link href="/research" className="glass-card glass-card-hover top-bar-purple p-4">
            <div className="text-2xl font-bold text-[#7c3aed] dark:text-violet-400">
              {stats.papers}
            </div>
            <div className="mt-1 text-xs text-[#59636e] dark:text-[#8b949e]">
              {t("发表论文", "Published Papers")}
            </div>
          </Link>

          <Link href="/posts" className="glass-card glass-card-hover top-bar-green p-4">
            <div className="text-2xl font-bold text-[#16a34a] dark:text-emerald-400">
              {stats.posts}
            </div>
            <div className="mt-1 text-xs text-[#59636e] dark:text-[#8b949e]">
              {t("文章笔记", "Notes & Posts")}
            </div>
          </Link>

          <Link href="/research" className="glass-card glass-card-hover top-bar-amber p-4">
            <div className="text-2xl font-bold text-[#b45309] dark:text-amber-400">
              {stats.patents}
            </div>
            <div className="mt-1 text-xs text-[#59636e] dark:text-[#8b949e]">
              {t("发明专利", "Invention Patent")}
            </div>
          </Link>
        </section>

        {/* 3. 代表性发表 Pinned（2×2 卡片网格，1:1 参考图） */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <h2 className="text-base font-bold text-[#1f2328] dark:text-white">
                {t("代表性发表", "Selected Publications")}
              </h2>
              <span className="text-xs text-[#8b949e]">Pinned</span>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#b45309] hover:underline dark:text-[#f59e0b]"
            >
              {t(`查看全部 (${stats.research})`, `View all (${stats.research})`)}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {featuredResearch.slice(0, 4).map((item, idx) => {
              const style = PINNED_STYLES[idx % PINNED_STYLES.length];
              const shortVenue = extractShortVenue(item.venue);
              const roleSummary = extractRoleSummary(item);
              const primaryTag =
                item.tags.find((tg) => !tg.includes("作者") && !tg.startsWith("IF")) ||
                item.tags[0] ||
                "Medical AI";

              return (
                <Link
                  key={item.id}
                  href="/research"
                  className={`glass-card glass-card-hover ${style.bar} flex flex-col justify-between p-4`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-bold text-[#b45309] dark:text-[#f59e0b]">
                        <Pin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{shortVenue}</span>
                      </span>
                      <span className="shrink-0 rounded-full border border-[#d8dee4] px-2 py-0.5 text-[11px] font-medium text-[#59636e] dark:border-[#30363d] dark:text-[#8b949e]">
                        {item.status === "Award" ? "Patent" : "Public"}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-medium text-[#374151] dark:text-[#c9d1d9]">
                      {roleSummary}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#59636e] dark:text-[#8b949e]">
                      {item.title}
                    </p>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-[11.5px] text-[#59636e] dark:text-[#8b949e]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                      Python / PyTorch
                    </span>
                    <span className="rounded bg-[#eef2f6] px-2 py-0.5 text-[11px] text-[#4b5563] dark:bg-[#21262d] dark:text-[#adbac7]">
                      {primaryTag}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. 研究方向（淡蓝胶囊标签组） */}
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-[#1f2328] dark:text-white">
            {t("研究方向", "Research Interests")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {settings.researchInterests.map((item) => (
              <span
                key={item}
                className="rounded-full bg-[#e8f1fb] px-3.5 py-1 text-xs font-medium text-[#1d4ed8] dark:bg-blue-500/15 dark:text-blue-300"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* 5. 教育与科研轨迹（极简白卡双列） */}
        {settings.timeline.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#1f2328] dark:text-white">
              {t("教育与科研轨迹", "Education & Research Timeline")}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {settings.timeline.map((item, idx) => (
                <div key={`${item.period}-${idx}`} className="glass-card p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#59636e] dark:text-[#8b949e]">
                    {renderTimelineIcon(item.type)}
                    <span>{item.period}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#1f2328] dark:text-white">
                    {lang === "en" && item.titleEn ? item.titleEn : item.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#b45309] dark:text-[#f59e0b]">
                    {lang === "en" && item.organizationEn ? item.organizationEn : item.organization}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#59636e] dark:text-[#8b949e]">
                    {lang === "en" && item.descriptionEn ? item.descriptionEn : item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. 最新科研笔记 + 实时动态双栏收尾 */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="glass-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1f2328] dark:text-white">
                <BookOpen className="h-4 w-4 text-[#16a34a]" />
                {t("精选文章笔记", "Recent Notes")}
              </h2>
              <Link href="/posts" className="text-xs text-[#b45309] hover:underline">
                {t("全部", "All")} →
              </Link>
            </div>
            <div className="divide-y divide-[#e5e7eb] dark:divide-[#21262d]">
              {featuredPosts.map((p) => (
                <Link
                  key={p.id}
                  href={`/posts/${encodeURIComponent(p.slug)}`}
                  className="block py-2.5 first:pt-0 last:pb-0 hover:text-[#b45309]"
                >
                  <div className="line-clamp-1 text-[13.5px] font-semibold text-[#1f2328] transition hover:text-[#b45309] dark:text-[#e6edf3]">
                    {p.title}
                  </div>
                  <div className="mt-1 text-[11.5px] text-[#59636e] dark:text-[#8b949e]">
                    {p.category} · {p.createdAt.slice(0, 10)}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="glass-card flex flex-col justify-between p-5">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1f2328] dark:text-white">
                  <Sparkles className="h-4 w-4 text-[#b45309]" />
                  {t("最新动态", "Latest Moments")}
                </h2>
                <Link href="/moments" className="text-xs text-[#b45309] hover:underline">
                  {t("时间线", "Timeline")} →
                </Link>
              </div>
              <div className="space-y-3">
                {recentMoments.slice(0, 2).map((m) => (
                  <div key={m.id} className="text-xs leading-relaxed text-[#374151] dark:text-[#c9d1d9]">
                    <span className="mr-1.5 font-semibold text-[#b45309]">#{m.mood}</span>
                    <span className="line-clamp-2">{m.content}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-3 text-xs text-[#59636e] dark:border-[#21262d] dark:text-[#8b949e]">
              <span>
                {t(`总访问 ${visitStats.totalViews} 次`, `${visitStats.totalViews} total views`)}
              </span>
              <Link
                href="/guestbook"
                className="inline-flex items-center gap-1 font-medium text-[#b45309] hover:underline"
              >
                <MessageSquareHeart className="h-3.5 w-3.5" />
                {t(`访客留言 (${stats.guestbook})`, `Guestbook (${stats.guestbook})`)}
              </Link>
            </div>
          </div>
        </section>

        {/* 7. 实时访问统计条（单日 / 单月 / 总访问人数 + 当前 IP 访问次数） */}
        <section className="glass-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1f2328] dark:text-white">
              <Activity className="h-4 w-4 text-[#b45309]" />
              {t("实时访客统计", "Live Visitor Analytics")}
            </h2>
            <span className="text-[11.5px] text-[#59636e] dark:text-[#8b949e]">
              {visitStats.currentIpMasked
                ? t(
                    `当前 IP (${visitStats.currentIpMasked}) 已访问 ${visitStats.currentIpHits} 次`,
                    `Your IP (${visitStats.currentIpMasked}): ${visitStats.currentIpHits} visits`
                  )
                : t("按北京时间去重统计独立访客", "Unique visitors by IP (UTC+8)")}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#e5e7eb] bg-[#f6f8fa] px-3.5 py-2.5 dark:border-[#21262d] dark:bg-[#0d1117]">
              <div className="text-lg font-bold text-[#2563eb] dark:text-blue-400">
                {visitStats.dailyVisitors}
              </div>
              <div className="text-[11px] text-[#59636e] dark:text-[#8b949e]">
                {t("今日访问人数", "Today Visitors")}
              </div>
            </div>
            <div className="rounded-lg border border-[#e5e7eb] bg-[#f6f8fa] px-3.5 py-2.5 dark:border-[#21262d] dark:bg-[#0d1117]">
              <div className="text-lg font-bold text-[#7c3aed] dark:text-violet-400">
                {visitStats.monthlyVisitors}
              </div>
              <div className="text-[11px] text-[#59636e] dark:text-[#8b949e]">
                {t("本月访问人数", "Monthly Visitors")}
              </div>
            </div>
            <div className="rounded-lg border border-[#e5e7eb] bg-[#f6f8fa] px-3.5 py-2.5 dark:border-[#21262d] dark:bg-[#0d1117]">
              <div className="text-lg font-bold text-[#16a34a] dark:text-emerald-400">
                {visitStats.totalVisitors}
              </div>
              <div className="text-[11px] text-[#59636e] dark:text-[#8b949e]">
                {t("总访问人数", "Total Visitors")}
              </div>
            </div>
            <div className="rounded-lg border border-[#e5e7eb] bg-[#f6f8fa] px-3.5 py-2.5 dark:border-[#21262d] dark:bg-[#0d1117]">
              <div className="text-lg font-bold text-[#b45309] dark:text-amber-400">
                {visitStats.currentIpHits}
              </div>
              <div className="text-[11px] text-[#59636e] dark:text-[#8b949e]">
                {t("本 IP 访问次数", "This IP Visits")}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
