import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { NewProjectForm } from "@/components/projects/NewProjectForm";
import { NewEntry } from "@/components/projects/NewEntry";
import { getCategories } from "@/lib/services";
import { DASHBOARD_LINKS } from "@/lib/nav";
import d from "@/components/dashboard.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "إضافة مشروع" };
//  ده اللي هنمسحه 
export const dynamic = "force-dynamic";   
// صفحة إضافة مشروع: صاحب المشروع بينشر مشروعه، والمستقل بيضيف عمل للبورتفوليو
export default async function NewProjectPage() {
  const categories = await getCategories();

  const ownerContent = (
    <>
      <div className={d.crumb}>الرئيسية / مشاريعي</div>
      <h1 className={d.h1}>إضافة مشروع</h1>

      <div className={d.layout}>
        <aside className={d.side}>
          <div className={`${d.aiBox} ${styles.whyBox}`}>
            <h4>لماذا مهمة؟</h4>
            <ul>
              <li>مستقلون موثّقون بتقييمات حقيقية</li>
              <li>ترتيب ذكي لأفضل المتقدمين</li>
              <li>دفعتك محجوزة حتى تستلم العمل</li>
            </ul>
          </div>
          <div className={`${d.panel} ${styles.startBox}`}>
            <h4>ابدأ خلال دقائق</h4>
            <ul>
              <li>أدخل التفاصيل وانشر مجانًا</li>
              <li>استقبل العروض وقارن بينها</li>
              <li>اختر الأنسب وابدأ التنفيذ</li>
            </ul>
          </div>
        </aside>

        <div className={`${d.main} ${styles.mainPanel}`}>
          <NewProjectForm categories={categories} />
        </div>
      </div>
    </>
  );

  return (
    <div className={d.page}>
      <Navbar variant="dashboard" activeIndex={1} links={DASHBOARD_LINKS} />
      <main className={d.pg}>
        <NewEntry ownerContent={ownerContent} />
      </main>
      <Footer />
    </div>
  );
}
