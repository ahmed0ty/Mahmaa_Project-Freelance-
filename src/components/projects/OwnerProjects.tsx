"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { relativeAr } from "@/lib/format";
import { listOwnProjects, type OwnProject } from "@/lib/marketplace-api";
import { useSession } from "@/lib/use-session";
import s from "@/components/screens/screens.module.css";

/** "عروضي" للعميل: المشاريع اللي نشرها بكل تفاصيلها (الميزانية والمدة) وعدد العروض اللي وصلته عليها */
export function OwnerProjects() {
  const { ready } = useSession();
  const [projects, setProjects] = useState<OwnProject[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    listOwnProjects()
      .then((list) => {
        if (!cancelled) setProjects(list);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>عروضي</h1>
          <div className={s.sub}>المشاريع اللي نشرتها وكل العروض اللي وصلتك عليها</div>
        </div>
        <Link href="/projects/new" className={`${s.btn} ${s.btnDark}`}>
          <Icon name="plus" size={16} style={{ color: "#fff" }} />
          أضف مشروع
        </Link>
      </div>

      <section className={s.box}>
        {!loaded ? null : projects.length === 0 ? (
          <div className={s.emptyNote}>لسه منشرتش أي مشروع. ابدأ بإضافة مشروعك وهيظهر هنا بالميزانية والمدة.</div>
        ) : (
          <div className={s.boxBodyFlush}>
            {projects.map((p) => (
              <div key={p.id} className={s.tableRow}>
                <div className={s.row} style={{ gap: 20 }}>
                  <b>${p.budgetUSD}</b>
                  <span className={s.muted} style={{ fontSize: 13 }}>{p.durationDays} يومًا</span>
                  <span className={s.muted} style={{ fontSize: 13 }}>{relativeAr(p.postedAt)}</span>
                </div>
                <div className={s.row} style={{ gap: 12 }}>
                  <b style={{ fontSize: 16 }}>{p.title}</b>
                  <span className={s.chip}>{p.category}</span>
                  <span className={s.chip}>{p.status === "closed" ? "مقفول" : `${p.offersCount} عرض`}</span>
                  <Link href={`/projects/${p.id}`} className={`${s.btn} ${s.btnSm}`}>عرض المشروع</Link>
                  <Link href={`/projects/${p.id}/proposals`} className={`${s.btn} ${s.btnSm}`}>إدارة العروض</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
