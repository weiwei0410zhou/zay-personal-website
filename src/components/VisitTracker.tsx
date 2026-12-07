"use client";

import { useEffect } from "react";

// 每个浏览器会话静默记录 1 次访问量，避免重复刷新虚增
export function VisitTracker() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("site_visit_logged")) return;
      window.sessionStorage.setItem("site_visit_logged", "1");
      void fetch("/api/analytics", { method: "POST" });
    } catch {}
  }, []);

  return null;
}
