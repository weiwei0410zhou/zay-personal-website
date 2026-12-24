import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  extractClientIp,
  getVisitAnalyticsSummary,
  listTopIpVisits,
  recordVisitByIp,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const ip = extractClientIp(request);
    const summary = await getVisitAnalyticsSummary(ip);
    const includeDetails =
      new URL(request.url).searchParams.get("details") === "1" && (await isAuthenticated());

    if (includeDetails) {
      const topIps = await listTopIpVisits(50);
      return NextResponse.json({
        visits: summary.totalViews,
        ...summary,
        topIps,
      });
    }

    return NextResponse.json({
      visits: summary.totalViews,
      ...summary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "读取访问统计失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request);
    const summary = await recordVisitByIp(ip);
    return NextResponse.json({
      ok: true,
      visits: summary.totalViews,
      ...summary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "记录访问失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
