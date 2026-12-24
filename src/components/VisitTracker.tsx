"use client";

import { useEffect } from "react";
import type { VisitAnalyticsSummary } from "@/lib/types";

declare global {
  interface Window {
    __SITE_ANALYTICS__?: VisitAnalyticsSummary;
    __SITE_VISIT_TS__?: number;
  }
}

// 每次访问记录 IP 频次（3 秒内防抖避免开发模式 StrictMode 双重触发），并广播最新统计到前台展示
export function VisitTracker() {
  useEffect(() => {
    const now = Date.now();
    if (window.__SITE_VISIT_TS__ && now - window.__SITE_VISIT_TS__ < 3000) {
      return;
    }
    window.__SITE_VISIT_TS__ = now;

    void (async () => {
      try {
        const res = await fetch("/api/analytics", { method: "POST" });
        if (!res.ok) return;
        const data = (await res.json()) as VisitAnalyticsSummary;
        window.__SITE_ANALYTICS__ = data;
        window.dispatchEvent(new CustomEvent("site-analytics-updated", { detail: data }));
      } catch {}
    })();
  }, []);

  return null;
}
