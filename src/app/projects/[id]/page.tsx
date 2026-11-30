import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { Navbar } from "@/components/Navbar";
import { OfferForm } from "@/components/projects/OfferForm";
import { RoleOnly } from "@/components/RoleOnly";
import { StoredProjectDetail } from "@/components/projects/StoredProjectDetail";
import { daysAr, formatUSD, relativeAr } from "@/lib/format";
import { getProject } from "@/lib/services";
import { USE_MOCKS } from "@/lib/config";
import { notFound } from "next/navigation";
import d from "@/components/dashboard.module.css";
import styles from "./page.module.css";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProject(id);
  return { title: p ? p.title : "تفاصيل المشروع" };
}

// تفاصيل المشروع - السيرفر بيجيب البيانات، ونموذج العرض Client Component صغير
export default async function ProjectDetailsPage({ params }: { params: Params }) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) return USE_MOCKS ? <StoredProjectDetail id={id} /> : notFound();

  return (
    <div className={d.page}>
      <Navbar
        variant="dashboard"
        activeIndex={0}
        links={[
          { label: "تصفّح المشاريع", href: "/projects" },
          { label: "ابحث عن مستقلين", href: "/freelancers" },
          { label: "كيف تعمل مهمة", href: "/#how" },
        ]}
      />

      <main className={d.pg}>
        <div className={d.crumb}>الرئيسية / المشاريع / تفاصيل المشروع</div>
        <div className={d.headRow}>
          <h1 className={`${d.h1} ${styles.title}`}>{project.title}</h1>
          <RoleOnly roles={["guest", "freelancer"]}><a href="#offer" className={`${d.btn} ${d.btnDark}`} style={{ padding: "12px 22px" }}>قدّم عرضك</a></RoleOnly>
        </div>

        <div className={d.layout}>
          <aside className={`${d.side} ${styles.sideWide}`}>
            <section className={d.panel} aria-labelledby="card-title">
              <h3 id="card-title" className={d.panelTitle}>بطاقة المشروع</h3>
              <KV k="الحالة" v={<span className={`${d.chip} ${d.chipM}`}>{project.status === "open" ? "مفتوح" : project.status === "closed" ? "مغلق" : "مسودة"}</span>} />
              <KV k="تاريخ النشر" v={relativeAr(project.postedAt)} />
              <KV k="الميزانية" v={formatUSD(project.budgetUSD, { whole: true })} />
              <KV k="مدة التنفيذ" v={daysAr(project.durationDays)} />
              <KV k="العروض" v={`${project.offersCount} عروض`} />
              <div className={styles.tags}>
                {project.skills.map((s) => (
                  <span key={s} className={d.chip}>{s}</span>
                ))}
              </div>
            </section>

            <section className={d.panel} aria-labelledby="owner-title">
              <h3 id="owner-title" className={d.panelTitle}>صاحب المشروع</h3>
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
            <section className={d.panel} aria-labelledby="details-title">
              <h2 id="details-title" className={d.panelTitle}>تفاصيل المشروع</h2>
              <p className={styles.desc}>{project.description}</p>
              {project.scope && project.scope.length > 0 && (
                <>
                  <h3 className={styles.sub}>النطاق الوظيفي</h3>
                  <ul className={styles.list}>
                    {project.scope.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <RoleOnly roles={["guest", "freelancer"]}><section id="offer" className={d.panel} aria-labelledby="offer-title">
              <div className={styles.offerHead}>
                <h2 id="offer-title" className={d.panelTitle}>تقدم للمشروع</h2>
                <span className={`${d.chip} ${d.chipM}`} style={{ color: "var(--ink2)" }}>
                  دفعتك محمية في مهمة
                  <Icon name="shield" size={14} style={{ color: "var(--ink2)" }} />
                </span>
              </div>
              <OfferForm projectId={project.id} projectTitle={project.title} ownerId={project.ownerId} closed={project.status === "closed"} />
            </section></RoleOnly>

            <section className={styles.guide} aria-label="إرشادات">
              <b>إرشادات مهمة لعرض ناجح</b>
              <ul>
                <li>ابدأ بفهمك للمشكلة قبل الحل، وقسّم التسليم إلى مراحل واضحة.</li>
                <li>اجعل كل التواصل داخل مهمة لتبقى دفعتك وحقوقك محفوظة.</li>
                <li>اعرض أعمالك من ملفك الشخصي بدل روابط خارجية.</li>
              </ul>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className={styles.kv}>
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
}
