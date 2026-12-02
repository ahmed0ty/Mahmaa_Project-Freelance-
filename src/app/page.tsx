import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { Navbar } from "@/components/Navbar";
import styles from "./page.module.css";

// الصفحة الرئيسية - Server Component بالكامل (صفر JS على الكلاينت)
export default function HomePage() {
  return (
    <div className={styles.page}>
      <Navbar
        variant="public"
        activeIndex={-1}
        links={[
          // { label: "تصفّح المشاريع", href: "/projects" },
          // { label: "ابحث عن مستقلين", href: "/freelancers" },
          // { label: "كيف تعمل مهمة", href: "#how" },
          // { label: "الأسعار", href: "#" },
                    { label: "تصفّح المشاريع", href: "#" },
          { label: "ابحث عن مستقلين", href: "#" },
          { label: "كيف تعمل مهمة", href: "#how" },
          { label: "الأسعار", href: "#" },
        ]}
      />

      <div className={styles.heroWrap}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroText}>
            <div className={styles.badge}>
              <Icon name="sparkle" size={15} style={{ color: "var(--lime)" }} />
              منصة العمل الحر المدعومة بالذكاء الاصطناعي
            </div>
            <h1 id="hero-title" className={styles.hTitle}>
              مهمتك تستحق <span>أفضل من ينجزها</span>
            </h1>
            <p className={styles.lead}>انشر مهمتك وتلقَّ عروضًا من مستقلين موثّقين، ويختار لك الذكاء الاصطناعي الأنسب منهم في ثوانٍ.</p>

            <form className={styles.searchbar} action="/projects" role="search">
              <div className={styles.searchField}>
                <Icon name="search" size={20} />
                <label htmlFor="hero-q" className="sr-only">ما المهمة التي تريد إنجازها؟</label>
                <input id="hero-q" name="q" type="text" placeholder="ما المهمة التي تريد إنجازها؟" />
              </div>
              {/* <button type="submit" className={styles.searchBtn}>
                ابدأ مهمتك
                <Icon name="sparkle" size={18} /> */}
                <button type="button" className={styles.searchBtn}>
                ابدأ مهمتك
                <Icon name="sparkle" size={18} />
              </button>
            </form>

            <div className={styles.tags}>
              <span className={styles.tagsLabel}>الأكثر طلبًا:</span>
              {["برمجة تطبيقات", "تصميم هوية", "ترجمة", "تسويق"].map((t) => (
                <Link key={t} href={`/projects?q=${encodeURIComponent(t)}`} className={styles.tag}>
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div className={styles.visual} aria-hidden="true">
            <div className={styles.ring} />
            <div className={styles.disc} />

            <div className={styles.topCard}>
              <div className={styles.cardHdr}>
                <b>أفضل المرشحين</b>
                <span className="ai-tag">
                  AI <Icon name="sparkle" size={12} strokeWidth={1.5} />
                </span>
              </div>
              <Candidate name="سارة المنصور" role="مطوّرة Flutter" initial="س" match={96} />
              <Candidate name="كريم عادل" role="مطوّر Node.js" initial="ك" match={92} bg="#E3D9F2" />
              <Candidate name="نور الهدى" role="مصمّمة UI/UX" initial="ن" match={88} bg="#D6EBF6" />
            </div>

            <div className={`${styles.floatChip} ${styles.floatLime}`} style={{ left: 10, top: 370 }}>
              <span className={styles.ck}>
                <Icon name="check" size={16} />
              </span>
              تم التسليم في الموعد
            </div>
            <div className={styles.floatChip} style={{ left: 300, top: 12 }}>
              <Icon name="star" size={18} filled className={styles.star} />
              4.9 تقييم
            </div>
          </div>
        </section>
      </div>

      <section className={styles.stats} aria-label="أرقام المنصة">
        <Stat value="+25,000" label="مستقل موثّق" />
        <Stat value="+12,000" label="مهمة منجزة" />
        <Stat value="98%" label="رضا أصحاب المشاريع" />
        <Stat value="3 ثوانٍ" label="لاختيار أفضل المرشحين" />
      </section>

      <section className={styles.section} id="how">
        <div className={styles.head}>
          <h2 className={styles.hSection}>ثلاث خطوات وتنجز مهمتك</h2>
          <p>بدون تعقيد: اكتب مهمتك، اختر الأنسب، واستلم عملك بأمان.</p>
        </div>
        <div className={styles.steps}>
          <StepCard icon="file" title="انشر مهمتك" text="اكتب وصفًا بنفسك أو دع الذكاء الاصطناعي يولّده لك في ثوانٍ، وحدّد الميزانية والمدة." />
          <StepCard icon="sparkle" alt title="اختر الأنسب" text="يرتّب لك Mahama AI أفضل المتقدمين حسب المهارة والخبرة والتقييم لتقرر بثقة." />
          <StepCard icon="shield" title="استلم بأمان" text="تُحجز دفعتك لدى مهمة حتى تستلم العمل وتوافق عليه، دون أي مخاطرة." />
        </div>
      </section>

      <div className={styles.bandWrap}>
        <section className={styles.band} aria-labelledby="band-title">
          <div className={styles.bandText}>
            <div className={styles.eyebrow}>MAHAMA AI</div>
            <h2 id="band-title" className={styles.hBand}>ذكاء اصطناعي يعمل لصالحك في كل خطوة</h2>
            <Bullet>يولّد وصف مهمتك من فكرة واحدة</Bullet>
            <Bullet>يرتّب المتقدمين ويكشف الأنسب لك</Bullet>
            <Bullet>يلخّص العروض ويقارن بينها بدقة</Bullet>
          </div>

          <div className={styles.demo}>
            <div className={styles.demoRow}>
              <b>وصف المهمة</b>
              <span className="ai-tag">
                AI <Icon name="sparkle" size={12} strokeWidth={1.5} />
              </span>
            </div>
            <div className={styles.textarea}>مطلوب مطوّر Flutter لبناء تطبيق حجوزات لعيادات الأسنان، مع لوحة تحكم Node.js وإشعارات فورية وربط بوابة دفع…</div>
            {/* <Link href="/projects/new" className={styles.demoBtn}>
              Generate using AI
              <Icon name="sparkle" size={18} />
            </Link> */}
                        <span className={styles.demoBtn} aria-disabled="true" style={{ opacity: 0.45, cursor: "default" }}>
              Generate using AI
              <Icon name="sparkle" size={18} />
            </span>
          </div>
        </section>
      </div>

      <section className={`${styles.section} ${styles.sectionLg}`}>
        <div className={styles.head}>
          <h2 className={styles.hSection}>استكشف التخصصات</h2>
        </div>
        <div className={styles.cats}>
          <CategoryCard icon="code" name="برمجة وتطوير" count="1,200 مستقل" />
          <CategoryCard icon="pen" name="تصميم وهوية" count="950 مستقل" />
          <CategoryCard icon="sparkle" name="ذكاء اصطناعي" count="430 مستقل" />
          <CategoryCard icon="mega" name="تسويق ومبيعات" count="780 مستقل" />
          <CategoryCard icon="lang" name="كتابة وترجمة" count="1,050 مستقل" />
          <CategoryCard icon="chart" name="تحليل بيانات" count="360 مستقل" />
        </div>
      </section>

      <div className={styles.bandWrap}>
        <section className={styles.cta} aria-labelledby="cta-title">
          <div>
            <h2 id="cta-title">جاهز تبدأ مهمتك؟</h2>
            <p>انضم إلى آلاف أصحاب المشاريع والمستقلين على مهمة.</p>
          </div>
          <div className={styles.ctaBtns}>
            {/* <Link href="/projects/new" className={styles.ctaLime}>
              انشر مهمتك مجانًا
              <Icon name="plus" size={18} />
            </Link> */}
                        <span className={styles.ctaLime} aria-disabled="true" style={{ opacity: 0.45, cursor: "default" }}>
              انشر مهمتك مجانًا
              <Icon name="plus" size={18} />
            </span>
            {/* <Link href="/freelancers" className={styles.ctaGhost}>تصفّح المستقلين</Link> */}
             <Link href="*" className={styles.ctaGhost}>تصفّح المستقلين</Link>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className={styles.stat}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

function StepCard({ icon, title, text, alt = false }: { icon: "file" | "sparkle" | "shield"; title: string; text: string; alt?: boolean }) {
  return (
    <article className={styles.card}>
      <div className={`${styles.ic} ${alt ? styles.icAlt : ""}`}>
        <Icon name={icon} size={26} style={{ color: "var(--ink)" }} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function CategoryCard({ icon, name, count }: { icon: "code" | "pen" | "sparkle" | "mega" | "lang" | "chart"; name: string; count: string }) {
  return (
    <Link href={`/projects?q=${encodeURIComponent(name)}`} className={styles.cat}>
      <div className={styles.catIco}>
        <Icon name={icon} size={24} style={{ color: "var(--ink)" }} />
      </div>
      <div>
        <b>{name}</b>
        <span>{count}</span>
      </div>
    </Link>
  );
}

function Candidate({ name, role, initial, match, bg }: { name: string; role: string; initial: string; match: number; bg?: string }) {
  return (
    <div className={styles.cand}>
      <div className={styles.candWho}>
        <div className="av" style={{ width: 40, height: 40, fontSize: 15, background: bg ?? "var(--mint)" }}>{initial}</div>
        <div>
          <b>{name}</b>
          <span>{role}</span>
        </div>
      </div>
      <span className={styles.match}>{match}%</span>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.bullet}>
      <span className={styles.bulletDot}>
        <Icon name="check" size={15} strokeWidth={2.5} />
      </span>
      {children}
    </div>
  );
}
