"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ApiError, apiFetch } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import styles from "./auth.module.css";

const linkBtn = `${styles.submit} ${styles.submitDark}`;

// تعيين كلمة مرور جديدة من الرابط اللي وصل للإيميل (?token=...)
export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (USE_MOCKS) {
    return (
      <div className={styles.form}>
        <div className={styles.title}><h1>استعادة كلمة المرور</h1><p>الميزة دي بتشتغل مع الباك اند بس.</p></div>
        <Link href="/login" className={linkBtn}>الرجوع لتسجيل الدخول</Link>
      </div>
    );
  }

  if (!token) {
    return (
      <div className={styles.form}>
        <div className={styles.title}><h1>الرابط ناقص</h1><p>افتح الرابط كامل من الإيميل، أو اطلب رابط جديد.</p></div>
        <Link href="/forgot-password" className={linkBtn}>اطلب رابط جديد</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className={styles.form} role="status">
        <div className={styles.title}><h1>تم تغيير كلمة المرور</h1><p>ادخل بكلمة المرور الجديدة.</p></div>
        <Link href="/login" className={linkBtn}>تسجيل الدخول</Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("كلمة المرور لازم تكون 8 حروف على الأقل.");
      return;
    }
    if (password !== confirm) {
      setError("كلمتين المرور مش متطابقين.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch<void>(ENDPOINTS.auth.resetPassword, { method: "POST", body: JSON.stringify({ token, password }) });
      setDone(true);
    } catch (err) {
      const expired = err instanceof ApiError && (err.status === 400 || err.status === 410);
      setError(expired ? "الرابط ده مش صالح أو انتهت صلاحيته. اطلب رابط جديد." : "حصل خطأ، حاول تاني.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.title}><h1>كلمة مرور جديدة</h1><p>اكتب كلمة مرور جديدة لحسابك.</p></div>

      <div className={styles.field}>
        <label htmlFor="password">كلمة المرور الجديدة</label>
        <div className={styles.input}>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="confirm">أكّد كلمة المرور</label>
        <div className={styles.input}>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
      </div>

      {error && <p role="alert" style={{ color: "#b42318", margin: 0 }}>{error}</p>}

      <button className={linkBtn} type="submit" disabled={busy}>{busy ? "جارٍ الحفظ…" : "حفظ كلمة المرور"}</button>
    </form>
  );
}
