import fs from "node:fs";
import path from "node:path";
import type { Client } from "@libsql/client";
import { createClient as createWebClient } from "@libsql/client/web";
import bcrypt from "bcryptjs";
import type {
  CollectionItem,
  CollectionType,
  MomentItem,
  PostItem,
  ProjectItem,
  ResearchItem,
  SiteSettings,
  SocialLink,
} from "./types";

// 全局单例缓存，避免 Next.js 热重载时重复建立连接与初始化
const globalForDb = globalThis as unknown as {
  __personalSiteDb?: Client;
  __personalSiteDbReady?: Promise<void>;
};

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return "";
  return raw.trim().replace(/^["']|["']$/g, "").trim();
}

async function getClient(): Promise<Client> {
  if (globalForDb.__personalSiteDb) {
    return globalForDb.__personalSiteDb;
  }

  const tursoUrl = cleanEnvValue(process.env.TURSO_DATABASE_URL);
  const tursoToken = cleanEnvValue(process.env.TURSO_AUTH_TOKEN);

  if (tursoUrl) {
    // 云端 Serverless（Netlify / Vercel）统一使用纯 Fetch 的 @libsql/client/web，零原生二进制依赖
    const normalizedUrl = tursoUrl.replace(/^libsql:\/\//i, "https://");
    globalForDb.__personalSiteDb = createWebClient({
      url: normalizedUrl,
      authToken: tursoToken || undefined,
    }) as unknown as Client;
    return globalForDb.__personalSiteDb;
  }

  // 本地开发模式按需动态加载本地 SQLite 驱动
  const { createClient } = await import("@libsql/client");
  const dataDir = path.resolve(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "site.db").replace(/\\/g, "/");
  globalForDb.__personalSiteDb = createClient({
    url: `file:${dbPath}`,
  });

  return globalForDb.__personalSiteDb;
}

export function isCloudDatabase(): boolean {
  return Boolean(cleanEnvValue(process.env.TURSO_DATABASE_URL));
}

async function initSchemaAndSeed(client: Client): Promise<void> {
  // 创建核心数据表（全部幂等）
  const statements = [
    `CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_title TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      owner_role TEXT NOT NULL,
      tagline TEXT NOT NULL,
      status_text TEXT NOT NULL,
      status_emoji TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      avatar_url TEXT NOT NULL,
      email TEXT NOT NULL,
      research_interests_json TEXT NOT NULL,
      skills_json TEXT NOT NULL,
      social_links_json TEXT NOT NULL,
      footer_note TEXT NOT NULL,
      admin_password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '随笔笔记',
      tags_json TEXT NOT NULL DEFAULT '[]',
      cover_url TEXT NOT NULL DEFAULT '',
      pinned INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS research_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      authors TEXT NOT NULL DEFAULT '',
      venue TEXT NOT NULL DEFAULT '',
      year INTEGER NOT NULL DEFAULT 2026,
      status TEXT NOT NULL DEFAULT 'Published',
      abstract TEXT NOT NULL DEFAULT '',
      highlight TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      pdf_url TEXT NOT NULL DEFAULT '',
      code_url TEXT NOT NULL DEFAULT '',
      project_url TEXT NOT NULL DEFAULT '',
      bibtex TEXT NOT NULL DEFAULT '',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      tech_stack_json TEXT NOT NULL DEFAULT '[]',
      category TEXT NOT NULL DEFAULT '工程项目',
      cover_url TEXT NOT NULL DEFAULT '',
      demo_url TEXT NOT NULL DEFAULT '',
      repo_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '持续迭代',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS moments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      images_json TEXT NOT NULL DEFAULT '[]',
      mood TEXT NOT NULL DEFAULT '灵感',
      location TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '精选',
      rating INTEGER NOT NULL DEFAULT 5,
      status TEXT NOT NULL DEFAULT '推荐',
      meta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_moments_created ON moments(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_collections_type ON collections(type, created_at DESC)`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }

  // 严格遵循 PIT-010：仅在首次空库时写入精美示例数据，绝不覆写用户已修改的资料
  const existing = await client.execute("SELECT id FROM site_settings WHERE id = 1");
  if (existing.rows.length > 0) {
    return;
  }

  const now = new Date().toISOString();
  const initialPassword = process.env.ADMIN_PASSWORD?.trim() || "admin123456";
  const passwordHash = await bcrypt.hash(initialPassword, 10);

  await client.execute({
    sql: `INSERT INTO site_settings (
      id, site_title, owner_name, owner_role, tagline, status_text, status_emoji,
      bio, location, avatar_url, email, research_interests_json, skills_json,
      social_links_json, footer_note, admin_password_hash, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      "Luminary Studio · 个人数字花园",
      "你的名字（后台一键修改）",
      "AI 研究者 · 全栈构建者 · 长期记录者",
      "记录科研思考、工程创造与日常灵感的实时个人空间。",
      "正在专注新实验与系统设计",
      "✨",
      "欢迎来到我的个人空间。这里收纳了我的科研论文与学术探索、独立开发的工程作品、深度学习笔记，以及随时记录下来的灵感碎片与书影音收藏。所有个人信息与板块内容均可在管理后台一键实时修改。",
      "中国 · 线上同步",
      "",
      "hello@example.com",
      JSON.stringify([
        "多模态表征学习",
        "医学影像与视觉基础模型",
        "AI Agent 与科研自动化",
        "人机交互与美学工程",
      ]),
      JSON.stringify([
        "PyTorch",
        "TypeScript",
        "Next.js",
        "Python",
        "Docker",
        "LaTeX",
        "SQLite",
        "UI/UX Design",
      ]),
      JSON.stringify([
        { label: "GitHub", url: "https://github.com", icon: "github" },
        { label: "Google Scholar", url: "https://scholar.google.com", icon: "scholar" },
        { label: "ORCID", url: "https://orcid.org", icon: "orcid" },
        { label: "Email", url: "mailto:hello@example.com", icon: "mail" },
      ] satisfies SocialLink[]),
      "Built with Apple Glass Aesthetic · 实时更新 · 支持 Markdown 双向同步",
      passwordHash,
      now,
    ],
  });

  // 写入示例文章
  const seedPosts = [
    {
      slug: "welcome-to-my-digital-garden",
      title: "欢迎来到我的实时数字花园：为什么我决定自己做一个个人网站",
      summary: "集科研作品、技术笔记、实时碎碎念与书影音于一体的个人主页设计思路，以及如何使用后台与 Markdown 双向同步。",
      category: "建站与思考",
      tags: ["数字花园", "全栈设计", "工作流"],
      pinned: 1,
      content: `## 为什么需要一个属于自己的实时网站？

社交媒体上的内容容易被算法淹没，而传统静态博客发一条简短的动态又需要漫长的构建等待。我希望拥有一个**真正属于自己的数字客厅**：

- **随时随地更新**：无论在电脑还是手机浏览器，登录后台即可在几秒钟内发一条碎碎念、上传新拍的照片，或者写一篇带公式与代码的长文。
- **科研与工程并重**：专门为论文、预印本、BibTeX 与开源项目留出清晰的展示舞台。
- **数据完全自主**：内置一键导出整站 Markdown 压缩包，同时支持把本地写好的 \`.md\` 拖拽或命令行同步进来。

## 支持 LaTeX 数学公式与代码高亮

写科研笔记时，公式排版至关重要。例如自注意力机制的核心计算：

$$
\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V
$$

同时也支持清晰的代码块高亮：

\`\`\`python
import torch
import torch.nn.functional as F

def scaled_dot_product(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor) -> torch.Tensor:
    scale = q.size(-1) ** -0.5
    attn = F.softmax(torch.matmul(q, k.transpose(-2, -1)) * scale, dim=-1)
    return torch.matmul(attn, v)
\`\`\`

> 提示：点击右上角「后台」即可登录并修改或删除这些示例内容，默认本地初始密码为 \`admin123456\`（上线前请务必在后台“站点设置”中一键修改密码）。`,
    },
    {
      slug: "research-notes-multimodal-alignment",
      title: "科研笔记：跨模态表征对齐中的几何一致性与不确定性建模",
      summary: "梳理近期阅读多模态对齐论文的核心洞察，对比对比学习与最优传输在细粒度特征对齐上的表现。",
      category: "科研笔记",
      tags: ["多模态", "表征学习", "论文笔记"],
      pinned: 0,
      content: `## 核心问题

在视觉-语言或跨模态医学影像融合任务中，仅仅在全局特征层面做 InfoNCE 对齐，往往会忽略局部结构的细粒度对应关系。

### 三个值得关注的设计原则

1. **局部-全局协同约束**：通过 Patch 级最优传输（Optimal Transport）减少背景噪声干扰。
2. **异方差不确定性加权**：让模型在低信噪比样本上自动降低梯度权重，提升泛化稳定性。
3. **可复现的消融实验**：所有超参数与随机种子统一由配置文件驱动。

| 方法维度 | 优点 | 适用场景 |
|---|---|---|
| 全局对比学习 | 实现简洁、扩展性强 | 大规模图文预训练 |
| 局部最优传输 | 细粒度结构保持好 | 医学影像/区域定位 |
| 不确定性加权 | 抗噪与鲁棒性突出 | 临床多中心异构数据 |`,
    },
  ];

  for (const post of seedPosts) {
    await client.execute({
      sql: `INSERT INTO posts (slug, title, summary, content, category, tags_json, cover_url, pinned, published, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, '', ?, 1, ?, ?)`,
      args: [
        post.slug,
        post.title,
        post.summary,
        post.content,
        post.category,
        JSON.stringify(post.tags),
        post.pinned,
        now,
        now,
      ],
    });
  }

  // 写入示例科研成果
  const seedResearch = [
    {
      title: "Uncertainty-Aware Cross-Modal Fusion for High-Precision Medical Image Analysis",
      authors: "Your Name*, Co-Author A, Co-Author B",
      venue: "IEEE Transactions on Medical Imaging (TMI)",
      year: 2026,
      status: "Published",
      highlight: "提出异方差不确定性引导的跨模态融合模块，在多中心基准上将 Dice 提升 2.8% 并显著降低边界 HD95 误差。",
      abstract: "Multi-modal medical imaging provides complementary diagnostic cues, yet heterogeneous noise and modality missingness remain challenging. We propose an uncertainty-aware fusion framework with transport-guided alignment.",
      tags: ["Medical AI", "Multimodal Fusion", "Uncertainty"],
      pdfUrl: "https://arxiv.org",
      codeUrl: "https://github.com",
      projectUrl: "https://example.com",
      bibtex: `@article{yourname2026uncertainty,\n  title={Uncertainty-Aware Cross-Modal Fusion for High-Precision Medical Image Analysis},\n  author={Your Name and Co-Author A and Co-Author B},\n  journal={IEEE Transactions on Medical Imaging},\n  year={2026}\n}`,
      pinned: 1,
    },
    {
      title: "Agentic Research Workflows: Automating Literature Synthesis and Reproducible Ablations",
      authors: "Your Name, Collaborator C",
      venue: "arXiv Preprint",
      year: 2026,
      status: "Preprint",
      highlight: "构建可审计的科研自动化多智能体工作流，实现文献证据链追踪与端到端实验复现检查。",
      abstract: "We investigate structured agentic pipelines for scientific research, emphasizing verifiable provenance, deterministic evaluation gates, and human-in-the-loop oversight.",
      tags: ["AI Agents", "Scientific Discovery", "Reproducibility"],
      pdfUrl: "https://arxiv.org",
      codeUrl: "https://github.com",
      projectUrl: "",
      bibtex: `@misc{yourname2026agentic,\n  title={Agentic Research Workflows},\n  author={Your Name and Collaborator C},\n  year={2026},\n  eprint={2601.00001}\n}`,
      pinned: 0,
    },
  ];

  for (const r of seedResearch) {
    await client.execute({
      sql: `INSERT INTO research_items (title, authors, venue, year, status, abstract, highlight, tags_json, pdf_url, code_url, project_url, bibtex, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        r.title,
        r.authors,
        r.venue,
        r.year,
        r.status,
        r.abstract,
        r.highlight,
        JSON.stringify(r.tags),
        r.pdfUrl,
        r.codeUrl,
        r.projectUrl,
        r.bibtex,
        r.pinned,
        now,
        now,
      ],
    });
  }

  // 写入示例工程项目
  const seedProjects = [
    {
      title: "Luminary Personal OS",
      tagline: "苹果磨砂玻璃风的实时全栈个人网站与数字花园系统",
      description: "支持桌面与手机端随时在线更新个人主页、科研成果、博客长文、碎碎念动态与书影音照片墙，并内建 Markdown 双向导入/导出与云端数据库无缝切换能力。",
      techStack: ["Next.js", "TypeScript", "Tailwind CSS", "LibSQL", "Markdown"],
      category: "全栈产品",
      demoUrl: "/",
      repoUrl: "https://github.com",
      status: "已上线",
      pinned: 1,
    },
    {
      title: "MedVision Benchmark Kit",
      tagline: "面向 3D 医学影像分割与配准的可复现评测工具箱",
      description: "统一封装 Dice、HD95、ASSD 等体素与物理毫米级评价指标，支持一键生成论文级 LaTeX 对比表格与可视化切片图。",
      techStack: ["Python", "PyTorch", "NumPy", "Matplotlib"],
      category: "开源工具",
      demoUrl: "",
      repoUrl: "https://github.com",
      status: "开源工具",
      pinned: 1,
    },
  ];

  for (const p of seedProjects) {
    await client.execute({
      sql: `INSERT INTO projects (title, tagline, description, tech_stack_json, category, cover_url, demo_url, repo_url, status, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?)`,
      args: [
        p.title,
        p.tagline,
        p.description,
        JSON.stringify(p.techStack),
        p.category,
        p.demoUrl,
        p.repoUrl,
        p.status,
        p.pinned,
        now,
        now,
      ],
    });
  }

  // 写入示例实时动态
  const seedMoments = [
    {
      content: "专属个人网站正式上线啦！以后无论是科研灵感、实验结果、随手拍下的光影，还是读完一本好书的感悟，都可以随时打开手机 5 秒钟记录下来。",
      mood: "开心",
      location: "书房工作台",
      tags: ["建站纪念", "日常"],
      pinned: 1,
    },
    {
      content: "今天把跨模态融合实验的消融曲线跑通了，去掉冗余分支后不仅显存降了 22%，收敛还更稳。做科研和做产品一样，做减法往往比做加法更难也更有效。",
      mood: "专注",
      location: "实验室",
      tags: ["科研日常", "实验复盘"],
      pinned: 0,
    },
  ];

  for (const m of seedMoments) {
    await client.execute({
      sql: `INSERT INTO moments (content, images_json, mood, location, tags_json, pinned, created_at, updated_at)
            VALUES (?, '[]', ?, ?, ?, ?, ?, ?)`,
      args: [m.content, m.mood, m.location, JSON.stringify(m.tags), m.pinned, now, now],
    });
  }

  // 写入示例书影音、书签与照片墙占位
  const seedCollections: Array<{
    type: CollectionType;
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    linkUrl: string;
    category: string;
    rating: number;
    status: string;
    meta: Record<string, string>;
  }> = [
    {
      type: "photo",
      title: "午后窗边光影",
      subtitle: "2026 · 手机随拍",
      description: "在后台点击“上传图片”即可随时替换或新增你的高清摄影作品，支持点击放大灯箱浏览。",
      imageUrl: "",
      linkUrl: "",
      category: "光影日常",
      rating: 5,
      status: "精选",
      meta: { camera: "iPhone / Mirrorless", location: "Window Desk" },
    },
    {
      type: "photo",
      title: "深夜键盘与代码",
      subtitle: "2026 · 实验室记录",
      description: "安静的夜晚总是最容易进入心流的时刻。",
      imageUrl: "",
      linkUrl: "",
      category: "工作空间",
      rating: 5,
      status: "精选",
      meta: { camera: "35mm f/1.8", location: "Lab" },
    },
    {
      type: "media",
      title: "设计心理学（The Design of Everyday Things）",
      subtitle: "Don Norman · 书籍",
      description: "关于示能、反馈与心智模型的经典之作，对设计简洁直观的软件界面极具启发。",
      imageUrl: "",
      linkUrl: "",
      category: "书籍",
      rating: 5,
      status: "已读",
      meta: { year: "2026" },
    },
    {
      type: "media",
      title: "星际穿越（Interstellar）",
      subtitle: "Christopher Nolan · 电影",
      description: "科学想象力与人文情感的巅峰融合，配乐每次听都依然震撼。",
      imageUrl: "",
      linkUrl: "",
      category: "电影",
      rating: 5,
      status: "重温",
      meta: { year: "2014" },
    },
    {
      type: "bookmark",
      title: "arXiv.org 每日前沿论文",
      subtitle: "学术预印本库",
      description: "每天早上浏览 cs.CV / cs.AI / cs.LG 最新研究动态的必备入口。",
      imageUrl: "",
      linkUrl: "https://arxiv.org",
      category: "科研工具",
      rating: 5,
      status: "常用",
      meta: {},
    },
    {
      type: "bookmark",
      title: "Papers With Code",
      subtitle: "论文与开源基准",
      description: "快速检索 SOTA 排行榜、公开数据集与官方复现代码。",
      imageUrl: "",
      linkUrl: "https://paperswithcode.com",
      category: "科研工具",
      rating: 5,
      status: "常用",
      meta: {},
    },
  ];

  for (const c of seedCollections) {
    await client.execute({
      sql: `INSERT INTO collections (type, title, subtitle, description, image_url, link_url, category, rating, status, meta_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        c.type,
        c.title,
        c.subtitle,
        c.description,
        c.imageUrl,
        c.linkUrl,
        c.category,
        c.rating,
        c.status,
        JSON.stringify(c.meta),
        now,
        now,
      ],
    });
  }
}

export async function getDb(): Promise<Client> {
  const client = await getClient();
  if (!globalForDb.__personalSiteDbReady) {
    globalForDb.__personalSiteDbReady = initSchemaAndSeed(client).catch((err) => {
      globalForDb.__personalSiteDbReady = undefined;
      throw err;
    });
  }
  await globalForDb.__personalSiteDbReady;
  return client;
}

// 通用安全 JSON 解析
export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapSiteSettings(row: Record<string, unknown>): SiteSettings {
  return {
    siteTitle: String(row.site_title ?? ""),
    ownerName: String(row.owner_name ?? ""),
    ownerRole: String(row.owner_role ?? ""),
    tagline: String(row.tagline ?? ""),
    statusText: String(row.status_text ?? ""),
    statusEmoji: String(row.status_emoji ?? "✨"),
    bio: String(row.bio ?? ""),
    location: String(row.location ?? ""),
    avatarUrl: String(row.avatar_url ?? ""),
    email: String(row.email ?? ""),
    researchInterests: safeJsonParse<string[]>(row.research_interests_json, []),
    skills: safeJsonParse<string[]>(row.skills_json, []),
    socialLinks: safeJsonParse<SocialLink[]>(row.social_links_json, []),
    footerNote: String(row.footer_note ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapPost(row: Record<string, unknown>): PostItem {
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    content: String(row.content ?? ""),
    category: String(row.category ?? "随笔笔记"),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    coverUrl: String(row.cover_url ?? ""),
    pinned: Boolean(Number(row.pinned ?? 0)),
    published: Boolean(Number(row.published ?? 1)),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapResearch(row: Record<string, unknown>): ResearchItem {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    authors: String(row.authors ?? ""),
    venue: String(row.venue ?? ""),
    year: Number(row.year ?? 2026),
    status: (String(row.status ?? "Published") as ResearchItem["status"]),
    abstract: String(row.abstract ?? ""),
    highlight: String(row.highlight ?? ""),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    pdfUrl: String(row.pdf_url ?? ""),
    codeUrl: String(row.code_url ?? ""),
    projectUrl: String(row.project_url ?? ""),
    bibtex: String(row.bibtex ?? ""),
    pinned: Boolean(Number(row.pinned ?? 0)),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapProject(row: Record<string, unknown>): ProjectItem {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    tagline: String(row.tagline ?? ""),
    description: String(row.description ?? ""),
    techStack: safeJsonParse<string[]>(row.tech_stack_json, []),
    category: String(row.category ?? "工程项目"),
    coverUrl: String(row.cover_url ?? ""),
    demoUrl: String(row.demo_url ?? ""),
    repoUrl: String(row.repo_url ?? ""),
    status: (String(row.status ?? "持续迭代") as ProjectItem["status"]),
    pinned: Boolean(Number(row.pinned ?? 0)),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapMoment(row: Record<string, unknown>): MomentItem {
  return {
    id: Number(row.id),
    content: String(row.content ?? ""),
    images: safeJsonParse<string[]>(row.images_json, []),
    mood: String(row.mood ?? ""),
    location: String(row.location ?? ""),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    pinned: Boolean(Number(row.pinned ?? 0)),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapCollection(row: Record<string, unknown>): CollectionItem {
  return {
    id: Number(row.id),
    type: (String(row.type ?? "bookmark") as CollectionType),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    imageUrl: String(row.image_url ?? ""),
    linkUrl: String(row.link_url ?? ""),
    category: String(row.category ?? "精选"),
    rating: Number(row.rating ?? 5),
    status: String(row.status ?? ""),
    meta: safeJsonParse<Record<string, string>>(row.meta_json, {}),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function slugify(text: string): string {
  const ascii = text
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\w\u4e00-\u9fa5-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return ascii || `post-${Date.now()}`;
}
