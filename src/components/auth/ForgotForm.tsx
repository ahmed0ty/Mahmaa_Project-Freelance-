"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { ApiError, apiFetch } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import styles from "./auth.module.css";

// استعادة كلمة المرور: الباك اند بيبعت الرابط للإيميل (بيرجع 204 حتى لو الإيميل مش مسجّل، عشان ميتعرفش مين عنده حساب)
export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (USE_MOCKS) {
        await new Promise((r) => setTimeout(r, 500));
      } else {
        await apiFetch<void>(ENDPOINTS.auth.forgotPassword, { method: "POST", body: JSON.stringify({ email }) });
      }
      setSentTo(email);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? "طلبات كتير. استنى شوية وحاول تاني." : "حصل خطأ، حاول تاني.");
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <div className={styles.form} role="status">
        <div className={styles.title}>
          <h1>تم إرسال الرابط</h1>
          <p>لو الإيميل {sentTo} مسجّل عندنا، هيوصلك رابط إعادة تعيين كلمة المرور خلال دقائق.</p>
        </div>
        <Link href="/login" className={`${styles.submit} ${styles.submitDark}`}>الرجوع لتسجيل الدخول</Link>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.title}>
        <h1>نسيت كلمة المرور؟</h1>
        <p>اكتب بريدك الإلكتروني وهنبعتلك رابط لإعادة التعيين.</p>
      </div>

      <div className={styles.field}>
        <label htmlFor="email">البريد الإلكتروني</label>
        <div className={styles.input}>
          <Icon name="mail" size={18} />
          <input id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      {error && <p role="alert" style={{ color: "#b42318", margin: 0 }}>{error}</p>}

      <button className={`${styles.submit} ${styles.submitDark}`} type="submit" disabled={busy}>
        {busy ? "جارٍ الإرسال…" : "إرسال الرابط"}
      </button>

      <div className={styles.foot}>
        <Link href="/login">الرجوع لتسجيل الدخول</Link>
      </div>
    </form>
  );
}
