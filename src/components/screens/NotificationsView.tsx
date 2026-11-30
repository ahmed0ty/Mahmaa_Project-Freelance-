"use client";

import { useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import type { AppNotification, NotificationKind } from "@/lib/app-types";
import { markAllNotificationsRead } from "@/lib/services-app";
import s from "./screens.module.css";

type Tab = "all" | "unread" | "offer" | "message";

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "unread", label: "غير مقروءة" },
  { key: "offer", label: "العروض" },
  { key: "message", label: "الرسائل" },
];

const KIND_ICON: Record<NotificationKind, IconName> = {
  offer: "file",
  accepted: "check",
  message: "mail",
  delivered: "box",
};

export function NotificationsView({ initial }: { initial: AppNotification[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<Tab>("all");

  const unreadCount = items.filter((n) => n.unread).length;

  const visible = useMemo(() => {
    return items.filter((n) => {
      if (tab === "all") return true;
      if (tab === "unread") return n.unread;
      if (tab === "offer") return n.kind === "offer" || n.kind === "accepted";
      return n.kind === "message";
    });
  }, [items, tab]);

  async function readAll() {
    await markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>مركز الإشعارات</h1>
          <div className={s.sub}>كل التحديثات المهمة الخاصة بحسابك</div>
        </div>
        <button type="button" className={s.btn} style={{ padding: "10px 20px" }} onClick={() => void readAll()} disabled={unreadCount === 0}>
          تعليم الكل كمقروء
        </button>
      </div>

      <div className={s.filters} role="tablist" style={{ marginBottom: 20 }}>
        {TABS.map((t) => {
          const label = t.key === "unread" ? `${t.label} · ${unreadCount}` : t.label;
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              className={`${s.chip} ${s.chipLg} ${s.chipBtn} ${on ? s.chipInk : s.chipWhite}`.trim()}
              onClick={() => setTab(t.key)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className={s.notifList}>
        {visible.length === 0 ? <div className={s.emptyNote}>لا توجد إشعارات في هذا القسم.</div> : null}
        {visible.map((n) => (
          <article key={n.id} className={`${s.notif} ${n.unread ? s.notifUnread : ""}`.trim()}>
            <div className={s.notifTime}>
              <span>{n.ageLabel}</span>
              {n.unread ? <span className={s.dotSage} aria-label="غير مقروء" /> : null}
            </div>
            <div className={s.notifContent}>
              <div className={s.notifText}>
                <b className={s.notifTitle}>{n.title}</b>
                <span className={s.notifDesc}>{n.text}</span>
              </div>
              <div className={s.notifIcon}>
                <Icon name={KIND_ICON[n.kind]} size={26} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
