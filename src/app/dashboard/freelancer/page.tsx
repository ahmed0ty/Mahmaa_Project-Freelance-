import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import s from "@/components/screens/screens.module.css";
import { getFreelancerDashboard } from "@/lib/services-app";

export const metadata: Metadata = { title: "لوحة تحكم المستقل" };

const SIDE: { label: string; icon: IconName; href: string }[] = [
  { label: "نظرة عامة", icon: "grid", href: "/dashboard/freelancer" },
  { label: "مشاريعي", icon: "briefcase", href: "/projects?view=work" },
  { label: "عروضي", icon: "file", href: "/projects?view=offers" },
  { label: "الرسائل", icon: "mail", href: "/messages" },
  { label: "المحفظة", icon: "wallet", href: "/balance" },
  { label: "المحفوظات", icon: "bookmark", href: "/freelancers" },
  { label: "الملف الشخصي", icon: "user", href: "/settings/profile" },
  { label: "الإعدادات", icon: "sliders", href: "/settings" },
];

const OFFER_STATUS = {
  pending: { label: "قيد المراجعة", className: s.chipAmber },
  accepted: { label: "مقبول", className: s.chipM },
  rejected: { label: "مرفوض", className: "" },
} as const;

export default async function FreelancerDashboardPage() {
  const data = await getFreelancerDashboard();
  const { stats } = data;

  return (
    <ScreenFrame>
      <div className={s.head} style={{ marginBottom: 0 }}>
        <div>
          <h1 className={s.h1}>لوحة تحكم المستقل</h1>
          <div className={s.sub}>نظرة عامة على المشاريع والعروض والأرباح</div>
        </div>
      </div>

      <div className={s.cols}>
        <nav className={s.side} aria-label="لوحة المستقل">
          {SIDE.map((item, i) => (
            <Link key={item.label} href={item.href} className={`${s.sideLink} ${i === 0 ? s.sideLinkOn : ""}`.trim()} aria-current={i === 0 ? "page" : undefined}>
              <Icon name={item.icon} size={20} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={s.main}>
          <div className={s.grid4}>
            <div className={`${s.stat} ${s.statDark}`}>
              <div className={s.statHead}>
                <span className={s.statIcon}><Icon name="briefcase" size={20} /></span>
                <span className={s.statLabel}>المشاريع النشطة</span>
              </div>
              <div className={s.statFoot}>
                <span className={`${s.chip} ${s.chipInk}`}>+{stats.activeProjectsNew} هذا الأسبوع</span>
                <b className={s.statValue}>{stats.activeProjects}</b>
              </div>
            </div>

            <div className={s.stat}>
              <div className={s.statHead}>
                <span className={s.statIcon}><Icon name="send" size={20} /></span>
                <span className={s.statLabel}>العروض المقدمة</span>
              </div>
              <div className={s.statFoot}>
                <span className={`${s.chip} ${s.chipM}`}>{stats.offersUnderReview} قيد المراجعة</span>
                <b className={s.statValue}>{stats.offersSent}</b>
              </div>
            </div>

            <div className={s.stat}>
              <div className={s.statHead}>
                <span className={s.statIcon}><Icon name="dollar" size={20} /></span>
                <span className={s.statLabel}>الأرباح المتاحة</span>
              </div>
              <div className={s.statFoot}>
                <span className={`${s.chip} ${s.chipM}`}>قابلة للسحب</span>
                <b className={s.statValue}>${stats.availableUSD.toLocaleString("en-US")}</b>
              </div>
            </div>

            <div className={s.stat}>
              <div className={s.statHead}>
                <span className={s.statIcon}><Icon name="star" size={20} /></span>
                <span className={s.statLabel}>التقييم</span>
              </div>
              <div className={s.statFoot}>
                <span className={`${s.chip} ${s.chipM}`}>{stats.ratingCount} تقييمًا</span>
                <b className={s.statValue}>{stats.rating.toFixed(1)}</b>
              </div>
            </div>
          </div>

          <section className={s.box}>
            <header className={s.boxHead}>
              <Link href="/projects?view=work" className={s.link}>عرض الكل</Link>
              <h2 className={s.boxTitle}>مشاريعي النشطة</h2>
            </header>
            <div className={s.boxBodyFlush}>
              {data.activeProjects.map((p) => (
                <div key={p.id} className={s.projItem}>
                  <div className={s.projTop}>
                    <span className={`${s.chip} ${p.progress >= 85 ? s.chipL : ""}`.trim()}>{p.progress}%</span>
                    <div style={{ textAlign: "right" }}>
                      <b style={{ fontSize: 17 }}>{p.title}</b>
                      <div className={s.muted} style={{ fontSize: 13 }}>
                        {p.client} · التسليم {p.deadline}
                      </div>
                    </div>
                  </div>
                  <div className={s.bar}>
                    <div className={s.barFill} style={{ width: `${p.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={s.box}>
            <header className={s.boxHead}>
              <Link href="/projects?view=offers" className={s.link}>عرض الكل</Link>
              <h2 className={s.boxTitle}>آخر العروض المقدمة</h2>
            </header>
            <div className={s.boxBodyFlush}>
              {data.recentOffers.map((o) => {
                const st = OFFER_STATUS[o.status];
                return (
                  <div key={o.id} className={s.tableRow}>
                    <div className={s.row} style={{ gap: 20 }}>
                      <b>${o.amountUSD}</b>
                      <span className={s.muted} style={{ fontSize: 13 }}>{o.ageLabel}</span>
                    </div>
                    <div className={s.row} style={{ gap: 12 }}>
                      <b style={{ fontSize: 16 }}>{o.title}</b>
                      <span className={`${s.chip} ${st.className}`.trim()}>{st.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </ScreenFrame>
  );
}
