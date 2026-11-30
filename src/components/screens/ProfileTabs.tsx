"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import type { ProfileEditData } from "@/lib/app-types";
import { useSession } from "@/lib/use-session";
import type { SubmittedWork } from "@/lib/works-store";
import { listMyWorks } from "@/lib/marketplace-api";
import { EditProfileForm } from "./EditProfileForm";
import s from "./screens.module.css";
import t from "./profile-tabs.module.css";

type Tab = "profile" | "works";

/** صفحة الملف الشخصي بتبويبين: الملف الشخصي ومعرض الأعمال */
export function ProfileTabs({ profile, initialTab }: { profile: ProfileEditData; initialTab: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const { user, ready } = useSession();
  const profileForUser = user ? { ...profile, fullName: `${user.firstName} ${user.lastName}` } : profile;
  const [stored, setStored] = useState<SubmittedWork[]>([]);
  useEffect(() => {
    listMyWorks().then(setStored).catch(() => setStored([]));
  }, []);

  const items = [
    ...stored.map((w) => ({ id: w.id, title: w.title, gradient: w.gradient, tag: w.tag })),
    ...profile.portfolio.map((p) => ({ id: p.id, title: p.title, gradient: p.gradient, tag: "" })),
  ];

  if (!ready) return null;
  // صاحب المشروع مالوش معرض أعمال، فبيشوف الملف الشخصي بس
  if (user?.role === "owner") {
    return <EditProfileForm key={user.id} initial={profileForUser} />;
  }

  return (
    <>
      <div className={t.tabs} role="tablist">
        <button type="button" role="tab" aria-selected={tab === "profile"} className={`${t.tab} ${tab === "profile" ? t.tabOn : ""}`.trim()} onClick={() => setTab("profile")}>
          الملف الشخصي
        </button>
        <button type="button" role="tab" aria-selected={tab === "works"} className={`${t.tab} ${tab === "works" ? t.tabOn : ""}`.trim()} onClick={() => setTab("works")}>
          معرض الأعمال
        </button>
      </div>

      {tab === "profile" ? (
        ready ? <EditProfileForm key={user?.id ?? "guest"} initial={profileForUser} /> : null
      ) : (
        <section className={s.box}>
          <header className={`${s.boxHead} ${s.boxHeadRule}`}>
            <div>
              <h2 className={s.boxTitle}>معرض الأعمال</h2>
              <p className={s.boxSub}>الأعمال اللي بتظهر في ملفك للعملاء</p>
            </div>
            <Link href="/settings/profile/works/new" className={`${s.btn} ${s.btnDark}`}>
              <Icon name="plus" size={16} />
              أضف عمل
            </Link>
          </header>
          <div className={s.boxBody}>
            {items.length === 0 ? (
              <div className={s.emptyNote}>لسه مفيش أعمال. أضف أول عمل ليك.</div>
            ) : (
              <div className={t.grid}>
                {items.map((w) => (
                  <Link key={w.id} href={`/settings/profile/works/${w.id}`} className={t.work}>
                    <div className={t.thumb} style={{ background: w.gradient }} />
                    <b>{w.title}</b>
                    {w.tag ? <span className={s.muted}>{w.tag}</span> : null}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
