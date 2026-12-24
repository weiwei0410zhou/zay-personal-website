import { NextResponse, type NextRequest } from "next/server";

const ALLOWED_ORIGINS = new Set([
  "https://weiwei0410zhou.github.io",
  "http://127.0.0.1:3092",
  "http://localhost:3092",
]);

// 为 GitHub Pages 前台（https://weiwei0410zhou.github.io）放行公开读写 API 的安全 CORS 跨域
export function middleware(request: NextRequest) {
  const origin = request.headers.get("origin") || "";
  const allowedOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://weiwei0410zhou.github.io";

  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      },
    });
  }

  const res = NextResponse.next();
  res.headers.set("Access-Control-Allow-Origin", allowedOrigin);
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  res.headers.set("Vary", "Origin");
  return res;
}

export const config = {
  matcher: [
    "/api/site",
    "/api/research",
    "/api/projects",
    "/api/posts",
    "/api/posts/:path*",
    "/api/moments",
    "/api/collections",
    "/api/guestbook",
    "/api/search",
    "/api/analytics",
    "/api/uploads/:path*",
  ],
};
