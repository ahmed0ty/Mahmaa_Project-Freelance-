"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import type { ProfileEditData } from "@/lib/app-types";
import { improveBio, suggestSkills, updateProfile } from "@/lib/services-app";
import s from "./screens.module.css";

export function EditProfileForm({ initial }: { initial: ProfileEditData }) {
  const [fullName, setFullName] = useState(initial.fullName);
  const [title, setTitle] = useState(initial.title);
  const [bio, setBio] = useState(initial.bio);
  const [skills, setSkills] = useState<string[]>(initial.skills);
  const [newSkill, setNewSkill] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [aiBusy, setAiBusy] = useState(false);
  async function improve() {
    setAiBusy(true);
    try {
      setBio(await improveBio(bio));
    } finally {
      setAiBusy(false);
    }
  }

  async function suggest() {
    setAiBusy(true);
    try {
      const suggested = await suggestSkills(title, bio);
      setSkills((prev) => [...prev, ...suggested.filter((x) => !prev.includes(x))]);
    } finally {
      setAiBusy(false);
    }
  }

  function addSkill() {
    const value = newSkill.trim();
    if (!value || skills.includes(value)) return;
    setSkills((prev) => [...prev, value]);
    setNewSkill("");
  }

  function removeSkill(skill: string) {
    setSkills((prev) => prev.filter((x) => x !== skill));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    try {
      await updateProfile({ fullName, title, bio, skills });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className={s.stack} style={{ gap: 24 }} onSubmit={onSubmit}>
      <section className={s.box}>
        <header className={`${s.boxHead} ${s.boxHeadRule}`}>
          <div>
            <h2 className={s.boxTitle}>المعلومات الشخصية</h2>
            <p className={s.boxSub}>الاسم والمسمى المهني ونبذة عنك</p>
          </div>
        </header>
        <div className={s.boxBody}>
          <div className={s.row} style={{ alignItems: "flex-start", gap: 24 }}>
            <div className={s.stack} style={{ alignItems: "center", gap: 8 }}>
              <div className={s.avatarXl}>{fullName.charAt(0) || "أ"}</div>
              <span className={s.linkBtn}>تغيير الصورة</span>
            </div>
            <div className={s.stack} style={{ flex: 1, gap: 16 }}>
              <div className={s.formRow}>
                <div className={s.field}>
                  <label className={s.label} htmlFor="pf-name">الاسم الكامل</label>
                  <input id="pf-name" className={s.input} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className={s.field}>
                  <label className={s.label} htmlFor="pf-title">المسمى المهني</label>
                  <input id="pf-title" className={s.input} value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
              </div>
              <div className={s.field}>
                <div className={s.labelRow}>
                  <label className={s.label} htmlFor="pf-bio">نبذة تعريفية</label>
                  <button type="button" className={`${s.btn} ${s.btnAi} ${s.btnSm}`} disabled={aiBusy} onClick={() => void improve()}>
                    <Icon name="sparkle" size={16} />
                    حسّن النبذة بالـ AI
                  </button>
                </div>
                <textarea id="pf-bio" className={`${s.input} ${s.textarea}`} value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={s.box}>
        <header className={`${s.boxHead} ${s.boxHeadRule}`}>
          <div>
            <h2 className={s.boxTitle}>المهارات والتخصصات</h2>
            <p className={s.boxSub}>أضف مهاراتك ليسهل العثور عليك</p>
          </div>
        </header>
        <div className={s.boxBody}>
          <div className={s.chipsWrap}>
            {skills.map((skill) => (
              <span key={skill} className={`${s.chip} ${s.skillChip}`}>
                {skill}
                <button type="button" className={s.chipRemove} aria-label={`حذف ${skill}`} onClick={() => removeSkill(skill)}>
                  <Icon name="x" size={13} />
                </button>
              </span>
            ))}
          </div>
          <div className={s.row}>
            <input
              className={s.input}
              placeholder="أضف مهارة جديدة…"
              aria-label="مهارة جديدة"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={addSkill}>
              <Icon name="plus" size={16} />
              أضف
            </button>
            <button type="button" className={`${s.btn} ${s.btnAi} ${s.btnSm}`} disabled={aiBusy} onClick={() => void suggest()}>
              <Icon name="sparkle" size={16} />
              اقترح مهارات
            </button>
          </div>
        </div>
      </section>

      <div className={s.row} style={{ gap: 16 }}>
        <button type="submit" className={`${s.btn} ${s.btnPri} ${s.btnMd}`} disabled={status === "saving"}>
          حفظ التغييرات
        </button>
        {status === "saved" ? <span className={s.muted}>تم حفظ التغييرات</span> : null}
        {status === "error" ? <span role="alert" style={{ color: "#b3261e" }}>تعذّر الحفظ، حاول مرة أخرى</span> : null}
      </div>
    </form>
  );
}
