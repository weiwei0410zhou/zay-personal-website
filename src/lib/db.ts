import fs from "node:fs";
import path from "node:path";
import type { Client } from "@libsql/client";
import { createClient as createWebClient } from "@libsql/client/web";
import bcrypt from "bcryptjs";
import type {
  AccentTheme,
  CollectionItem,
  CollectionType,
  GuestbookItem,
  MomentItem,
  PostItem,
  ProjectItem,
  ResearchItem,
  SiteSettings,
  SocialLink,
  TimelineEntry,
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

// 安全增量补列工具：兼容已有 V1 数据库无损平滑升级至 V2
async function ensureColumn(
  client: Client,
  table: string,
  column: string,
  definition: string
): Promise<void> {
  const info = await client.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((r) => String(r.name) === column);
  if (!exists) {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

const DEFAULT_TIMELINE: TimelineEntry[] = [
  {
    period: "2024 – 至今",
    title: "生物医学工程 硕士研究生",
    titleEn: "M.S. in Biomedical Engineering",
    organization: "大连理工大学 (Dalian University of Technology)",
    organizationEn: "Dalian University of Technology (DUT)",
    description: "聚焦计算病理学、医学影像分析与生成式 AI（虚拟染色与肿瘤出芽检测）。",
    descriptionEn:
      "Focusing on Computational Pathology, Medical Image Analysis, and Generative AI (Virtual Staining & Tumor Budding Detection).",
    type: "education",
  },
  {
    period: "2025 – 2026",
    title: "跨模态医学影像与虚拟染色课题研究",
    titleEn: "Cross-Modal Medical Imaging & Virtual Staining Research",
    organization: "智能医学影像实验室",
    organizationEn: "Intelligent Medical Imaging Lab",
    description: "探索面向全切片病理图像的自监督表征学习、生成式虚拟染色与临床可解释分析框架。",
    descriptionEn:
      "Exploring self-supervised WSI representations, generative virtual staining, and interpretable clinical workflows.",
    type: "experience",
  },
  {
    period: "2025",
    title: "优秀研究生学业奖学金 / 学术竞赛荣誉",
    titleEn: "Graduate Academic Excellence Scholarship",
    organization: "（可在后台随时替换为你的真实奖项）",
    organizationEn: "(Editable anytime in Admin Dashboard)",
    description: "支持在管理后台 1 秒新增、编辑或删除任意教育、科研与荣誉时间线节点。",
    descriptionEn: "Add, edit, or reorder education, experience, and award entries anytime in Admin.",
    type: "award",
  },
];

async function initSchemaAndSeed(client: Client): Promise<void> {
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
    `CREATE TABLE IF NOT EXISTS guestbook (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT NOT NULL,
      website TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      reply TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS site_analytics (
      metric_key TEXT PRIMARY KEY,
      metric_value INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_moments_created ON moments(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_collections_type ON collections(type, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_guestbook_created ON guestbook(created_at DESC)`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }

  // V2.0 无损增量补列（对老库完全安全）
  await ensureColumn(client, "site_settings", "owner_name_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "owner_role_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "bio_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "cv_url", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "accent_theme", "TEXT NOT NULL DEFAULT 'ocean'");
  await ensureColumn(client, "site_settings", "timeline_json", "TEXT NOT NULL DEFAULT '[]'");
  await ensureColumn(client, "research_items", "teaser_url", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "posts", "views", "INTEGER NOT NULL DEFAULT 0");
  await ensureColumn(client, "posts", "likes", "INTEGER NOT NULL DEFAULT 0");

  // 初始化访问量计数器
  const now = new Date().toISOString();
  await client.execute({
    sql: `INSERT OR IGNORE INTO site_analytics (metric_key, metric_value, updated_at) VALUES ('total_visits', 1, ?)`,
    args: [now],
  });

  // 初始化一条欢迎留言（仅当留言板为空）
  const gbCount = await client.execute("SELECT COUNT(*) as c FROM guestbook");
  if (Number(gbCount.rows[0]?.c ?? 0) === 0) {
    await client.execute({
      sql: `INSERT INTO guestbook (nickname, website, content, reply, created_at) VALUES (?, ?, ?, ?, ?)`,
      args: [
        "数字花园访客",
        "",
        "界面很有苹果液态玻璃的高级感！期待持续更新你的科研笔记与摄影作品 ✨",
        "谢谢来访！欢迎常来看看，也欢迎在这里留下任何学术交流或想法。",
        now,
      ],
    });
  }

  // 严格遵循 PIT-010：仅在首次空库时写入完整示例数据；若已有记录，仅补齐新增的空时间线
  const existing = await client.execute("SELECT id, timeline_json, owner_name_en FROM site_settings WHERE id = 1");
  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    const hasTimeline =
      typeof row.timeline_json === "string" &&
      row.timeline_json.trim().length > 2;
    if (!hasTimeline) {
      await client.execute({
        sql: `UPDATE site_settings SET
          owner_name_en = CASE WHEN owner_name_en = '' THEN 'Weiwei Zhou' ELSE owner_name_en END,
          owner_role_en = CASE WHEN owner_role_en = '' THEN 'M.S. in Biomedical Engineering · Computational Pathology & Generative AI' ELSE owner_role_en END,
          bio_en = CASE WHEN bio_en = '' THEN 'M.S. student in Biomedical Engineering at Dalian University of Technology (DUT), focusing on Computational Pathology, Medical Image Analysis, and Generative AI (Virtual Staining & Tumor Budding Detection).' ELSE bio_en END,
          timeline_json = ?
        WHERE id = 1`,
        args: [JSON.stringify(DEFAULT_TIMELINE)],
      });
    }
    return;
  }

  const initialPassword = cleanEnvValue(process.env.ADMIN_PASSWORD) || "admin123456";
  const passwordHash = await bcrypt.hash(initialPassword, 10);

  await client.execute({
    sql: `INSERT INTO site_settings (
      id, site_title, owner_name, owner_name_en, owner_role, owner_role_en, tagline,
      status_text, status_emoji, bio, bio_en, location, avatar_url, cv_url, email,
      accent_theme, research_interests_json, skills_json, social_links_json, timeline_json,
      footer_note, admin_password_hash, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      "Weiwei Zhou · 数字花园",
      "周伟伟（后台一键修改）",
      "Weiwei Zhou",
      "大连理工大学生物医学工程硕士 · 计算病理与生成式 AI",
      "M.S. in Biomedical Engineering @ DUT · Computational Pathology & Generative AI",
      "记录科研思考、工程创造与日常灵感的实时个人空间。",
      "正在专注计算病理与虚拟染色研究",
      "🔬",
      "欢迎来到我的个人空间。我是大连理工大学生物医学工程硕士研究生，主要关注计算病理学、医学影像分析与生成式 AI（虚拟染色与肿瘤出芽检测）。这里收纳了我的科研成果、工程作品、学习笔记，以及随时记录下来的生活灵感与光影收藏。",
      "Welcome to my digital garden. I am an M.S. student in Biomedical Engineering at Dalian University of Technology (DUT), focusing on Computational Pathology, Medical Image Analysis, and Generative AI (Virtual Staining & Tumor Budding Detection).",
      "大连 · 中国",
      "",
      "",
      "hello@example.com",
      "ocean",
      JSON.stringify([
        "Computational Pathology",
        "Medical Image Analysis",
        "Virtual Staining",
        "Tumor Budding Detection",
        "Generative AI",
      ]),
      JSON.stringify([
        "PyTorch",
        "Python",
        "TypeScript",
        "Next.js",
        "Whole-Slide Imaging",
        "Diffusion / GAN",
        "LaTeX",
      ]),
      JSON.stringify([
        { label: "GitHub", url: "https://github.com/weiwei0410zhou", icon: "github" },
        { label: "Google Scholar", url: "https://scholar.google.com", icon: "scholar" },
        { label: "ORCID", url: "https://orcid.org", icon: "orcid" },
        { label: "Email", url: "mailto:hello@example.com", icon: "mail" },
      ] satisfies SocialLink[]),
      JSON.stringify(DEFAULT_TIMELINE),
      "Built with Apple Liquid Glass · 实时更新 · 支持中英双语与 Markdown 同步",
      passwordHash,
      now,
    ],
  });

  // 写入示例文章
  const seedPosts = [
    {
      slug: "welcome-to-my-digital-garden",
      title: "欢迎来到我的实时数字花园：科研与生活并行的个人空间",
      summary: "集学术主页、科研作品、技术笔记、实时碎碎念、摄影墙与访客留言于一体的实时个人网站。",
      category: "建站与思考",
      tags: ["数字花园", "学术主页", "工作流"],
      pinned: 1,
      content: `## 为什么打造这样一个空间？

我希望拥有一个**既有学术主页的专业克制，又有生活温度**的个人空间：

- **中英双语一键切换**：对外学术交流时可一键切至英文模式，展示研究方向、教育经历与代表论文。
- **随时随地实时更新**：电脑或手机打开后台即可发动态、粘贴截图上传、写带公式与代码的长文。
- **数据完全掌握在自己手里**：内置 Markdown 批量导入与一键导出整站 ZIP 备份包。

## 支持 LaTeX 数学公式与代码高亮

例如自注意力机制的核心计算：

$$
\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V
$$

\`\`\`python
import torch
import torch.nn.functional as F

def scaled_dot_product(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor) -> torch.Tensor:
    scale = q.size(-1) ** -0.5
    return torch.matmul(F.softmax(torch.matmul(q, k.transpose(-2, -1)) * scale, dim=-1), v)
\`\`\`

> 按下 \`Ctrl + K\`（Mac 为 \`Cmd + K\`）即可随时呼出全站快捷搜索！`,
    },
    {
      slug: "research-notes-multimodal-alignment",
      title: "科研笔记：跨模态表征对齐与计算病理中的虚拟染色思考",
      summary: "梳理近期阅读虚拟染色与多模态对齐论文的核心洞察，对比不同生成范式在组织形态保真度上的表现。",
      category: "科研笔记",
      tags: ["计算病理", "虚拟染色", "论文笔记"],
      pinned: 0,
      content: `## 核心挑战

在全切片病理图像（WSI）的虚拟染色任务中，如何在保证染色风格逼真的同时严格保持细胞核与腺体微结构的几何一致性，是决定临床可用性的关键。

### 三个关键观察

1. **多尺度结构保真约束**：结合局部 Patch 对比损失与细胞核边界先验。
2. **不确定性建模**：对低对比度或伪影区域自适应降权。
3. **病理专家可解释评估**：结合下游肿瘤出芽检测指标联合验证。`,
    },
  ];

  for (const post of seedPosts) {
    await client.execute({
      sql: `INSERT INTO posts (slug, title, summary, content, category, tags_json, cover_url, pinned, published, views, likes, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, '', ?, 1, 12, 3, ?, ?)`,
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
      title: "Structure-Preserving Generative Virtual Staining for Computational Pathology",
      authors: "Weiwei Zhou*, Co-Author A, Co-Author B",
      venue: "IEEE Transactions on Medical Imaging (TMI)",
      year: 2026,
      status: "Published",
      highlight: "提出结构保持型虚拟染色生成框架，在保持细胞核几何一致性的同时显著提升下游肿瘤出芽检测精度。",
      abstract: "Virtual staining transforms unstained or H&E pathology slides into target immunohistochemical stains without destructive chemical processing.",
      tags: ["Computational Pathology", "Virtual Staining", "Generative AI"],
      teaserUrl: "",
      pdfUrl: "https://arxiv.org",
      codeUrl: "https://github.com/weiwei0410zhou",
      projectUrl: "",
      bibtex: `@article{zhou2026virtual,\n  title={Structure-Preserving Generative Virtual Staining for Computational Pathology},\n  author={Zhou, Weiwei and Co-Author A and Co-Author B},\n  journal={IEEE Transactions on Medical Imaging},\n  year={2026}\n}`,
      pinned: 1,
    },
    {
      title: "High-Precision Tumor Budding Detection in Whole-Slide Histopathology Images",
      authors: "Weiwei Zhou, Collaborator C",
      venue: "arXiv Preprint",
      year: 2026,
      status: "Preprint",
      highlight: "面向全切片病理图像的细粒度肿瘤出芽检测方法，结合多尺度上下文融合降低假阳性率。",
      abstract: "Tumor budding is an essential prognostic biomarker in colorectal cancer. We develop a multi-scale detection pipeline tailored for gigapixel WSIs.",
      tags: ["Tumor Budding", "WSI", "Medical Image Analysis"],
      teaserUrl: "",
      pdfUrl: "https://arxiv.org",
      codeUrl: "https://github.com/weiwei0410zhou",
      projectUrl: "",
      bibtex: `@misc{zhou2026tumorbudding,\n  title={High-Precision Tumor Budding Detection in Whole-Slide Histopathology Images},\n  author={Zhou, Weiwei and Collaborator C},\n  year={2026}\n}`,
      pinned: 0,
    },
  ];

  for (const r of seedResearch) {
    await client.execute({
      sql: `INSERT INTO research_items (title, authors, venue, year, status, abstract, highlight, tags_json, teaser_url, pdf_url, code_url, project_url, bibtex, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        r.title,
        r.authors,
        r.venue,
        r.year,
        r.status,
        r.abstract,
        r.highlight,
        JSON.stringify(r.tags),
        r.teaserUrl,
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
      tagline: "苹果液态玻璃风的全栈实时个人学术与生活数字花园",
      description: "支持中英双语切换、Spotlight 全站搜索、剪贴板截图直传、Markdown 双向同步与云端 Turso 实时数据库。",
      techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Turso LibSQL"],
      category: "全栈产品",
      demoUrl: "/",
      repoUrl: "https://github.com/weiwei0410zhou/zay-personal-website",
      status: "已上线",
      pinned: 1,
    },
    {
      title: "PathoVision WSI Toolkit",
      tagline: "面向计算病理全切片影像的切块、染色归一化与评测工具箱",
      description: "一站式支持组织前景分割、20x/40x 多倍率 Tiling、虚拟染色指标评估与可视化拼接。",
      techStack: ["Python", "PyTorch", "OpenSlide", "NumPy"],
      category: "开源工具",
      demoUrl: "",
      repoUrl: "https://github.com/weiwei0410zhou",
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
      content: "个人网站 V2.0 正式升级上线！加入了中英双语切换、学术经历时间线、Cmd+K 全站搜索、文章自动目录与访客留言板，以后随时随地记录科研与生活。",
      mood: "开心",
      location: "大连 · 实验室",
      tags: ["建站升级", "日常"],
      pinned: 1,
    },
    {
      content: "刚跑完新一轮虚拟染色的消融实验，把高频结构损失权重调顺后细胞核边缘锐利了好多。继续打磨细节！",
      mood: "专注",
      location: "工位",
      tags: ["科研日常", "计算病理"],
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

  // 写入示例收藏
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
      title: "海风与夕阳剪影",
      subtitle: "2026 · 大连星海湾",
      description: "在后台直接上传或 Ctrl+V 粘贴照片即可替换成你的高清摄影作品。",
      imageUrl: "",
      linkUrl: "",
      category: "光影日常",
      rating: 5,
      status: "精选",
      meta: { location: "Dalian" },
    },
    {
      type: "media",
      title: "设计心理学（The Design of Everyday Things）",
      subtitle: "Don Norman · 书籍",
      description: "关于好产品与好交互的经典之作，常读常新。",
      imageUrl: "",
      linkUrl: "",
      category: "书籍",
      rating: 5,
      status: "已读",
      meta: { year: "2026" },
    },
    {
      type: "bookmark",
      title: "arXiv.org 每日计算病理与视觉前沿",
      subtitle: "学术预印本库",
      description: "每天快速追踪 cs.CV / eess.IV 最新研究进展的必备入口。",
      imageUrl: "",
      linkUrl: "https://arxiv.org",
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

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapSiteSettings(row: Record<string, unknown>): SiteSettings {
  const themeRaw = String(row.accent_theme ?? "ocean");
  const accentTheme: AccentTheme =
    themeRaw === "violet" || themeRaw === "emerald" || themeRaw === "amber"
      ? themeRaw
      : "ocean";

  return {
    siteTitle: String(row.site_title ?? ""),
    ownerName: String(row.owner_name ?? ""),
    ownerNameEn: String(row.owner_name_en ?? ""),
    ownerRole: String(row.owner_role ?? ""),
    ownerRoleEn: String(row.owner_role_en ?? ""),
    tagline: String(row.tagline ?? ""),
    statusText: String(row.status_text ?? ""),
    statusEmoji: String(row.status_emoji ?? "✨"),
    bio: String(row.bio ?? ""),
    bioEn: String(row.bio_en ?? ""),
    location: String(row.location ?? ""),
    avatarUrl: String(row.avatar_url ?? ""),
    cvUrl: String(row.cv_url ?? ""),
    email: String(row.email ?? ""),
    accentTheme,
    researchInterests: safeJsonParse<string[]>(row.research_interests_json, []),
    skills: safeJsonParse<string[]>(row.skills_json, []),
    socialLinks: safeJsonParse<SocialLink[]>(row.social_links_json, []),
    timeline: safeJsonParse<TimelineEntry[]>(row.timeline_json, []),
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
    views: Number(row.views ?? 0),
    likes: Number(row.likes ?? 0),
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
    status: String(row.status ?? "Published") as ResearchItem["status"],
    abstract: String(row.abstract ?? ""),
    highlight: String(row.highlight ?? ""),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    teaserUrl: String(row.teaser_url ?? ""),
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
    status: String(row.status ?? "持续迭代") as ProjectItem["status"],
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
    type: String(row.type ?? "bookmark") as CollectionType,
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

export function mapGuestbook(row: Record<string, unknown>): GuestbookItem {
  return {
    id: Number(row.id),
    nickname: String(row.nickname ?? ""),
    website: String(row.website ?? ""),
    content: String(row.content ?? ""),
    reply: String(row.reply ?? ""),
    createdAt: String(row.created_at ?? ""),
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
