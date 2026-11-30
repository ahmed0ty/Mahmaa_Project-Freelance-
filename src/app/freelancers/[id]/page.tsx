import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Navbar } from "@/components/Navbar";
import { getFreelancer } from "@/lib/services";
import { USE_MOCKS } from "@/lib/config";
import { notFound } from "next/navigation";
import { RealFreelancerProfile } from "@/components/screens/RealFreelancerProfile";
import { AddWorkLink } from "@/components/screens/AddWorkLink";
import styles from "./page.module.css";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const f = await getFreelancer(id);
  return { title: f ? `${f.name} - ${f.title}` : "مستقل" };
}

// ملف المستقل - Server Component (بيانات جاهزة، صفر JS تقريبًا)
export default async function FreelancerPage({ params }: { params: Params }) {
  const { id } = await params;
  const f = await getFreelancer(id);
  if (!f) return USE_MOCKS ? <RealFreelancerProfile id={id} /> : notFound();

  return (
    <div className={styles.page}>
      <Navbar
        variant="profile"
        activeIndex={2}
        links={[
          { label: "الرئيسية", href: "/" },
          { label: "المشاريع", href: "/projects" },
          { label: "المستقلون", href: "/freelancers" },
          { label: "كيف تعمل", href: "/#how" },
        ]}
      />

      <main className={styles.pg}>
        <section className={styles.hero} aria-labelledby="fl-name">
          <div className={styles.heroMain}>
            <div className={styles.bigAv}>{f.initial}</div>
            <div className={styles.heroInfo}>
              <div className={styles.nameRow}>
                <h1 id="fl-name">{f.name}</h1>
                {f.verified && <span className={styles.verified}>موثّق <Icon name="check" size={13} strokeWidth={1.1} /></span>}
              </div>
              <div className={styles.meta}>
                <span className={styles.metaItem}>
                  {f.rating.toFixed(1)} ({f.reviewsCount} تقييم)
                  <Icon name="star" size={14} filled style={{ color: "var(--gold)" }} />
                </span>
                <span className={styles.metaItem}>
                  <Icon name="pin" size={15} style={{ color: "var(--on-dark-mut)" }} />
                  {f.country}
                </span>
                <span>{f.title}</span>
              </div>
              {f.bio ? <p style={{ margin: "8px 0 0", lineHeight: 1.8 }}>{f.bio}</p> : null}
              <div className={styles.skills}>
                {f.skills.map((s) => (
                  <span key={s} className={styles.skill}>{s}</span>
                ))}
              </div>
            </div>
          </div>
          <Link href="/messages" className={styles.contactBtn}>تواصل معه</Link>
        </section>

        <section className={styles.stats} aria-label="إحصائيات المستقل">
          <div className={`${styles.stat} ${styles.statDark}`}>
            <div className={styles.statIco}><Icon name="clock" size={20} style={{ color: "var(--ink)" }} /></div>
            <div className={styles.statBody}>
              <b className={styles.statVal}>{f.responseTime}</b>
              <span className={styles.statLb}>متوسط الرد</span>
            </div>
          </div>
          <Stat icon="dollar" value={`$${f.avgHourlyRateUSD}/ساعة`} label="متوسط السعر" />
          <Stat icon="checkCircle" value={`${f.onTimeDeliveryPercent}%`} label="التسليم في الموعد" />
          <Stat icon="box" value={String(f.completedProjects)} label="مشروعًا منجزًا" />
        </section>

        <div className={styles.portHead}>
          <h2>معرض الأعمال</h2>
          <AddWorkLink freelancerId={id} className={styles.addWork}>
            <Icon name="plus" size={16} style={{ color: "#fff" }} />
            أضف عملًا
          </AddWorkLink>
        </div>

        <section className={styles.portfolio} aria-label="معرض الأعمال">
          {f.portfolio.map((p) => (
            <article key={p.id} className={styles.card}>
              <div className={styles.thumb} style={{ background: p.gradient }} />
              <b>{p.title}</b>
              <span>{p.tag}</span>
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}

function Stat({ icon, value, label }: { icon: "dollar" | "checkCircle" | "box"; value: string; label: string }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statIco}><Icon name={icon} size={20} style={{ color: "var(--ink)" }} /></div>
      <div className={styles.statBody}>
        <b className={styles.statVal}>{value}</b>
        <span className={styles.statLb}>{label}</span>
      </div>
    </div>
  );
}
