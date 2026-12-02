"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { API_URL, USE_MOCKS } from "@/lib/config";
import { login } from "@/lib/services";
import { Icon } from "@/components/Icon";
import styles from "./auth.module.css";
import { PasswordInput } from "./PasswordInput";
// nextPath: الصفحة اللي المستخدم كان رايحها (من middleware) - بنرجعه بعد الدخول
// لازم يتفلتر عشان ميبقاش open redirect
function safeNext(p: string | undefined): string {
  if (!p || !p.startsWith("/") || p.startsWith("//") || p.startsWith("/\\")) return "/projects";
  return p;
}

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    try {
      await login(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
      router.push(safeNext(nextPath));
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذّر تسجيل الدخول، حاول مرة أخرى.");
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
        <h1>أهلاً بعودتك 👋</h1>
        <p>سجّل دخولك لمتابعة مهامك وعروضك.</p>
      </div>

      {!USE_MOCKS && (
        <>
          <div className={styles.socials}>
            <a className={styles.social} href={`${API_URL}${ENDPOINTS.auth.oauth("google")}`}>
              <span className={styles.g}>G</span>
              باستخدام جوجل
            </a>
            <a className={styles.social} href={`${API_URL}${ENDPOINTS.auth.oauth("microsoft")}`}>
              <span className={styles.ms}>
                <i style={{ background: "#F25022" }} />
                <i style={{ background: "#7FBA00" }} />
                <i style={{ background: "#00A4EF" }} />
                <i style={{ background: "#FFB900" }} />
              </span>
              باستخدام مايكروسوفت
            </a>
          </div>

          <div className={styles.or}>أو</div>
        </>
      )}

      <div className={styles.field}>
        <label htmlFor="email">البريد الإلكتروني</label>
        <div className={styles.input}>
          <Icon name="mail" size={18} />
          <input id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.lr}>
          <label htmlFor="password">كلمة المرور</label>
          <Link href="/forgot-password">نسيت كلمة المرور؟</Link>
        </div>
                <PasswordInput id="password" name="password" placeholder="أدخل كلمة المرور" autoComplete="current-password" />
      </div>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <button className={`${styles.submit} ${styles.submitDark}`} type="submit" disabled={pending}>
        {pending ? "جارٍ الدخول…" : "دخول"}
      </button>

      <div className={styles.foot}>
        <span>ليس لديك حساب؟</span>
        <Link href="/signup">أنشئ حسابًا جديدًا</Link>
      </div>
    </form>
  );
}