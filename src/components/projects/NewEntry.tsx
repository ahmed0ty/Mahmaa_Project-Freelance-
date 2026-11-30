"use client";

import type { ReactNode } from "react";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { AddWorkForm } from "@/components/screens/AddWorkForm";
import d from "@/components/dashboard.module.css";
import { useSession } from "@/lib/use-session";

/** صفحة "أضف مشروع": لصاحب المشروع فورم المشروع، وللمستقل فورم إضافة عمل للبورتفوليو */
export function NewEntry({ ownerContent }: { ownerContent: ReactNode }) {
  const { user, ready } = useSession();

  if (!ready) return null;
  if (!user) {
    return <AuthNotice text="سجّل دخولك عشان تضيف مشروع." href="/login?next=/projects/new" cta="تسجيل الدخول" secondaryHref="/signup" secondaryLabel="حساب جديد" />;
  }
  if (user.role === "owner") return <>{ownerContent}</>;

  return (
    <>
      <div className={d.crumb}>الرئيسية / أعمالي</div>
      <h1 className={d.h1}>إضافة عمل للبورتفوليو</h1>
      <AddWorkForm />
    </>
  );
}
