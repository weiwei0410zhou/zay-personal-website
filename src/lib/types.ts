// 全站核心 TypeScript 数据模型定义（V2.0 学术与生活融合版）

export interface SocialLink {
  label: string;
  url: string;
  icon: "github" | "scholar" | "mail" | "globe" | "twitter" | "orcid" | "bilibili" | "zhihu";
}

export interface TimelineEntry {
  period: string;
  title: string;
  titleEn?: string;
  organization: string;
  organizationEn?: string;
  description: string;
  descriptionEn?: string;
  type: "education" | "experience" | "award";
}

export type AccentTheme = "ocean" | "violet" | "emerald" | "amber";

export interface SiteSettings {
  siteTitle: string;
  ownerName: string;
  ownerNameEn: string;
  ownerRole: string;
  ownerRoleEn: string;
  tagline: string;
  statusText: string;
  statusEmoji: string;
  bio: string;
  bioEn: string;
  location: string;
  avatarUrl: string;
  cvUrl: string;
  email: string;
  accentTheme: AccentTheme;
  researchInterests: string[];
  skills: string[];
  socialLinks: SocialLink[];
  timeline: TimelineEntry[];
  footerNote: string;
  updatedAt: string;
}

export interface PostItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  tags: string[];
  coverUrl: string;
  pinned: boolean;
  published: boolean;
  views: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchItem {
  id: number;
  title: string;
  authors: string;
  venue: string;
  year: number;
  status: "Published" | "Preprint" | "Under Review" | "Award" | "Project";
  abstract: string;
  highlight: string;
  tags: string[];
  teaserUrl: string;
  pdfUrl: string;
  codeUrl: string;
  projectUrl: string;
  bibtex: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  category: string;
  coverUrl: string;
  demoUrl: string;
  repoUrl: string;
  status: "已上线" | "持续迭代" | "开源工具" | "归档";
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MomentItem {
  id: number;
  content: string;
  images: string[];
  mood: string;
  location: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CollectionType = "photo" | "media" | "bookmark";

export interface CollectionItem {
  id: number;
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
  createdAt: string;
  updatedAt: string;
}

export interface GuestbookItem {
  id: number;
  nickname: string;
  website: string;
  content: string;
  reply: string;
  createdAt: string;
}

export interface IpVisitRecord {
  ip: string;
  totalHits: number;
  todayHits: number;
  monthHits: number;
  firstSeen: string;
  lastSeen: string;
}

export interface VisitAnalyticsSummary {
  dailyVisitors: number;
  monthlyVisitors: number;
  totalVisitors: number;
  totalViews: number;
  currentIpMasked: string;
  currentIpHits: number;
}

export interface SiteOverviewData {
  settings: SiteSettings;
  stats: {
    posts: number;
    research: number;
    papers: number;
    patents: number;
    firstAuthorPapers: number;
    projects: number;
    moments: number;
    collections: number;
    guestbook: number;
    visits: number;
    dailyVisitors: number;
    monthlyVisitors: number;
    totalVisitors: number;
  };
  featuredPosts: PostItem[];
  featuredResearch: ResearchItem[];
  featuredProjects: ProjectItem[];
  recentMoments: MomentItem[];
  recentPhotos: CollectionItem[];
}
