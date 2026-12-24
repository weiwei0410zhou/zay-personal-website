import { getDb } from "./db";
import type { IpVisitRecord, VisitAnalyticsSummary } from "./types";

// 统一按北京时间（UTC+8）计算自然日与自然月，避免跨零点统计偏移
export function getChinaDateStrings(now = new Date()): {
  visitDate: string;
  visitMonth: string;
  isoNow: string;
} {
  const bj = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const y = bj.getUTCFullYear();
  const m = String(bj.getUTCMonth() + 1).padStart(2, "0");
  const d = String(bj.getUTCDate()).padStart(2, "0");
  return {
    visitDate: `${y}-${m}-${d}`,
    visitMonth: `${y}-${m}`,
    isoNow: now.toISOString(),
  };
}

// 提取真实客户端 IP（优先 Netlify / Cloudflare / 反向代理标准头）
export function extractClientIp(request: Request): string {
  const candidates = [
    request.headers.get("x-nf-client-connection-ip"),
    request.headers.get("cf-connecting-ip"),
    request.headers.get("x-real-ip"),
    request.headers.get("x-forwarded-for")?.split(",")[0],
  ];
  for (const raw of candidates) {
    const ip = String(raw ?? "").trim().replace(/^::ffff:/i, "");
    if (ip && ip.length <= 64) return ip;
  }
  return "127.0.0.1";
}

// 前台展示用脱敏 IP（保护访客隐私，后台管理员可见完整 IP）
export function maskIp(ip: string): string {
  if (!ip) return "未知";
  if (ip === "127.0.0.1" || ip === "::1") return "本机";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.*.*`;
  }
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return `${parts.slice(0, 2).join(":")}:*:*`;
  }
  return ip;
}

export async function recordVisitByIp(ip: string): Promise<VisitAnalyticsSummary> {
  const db = await getDb();
  const { visitDate, visitMonth, isoNow } = getChinaDateStrings();

  await db.execute({
    sql: `INSERT INTO visit_ip_logs (ip, visit_date, visit_month, hit_count, first_seen_at, last_seen_at)
          VALUES (?, ?, ?, 1, ?, ?)
          ON CONFLICT(ip, visit_date) DO UPDATE SET
            hit_count = hit_count + 1,
            last_seen_at = excluded.last_seen_at`,
    args: [ip, visitDate, visitMonth, isoNow, isoNow],
  });

  await db.execute({
    sql: `INSERT INTO site_analytics (metric_key, metric_value, updated_at)
          VALUES ('total_visits', 1, ?)
          ON CONFLICT(metric_key) DO UPDATE SET metric_value = metric_value + 1, updated_at = ?`,
    args: [isoNow, isoNow],
  });

  return getVisitAnalyticsSummary(ip);
}

export async function getVisitAnalyticsSummary(ip?: string): Promise<VisitAnalyticsSummary> {
  const db = await getDb();
  const { visitDate, visitMonth } = getChinaDateStrings();

  const [dailyRes, monthRes, totalUvRes, totalPvRes, oldTotalRes, ipHitsRes] = await Promise.all([
    db.execute({
      sql: "SELECT COUNT(DISTINCT ip) AS c FROM visit_ip_logs WHERE visit_date = ?",
      args: [visitDate],
    }),
    db.execute({
      sql: "SELECT COUNT(DISTINCT ip) AS c FROM visit_ip_logs WHERE visit_month = ?",
      args: [visitMonth],
    }),
    db.execute("SELECT COUNT(DISTINCT ip) AS c FROM visit_ip_logs"),
    db.execute("SELECT COALESCE(SUM(hit_count), 0) AS s FROM visit_ip_logs"),
    db.execute("SELECT metric_value FROM site_analytics WHERE metric_key = 'total_visits'"),
    ip
      ? db.execute({
          sql: "SELECT COALESCE(SUM(hit_count), 0) AS s FROM visit_ip_logs WHERE ip = ?",
          args: [ip],
        })
      : Promise.resolve({ rows: [{ s: 0 }] }),
  ]);

  const sumHits = Number(totalPvRes.rows[0]?.s ?? 0);
  const legacyViews = Number(oldTotalRes.rows[0]?.metric_value ?? 0);

  return {
    dailyVisitors: Number(dailyRes.rows[0]?.c ?? 0),
    monthlyVisitors: Number(monthRes.rows[0]?.c ?? 0),
    totalVisitors: Number(totalUvRes.rows[0]?.c ?? 0),
    totalViews: Math.max(sumHits, legacyViews),
    currentIpMasked: ip ? maskIp(ip) : "",
    currentIpHits: Number(ipHitsRes.rows[0]?.s ?? 0),
  };
}

export async function listTopIpVisits(limit = 50): Promise<IpVisitRecord[]> {
  const db = await getDb();
  const { visitDate, visitMonth } = getChinaDateStrings();
  const res = await db.execute({
    sql: `SELECT
            ip,
            SUM(hit_count) AS total_hits,
            SUM(CASE WHEN visit_date = ? THEN hit_count ELSE 0 END) AS today_hits,
            SUM(CASE WHEN visit_month = ? THEN hit_count ELSE 0 END) AS month_hits,
            MIN(first_seen_at) AS first_seen,
            MAX(last_seen_at) AS last_seen
          FROM visit_ip_logs
          GROUP BY ip
          ORDER BY total_hits DESC, last_seen DESC
          LIMIT ?`,
    args: [visitDate, visitMonth, limit],
  });

  return res.rows.map((r) => ({
    ip: String(r.ip ?? ""),
    totalHits: Number(r.total_hits ?? 0),
    todayHits: Number(r.today_hits ?? 0),
    monthHits: Number(r.month_hits ?? 0),
    firstSeen: String(r.first_seen ?? ""),
    lastSeen: String(r.last_seen ?? ""),
  }));
}
