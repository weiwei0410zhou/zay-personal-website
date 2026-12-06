import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const MAX_SIZE = 8 * 1024 * 1024; // 8MB

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "未检测到上传文件" }, { status: 400 });
    }

    const ext = ALLOWED_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "仅支持 JPG / PNG / WebP / GIF / AVIF 图片格式" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "单张图片大小不能超过 8MB" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // 在 Vercel / Netlify 等只读无持久本地磁盘的云端 Serverless 环境中，自动转为内联 Data URL，确保开箱可用
    const isServerless =
      process.env.VERCEL === "1" ||
      process.env.NETLIFY === "true" ||
      Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (isServerless) {
      if (file.size > 1.5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "云端无图床模式下单图请控制在 1.5MB 以内，或直接粘贴外链图片 URL" },
          { status: 400 }
        );
      }
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
      return NextResponse.json({ ok: true, url: dataUrl, mode: "inline" });
    }

    const uploadDir = path.resolve(process.cwd(), "data", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    fs.writeFileSync(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${filename}`,
      filename,
      mode: "local",
    });
  } catch (err) {
    return NextResponse.json(
      { error: "图片上传失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
