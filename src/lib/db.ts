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
import {
  REAL_COLLECTIONS,
  REAL_MOMENTS,
  REAL_POSTS,
  REAL_PROFILE_SETTINGS,
  REAL_PROJECTS,
  REAL_RESEARCH_ITEMS,
} from "./resume-profile";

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
    const normalizedUrl = tursoUrl.replace(/^libsql:\/\//i, "https://");
    globalForDb.__personalSiteDb = createWebClient({
      url: normalizedUrl,
      authToken: tursoToken || undefined,
    }) as unknown as Client;
    return globalForDb.__personalSiteDb;
  }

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

// 将周伟伟真实简历数据灌入数据库（用于首次初始化，或自动升级老占位数据，或后台一键导入）
export async function applyRealResumeProfile(client: Client): Promise<void> {
  const now = new Date().toISOString();
  const s = REAL_PROFILE_SETTINGS;

  await client.execute({
    sql: `UPDATE site_settings SET
      site_title = ?, owner_name = ?, owner_name_en = ?, owner_role = ?, owner_role_en = ?,
      tagline = ?, status_text = ?, status_emoji = ?, bio = ?, bio_en = ?, location = ?,
      avatar_url = CASE WHEN avatar_url = '' THEN ? ELSE avatar_url END,
      email = ?, accent_theme = ?, research_interests_json = ?, skills_json = ?,
      social_links_json = ?, timeline_json = ?, footer_note = ?, updated_at = ?
    WHERE id = 1`,
    args: [
      s.siteTitle,
      s.ownerName,
      s.ownerNameEn,
      s.ownerRole,
      s.ownerRoleEn,
      s.tagline,
      s.statusText,
      s.statusEmoji,
      s.bio,
      s.bioEn,
      s.location,
      s.avatarUrl,
      s.email,
      s.accentTheme,
      JSON.stringify(s.researchInterests),
      JSON.stringify(s.skills),
      JSON.stringify(s.socialLinks),
      JSON.stringify(s.timeline),
      s.footerNote,
      now,
    ],
  });

  // 使用 INSERT OR IGNORE 配合唯一索引，彻底杜绝并发重复写入
  await client.execute("DELETE FROM research_items");
  for (const r of REAL_RESEARCH_ITEMS) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO research_items (title, authors, venue, year, status, abstract, highlight, tags_json, teaser_url, pdf_url, code_url, project_url, bibtex, pinned, created_at, updated_at)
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

  await client.execute("DELETE FROM projects");
  for (const p of REAL_PROJECTS) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO projects (title, tagline, description, tech_stack_json, category, cover_url, demo_url, repo_url, status, pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.title,
        p.tagline,
        p.description,
        JSON.stringify(p.techStack),
        p.category,
        p.coverUrl,
        p.demoUrl,
        p.repoUrl,
        p.status,
        p.pinned,
        now,
        now,
      ],
    });
  }

  await client.execute("DELETE FROM posts");
  for (const post of REAL_POSTS) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO posts (slug, title, summary, content, category, tags_json, cover_url, pinned, published, views, likes, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, '', ?, 1, 28, 6, ?, ?)`,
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

  await client.execute("DELETE FROM moments");
  for (const m of REAL_MOMENTS) {
    await client.execute({
      sql: `INSERT INTO moments (content, images_json, mood, location, tags_json, pinned, created_at, updated_at)
            VALUES (?, '[]', ?, ?, ?, ?, ?, ?)`,
      args: [m.content, m.mood, m.location, JSON.stringify(m.tags), m.pinned, now, now],
    });
  }

  await client.execute("DELETE FROM collections");
  for (const c of REAL_COLLECTIONS) {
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
    `CREATE TABLE IF NOT EXISTS visit_ip_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip TEXT NOT NULL,
      visit_date TEXT NOT NULL,
      visit_month TEXT NOT NULL,
      hit_count INTEGER NOT NULL DEFAULT 1,
      first_seen_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      UNIQUE(ip, visit_date)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_moments_created ON moments(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_collections_type ON collections(type, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_guestbook_created ON guestbook(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_visit_ip_date ON visit_ip_logs(visit_date, ip)`,
    `CREATE INDEX IF NOT EXISTS idx_visit_ip_month ON visit_ip_logs(visit_month, ip)`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }

  await ensureColumn(client, "site_settings", "owner_name_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "owner_role_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "bio_en", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "cv_url", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "site_settings", "accent_theme", "TEXT NOT NULL DEFAULT 'ocean'");
  await ensureColumn(client, "site_settings", "timeline_json", "TEXT NOT NULL DEFAULT '[]'");
  await ensureColumn(client, "research_items", "teaser_url", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(client, "posts", "views", "INTEGER NOT NULL DEFAULT 0");
  await ensureColumn(client, "posts", "likes", "INTEGER NOT NULL DEFAULT 0");

  const now = new Date().toISOString();
  await client.execute({
    sql: `INSERT OR IGNORE INTO site_analytics (metric_key, metric_value, updated_at) VALUES ('total_visits', 1, ?)`,
    args: [now],
  });

  const gbCount = await client.execute("SELECT COUNT(*) as c FROM guestbook");
  if (Number(gbCount.rows[0]?.c ?? 0) === 0) {
    await client.execute({
      sql: `INSERT INTO guestbook (nickname, website, content, reply, created_at) VALUES (?, ?, ?, ?, ?)`,
      args: [
        "计算病理同行",
        "",
        "Information Fusion 和 BIBM 的虚拟染色工作非常扎实！界面也超级好看，期待持续更新科研笔记 ✨",
        "非常感谢认可！欢迎随时交流计算病理与生成式 AI 的相关问题。",
        now,
      ],
    });
  }

  // 幂等清理历史 Serverless 并发写入产生的重复记录，并建立唯一索引根治复发
  await client.execute(
    `DELETE FROM research_items WHERE id NOT IN (SELECT MIN(id) FROM research_items GROUP BY title)`
  );
  await client.execute(
    `DELETE FROM projects WHERE id NOT IN (SELECT MIN(id) FROM projects GROUP BY title)`
  );
  await client.execute(
    `DELETE FROM moments WHERE id NOT IN (SELECT MIN(id) FROM moments GROUP BY content)`
  );
  await client.execute(
    `DELETE FROM collections WHERE id NOT IN (SELECT MIN(id) FROM collections GROUP BY type, title)`
  );
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS uq_research_items_title ON research_items(title)`
  );
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS uq_projects_title ON projects(title)`
  );

  const existing = await client.execute(
    "SELECT id, site_title, owner_name, avatar_url, social_links_json FROM site_settings WHERE id = 1"
  );
  if (existing.rows.length > 0) {
    const siteTitle = String(existing.rows[0].site_title ?? "");
    const ownerName = String(existing.rows[0].owner_name ?? "");
    const avatarUrl = String(existing.rows[0].avatar_url ?? "");
    const socialJson = String(existing.rows[0].social_links_json ?? "");
    const dummyResearch = await client.execute(
      "SELECT id FROM research_items WHERE authors LIKE '%Your Name%' LIMIT 1"
    );
    // 若仍为初始占位名或库里还残留 Your Name 占位假论文，则自动一次性无缝升级为周伟伟真实简历数据（保留头像与密码）
    if (
      ownerName.includes("后台一键修改") ||
      ownerName === "你的名字" ||
      dummyResearch.rows.length > 0
    ) {
      await applyRealResumeProfile(client);
    } else {
      if (siteTitle === "周伟伟 · 个人学术与数字花园") {
        await client.execute({
          sql: "UPDATE site_settings SET site_title = ?, updated_at = ? WHERE id = 1",
          args: [REAL_PROFILE_SETTINGS.siteTitle, now],
        });
      }
      if (
        socialJson.includes('"https://scholar.google.com"') ||
        socialJson.includes('"https://orcid.org"')
      ) {
        await client.execute({
          sql: "UPDATE site_settings SET email = ?, social_links_json = ?, updated_at = ? WHERE id = 1",
          args: [
            REAL_PROFILE_SETTINGS.email,
            JSON.stringify(REAL_PROFILE_SETTINGS.socialLinks),
            now,
          ],
        });
      }
      if (!avatarUrl.trim()) {
        await client.execute({
          sql: "UPDATE site_settings SET avatar_url = ?, updated_at = ? WHERE id = 1",
          args: [REAL_PROFILE_SETTINGS.avatarUrl, now],
        });
      }
    }
    return;
  }

  const initialPassword = cleanEnvValue(process.env.ADMIN_PASSWORD) || "admin123456";
  const passwordHash = await bcrypt.hash(initialPassword, 10);
  const s = REAL_PROFILE_SETTINGS;

  await client.execute({
    sql: `INSERT INTO site_settings (
      id, site_title, owner_name, owner_name_en, owner_role, owner_role_en, tagline,
      status_text, status_emoji, bio, bio_en, location, avatar_url, cv_url, email,
      accent_theme, research_interests_json, skills_json, social_links_json, timeline_json,
      footer_note, admin_password_hash, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      s.siteTitle,
      s.ownerName,
      s.ownerNameEn,
      s.ownerRole,
      s.ownerRoleEn,
      s.tagline,
      s.statusText,
      s.statusEmoji,
      s.bio,
      s.bioEn,
      s.location,
      s.email,
      s.accentTheme,
      JSON.stringify(s.researchInterests),
      JSON.stringify(s.skills),
      JSON.stringify(s.socialLinks),
      JSON.stringify(s.timeline),
      s.footerNote,
      passwordHash,
      now,
    ],
  });

  await applyRealResumeProfile(client);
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
    statusEmoji: String(row.status_emoji ?? "🔬"),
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
