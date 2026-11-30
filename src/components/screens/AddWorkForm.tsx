"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { saveMyWork } from "@/lib/marketplace-api";
import type { SubmittedWork } from "@/lib/works-store";
import s from "./screens.module.css";

const SUGGESTED = ["Figma", "React", "Next.js", "Flutter", "Node.js", "Photoshop", "SEO", "كتابة محتوى"];
const GRADIENTS = [
  "linear-gradient(153deg,#D6EBF6 0%,#B7D3E5 100%)",
  "linear-gradient(153deg,#E3D9F2 0%,#C9B8E6 100%)",
  "linear-gradient(153deg,#F6D9CF 0%,#E9B9A6 100%)",
  "linear-gradient(153deg,#0B2B3F 0%,#16445F 100%)",
];

/** نموذج إضافة عمل جديد، أو تعديل عمل موجود (mode="edit") */
export function AddWorkForm({ mode = "create", initial }: { mode?: "create" | "edit"; initial?: SubmittedWork }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [link, setLink] = useState(initial?.link ?? "");
  const [completedOn, setCompletedOn] = useState(initial?.completedOn ?? "");
  const [skills, setSkills] = useState<string[]>(initial?.skills ?? []);
  const [newSkill, setNewSkill] = useState("");
  const [thumb, setThumb] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!thumb) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumb);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumb]);

  const previewUrl = objectUrl ?? initial?.thumbnail ?? null;

  function onThumb(e: ChangeEvent<HTMLInputElement>) {
    setThumb(e.target.files?.[0] ?? null);
  }

  function onFiles(e: ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(e.target.files ?? []).slice(0, 20));
  }

  function addSkill(value: string) {
    const v = value.trim();
    if (!v || skills.includes(v)) return;
    setSkills((prev) => [...prev, v]);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) return setError("اكتب عنوان العمل.");
    if (!thumb && !initial?.thumbnail) return setError("ارفع صورة مصغرة للعمل.");
    if (description.trim().length < 20) return setError("وصف العمل لازم يكون 20 حرف على الأقل.");

    setSaving(true);
    try {
      const imageFiles = files.filter((f) => f.type.startsWith("image/"));
      const saved = await saveMyWork({
        id: initial?.id,
        title: title.trim(),
        description: description.trim(),
        link: link.trim(),
        completedOn,
        createdAt: initial?.createdAt,
        skills,
        tag: skills[0] ?? "عمل",
        gradient: initial?.gradient ?? GRADIENTS[Date.now() % GRADIENTS.length] ?? GRADIENTS[0] ?? "",
        thumbnailFile: thumb,
        existingThumbnail: initial?.thumbnail ?? "",
        imageFiles,
        existingImages: initial?.images ?? [],
        fileNames: files.length > 0 ? files.map((f) => f.name) : initial?.fileNames ?? [],
      });
      router.push(mode === "edit" ? `/settings/profile/works/${saved.id}` : "/settings/profile?tab=works");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error && err.message === "STORAGE_FULL" ? "مساحة التخزين في المتصفح خلصت. جرّب صور أقل أو أصغر." : "تعذّر حفظ العمل، جرّب مرة تانية.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={s.cols} onSubmit={onSubmit} noValidate>
      <aside className={s.side}>
        <div className={s.box} style={{ padding: 20 }}>
          <b>ابدأ ببناء معرض أعمالك</b>
          <p className={s.muted}>أضف أعمالك السابقة اللي قمت بتنفيذها، إضافة الأعمال للملف الشخصي يساعد أصحاب المشاريع على معرفة مهاراتك ويزيد من فرص توظيفك.</p>
          <b>أعمالك تدل على مهاراتك وخبراتك</b>
          <p className={s.muted}>أضف أعمالًا مميزة ذات جودة عالية وحدّثها باستمرار من خلال التقنيات والمهارات الجديدة التي تكتسبها.</p>
          <b>ليس لديك أعمال سابقة؟</b>
          <p className={s.muted}>صمم شعارًا أو ترجم مقالًا، أو أنشئ موقعك الشخصي ثم استخدم هذه الأعمال في معرضك.</p>
        </div>
      </aside>

      <section className={`${s.box} ${s.main}`}>
        <div className={s.boxBody}>
          <div className={s.field}>
            <label className={s.label} htmlFor="work-title">عنوان العمل *</label>
            <input id="work-title" className={s.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: منصة تعليمية متكاملة" />
          </div>

          <div className={s.field}>
            <span className={s.label}>صورة مصغرة {mode === "create" ? "*" : ""}</span>
            <label className={s.dropzone}>
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="معاينة الصورة المصغرة" style={{ maxHeight: 200, borderRadius: 12 }} />
              ) : (
                <span className={s.stack} style={{ alignItems: "center", gap: 4 }}>
                  <Icon name="upload" size={22} />
                  <b>اسحب الصورة إلى هنا</b>
                  <span className={s.muted}>أو انقر للاختيار يدويًا</span>
                </span>
              )}
              <input type="file" accept="image/*" onChange={onThumb} className="sr-only" />
            </label>
            <span className={s.muted}>أضف صورة جذابة معبرة عن العمل.</span>
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="work-desc">وصف العمل *</label>
            <textarea id="work-desc" className={`${s.input} ${s.textarea}`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="اشرح نوع العمل، ميزاته، وطريقة تنفيذه." />
          </div>

          <div className={s.field}>
            <span className={s.label}>صور وملفات العمل</span>
            <label className={s.dropzone}>
              <span className={s.stack} style={{ alignItems: "center", gap: 4 }}>
                <Icon name="upload" size={22} />
                <b>اسحب الملفات إلى هنا</b>
                <span className={s.muted}>{files.length > 0 ? `${files.length} ملف محدد` : "أو انقر للاختيار يدويًا"}</span>
              </span>
              <input type="file" multiple accept="image/*,.pdf,.zip,.fig" onChange={onFiles} className="sr-only" />
            </label>
            <span className={s.muted}>أضف صور أو ملفات بحد أقصى 20 مرفق.</span>
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="work-link">رابط المعاينة</label>
            <input id="work-link" className={s.input} type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
            <span className={s.muted}>(اختياري) رابط للعمل الذي قمت بتنفيذه مثل: رابط موقع، فيديو من YouTube أو Vimeo</span>
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="work-date">تاريخ الإنجاز</label>
            <input id="work-date" className={s.input} type="date" value={completedOn} onChange={(e) => setCompletedOn(e.target.value)} />
          </div>

          <div className={s.field}>
            <span className={s.label}>المهارات</span>
            <div className={s.chipsWrap}>
              {skills.map((k) => (
                <span key={k} className={`${s.chip} ${s.skillChip}`}>
                  {k}
                  <button type="button" className={s.chipRemove} aria-label={`حذف ${k}`} onClick={() => setSkills((prev) => prev.filter((x) => x !== k))}>
                    <Icon name="x" size={13} />
                  </button>
                </span>
              ))}
            </div>
            <div className={s.row}>
              <input
                className={s.input}
                placeholder="أضف مهارة…"
                aria-label="مهارة"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill(newSkill);
                    setNewSkill("");
                  }
                }}
              />
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => { addSkill(newSkill); setNewSkill(""); }}>
                <Icon name="plus" size={16} />
                أضف
              </button>
            </div>
            <div className={s.chipsWrap}>
              {SUGGESTED.filter((x) => !skills.includes(x)).map((x) => (
                <button key={x} type="button" className={`${s.chip} ${s.chipBtn}`} onClick={() => addSkill(x)}>
                  + {x}
                </button>
              ))}
            </div>
          </div>

          {error ? <p role="alert" style={{ color: "#b3261e", margin: 0 }}>{error}</p> : null}

          <div className={s.row} style={{ gap: 12 }}>
            <button type="submit" className={`${s.btn} ${s.btnPri} ${s.btnMd}`} disabled={saving}>
              {saving ? "جارٍ الحفظ…" : mode === "edit" ? "حفظ التعديلات" : "نشر العمل"}
            </button>
            <Link href="/settings/profile?tab=works" className={`${s.btn} ${s.btnMd}`}>إلغاء</Link>
          </div>
        </div>
      </section>
    </form>
  );
}
