import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ProjectsMain } from "@/components/projects/ProjectsMain";
import { DASHBOARD_LINKS } from "@/lib/nav";
import { getCategories, getProjects } from "@/lib/services";
import { relativeAr } from "@/lib/format";
import d from "@/components/dashboard.module.css";

export const metadata: Metadata = { title: "المشاريع المفتوحة" };

// صفحة المشاريع - Server Component بتجيب البيانات، والعرض بيتحدد على الكلاينت حسب الدور:
// صاحب المشروع بيشوف المشاريع بس، والمستقل بيفتح ?view=offers (عروضي) أو ?view=work (أعمالي)
export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: string }>;
}) {
  const { q, view } = await searchParams;
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);

  // الوقت النسبي بيتحسب هنا على السيرفر عشان ميحصلش اختلاف بين السيرفر والكلاينت
  const now = Date.now();
  const views = projects.map((p) => ({ ...p, postedLabel: relativeAr(p.postedAt, now) }));
  const activeIndex = view === "offers" ? 2 : view === "work" ? 3 : 0;

  return (
    <div className={d.page}>
      <Navbar variant="dashboard" activeIndex={activeIndex} links={DASHBOARD_LINKS} />
      <main className={d.pg}>
        <ProjectsMain view={view} projects={views} categories={categories} initialQuery={q ?? ""} />
      </main>
      <Footer />
    </div>
  );
}
