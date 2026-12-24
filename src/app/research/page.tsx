import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { getSiteSettings, listResearch } from "@/lib/queries";
import { ResearchListClient } from "@/components/ResearchListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "科研与学术作品",
  description:
    "周伟伟（Weiwei Zhou，大连理工大学）发表论文与专利列表：Information Fusion (IF=17.4)、IEEE BIBM 2026、BSPC、MICCAI 2026、npj Digital Medicine (IF=18.0) 及国家发明专利。",
  alternates: { canonical: "/research" },
};

export default async function ResearchPage() {
  const [settings, items] = await Promise.all([getSiteSettings(), listResearch()]);
  const patentCount = items.filter(
    (r) => r.status === "Award" || r.venue.includes("专利") || r.tags.some((t) => t.includes("专利"))
  ).length;
  const paperCount = Math.max(0, items.length - patentCount);

  return (
    <div className="space-y-6">
      <section className="glass-card top-bar-amber p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#b45309] dark:text-[#f59e0b]">
            <FlaskConical className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-wider uppercase">Research & Works</span>
          </div>
          <span className="rounded-full border border-[#d8dee4] bg-[#f6f8fa] px-3 py-0.5 text-xs font-semibold text-[#1f2328] dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3]">
            共 {items.length} 项 · {paperCount} 篇论文 · {patentCount} 项专利
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1f2328] dark:text-white">
          科研与学术作品
        </h1>
        <p className="mt-1.5 text-sm text-[#59636e] dark:text-[#8b949e]">
          按数据库真实条数精确展示全部论文发表、预印本与发明专利，支持分类筛选与一键复制 BibTeX。
        </p>
        {settings.researchInterests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {settings.researchInterests.map((area) => (
              <span
                key={area}
                className="rounded-full bg-[#e8f1fb] px-3 py-1 text-xs font-medium text-[#1d4ed8] dark:bg-blue-500/15 dark:text-blue-300"
              >
                {area}
              </span>
            ))}
          </div>
        )}
      </section>

      <ResearchListClient items={items} />
    </div>
  );
}
