"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { API_URL, USE_MOCKS } from "@/lib/config";
import { signup } from "@/lib/services";
import { Icon } from "@/components/Icon";
import styles from "./auth.module.css";
import { PasswordInput } from "./PasswordInput";
type Role = "owner" | "freelancer";

export function SignupForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("owner");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("terms") !== "on") {
      setError("لازم توافق على الشروط وبيان الخصوصية.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await signup({
        firstName: String(fd.get("firstName") ?? ""),
        lastName: String(fd.get("lastName") ?? ""),
        email: String(fd.get("email") ?? ""),
        password: String(fd.get("password") ?? ""),
        role,
        acceptedTerms: true,
      });
      router.push(role === "owner" ? "/projects/new" : "/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ غير متوقع، حاول مرة أخرى.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <Link href="/" className="logo" aria-label="مهمة">
        <div className="mark">
          <Icon name="sparkle" size={22} />
        </div>
        <div>
          <b>مهمة</b>
          <small>MAHAMA</small>
        </div>
      </Link>

      <div className={styles.title}>
        <h1>أنشئ حسابك في دقيقة</h1>
        <p>انضم كصاحب مشروع أو كمستقل وابدأ فورًا.</p>
      </div>

      <div className={styles.roles} role="group" aria-label="نوع الحساب">
        <button type="button" className={styles.role} aria-pressed={role === "owner"} onClick={() => setRole("owner")}>
          <Icon name="briefcase" size={18} />
          صاحب مشروع
        </button>
        <button type="button" className={styles.role} aria-pressed={role === "freelancer"} onClick={() => setRole("freelancer")}>
          <Icon name="user" size={18} />
          مستقل
        </button>
      </div>

      <div className={styles.names}>
        <div className={styles.field}>
          <label htmlFor="firstName">الاسم</label>
          <div className={styles.input}>
            <input id="firstName" name="firstName" type="text" placeholder="اكتب اسمك" autoComplete="given-name" required />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="lastName">اسم العائلة</label>
          <div className={styles.input}>
            <input id="lastName" name="lastName" type="text" placeholder="اكتب اسم العائلة" autoComplete="family-name" required />
          </div>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="email">البريد الإلكتروني</label>
        <div className={styles.input}>
          <Icon name="mail" size={18} />
          <input id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="password">كلمة المرور</label>
              <PasswordInput id="password" name="password" placeholder="8 أحرف على الأقل" minLength={8} autoComplete="new-password" />
      </div>

      <label className={styles.terms}>
        <input type="checkbox" name="terms" required />
        <span>
          قرأت وأوافق على <Link href="/terms">الشروط</Link> و<Link href="/privacy">بيان الخصوصية</Link>
        </span>
      </label>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <button className={styles.submit} type="submit" disabled={pending}>
        {pending ? "جارٍ الإنشاء…" : "إنشاء الحساب"}
      </button>

      {!USE_MOCKS && (
        <>
          <div className={styles.or}>أو</div>

          <div className={styles.socials}>
            <a className={styles.social} href={`${API_URL}${ENDPOINTS.auth.oauth("google")}?role=${role}`}>
              <span className={styles.g}>G</span>
              جوجل
            </a>
            <a className={styles.social} href={`${API_URL}${ENDPOINTS.auth.oauth("microsoft")}?role=${role}`}>
              <span className={styles.ms}>
                <i style={{ background: "#F25022" }} />
                <i style={{ background: "#7FBA00" }} />
                <i style={{ background: "#00A4EF" }} />
                <i style={{ background: "#FFB900" }} />
              </span>
              مايكروسوفت
            </a>
          </div>
        </>
      )}

      <div className={styles.foot}>
        <span>لديك حساب بالفعل؟</span>
        <Link href="/login">تسجيل الدخول</Link>
      </div>
    </form>
  );
}