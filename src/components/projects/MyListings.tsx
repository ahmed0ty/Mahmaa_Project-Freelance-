"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { relativeAr } from "@/lib/format";
import type { JobStatus, OfferStatus, StoredJob, StoredOffer } from "@/lib/marketplace-store";
import { listMyJobs, listMyOffers, listMyWorks } from "@/lib/marketplace-api";
import type { SubmittedWork } from "@/lib/works-store";
import { useSession } from "@/lib/use-session";
import s from "@/components/screens/screens.module.css";
import t from "@/components/screens/profile-tabs.module.css";

const OFFER_STATUS: Record<OfferStatus, { label: string; className?: string | undefined }> = {
  pending: { label: "قيد المراجعة", className: s.chipAmber },
  accepted: { label: "مقبول", className: s.chipM },
  rejected: { label: "مرفوض", className: "" },
};

const JOB_STATUS: Record<JobStatus, { label: string; className?: string | undefined }> = {
  active: { label: "قيد التنفيذ", className: s.chipM },
  delivered: { label: "بانتظار اعتماد العميل", className: s.chipAmber },
  done: { label: "منجز", className: s.chipL },
};

/** "عروضي": العروض اللي قدّمتها. "أعمالي": معرض البورتفوليو + المشاريع المتعيّنة ليك */
export function MyListings({ view }: { view: "offers" | "work" }) {
  const { user } = useSession();
  const uid = user?.id;
  const [offers, setOffers] = useState<StoredOffer[]>([]);
  const [jobs, setJobs] = useState<StoredJob[]>([]);
  const [works, setWorks] = useState<SubmittedWork[]>([]);

  useEffect(() => {
    if (!uid) return;
    listMyOffers().then(setOffers).catch(() => setOffers([]));
    listMyJobs().then(setJobs).catch(() => setJobs([]));
    listMyWorks().then(setWorks).catch(() => setWorks([]));
  }, [uid]);

  const isOffers = view === "offers";

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>{isOffers ? "عروضي" : "أعمالي"}</h1>
          <div className={s.sub}>
            {isOffers ? "كل العروض اللي قدّمتها على المشاريع وحالتها" : "أعمالك في البورتفوليو والمشاريع اللي شغال عليها دلوقتي"}
          </div>
        </div>
      </div>

      {isOffers ? (
        <section className={s.box}>
          {offers.length === 0 ? (
            <div className={s.emptyNote}>لم تقدّم أي عرض بعد. ابدأ من تصفّح المشاريع.</div>
          ) : (
            <div className={s.boxBodyFlush}>
              {offers.map((o) => {
                const st = OFFER_STATUS[o.status];
                return (
                  <div key={o.id} className={s.tableRow}>
                    <div className={s.row} style={{ gap: 20 }}>
                      <b>${o.amountUSD}</b>
                      <span className={s.muted} style={{ fontSize: 13 }}>{relativeAr(o.createdAt)}</span>
                      <Link href={`/projects/${o.projectId}`} className={`${s.btn} ${s.btnSm}`}>عرض المشروع</Link>
                    </div>
                    <div className={s.row} style={{ gap: 12 }}>
                      <b style={{ fontSize: 16 }}>{o.projectTitle}</b>
                      <span className={`${s.chip} ${st.className}`.trim()}>{st.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className={s.box} style={{ marginBottom: 20 }}>
            <header className={`${s.boxHead} ${s.boxHeadRule}`}>
              <div>
                <h2 className={s.boxTitle}>معرض أعمالي</h2>
                <p className={s.boxSub}>الأعمال اللي بتظهر في البورتفوليو بتاعك</p>
              </div>
              <Link href="/settings/profile/works/new" className={`${s.btn} ${s.btnDark}`}>
                <Icon name="plus" size={16} />
                أضف عمل
              </Link>
            </header>
            <div className={s.boxBody}>
              {works.length === 0 ? (
                <div className={s.emptyNote}>لسه مفيش أعمال في البورتفوليو. أضف أول عمل ليك.</div>
              ) : (
                <div className={t.grid}>
                  {works.map((w) => (
                    <Link key={w.id} href={`/settings/profile/works/${w.id}`} className={t.work}>
                      <div
                        className={t.thumb}
                        style={w.thumbnail ? { backgroundImage: `url(${w.thumbnail})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: w.gradient }}
                      />
                      <b>{w.title}</b>
                      {w.tag ? <span className={s.muted}>{w.tag}</span> : null}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className={s.box}>
            <header className={`${s.boxHead} ${s.boxHeadRule}`}>
              <div>
                <h2 className={s.boxTitle}>المشاريع المتعيّنة ليك</h2>
                <p className={s.boxSub}>بتظهر هنا لما صاحب المشروع يقبل عرضك</p>
              </div>
            </header>
            {jobs.length === 0 ? (
              <div className={s.emptyNote}>لا توجد مشاريع نشطة. قدّم على مشروع وأول ما يتقبل عرضك هيظهر هنا.</div>
            ) : (
              <div className={s.boxBody}>
                {jobs.map((j) => {
                  const st = JOB_STATUS[j.status];
                  return (
                    <div key={j.id} className={s.projItem}>
                      <div className={s.projTop}>
                        <Link href={`/projects/${j.projectId}/delivery`} className={s.link}>
                          {j.status === "active" ? "التسليم" : "التفاصيل"}
                        </Link>
                        <div style={{ textAlign: "right" }}>
                          <b style={{ fontSize: 17 }}>{j.projectTitle}</b>
                          <div className={s.muted} style={{ fontSize: 13 }}>
                            {j.clientName} · ${j.amountUSD}
                          </div>
                        </div>
                        <span className={`${s.chip} ${st.className}`.trim()}>{st.label}</span>
                      </div>
                      <div className={s.bar}>
                        <div className={s.barFill} style={{ width: `${j.progress}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
