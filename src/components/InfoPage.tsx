import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import d from "@/components/dashboard.module.css";
import s from "@/components/screens/screens.module.css";

export type InfoSection = { title: string; body: string[] };

// قالب الصفحات المعلوماتية (الشروط، الخصوصية، المساعدة)
export function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: InfoSection[] }) {
  return (
    <div className={d.page}>
      <Navbar
        variant="public"
        links={[
          { label: "تصفّح المشاريع", href: "/projects" },
          { label: "ابحث عن مستقلين", href: "/freelancers" },
          { label: "كيف تعمل مهمة", href: "/#how" },
        ]}
      />
      <main className={d.pg}>
        <h1 className={d.h1}>{title}</h1>
        <p className={s.sub}>{intro}</p>
        {sections.map((sec) => (
          <section key={sec.title} className={s.box}>
            <header className={s.boxHead}>
              <h2 className={s.boxTitle}>{sec.title}</h2>
            </header>
            <div className={s.boxBody}>
              {sec.body.map((p) => (
                <p key={p} style={{ margin: "0 0 10px", lineHeight: 1.9 }}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
