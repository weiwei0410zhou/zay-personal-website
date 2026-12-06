import { NextResponse } from "next/server";
import { getSiteOverview } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const overview = await getSiteOverview();
    return NextResponse.json(overview);
  } catch (err) {
    return NextResponse.json(
      { error: "加载站点概览失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
