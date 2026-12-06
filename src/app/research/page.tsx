import { FlaskConical } from "lucide-react";
import { getSiteSettings, listResearch } from "@/lib/queries";
import { ResearchListClient } from "@/components/ResearchListClient";

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const [settings, items] = await Promise.all([getSiteSettings(), listResearch()]);

  return (
    <div className="space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <FlaskConical className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Research & Works</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          科研与学术作品
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          汇总论文发表、预印本、学术报告与代表性研究方向，支持一键复制 BibTeX。
        </p>
        {settings.researchInterests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {settings.researchInterests.map((area) => (
              <span
                key={area}
                className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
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
