import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { CommandPalette } from "@/components/CommandPalette";
import { VisitTracker } from "@/components/VisitTracker";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSiteSettings();
    return {
      title: settings.siteTitle || "个人数字花园",
      description: settings.tagline || "实时更新的个人学术与生活网站",
    };
  } catch {
    return {
      title: "个人数字花园",
      description: "实时更新的个人学术与生活网站",
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="zh-CN" data-accent={settings.accentTheme || "ocean"} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <div className="ambient-bg" aria-hidden="true" />
            <VisitTracker />
            <CommandPalette />
            <Navbar siteTitle={settings.siteTitle} />
            <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 lg:pb-14">{children}</main>
            <footer className="mx-auto max-w-6xl px-4 pb-24 text-center text-xs text-slate-500 dark:text-slate-400 lg:pb-10">
              <div className="glass-card mx-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-5 py-2.5">
                <span>© {new Date().getFullYear()} {settings.ownerName}</span>
                <span>·</span>
                <span>{settings.footerNote}</span>
              </div>
            </footer>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
