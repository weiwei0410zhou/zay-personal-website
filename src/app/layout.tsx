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
      title: settings.siteTitle || "周伟伟 · 个人学术与数字花园",
      description: settings.tagline || "实时更新的个人学术与生活空间",
    };
  } catch {
    return {
      title: "周伟伟 · 个人学术与数字花园",
      description: "实时更新的个人学术与生活空间",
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
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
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
