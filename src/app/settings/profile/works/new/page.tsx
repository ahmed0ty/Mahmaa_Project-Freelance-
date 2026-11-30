import type { Metadata } from "next";
import Link from "next/link";
import { AddWorkForm } from "@/components/screens/AddWorkForm";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import s from "@/components/screens/screens.module.css";

export const metadata: Metadata = { title: "إضافة عمل جديد" };

export default function NewWorkPage() {
  return (
    <ScreenFrame>
      <nav className={s.sub} aria-label="مسار الصفحة">
        <Link href="/">الرئيسية</Link> / <Link href="/settings/profile?tab=works">أعمالي</Link>
      </nav>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>إضافة عمل جديد</h1>
        </div>
      </div>
      <AddWorkForm />
    </ScreenFrame>
  );
}
