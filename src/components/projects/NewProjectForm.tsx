"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { createProject, generateProjectDescription, saveProjectDraft } from "@/lib/services";
import type { ProjectDraftInput } from "@/lib/types";
import { Icon } from "@/components/Icon";
import d from "@/components/dashboard.module.css";
import styles from "./new-project.module.css";

type Mode = "manual" | "ai";

export function NewProjectForm({ categories }: { categories: readonly string[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("manual");
  const [idea, setIdea] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "");
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState("");
  const [skills, setSkills] = useState("");
  const [aiPending, setAiPending] = useState(false);
  const [pending, setPending] = useState<"publish" | "draft" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function buildInput(): ProjectDraftInput {
    return {
      title: title.trim(),
      description: description.trim(),
      category,
      budgetUSD: Number(budget),
      durationDays: Number(duration),
      skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
    };
  }

  async function onGenerate() {
    if (!idea.trim()) {
      setError("اكتب فكرتك في سطر الأول.");
      return;
    }
    setError(null);
    setAiPending(true);
    try {
      setDescription(await generateProjectDescription(idea.trim()));
    } catch {
      setError("تعذّر توليد الوصف، حاول مرة أخرى.");
    } finally {
      setAiPending(false);
    }
  }

  async function onPublish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending("publish");
    try {
      const project = await createProject(buildInput());
      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذّر نشر المشروع، حاول مرة أخرى.");
      setPending(null);
    }
  }

  async function onDraft() {
    setError(null);
    setPending("draft");
    try {
      await saveProjectDraft(buildInput());
      router.push("/projects");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذّر حفظ المسودة.");
      setPending(null);
    }
  }

  return (
    <form className={styles.form} onSubmit={onPublish}>
      <fieldset className={styles.modes}>
        <legend className="sr-only">طريقة كتابة الوصف</legend>
        <button
          type="button"
          className={`${styles.option} ${mode === "manual" ? styles.optionSel : ""}`}
          aria-pressed={mode === "manual"}
          onClick={() => setMode("manual")}
        >
          <span className={styles.optIco}><Icon name="file" size={20} style={{ color: "var(--ink)" }} /></span>
          <b>اكتب يدويًا</b>
          <p>اكتب الوصف والمهام بنفسك.</p>
        </button>
        <button type="button" className={styles.option} disabled aria-disabled="true" title="قريبًا">
          <span className={styles.optIco}><Icon name="file" size={20} style={{ color: "var(--ink)" }} /></span>
          <b>اختر من نموذج</b>
          <p>ابدأ من نماذج جاهزة وعدّل عليها. (قريبًا)</p>
        </button>
        <button
          type="button"
          className={`${styles.option} ${styles.optionAi} ${mode === "ai" ? styles.optionSel : ""}`}
          aria-pressed={mode === "ai"}
          onClick={() => setMode("ai")}
        >
          <span className={styles.optTop}>
            <span className={styles.optIco}><Icon name="sparkle" size={20} style={{ color: "var(--ink)" }} /></span>
            <span className="ai-tag">AI <Icon name="sparkle" size={12} strokeWidth={1.5} /></span>
          </span>
          <b>Generate using AI</b>
          <p>اكتب فكرتك في سطر، ويولّد Mahama AI وصفًا كاملًا بالمهام والمتطلبات.</p>
        </button>
      </fieldset>

      {mode === "ai" && (
        <div className={styles.aiRow}>
          <label htmlFor="idea" className="sr-only">فكرة المشروع</label>
          <input id="idea" className={d.input} placeholder="مثال: تطبيق حجوزات لعيادات الأسنان" value={idea} onChange={(e) => setIdea(e.target.value)} />
          <button type="button" className={`${d.btn} ${d.btnAi}`} onClick={onGenerate} disabled={aiPending}>
            {aiPending ? "جارٍ التوليد…" : "ولّد وصف مشروعي"}
            <Icon name="sparkle" size={17} style={{ color: "var(--ink)" }} />
          </button>
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor="title" className={d.label}>عنوان المشروع</label>
        <input id="title" className={d.input} placeholder="مثال: تطبيق حجوزات لعيادات الأسنان" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required />
      </div>

      <div className={styles.field}>
        <label htmlFor="description" className={d.label}>وصف المشروع</label>
        <textarea id="description" className={`${d.input} ${d.textarea}`} value={description} onChange={(e) => setDescription(e.target.value)} minLength={30} required placeholder="صف المهام والمتطلبات والتسليم المتوقع…" />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="category" className={d.label}>التصنيف</label>
          <select id="category" className={d.input} value={category} onChange={(e) => setCategory(e.target.value)} required>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="budget" className={d.label}>الميزانية (USD)</label>
          <input id="budget" type="number" min={1} step="1" inputMode="numeric" className={d.input} value={budget} onChange={(e) => setBudget(e.target.value)} required />
        </div>
        <div className={styles.field}>
          <label htmlFor="duration" className={d.label}>مدة التنفيذ (أيام)</label>
          <input id="duration" type="number" min={1} step="1" inputMode="numeric" className={d.input} value={duration} onChange={(e) => setDuration(e.target.value)} required />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="skills" className={d.label}>المهارات المطلوبة (مفصولة بفاصلة)</label>
        <input id="skills" className={d.input} placeholder="Flutter, Node.js, PostgreSQL" value={skills} onChange={(e) => setSkills(e.target.value)} />
      </div>

      {error && <p role="alert" className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button type="submit" className={`${d.btn} ${d.btnDark}`} style={{ padding: "13px 40px" }} disabled={pending !== null}>
          {pending === "publish" ? "جارٍ النشر…" : "انشر الآن"}
        </button>
        <button type="button" className={d.btn} style={{ padding: "13px 30px" }} onClick={onDraft} disabled={pending !== null}>
          {pending === "draft" ? "جارٍ الحفظ…" : "حفظ كمسودة"}
        </button>
      </div>
    </form>
  );
}
