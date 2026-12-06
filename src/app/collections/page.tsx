import { Compass } from "lucide-react";
import { listCollections } from "@/lib/queries";
import { CollectionsClient } from "@/components/CollectionsClient";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const items = await listCollections();

  return (
    <div className="space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400">
          <Compass className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Curated Space</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          照片墙 · 书影音 · 资源收藏
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          珍藏定格的光影瞬间、打动过我的好书好片，以及高频使用的科研与效率宝藏链接。
        </p>
      </section>

      <CollectionsClient items={items} />
    </div>
  );
}
