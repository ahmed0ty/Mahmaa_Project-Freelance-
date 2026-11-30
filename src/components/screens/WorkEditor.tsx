"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AddWorkForm } from "./AddWorkForm";
import type { SubmittedWork } from "@/lib/works-store";
import { deleteMyWork, getMyWork } from "@/lib/marketplace-api";
import s from "./screens.module.css";

const dangerBtn = { color: "#b42318", border: "1px solid #b42318", background: "transparent", borderRadius: 8, padding: "8px 14px", cursor: "pointer" } as const;

/** تعديل عمل موجود: بيقرا العمل ويعرضه في نفس فورم الإضافة، ويحذفه بعد تأكيد */
export function WorkEditor({ id }: { id: string }) {
  const router = useRouter();
  const [work, setWork] = useState<SubmittedWork | null | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyWork(id).then(setWork).catch(() => setWork(null));
  }, [id]);

  async function onDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteMyWork(id);
      router.push("/settings/profile?tab=works");
      router.refresh();
    } catch {
      setError("ما قدرناش نحذف العمل ده دلوقتي. حاول تاني.");
      setDeleting(false);
      setConfirming(false);
    }
  }

  if (work === undefined) return <div className={s.emptyNote}>جارٍ التحميل…</div>;
  if (!work) return <div className={s.emptyNote}>ما نقدرش نلاقي العمل ده. ممكن يكون اتحذف أو اتعمل في متصفح تاني.</div>;

  return (
    <>
      <nav className={s.sub} aria-label="مسار الصفحة">
        <Link href="/">الرئيسية</Link> / <Link href="/settings/profile?tab=works">أعمالي</Link> / <Link href={`/settings/profile/works/${id}`}>{work.title}</Link>
      </nav>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>تعديل العمل</h1>
        </div>
      </div>
      <AddWorkForm mode="edit" initial={work} />

      <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} style={dangerBtn}>حذف العمل</button>
        ) : (
          <>
            <p style={{ margin: 0 }}>متأكد إنك عايز تحذف العمل ده؟ مش هيرجع تاني.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onDelete} disabled={deleting} style={dangerBtn}>{deleting ? "جارٍ الحذف…" : "أيوه، احذف"}</button>
              <button type="button" onClick={() => setConfirming(false)} disabled={deleting} style={{ padding: "8px 14px", borderRadius: 8, cursor: "pointer" }}>إلغاء</button>
            </div>
          </>
        )}
        {error && <p role="alert" style={{ color: "#b42318", margin: 0 }}>{error}</p>}
      </div>
    </>
  );
}
