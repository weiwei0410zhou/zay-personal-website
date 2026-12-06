import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { isCloudDatabase } from "@/lib/db";

export async function GET() {
  const authenticated = await isAuthenticated();
  return NextResponse.json({
    authenticated,
    storageMode: isCloudDatabase() ? "cloud-turso" : "local-sqlite",
  });
}
