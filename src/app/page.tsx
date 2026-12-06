import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FlaskConical,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import { getSiteOverview } from "@/lib/queries";
import type { SocialLink } from "@/lib/types";

export const dynamic = "force-dynamic";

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

function formatDate(iso: string) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default async function HomePage() {
  const {
    settings,
    stats,
    featuredPosts,
    featuredResearch,
    featuredProjects,
    recentMoments,
  } = await getSiteOverview();

  const initialChar = (settings.ownerName || "Me").trim().charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
      {/* 顶部 Bento 个人主名片区 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 左侧主简介卡 */}
        <div className="glass-card relative overflow-hidden p-6 sm:p-8 lg:col-span-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="relative w-fit shrink-0">
              {settings.avatarUrl ? (
                <img
                  src={settings.avatarUrl}
                  alt={settings.ownerName}
                  className="h-20 w-20 rounded-3xl object-cover shadow-md ring-2 ring-white/80 dark:ring-white/15 sm:h-24 sm:w-24"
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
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
                  {settings.ownerName}
                </h1>
                <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400 sm:text-base">
                  {settings.ownerRole}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[15px]">
                {settings.bio}
              </p>

              {/* 社交与学术链接 */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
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
                实时空间概览
              </h2>
              <span className="text-xs text-slate-400">Live Sync</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <Link
                href="/research"
                className="rounded-2xl bg-blue-500/8 p-3 text-center transition hover:bg-blue-500/15 dark:bg-blue-400/10"
              >
                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {stats.research}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">科研作品</div>
              </Link>
              <Link
                href="/posts"
                className="rounded-2xl bg-violet-500/8 p-3 text-center transition hover:bg-violet-500/15 dark:bg-violet-400/10"
              >
                <div className="text-xl font-bold text-violet-600 dark:text-violet-400">
                  {stats.posts}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">文章笔记</div>
              </Link>
              <Link
                href="/moments"
                className="rounded-2xl bg-amber-500/10 p-3 text-center transition hover:bg-amber-500/20 dark:bg-amber-400/10"
              >
                <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                  {stats.moments}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">实时动态</div>
              </Link>
            </div>
          </div>

          <div className="glass-card flex-1 p-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              研究方向与技能栈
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

      {/* 科研与作品 + 实时动态流 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">科研与学术作品</h2>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              全部成果 <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {featuredResearch.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-900/5 bg-white/55 p-4 transition hover:bg-white/85 dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/10"
              >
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
            ))}
          </div>
        </div>

        <div className="glass-card p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">最新动态 / 碎碎念</h2>
            </div>
            <Link
              href="/moments"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              时间线 <ArrowUpRight className="h-3.5 w-3.5" />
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

      {/* 最新文章笔记 + 工程项目集 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">精选文章与笔记</h2>
            </div>
            <Link
              href="/posts"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              全部文章 <ArrowUpRight className="h-3.5 w-3.5" />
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
                  <span>{formatDate(post.createdAt)}</span>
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

        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="glass-card flex-1 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">代表项目与作品</h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                全部项目 <ArrowUpRight className="h-3.5 w-3.5" />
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
                  <div className="mt-2 flex flex-wrap gap-1">
                    {proj.techStack.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-slate-900/5 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/collections"
            className="glass-card glass-card-hover flex items-center justify-between p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-sm">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  照片墙 · 书影音 · 资源收藏
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  共收录 {stats.collections} 项精选记录
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>
      </section>
    </div>
  );
}
