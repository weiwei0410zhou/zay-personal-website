"use client";

import { Activity, RefreshCw } from "lucide-react";
import type { IpVisitRecord, VisitAnalyticsSummary } from "@/lib/types";

interface Props {
  summary: VisitAnalyticsSummary;
  topIps: IpVisitRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminAnalyticsTab({ summary, topIps, onRefresh }: Props) {
  return (
    <div className="space-y-5">
      <div className="glass-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#b45309]" />
            <h3 className="text-base font-bold">全站访问统计与同一 IP 频次排行</h3>
          </div>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8dee4] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] hover:border-[#b45309] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> 刷新统计
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-lg border border-[#d8dee4] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="text-xs text-[#59636e]">单日访问人数 (今日 UV)</div>
            <div className="mt-1 text-2xl font-bold text-[#2563eb]">{summary.dailyVisitors}</div>
          </div>
          <div className="rounded-lg border border-[#d8dee4] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="text-xs text-[#59636e]">单月访问人数 (本月 UV)</div>
            <div className="mt-1 text-2xl font-bold text-[#7c3aed]">{summary.monthlyVisitors}</div>
          </div>
          <div className="rounded-lg border border-[#d8dee4] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="text-xs text-[#59636e]">总访问人数 (历史 UV)</div>
            <div className="mt-1 text-2xl font-bold text-[#16a34a]">{summary.totalVisitors}</div>
          </div>
          <div className="rounded-lg border border-[#d8dee4] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="text-xs text-[#59636e]">累计总访问次数 (PV)</div>
            <div className="mt-1 text-2xl font-bold text-[#1f2328] dark:text-white">
              {summary.totalViews}
            </div>
          </div>
          <div className="rounded-lg border border-[#d8dee4] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="text-xs text-[#59636e]">当前管理员 IP 访问次</div>
            <div className="mt-1 text-2xl font-bold text-[#b45309]">{summary.currentIpHits}</div>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden p-6">
        <h4 className="mb-3 text-sm font-bold">同一 IP 访问次数明细（Top 50，按总访问次数排序）</h4>
        {topIps.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#59636e]">暂无 IP 访问记录。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#d8dee4] bg-[#f6f8fa] text-[#59636e] dark:border-[#30363d] dark:bg-[#0d1117]">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">访客 IP 地址</th>
                  <th className="px-3 py-2.5 font-semibold">累计访问次数</th>
                  <th className="px-3 py-2.5 font-semibold">今日访问次数</th>
                  <th className="px-3 py-2.5 font-semibold">本月访问次数</th>
                  <th className="px-3 py-2.5 font-semibold">最近访问时间 (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] dark:divide-[#21262d]">
                {topIps.map((row, idx) => (
                  <tr key={`${row.ip}-${idx}`} className="hover:bg-[#f6f8fa] dark:hover:bg-[#1c2128]">
                    <td className="px-3 py-2.5 text-[#59636e]">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      {row.ip}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[#b45309]">{row.totalHits} 次</td>
                    <td className="px-3 py-2.5">{row.todayHits} 次</td>
                    <td className="px-3 py-2.5">{row.monthHits} 次</td>
                    <td className="px-3 py-2.5 font-mono text-[#59636e]">
                      {row.lastSeen.slice(0, 19).replace("T", " ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
