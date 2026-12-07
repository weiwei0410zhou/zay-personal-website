"use client";

import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, FileText, Globe } from "lucide-react";
import type { ResearchItem } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

const STATUS_FILTERS = ["全部", "Published", "Preprint", "Under Review", "Award", "Project"];

function highlightAuthor(authors: string) {
  const parts = authors.split(/(Weiwei Zhou|周伟伟)/g);
  return parts.map((part, idx) =>
    part === "Weiwei Zhou" || part === "周伟伟" ? (
      <strong
        key={idx}
        className="font-bold text-slate-900 underline decoration-blue-500/60 decoration-2 underline-offset-2 dark:text-white"
      >
        {part}
      </strong>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function ResearchListClient({ items }: { items: ResearchItem[] }) {
  const [filter, setFilter] = useState("全部");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [openBibId, setOpenBibId] = useState<number | null>(null);
  const { t } = useLanguage();

  const filtered = filter === "全部" ? items : items.filter((i) => i.status === filter);

  const copyBibtex = async (id: number, bib: string) => {
    try {
      await navigator.clipboard.writeText(bib);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setOpenBibId(id);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              filter === s
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            {s === "全部" ? t("全部", "All") : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500">
          {t("该分类下暂无科研作品，可在后台随时添加。", "No publications in this category yet.")}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article key={item.id} className="glass-card glass-card-hover p-6">
              <div className="flex flex-col gap-5 md:flex-row">
                {item.teaserUrl && (
                  <a
                    href={item.teaserUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 overflow-hidden rounded-2xl border border-slate-900/8 bg-white/50 dark:border-white/10 md:w-60"
                  >
                    <img
                      src={item.teaserUrl}
                      alt={item.title}
                      className="h-44 w-full object-cover transition duration-300 hover:scale-105 md:h-full"
                    />
                  </a>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-600/12 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-400/20 dark:text-blue-300">
                        {item.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {item.venue}
                      </span>
                      <span className="text-xs text-slate-400">· {item.year}</span>
                    </div>
                    {item.pinned && (
                      <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                        {t("代表作", "Selected")}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {highlightAuthor(item.authors)}
                  </p>

                  {item.highlight && (
                    <div className="mt-3 rounded-2xl bg-blue-500/8 px-4 py-2.5 text-sm text-slate-700 dark:bg-blue-400/10 dark:text-slate-200">
                      <span className="font-semibold text-blue-700 dark:text-blue-300">
                        {t("核心亮点：", "Highlight: ")}
                      </span>
                      {item.highlight}
                    </div>
                  )}

                  {item.abstract && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.abstract}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-white/10 dark:text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.pdfUrl && (
                        <a
                          href={item.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                        >
                          <FileText className="h-3.5 w-3.5" /> PDF
                        </a>
                      )}
                      {item.codeUrl && (
                        <a
                          href={item.codeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                        >
                          <Code2 className="h-3.5 w-3.5" /> Code
                        </a>
                      )}
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                        >
                          <Globe className="h-3.5 w-3.5" /> {t("主页", "Project")}{" "}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {item.bibtex && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenBibId(openBibId === item.id ? null : item.id);
                            void copyBibtex(item.id, item.bibtex);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />{" "}
                              {t("已复制 BibTeX", "Copied")}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> BibTeX
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {openBibId === item.id && item.bibtex && (
                    <pre className="mt-4 overflow-x-auto rounded-2xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
                      {item.bibtex}
                    </pre>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
