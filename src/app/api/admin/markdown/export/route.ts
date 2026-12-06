import JSZip from "jszip";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getSiteSettings,
  listCollections,
  listMoments,
  listPosts,
  listProjects,
  listResearch,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

function toYamlFrontmatter(data: Record<string, unknown>): string {
  const lines = ["---"];
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v)) {
      lines.push(`${k}:`);
      for (const item of v) {
        lines.push(`  - ${JSON.stringify(String(item))}`);
      }
    } else if (typeof v === "boolean" || typeof v === "number") {
      lines.push(`${k}: ${v}`);
    } else {
      lines.push(`${k}: ${JSON.stringify(String(v ?? ""))}`);
    }
  }
  lines.push("---\n");
  return lines.join("\n");
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const [settings, posts, research, projects, moments, collections] = await Promise.all([
      getSiteSettings(),
      listPosts({ includeDrafts: true }),
      listResearch(),
      listProjects(),
      listMoments(),
      listCollections(),
    ]);

    const zip = new JSZip();

    // 站点配置 JSON
    zip.file("site-config.json", JSON.stringify(settings, null, 2));

    // 文章 Markdown 文件夹
    const postsFolder = zip.folder("posts");
    for (const p of posts) {
      const md =
        toYamlFrontmatter({
          title: p.title,
          slug: p.slug,
          summary: p.summary,
          category: p.category,
          tags: p.tags,
          coverUrl: p.coverUrl,
          pinned: p.pinned,
          published: p.published,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        }) +
        "\n" +
        p.content +
        "\n";
      postsFolder?.file(`${p.slug}.md`, md);
    }

    // 科研成果 Markdown + BibTeX
    const researchMd = research
      .map(
        (r) =>
          `## ${r.title}\n\n- **作者**：${r.authors}\n- **发表**：${r.venue} (${r.year}) · ${r.status}\n- **亮点**：${r.highlight}\n- **链接**：PDF: ${r.pdfUrl || "-"} | Code: ${r.codeUrl || "-"}\n\n${r.abstract}\n\n\`\`\`bibtex\n${r.bibtex}\n\`\`\`\n`
      )
      .join("\n---\n\n");
    zip.file("research/publications.md", `# 科研与作品备份\n\n${researchMd}`);
    zip.file(
      "research/publications.bib",
      research
        .map((r) => r.bibtex)
        .filter(Boolean)
        .join("\n\n")
    );

    // 实时动态流 Markdown
    const momentsMd = moments
      .map(
        (m) =>
          `### ${m.createdAt.slice(0, 16).replace("T", " ")} · ${m.mood}${m.location ? ` @ ${m.location}` : ""}\n\n${m.content}\n\n${m.tags.length ? `标签：${m.tags.map((t) => `#${t}`).join(" ")}` : ""}\n`
      )
      .join("\n---\n\n");
    zip.file("moments/timeline.md", `# 实时动态流备份\n\n${momentsMd}`);

    // 项目集与书影音照片墙 JSON 备份
    zip.file("projects/projects.json", JSON.stringify(projects, null, 2));
    zip.file("collections/collections.json", JSON.stringify(collections, null, 2));

    const content = await zip.generateAsync({ type: "uint8array" });
    const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, "");

    return new NextResponse(Buffer.from(content), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="personal-site-backup-${dateTag}.zip"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "导出 Markdown 备份失败", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
