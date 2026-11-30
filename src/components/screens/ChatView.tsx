"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import type { ChatMessage, ChatThread } from "@/lib/app-types";
import { sendMessage } from "@/lib/services-app";
import { Avatar } from "./ui";
import s from "./screens.module.css";

const QUICK_REPLIES = ["تمام، وصلني الملف", "عندي ملاحظات بسيطة", "متى موعد التسليم؟"];

export function ChatView({
  threads,
  messagesByThread,
  initialThreadId,
}: {
  threads: ChatThread[];
  messagesByThread: Record<string, ChatMessage[]>;
  initialThreadId: string;
}) {
  const [activeId, setActiveId] = useState(initialThreadId);
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(messagesByThread);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const visibleThreads = useMemo(() => {
    const q = search.trim();
    if (!q) return threads;
    return threads.filter((t) => t.name.includes(q) || t.lastMessage.includes(q));
  }, [threads, search]);

  const active = threads.find((t) => t.id === activeId) ?? threads[0];
  const activeMessages = active ? (messages[active.id] ?? []) : [];

  async function send(text: string) {
    const value = text.trim();
    if (!value || !active || sending) return;
    setSending(true);
    try {
      const created = await sendMessage(active.id, value);
      setMessages((prev) => ({ ...prev, [active.id]: [...(prev[active.id] ?? []), created] }));
      setDraft("");
    } finally {
      setSending(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send(draft);
  }

  if (!active) {
    return <div className={s.emptyNote}>لا توجد محادثات بعد.</div>;
  }

  return (
    <div className={s.chatWrap}>
      <aside className={s.threads} aria-label="المحادثات">
        <b className={s.threadsTitle}>المحادثات</b>
        <label className={s.searchField}>
          <Icon name="search" size={16} />
          <input
            className={s.searchInput}
            type="search"
            placeholder="ابحث في المحادثات…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        {visibleThreads.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${s.thread} ${t.id === active.id ? s.threadOn : ""}`.trim()}
            aria-current={t.id === active.id ? "true" : undefined}
            onClick={() => setActiveId(t.id)}
          >
            <Avatar initial={t.initial} bg={t.avatarBg} size={48} font={18} />
            <div className={s.threadBody}>
              <div className={s.threadTop}>
                <span className={s.threadName}>{t.name}</span>
                <span className={s.threadTime}>{t.time}</span>
              </div>
              <div className={s.threadBottom}>
                <span className={s.threadLast}>{t.lastMessage}</span>
                {t.unread > 0 ? <span className={s.unread}>{t.unread}</span> : null}
              </div>
            </div>
          </button>
        ))}
      </aside>

      <section className={s.chatPane} aria-label={`محادثة مع ${active.name}`}>
        <header className={s.chatHead}>
          <div className={s.row} style={{ gap: 12 }}>
            <Avatar initial={active.initial} bg={active.avatarBg} size={48} font={18} />
            <div>
              <b style={{ fontSize: 18 }}>{active.name}</b>
              <div className={s.online}>
                {active.online ? <span className={s.onlineDot} /> : null}
                {active.online ? "متصل الآن" : "غير متصل"}
              </div>
            </div>
          </div>
          {active.project ? <span className={s.chip}>مشروع: {active.project}</span> : null}
        </header>

        <div className={s.msgs}>
          {activeMessages.map((m) =>
            m.from === "me" ? (
              <div key={m.id} className={s.bubbleMe}>
                {m.text}
              </div>
            ) : (
              <div key={m.id} className={s.bubbleThem}>
                {m.text}
                {m.attachment ? (
                  <div className={s.attach}>
                    <Icon name="file" size={18} />
                    <b>{m.attachment.name}</b>
                    <span className={s.muted} style={{ fontSize: 12 }}>
                      {m.attachment.size}
                    </span>
                  </div>
                ) : null}
              </div>
            ),
          )}

          <div className={s.quick}>
            <span className={s.aiTag}>
              ردود سريعة <Icon name="sparkle" size={12} style={{ color: "var(--lime)" }} />
            </span>
            {QUICK_REPLIES.map((q) => (
              <button key={q} type="button" className={`${s.chip} ${s.chipWhite} ${s.chipBtn}`} onClick={() => void send(q)}>
                {q}
              </button>
            ))}
          </div>
        </div>

        <form className={s.composer} onSubmit={onSubmit}>
          <label htmlFor="chat-input" className="sr-only">
            اكتب رسالتك
          </label>
          <button
            type="button"
            aria-label="إرفاق ملف"
            className={s.chipBtn}
            style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--tint)", display: "grid", placeItems: "center" }}
          >
            <Icon name="clip" size={18} />
          </button>
          <input
            id="chat-input"
            className={s.composerInput}
            placeholder="اكتب رسالتك هنا…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className={`${s.btn} ${s.btnPri}`} style={{ padding: "13px 22px" }} disabled={sending || !draft.trim()}>
            <Icon name="send" size={17} />
            إرسال
          </button>
        </form>
      </section>
    </div>
  );
}
