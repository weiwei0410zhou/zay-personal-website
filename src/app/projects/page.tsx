import type { Metadata } from "next";
import { ExternalLink, FolderKanban, Github } from "lucide-react";
import { listProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "项目与科研课题",
  description:
    "周伟伟（大连理工大学）核心科研课题与工程项目：PCSC-StainNet、CTG-Fusion、TB-YOLO 等计算病理与生成式 AI 作品。",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const items = await listProjects();

  return (
    <div className="space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <FolderKanban className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Portfolio</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          项目与作品集
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          独立开发的产品、开源工具、实验系统与创意作品展示。
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((proj) => (
          <article key={proj.id} className="glass-card glass-card-hover flex flex-col overflow-hidden">
            {proj.coverUrl ? (
              <img
                src={proj.coverUrl}
                alt={proj.title}
                className="h-48 w-full object-cover"
              />
            ) : (
              <div className="flex h-32 items-end bg-gradient-to-br from-blue-500/20 via-indigo-500/15 to-emerald-400/20 p-5">
                <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                  {proj.category}
                </span>
              </div>
            )}

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{proj.title}</h2>
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {proj.status}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                {proj.tagline}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {proj.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {proj.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-slate-900/5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-900/5 pt-4 dark:border-white/10">
                {proj.demoUrl && (
                  <a
                    href={proj.demoUrl}
                    target={proj.demoUrl.startsWith("/") ? undefined : "_blank"}
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> 在线访问
                  </a>
                )}
                {proj.repoUrl && (
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                  >
                    <Github className="h-3.5 w-3.5" /> 源码仓库
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
