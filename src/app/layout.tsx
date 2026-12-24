import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { CommandPalette } from "@/components/CommandPalette";
import { VisitTracker } from "@/components/VisitTracker";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://zay-personal-website.netlify.app").replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const googleVerification =
    process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
    "rgt4yiCfS-DM-Q3HfTYhwLLb8wzLiRKLWeLFqQCjpyM";
  const bingVerification = process.env.BING_SITE_VERIFICATION?.trim();

  try {
    const settings = await getSiteSettings();
    const owner = settings.ownerName || "周伟伟";
    const ownerEn = settings.ownerNameEn || "Weiwei Zhou";
    const fullTitle = `${owner} (${ownerEn}) | 大连理工大学 个人主页 · 计算病理与生成式 AI`;
    const description =
      `${owner}（${ownerEn}），大连理工大学（DUT）生物医学工程硕士个人学术主页。研究方向：计算病理学、医学图像分析、虚拟染色与生成式人工智能（Information Fusion、IEEE BIBM、BSPC、MICCAI、npj Digital Medicine）。`;

    return {
      metadataBase: new URL(SITE_URL),
      title: {
        default: fullTitle,
        template: `%s | ${owner} (${ownerEn}) 大连理工大学个人主页`,
      },
      description,
      keywords: [
        owner,
        ownerEn,
        `${owner} 大连理工大学`,
        `${owner} 个人主页`,
        `${owner} 学术主页`,
        "大连理工大学 生物医学工程",
        "Dalian University of Technology",
        "Weiwei Zhou DUT",
        "计算病理",
        "虚拟染色",
        "肿瘤出芽检测",
        "PCSC-StainNet",
        "CTG-Fusion",
        "TB-YOLO",
      ],
      authors: [{ name: `${owner} (${ownerEn})`, url: SITE_URL }],
      creator: `${owner} (${ownerEn})`,
      alternates: {
        canonical: "/",
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
      openGraph: {
        type: "profile",
        locale: "zh_CN",
        alternateLocale: ["en_US"],
        url: SITE_URL,
        siteName: `${owner} (${ownerEn}) · 个人学术主页`,
        title: fullTitle,
        description,
        images: [
          {
            url: settings.avatarUrl || "/avatar.jpg",
            width: 720,
            height: 720,
            alt: `${owner} (${ownerEn}) - 大连理工大学个人主页`,
          },
        ],
      },
      twitter: {
        card: "summary",
        title: fullTitle,
        description,
        images: [settings.avatarUrl || "/avatar.jpg"],
      },
      verification: {
        google: googleVerification || undefined,
        other: bingVerification ? { "msvalidate.01": bingVerification } : undefined,
      },
    };
  } catch {
    return {
      metadataBase: new URL(SITE_URL),
      title: "周伟伟 (Weiwei Zhou) | 大连理工大学 个人主页",
      description: "周伟伟（Weiwei Zhou），大连理工大学生物医学工程硕士个人学术主页。",
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const sameAs = settings.socialLinks
    .map((l) => l.url)
    .filter((u) => /^https?:\/\//i.test(u));

  // 标准 schema.org Person + WebSite 结构化数据，加速 Google 与 Bing 实体识别与学术关联
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: settings.ownerName || "周伟伟",
        alternateName: [
          settings.ownerNameEn || "Weiwei Zhou",
          "周伟伟 大连理工大学",
          "周伟伟 个人主页",
        ],
        url: SITE_URL,
        image: `${SITE_URL}${settings.avatarUrl?.startsWith("/") ? settings.avatarUrl : "/avatar.jpg"}`,
        email: `mailto:${settings.email || "zhouww@mail.dlut.edu.cn"}`,
        jobTitle: settings.ownerRole,
        description: settings.bio,
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "大连理工大学 (Dalian University of Technology)",
          sameAs: "https://www.dlut.edu.cn/",
        },
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "大连理工大学 (Dalian University of Technology)",
          },
          {
            "@type": "CollegeOrUniversity",
            name: "江西师范大学 (Jiangxi Normal University)",
          },
        ],
        knowsAbout: settings.researchInterests,
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${settings.ownerName || "周伟伟"} (${settings.ownerNameEn || "Weiwei Zhou"}) 个人主页`,
        description: settings.tagline,
        inLanguage: ["zh-CN", "en-US"],
        author: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider>
          <LanguageProvider>
            <VisitTracker />
            <CommandPalette />
            <Navbar siteTitle={settings.siteTitle} />
            <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 lg:pb-16">
              {children}
            </main>
            <footer className="mx-auto max-w-6xl border-t border-[#d8dee4] px-4 py-6 pb-24 text-center text-xs text-[#59636e] dark:border-[#30363d] dark:text-[#8b949e] sm:px-6 lg:pb-10">
              <span>© {new Date().getFullYear()} {settings.ownerName}</span>
              <span className="mx-2">·</span>
              <span>{settings.footerNote}</span>
            </footer>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
