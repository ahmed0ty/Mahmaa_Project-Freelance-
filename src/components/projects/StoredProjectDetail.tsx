"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { Navbar } from "@/components/Navbar";
import { OfferForm } from "@/components/projects/OfferForm";
import { RoleOnly } from "@/components/RoleOnly";
import { daysAr, formatUSD, relativeAr } from "@/lib/format";
import { readOffers, readPublishedProjects } from "@/lib/marketplace-store";
import type { Project } from "@/lib/types";
import d from "@/components/dashboard.module.css";
import styles from "@/app/projects/[id]/page.module.css";

const LINKS = [
  { label: "تصفّح المشاريع", href: "/projects" },
  { label: "ابحث عن مستقلين", href: "/freelancers" },
  { label: "كيف تعمل مهمة", href: "/#how" },
];

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className={styles.kv}>
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
}

/** تفاصيل مشروع اتنشر من حساب عميل (المشاريع دي بتتخزن في المتصفح لحد ما الباك يتوصل) */
export function StoredProjectDetail({ id }: { id: string }) {
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [offersCount, setOffersCount] = useState(0);

  useEffect(() => {
    setProject(readPublishedProjects().find((p) => p.id === id) ?? null);
    setOffersCount(readOffers().filter((o) => o.projectId === id).length);
  }, [id]);

  if (project === undefined) return null;

  return (
    <div className={d.page}>
      <Navbar variant="dashboard" activeIndex={0} links={LINKS} />
      <main className={d.pg}>
        {!project ? (
          <div className={d.crumb}>المشروع ده مش موجود</div>
        ) : (
          <>
            <div className={d.crumb}>الرئيسية / المشاريع / تفاصيل المشروع</div>
            <div className={d.headRow}>
              <h1 className={`${d.h1} ${styles.title}`}>{project.title}</h1>
              <RoleOnly roles={["guest", "freelancer"]}><a href="#offer" className={`${d.btn} ${d.btnDark}`} style={{ padding: "12px 22px" }}>قدّم عرضك</a></RoleOnly>
            </div>

            <div className={d.layout}>
              <aside className={`${d.side} ${styles.sideWide}`}>
                <section className={d.panel}>
                  <h3 className={d.panelTitle}>بطاقة المشروع</h3>
                  <KV k="الحالة" v={<span className={`${d.chip} ${d.chipM}`}>مفتوح</span>} />
                  <KV k="تاريخ النشر" v={relativeAr(project.postedAt)} />
                  <KV k="الميزانية" v={formatUSD(project.budgetUSD, { whole: true })} />
                  <KV k="مدة التنفيذ" v={daysAr(project.durationDays)} />
                  <KV k="العروض" v={`${offersCount} عروض`} />
                  <div className={styles.tags}>
                    {project.skills.map((sk) => (
                      <span key={sk} className={d.chip}>{sk}</span>
                    ))}
                  </div>
                </section>
                <section className={d.panel}>
                  <h3 className={d.panelTitle}>صاحب المشروع</h3>
                  <div className={styles.owner}>
                    <div className={`av ${styles.ownerAv}`}>{project.ownerName.charAt(0)}</div>
                    <div>
                      <b>{project.ownerName}</b>
                      <small>صاحب المشروع</small>
                    </div>
                  </div>
                </section>
              </aside>

              <div className={d.main}>
                <section className={d.panel}>
                  <h2 className={d.panelTitle}>تفاصيل المشروع</h2>
                  <p className={styles.desc}>{project.description}</p>
                </section>

                <RoleOnly roles={["guest", "freelancer"]}><section id="offer" className={d.panel}>
                  <div className={styles.offerHead}>
                    <h2 className={d.panelTitle}>تقدم للمشروع</h2>
                    <span className={`${d.chip} ${d.chipM}`} style={{ color: "var(--ink2)" }}>
                      دفعتك محمية في مهمة
                      <Icon name="shield" size={14} style={{ color: "var(--ink2)" }} />
                    </span>
                  </div>
                  <OfferForm projectId={project.id} projectTitle={project.title} ownerId={project.ownerId} closed={project.status === "closed"} />
                </section></RoleOnly>
              </div>
            </div>
            <Link href="/projects" className={d.crumb}>رجوع لكل المشاريع</Link>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
