import { MapPin, Pin, Sparkles } from "lucide-react";
import { listMoments } from "@/lib/queries";

export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  if (!iso) return "";
  return iso.slice(0, 16).replace("T", " ");
}

export default async function MomentsPage() {
  const items = await listMoments();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-amber-500">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Live Stream</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          实时动态与碎碎念
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          记录科研实验进展、突发灵感与生活片段，后台随手发送即刻同步。
        </p>
      </section>

      <div className="space-y-4">
        {items.map((m) => (
          <article key={m.id} className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 font-semibold text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                  #{m.mood || "灵感"}
                </span>
                {m.pinned && (
                  <span className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400">
                    <Pin className="h-3 w-3" /> 置顶
                  </span>
                )}
                {m.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {m.location}
                  </span>
                )}
              </div>
              <time>{formatDateTime(m.createdAt)}</time>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
              {m.content}
            </p>

            {m.images.length > 0 && (
              <div
                className={`mt-4 grid gap-2.5 ${
                  m.images.length === 1 ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-3"
                }`}
              >
                {m.images.map((url, idx) => (
                  <a
                    key={`${m.id}-img-${idx}`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-2xl border border-slate-900/5 dark:border-white/10"
                  >
                    <img
                      src={url}
                      alt="动态配图"
                      className="h-48 w-full object-cover transition hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            )}

            {m.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {m.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs text-slate-500 dark:bg-white/10 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
