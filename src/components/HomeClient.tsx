"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  Eye,
  FileDown,
  FlaskConical,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  MessageSquareHeart,
  Sparkles,
} from "lucide-react";
import type { SiteOverviewData, SocialLink, TimelineEntry } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

function renderSocialIcon(icon: SocialLink["icon"]) {
  switch (icon) {
    case "github":
      return <Github className="h-4 w-4" />;
    case "scholar":
    case "orcid":
      return <GraduationCap className="h-4 w-4" />;
    case "mail":
      return <Mail className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
}

function renderTimelineIcon(type: TimelineEntry["type"]) {
  switch (type) {
    case "education":
      return <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
    case "award":
      return <Award className="h-4 w-4 text-amber-500" />;
    default:
      return <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
  }
}

function formatDate(iso: string) {
  return iso ? iso.slice(0, 10) : "";
}

export function HomeClient({ data }: { data: SiteOverviewData }) {
  const { lang, t } = useLanguage();
  const {
    settings,
    stats,
    featuredPosts,
    featuredResearch,
    featuredProjects,
    recentMoments,
  } = data;

  const displayName = lang === "en" && settings.ownerNameEn ? settings.ownerNameEn : settings.ownerName;
  const displayRole = lang === "en" && settings.ownerRoleEn ? settings.ownerRoleEn : settings.ownerRole;
  const displayBio = lang === "en" && settings.bioEn ? settings.bioEn : settings.bio;
  const initialChar = (displayName || "W").trim().charAt(0).toUpperCase();

  return (
    <div className="animate-fade-up space-y-6">
      {/* 顶部 Bento 个人主名片区 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card relative overflow-hidden p-6 sm:p-8 lg:col-span-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="relative w-fit shrink-0">
              {settings.avatarUrl ? (
                <img
                  src={settings.avatarUrl}
                  alt={displayName}
                  className="h-20 w-20 rounded-3xl object-cover shadow-md ring-2 ring-white/85 dark:ring-white/15 sm:h-24 sm:w-24"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-3xl font-bold text-white shadow-lg sm:h-24 sm:w-24">
                  {initialChar}
                </div>
              )}
              <span
                title={settings.statusText}
                className="absolute -right-1.5 -bottom-1.5 flex h-8 w-8 items-center justify-center rounded-2xl bg-white/95 text-base shadow-md ring-1 ring-slate-900/5 dark:bg-slate-800 dark:ring-white/15"
              >
                {settings.statusEmoji || "✨"}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {settings.statusText}
                </span>
                {settings.location && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-3 py-1 text-xs text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    <MapPin className="h-3 w-3" />
                    {settings.location}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {displayName}
                </h1>
                <p className="mt-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 sm:text-base">
                  {displayRole}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[15px]">
                {displayBio}
              </p>

              {/* 社交、学术与简历 CV 按钮 */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {settings.cvUrl && (
                  <a
                    href={settings.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 dark:bg-white dark:text-slate-900 dark:hover:bg-blue-400"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>{t("下载简历 CV", "Download CV")}</span>
                  </a>
                )}
                {settings.socialLinks.map((link, idx) => (
                  <a
                    key={`${link.label}-${idx}`}
                    href={link.url}
                    target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-900 hover:text-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white dark:hover:text-slate-900"
                  >
                    {renderSocialIcon(link.icon)}
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 右侧数字花园统计 + 研究方向卡片 */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t("实时空间概览", "Live Overview")}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Eye className="h-3 w-3" /> {stats.visits} {t("次访问", "visits")}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <Link
                href="/research"
                className="rounded-2xl bg-blue-500/8 p-3 text-center transition hover:bg-blue-500/15 dark:bg-blue-400/10"
              >
                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {stats.research}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {t("科研作品", "Papers")}
                </div>
              </Link>
              <Link
                href="/posts"
                className="rounded-2xl bg-violet-500/8 p-3 text-center transition hover:bg-violet-500/15 dark:bg-violet-400/10"
              >
                <div className="text-xl font-bold text-violet-600 dark:text-violet-400">
                  {stats.posts}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {t("文章笔记", "Notes")}
                </div>
              </Link>
              <Link
                href="/moments"
                className="rounded-2xl bg-amber-500/10 p-3 text-center transition hover:bg-amber-500/20 dark:bg-amber-400/10"
              >
                <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                  {stats.moments}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {t("实时动态", "Moments")}
                </div>
              </Link>
            </div>
          </div>

          <div className="glass-card flex-1 p-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t("研究方向与技能栈", "Research Interests & Skills")}
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {settings.researchInterests.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-blue-600/10 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-900/5 pt-3 dark:border-white/10">
              {settings.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-white/10 dark:text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 学术核心成就墙（Highlights Bar） */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Link
          href="/research"
          className="glass-card glass-card-hover p-4 sm:p-5"
        >
          <div className="text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            {t("顶刊与顶会发表", "Publications")}
          </div>
          <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            5 <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">· 3 {t("篇一作", "1st-Author")}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Information Fusion / BSPC / BIBM / MICCAI / npj
          </p>
        </Link>

        <Link
          href="/research"
          className="glass-card glass-card-hover p-4 sm:p-5"
        >
          <div className="text-[11px] font-semibold tracking-wider text-violet-600 uppercase dark:text-violet-400">
            {t("最高影响因子", "Top Impact Factor")}
          </div>
          <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            IF 18.0 <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">/ 17.4</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("中科院一区 Top 双顶刊发表", "CAS Q1 Top Journals")}
          </p>
        </Link>

        <Link
          href="/projects"
          className="glass-card glass-card-hover p-4 sm:p-5"
        >
          <div className="text-[11px] font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
            {t("核心算法突破", "Key Benchmarks")}
          </div>
          <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            FID ↓41.7% <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">· F1 0.91</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            PCSC-StainNet / CTG-Fusion / TB-YOLO
          </p>
        </Link>

        <Link
          href="/research"
          className="glass-card glass-card-hover p-4 sm:p-5"
        >
          <div className="text-[11px] font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            {t("荣誉与知识产权", "Honors & Patent")}
          </div>
          <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t("优硕论文", "Best Thesis")} <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">+ {t("专利", "Patent")}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("2026 大连理工优硕 · 国家发明专利公开", "2026 DUT Outstanding Thesis & Patent")}
          </p>
        </Link>
      </section>

      {/* 教育、科研经历与荣誉时间线 */}
      {settings.timeline.length > 0 && (
        <section className="glass-card p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("教育背景 · 科研经历 · 荣誉奖项", "Education, Research & Honors")}
              </h2>
            </div>
            <span className="text-xs text-slate-400">{t("学术轨迹", "Timeline")}</span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {settings.timeline.map((item, idx) => (
              <div
                key={`${item.period}-${idx}`}
                className="rounded-2xl border border-slate-900/5 bg-white/60 p-4 transition hover:bg-white/90 dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {renderTimelineIcon(item.type)}
                    {item.period}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {lang === "en" && item.titleEn ? item.titleEn : item.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {lang === "en" && item.organizationEn ? item.organizationEn : item.organization}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === "en" && item.descriptionEn ? item.descriptionEn : item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 科研与作品 + 实时动态流 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("精选科研与学术作品", "Selected Publications & Research")}
              </h2>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {t("全部成果", "View all")} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {featuredResearch.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3.5 rounded-2xl border border-slate-900/5 bg-white/55 p-4 transition hover:bg-white/90 dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/10 sm:flex-row"
              >
                {item.teaserUrl && (
                  <img
                    src={item.teaserUrl}
                    alt={item.title}
                    className="h-28 w-full shrink-0 rounded-xl object-cover sm:w-36"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-400/20 dark:text-blue-300">
                      {item.status}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.venue} · {item.year}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.authors}</p>
                  {item.highlight && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.highlight}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("最新动态 / 碎碎念", "Live Moments")}
              </h2>
            </div>
            <Link
              href="/moments"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {t("时间线", "Timeline")} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentMoments.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-900/5 bg-white/55 p-4 dark:border-white/8 dark:bg-white/5"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    #{m.mood || "灵感"}
                  </span>
                  <span>{formatDate(m.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {m.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 最新文章笔记 + 工程项目集 + 收藏与留言板快捷卡片 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("精选文章与笔记", "Writing & Notes")}
              </h2>
            </div>
            <Link
              href="/posts"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {t("全部文章", "All notes")} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {featuredPosts.map((post) => (
              <Link
                key={post.id}
                href={`/posts/${encodeURIComponent(post.slug)}`}
                className="block rounded-2xl border border-slate-900/5 bg-white/55 p-4 transition hover:-translate-y-0.5 hover:bg-white/90 dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 font-medium text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
                    {post.category}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {post.views}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {post.likes}
                    </span>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                  {post.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {post.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="glass-card flex-1 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t("代表项目与作品", "Featured Projects")}
                </h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {t("全部项目", "All")} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {featuredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-slate-900/5 bg-white/55 p-4 dark:border-white/8 dark:bg-white/5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {proj.title}
                    </h3>
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      {proj.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{proj.tagline}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/collections"
              className="glass-card glass-card-hover flex items-center justify-between p-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-sm">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {t("照片与收藏", "Gallery")}
                  </div>
                  <div className="text-[11px] text-slate-500">{stats.collections} items</div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>

            <Link
              href="/guestbook"
              className="glass-card glass-card-hover flex items-center justify-between p-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-white shadow-sm">
                  <MessageSquareHeart className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {t("访客留言板", "Guestbook")}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {stats.guestbook} {t("条留言", "notes")}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
