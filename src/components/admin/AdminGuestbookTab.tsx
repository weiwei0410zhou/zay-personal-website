"use client";

import { useState } from "react";
import { MessageSquareHeart, Send, Trash2 } from "lucide-react";
import type { GuestbookItem } from "@/lib/types";

interface Props {
  guestbook: GuestbookItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminGuestbookTab({ guestbook, onRefresh, onNotify }: Props) {
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const saveReply = async (id: number) => {
    const reply = replyDrafts[id] ?? "";
    const res = await fetch("/api/guestbook", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, reply }),
    });
    if (!res.ok) return onNotify("保存回复失败");
    await onRefresh();
    onNotify("站长回复已实时更新");
  };

  const deleteEntry = async (id: number) => {
    if (!window.confirm("确认删除这条访客留言吗？")) return;
    await fetch(`/api/guestbook?id=${id}`, { method: "DELETE" });
    await onRefresh();
    onNotify("留言已删除");
  };

  return (
    <div className="glass-card space-y-4 p-6">
      <div className="flex items-center gap-2">
        <MessageSquareHeart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <h3 className="text-base font-bold">访客留言管理 ({guestbook.length})</h3>
      </div>

      {guestbook.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">暂无访客留言。</p>
      ) : (
        <div className="space-y-3">
          {guestbook.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-900/5 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold">
                  {item.nickname}
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    {item.createdAt.slice(0, 16).replace("T", " ")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteEntry(item.id)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">{item.content}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  value={replyDrafts[item.id] ?? item.reply}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder="输入站长回复..."
                  className="flex-1 rounded-xl border border-slate-900/10 bg-white/85 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-slate-900/60"
                />
                <button
                  type="button"
                  onClick={() => void saveReply(item.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Send className="h-3 w-3" /> 保存回复
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
