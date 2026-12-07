"use client";

import { useState } from "react";
import { ExternalLink, MessageSquareHeart, Send, Sparkles } from "lucide-react";
import type { GuestbookItem } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

export function GuestbookClient({ initialItems }: { initialItems: GuestbookItem[] }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<GuestbookItem[]>(initialItems);
  const [nickname, setNickname] = useState("");
  const [website, setWebsite] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !content.trim()) {
      setMsg(t("请填写昵称和留言内容", "Please enter your name and message."));
      return;
    }
    setSubmitting(true);
    setMsg("");
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, website, content }),
      });
      const data = (await res.json()) as { item?: GuestbookItem; error?: string };
      if (!res.ok || !data.item) {
        setMsg(data.error || t("提交失败，请稍后重试", "Failed to post message."));
        return;
      }
      setItems((prev) => [data.item!, ...prev]);
      setNickname("");
      setWebsite("");
      setContent("");
      setMsg(t("留言已实时上墙！谢谢你的来访 ✨", "Message posted! Thanks for stopping by ✨"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <MessageSquareHeart className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">Guestbook</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {t("访客留言板", "Guestbook")}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {t(
            "无论是科研讨论、技术交流，还是路过打个招呼，都欢迎在这里留下你的足迹。",
            "Feel free to leave a note, start a research discussion, or simply say hello."
          )}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t("你的称呼 / 昵称 *", "Your name *")}
              className="rounded-xl border border-slate-900/10 bg-white/85 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
            />
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder={t("个人主页或 GitHub（可选，https://...）", "Website / GitHub (optional)")}
              className="rounded-xl border border-slate-900/10 bg-white/85 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
            />
          </div>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("写下想说的话...", "Write your message...")}
            className="w-full rounded-2xl border border-slate-900/10 bg-white/85 p-3.5 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-blue-600 dark:text-blue-400">{msg}</span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? t("发送中...", "Posting...") : t("发布留言", "Post Message")}
            </button>
          </div>
        </form>
      </section>

      <div className="space-y-3.5">
        {items.map((item) => (
          <article key={item.id} className="glass-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-xs font-bold text-white">
                  {item.nickname.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.nickname}
                </span>
                {item.website && (
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <time className="text-xs text-slate-400">
                {item.createdAt.slice(0, 16).replace("T", " ")}
              </time>
            </div>
            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {item.content}
            </p>
            {item.reply && (
              <div className="mt-3 rounded-2xl border border-blue-500/15 bg-blue-500/8 px-4 py-2.5 text-xs leading-relaxed text-slate-700 dark:bg-blue-400/10 dark:text-slate-200">
                <span className="mr-1.5 inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-3 w-3" /> {t("站长回复：", "Owner Reply:")}
                </span>
                {item.reply}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
