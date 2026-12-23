"use client";

import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, FileText, Globe } from "lucide-react";
import type { ResearchItem } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

const STATUS_FILTERS = ["全部", "Published", "Preprint", "Under Review", "Award", "Project"];
const BAR_CYCLE = ["top-bar-blue", "top-bar-purple", "top-bar-green", "top-bar-amber"];

function highlightAuthor(authors: string) {
  const parts = authors.split(/(Weiwei Zhou|周伟伟)/g);
  return parts.map((part, idx) =>
    part === "Weiwei Zhou" || part === "周伟伟" ? (
      <strong
        key={idx}
        className="font-bold text-[#1f2328] underline decoration-[#b45309]/70 decoration-2 underline-offset-2 dark:text-white"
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
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => {
          const count = s === "全部" ? items.length : items.filter((i) => i.status === s).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                filter === s
                  ? "bg-[#181b20] text-white dark:bg-white dark:text-[#181b20]"
                  : "border border-[#d8dee4] bg-white text-[#59636e] hover:border-[#b45309] hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]"
              }`}
            >
              {s === "全部" ? t("全部", "All") : s} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#59636e]">
          {t("该分类下暂无科研作品，可在后台随时添加。", "No publications in this category yet.")}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              className={`glass-card glass-card-hover ${BAR_CYCLE[idx % BAR_CYCLE.length]} p-5 sm:p-6`}
            >
              <div className="flex flex-col gap-5 md:flex-row">
                {item.teaserUrl && (
                  <a
                    href={item.teaserUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 overflow-hidden rounded-lg border border-[#d8dee4] bg-[#f6f8fa] dark:border-[#30363d] md:w-60"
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
                      <span className="rounded-md bg-[#e8f1fb] px-2.5 py-0.5 text-xs font-semibold text-[#1d4ed8] dark:bg-blue-500/15 dark:text-blue-300">
                        {item.status === "Award" ? "Patent / Award" : item.status}
                      </span>
                      <span className="text-xs font-semibold text-[#b45309] dark:text-[#f59e0b]">
                        {item.venue}
                      </span>
                      <span className="text-xs text-[#8b949e]">· {item.year}</span>
                    </div>
                    {item.pinned && (
                      <span className="rounded-full border border-[#b45309]/30 bg-[#b45309]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#b45309] dark:text-[#f59e0b]">
                        Pinned · {t("代表作", "Selected")}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-base font-bold leading-snug text-[#1f2328] dark:text-white sm:text-lg">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#59636e] dark:text-[#8b949e]">
                    {highlightAuthor(item.authors)}
                  </p>

                  {item.highlight && (
                    <div className="mt-3 rounded-lg border border-[#d8dee4] bg-[#f6f8fa] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#374151] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9]">
                      <span className="font-semibold text-[#b45309] dark:text-[#f59e0b]">
                        {t("核心亮点：", "Highlight: ")}
                      </span>
                      {item.highlight}
                    </div>
                  )}

                  {item.abstract && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#59636e] dark:text-[#8b949e]">
                      {item.abstract}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[#eef2f6] px-2.5 py-0.5 text-xs text-[#4b5563] dark:bg-[#21262d] dark:text-[#adbac7]"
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
                          className="inline-flex items-center gap-1 rounded-md bg-[#b45309] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#9a3412]"
                        >
                          <FileText className="h-3.5 w-3.5" /> PDF
                        </a>
                      )}
                      {item.codeUrl && (
                        <a
                          href={item.codeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[#d8dee4] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
                        >
                          <Code2 className="h-3.5 w-3.5" /> Code
                        </a>
                      )}
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[#d8dee4] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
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
                          className="inline-flex items-center gap-1 rounded-md border border-[#d8dee4] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />{" "}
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
                    <pre className="mt-4 overflow-x-auto rounded-lg bg-[#161b22] p-4 text-xs leading-relaxed text-[#e6edf3]">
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
