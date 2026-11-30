"use client";

import { useEffect, useState } from "react";
import { findAccountPublic } from "@/lib/session";
import { readJobs } from "@/lib/marketplace-store";
import { readSubmittedWorksOf, type SubmittedWork } from "@/lib/works-store";
import { readProfileOf, type StoredProfile } from "@/lib/profile-store";
import type { AuthUser } from "@/lib/types";
import { ScreenFrame } from "./ScreenFrame";
import s from "./screens.module.css";
import t from "./profile-tabs.module.css";

type Loaded = { user: AuthUser | null; profile: StoredProfile | null; works: SubmittedWork[]; done: number; active: number };

/** ملف مستقل حقيقي (حساب اتعمل في المتصفح) */
export function RealFreelancerProfile({ id }: { id: string }) {
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    const jobs = readJobs().filter((j) => j.freelancerId === id);
    setData({
      user: findAccountPublic(id),
      profile: readProfileOf(id),
      works: readSubmittedWorksOf(id),
      done: jobs.filter((j) => j.status === "done").length,
      active: jobs.filter((j) => j.status !== "done").length,
    });
  }, [id]);

  const name = data?.user ? `${data.user.firstName} ${data.user.lastName}` : "";

  return (
    <ScreenFrame activeIndex={2}>
      {!data ? null : !data.user ? (
        <div className={s.emptyNote}>الملف ده مش موجود.</div>
      ) : (
        <>
          <div className={s.head}>
            <div>
              <h1 className={s.h1}>{name}</h1>
              <div className={s.sub}>{data.profile?.title || "مستقل"}</div>
            </div>
          </div>

          {data.profile && (data.profile.bio || data.profile.skills.length > 0) ? (
            <section className={s.box} style={{ marginBottom: 20 }}>
              <div className={s.boxBody}>
                {data.profile.bio ? <p style={{ margin: 0, lineHeight: 1.8 }}>{data.profile.bio}</p> : null}
                {data.profile.skills.length > 0 ? (
                  <div className={s.row} style={{ gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    {data.profile.skills.map((sk) => <span key={sk} className={s.chip}>{sk}</span>)}
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className={s.box} style={{ marginBottom: 20 }}>
            <div className={s.boxBody}>
              <div className={s.row} style={{ gap: 24 }}>
                <span>مشاريع منجزة: <b>{data.done}</b></span>
                <span>مشاريع نشطة: <b>{data.active}</b></span>
                <span>أعمال في المعرض: <b>{data.works.length}</b></span>
              </div>
            </div>
          </section>

          <section className={s.box}>
            <header className={s.boxHead}>
              <h2 className={s.boxTitle}>معرض الأعمال</h2>
            </header>
            <div className={s.boxBody}>
              {data.works.length === 0 ? (
                <div className={s.emptyNote}>لسه مفيش أعمال منشورة.</div>
              ) : (
                <div className={t.grid}>
                  {data.works.map((w) => (
                    <div key={w.id} className={t.work}>
                      <div
                        className={t.thumb}
                        style={w.thumbnail ? { backgroundImage: `url(${w.thumbnail})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: w.gradient }}
                      />
                      <b>{w.title}</b>
                      {w.tag ? <span className={s.muted}>{w.tag}</span> : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </ScreenFrame>
  );
}
