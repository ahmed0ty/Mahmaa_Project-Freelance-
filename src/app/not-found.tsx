import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import d from "@/components/dashboard.module.css";

export default function NotFound() {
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
      <main className={d.pg} style={{ alignItems: "center", textAlign: "center", padding: "96px 24px" }}>
        <h1 className={d.h1}>الصفحة غير موجودة</h1>
        <p className="mut">الرابط اللي فتحته مش موجود أو اتنقل.</p>
        <Link href="/" className={`${d.btn} ${d.btnDark}`} style={{ marginTop: 16 }}>الرجوع للرئيسية</Link>
      </main>
      <Footer />
    </div>
  );
}
