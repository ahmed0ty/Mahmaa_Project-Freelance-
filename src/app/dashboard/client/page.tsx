import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Avatar, Stars } from "@/components/screens/ui";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import s from "@/components/screens/screens.module.css";
import { getClientDashboard } from "@/lib/services-app";

export const metadata: Metadata = { title: "لوحة تحكم صاحب المشروع" };

export default async function ClientDashboardPage() {
  const data = await getClientDashboard();
  const { stats } = data;

  return (
    <ScreenFrame>
      <div className={s.head} style={{ marginBottom: 0 }}>
        <div>
          <h1 className={s.h1}>لوحة تحكم صاحب المشروع</h1>
          <div className={s.sub}>تابع مشاريعك والعروض التي وصلتك</div>
        </div>
        <Link href="/projects/new" className={`${s.btn} ${s.btnAi}`}>
          <Icon name="sparkle" size={18} />
          Generate using AI
        </Link>
      </div>

      <div className={s.stack} style={{ gap: 24 }}>
        <div className={s.grid4}>
          <div className={`${s.stat} ${s.statDark}`}>
            <div className={s.statHead}>
              <span className={s.statIcon}>
                <Icon name="wallet" size={20} />
              </span>
              <span className={s.statLabel}>إجمالي الإنفاق</span>
            </div>
            <div className={s.statFoot}>
              <span className={`${s.chip} ${s.chipInk}`}>هذا العام</span>
              <b className={s.statValue}>
                ${stats.totalSpentUSD.toLocaleString("en-US")}
              </b>
            </div>
          </div>

          <div className={s.stat}>
            <div className={s.statHead}>
              <span className={s.statIcon}>
                <Icon name="check" size={20} />
              </span>
              <span className={s.statLabel}>المشاريع المكتملة</span>
            </div>
            <div className={s.statFoot}>
              <span className={`${s.chip} ${s.chipM}`}>
                {stats.satisfactionPercent}% رضا
              </span>
              <b className={s.statValue}>{stats.completedProjects}</b>
            </div>
          </div>

          <div className={s.stat}>
            <div className={s.statHead}>
              <span className={s.statIcon}>
                <Icon name="send" size={20} />
              </span>
              <span className={s.statLabel}>العروض المستلمة</span>
            </div>
            <div className={s.statFoot}>
              <span className={`${s.chip} ${s.chipM}`}>
                {stats.newOffers} جديدة
              </span>
              <b className={s.statValue}>{stats.offersReceived}</b>
            </div>
          </div>

          <div className={s.stat}>
            <div className={s.statHead}>
              <span className={s.statIcon}>
                <Icon name="briefcase" size={20} />
              </span>
              <span className={s.statLabel}>مشاريعي النشطة</span>
            </div>
            <div className={s.statFoot}>
              <span className={`${s.chip} ${s.chipM}`}>
                {stats.offersAwaitingYou} عروض بانتظارك
              </span>
              <b className={s.statValue}>{stats.activeProjects}</b>
            </div>
          </div>
        </div>

        <section className={s.box}>
          <header className={s.boxHead}>
            <Link href="/projects" className={s.link}>
              عرض الكل
            </Link>
            <h2 className={s.boxTitle}>مشاريعي</h2>
          </header>
          <div className={s.boxBodyFlush}>
            {data.projects.map((p) => (
              <div key={p.id} className={s.listRow}>
                <div className={s.row} style={{ gap: 16 }}>
                  <span
                    className={s.muted}
                    style={{ fontSize: 14, fontWeight: 500 }}
                  >
                    {p.offersCount} عرضًا
                  </span>
                  <Link
                    href={`/projects/${p.id}/proposals`}
                    className={`${s.btn} ${s.btnSm}`}
                  >
                    إدارة العروض
                  </Link>
                </div>
                <div className={s.row} style={{ gap: 12 }}>
                  <b style={{ fontSize: 17 }}>{p.title}</b>
                  <span
                    className={`${s.chip} ${p.status === "active" ? s.chipM : ""}`.trim()}
                  >
                    {p.status === "active" ? "نشط" : "مفتوح"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={s.box}>
          <header className={s.boxHead}>
            <span className={s.aiTag}>
              الأنسب بالـ AI{" "}
              <Icon name="sparkle" size={12} style={{ color: "var(--lime)" }} />
            </span>
            <h2 className={s.boxTitle}>أحدث العروض المستلمة</h2>
          </header>
          <div className={s.boxBodyFlush}>
            {data.latestOffers.map((o) => (
              <div key={o.id} className={s.listRow}>
                <div className={s.row} style={{ gap: 16 }}>
                  <b style={{ fontSize: 18 }}>${o.amountUSD}</b>
                  <span
                    className={`${s.chip} ${s.chipL}`}
                    style={{ fontWeight: 700 }}
                  >
                    {o.matchScore}% تطابق
                  </span>
                </div>
                <div className={s.row} style={{ gap: 12 }}>
                  <Avatar
                    initial={o.initial}
                    bg={o.avatarBg}
                    size={46}
                    font={17}
                  />
                  <b style={{ fontSize: 16 }}>{o.name}</b>
                  <span className={s.row} style={{ gap: 8 }}>
                    <b>{o.rating.toFixed(1)}</b>
                    <Stars value={Math.round(o.rating)} size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ScreenFrame>
  );
}
