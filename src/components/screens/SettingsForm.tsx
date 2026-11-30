"use client";

import { useState, type FormEvent } from "react";
import type { SettingsData } from "@/lib/app-types";
import { changePassword, logoutOtherSessions, updateSettings } from "@/lib/services-app";
import { Toggle } from "./ui";
import { RoleOnly } from "@/components/RoleOnly";
import s from "./screens.module.css";

export function SettingsForm({ initial }: { initial: SettingsData }) {
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [language, setLanguage] = useState(initial.language);
  const [twoFactor, setTwoFactor] = useState(initial.twoFactorEnabled);
  const [notifyOffers, setNotifyOffers] = useState(initial.notifyOffers);
  const [notifyMessages, setNotifyMessages] = useState(initial.notifyMessages);
  const [showInDirectory, setShowInDirectory] = useState(initial.showInDirectory);
  const [sessions, setSessions] = useState(initial.sessions);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const wantsPasswordChange = newPassword.length > 0;
    if (wantsPasswordChange && (currentPassword.length === 0 || newPassword.length < 8)) {
      setStatus("error");
      setErrorText("اكتب كلمة المرور الحالية والجديدة (8 أحرف على الأقل)");
      return;
    }
    setStatus("saving");
    setErrorText(null);
    try {
      if (wantsPasswordChange) await changePassword(currentPassword, newPassword);
      await updateSettings({
        email,
        phone,
        language,
        twoFactorEnabled: twoFactor,
        notifyOffers,
        notifyMessages,
        showInDirectory,
      });
      setCurrentPassword("");
      setNewPassword("");
      setStatus("saved");
    } catch {
      setStatus("error");
      setErrorText("تعذّر حفظ الإعدادات، تأكد من كلمة المرور وحاول مرة أخرى");
    }
  }

  async function logoutOthers() {
    await logoutOtherSessions();
    setSessions((prev) => prev.filter((x) => x.current));
  }

  return (
    <form className={s.stack} style={{ gap: 24 }} onSubmit={onSubmit}>
      <section className={s.box}>
        <header className={`${s.boxHead} ${s.boxHeadRule}`}>
          <div>
            <h2 className={s.boxTitle}>إعدادات الحساب</h2>
            <p className={s.boxSub}>البريد الإلكتروني ورقم الهاتف واللغة</p>
          </div>
        </header>
        <div className={s.boxBody}>
          <div className={s.formRow}>
            <div className={s.field}>
              <label className={s.label} htmlFor="set-email">البريد الإلكتروني</label>
              <input id="set-email" type="email" className={s.input} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className={s.field}>
              <label className={s.label} htmlFor="set-phone">رقم الهاتف</label>
              <input id="set-phone" type="tel" className={s.input} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className={s.field}>
              <label className={s.label} htmlFor="set-lang">اللغة</label>
              <select
                id="set-lang"
                className={s.input}
                value={language}
                onChange={(e) => setLanguage(e.target.value === "en" ? "en" : "ar")}
              >
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className={s.box}>
        <header className={`${s.boxHead} ${s.boxHeadRule}`}>
          <div>
            <h2 className={s.boxTitle}>الأمان وكلمة المرور</h2>
            <p className={s.boxSub}>حماية حسابك وإدارة الأجهزة</p>
          </div>
        </header>
        <div className={s.boxBody}>
          <div className={s.formRow} style={{ marginBottom: 12 }}>
            <div className={s.field}>
              <label className={s.label} htmlFor="set-cur-pass">كلمة المرور الحالية</label>
              <input
                id="set-cur-pass"
                type="password"
                autoComplete="current-password"
                className={s.input}
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className={s.field}>
              <label className={s.label} htmlFor="set-new-pass">كلمة المرور الجديدة</label>
              <input
                id="set-new-pass"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className={s.input}
                placeholder="8 أحرف على الأقل"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>

          <Toggle
            on={twoFactor}
            label="التحقق بخطوتين"
            hint="رمز تأكيد عند كل تسجيل دخول جديد"
            onChange={setTwoFactor}
          />

          {sessions.map((x) => (
            <div key={x.id} className={s.toggleRow} style={{ justifyContent: "space-between" }}>
              {x.current ? (
                <span className={s.muted} style={{ fontSize: 13 }}>{x.lastActive}</span>
              ) : (
                <button type="button" className={s.linkBtn} onClick={() => void logoutOthers()}>
                  تسجيل خروج
                </button>
              )}
              <div className={s.row} style={{ gap: 12, flexDirection: "row-reverse" }}>
                <div className={s.toggleText} style={{ alignItems: "flex-end" }}>
                  <b>{x.device}</b>
                  <span className={s.boxSub}>{x.location} · {x.current ? "الجهاز الحالي" : x.lastActive}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={s.box}>
        <header className={`${s.boxHead} ${s.boxHeadRule}`}>
          <div>
            <h2 className={s.boxTitle}>الخصوصية والإشعارات</h2>
            <p className={s.boxSub}>إدارة التنبيهات وتفضيلات ظهور الملف الشخصي</p>
          </div>
        </header>
        <div className={s.boxBody}>
          <Toggle on={notifyOffers} label="إشعارات العروض الجديدة" hint="تنبيه فور وصول عرض" onChange={setNotifyOffers} />
          <Toggle on={notifyMessages} label="إشعارات الرسائل" hint="تنبيه عند وصول رسالة" onChange={setNotifyMessages} />
          <RoleOnly roles={["freelancer"]}><Toggle
            on={showInDirectory}
            label="إظهار ملفي في دليل المستقلين"
            hint="يمكن للعملاء العثور عليك"
            onChange={setShowInDirectory}
          /></RoleOnly>
        </div>
      </section>

      <div className={s.row} style={{ gap: 16 }}>
        <button type="submit" className={`${s.btn} ${s.btnPri} ${s.btnWide}`} disabled={status === "saving"}>
          حفظ الإعدادات
        </button>
        {status === "saved" ? <span className={s.muted}>تم حفظ الإعدادات</span> : null}
        {status === "error" && errorText ? <span role="alert" style={{ color: "#b3261e" }}>{errorText}</span> : null}
      </div>
    </form>
  );
}
