"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import type { DeliveryInfo } from "@/lib/app-types";
import { generateDeliveryNotes } from "@/lib/services-app";
import type { StoredJob } from "@/lib/marketplace-store";
import { deliverJob, listMyJobs } from "@/lib/marketplace-api";
import { useSession } from "@/lib/use-session";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { Stars } from "./ui";
import s from "./screens.module.css";

const MAX_FILES = 5;

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

export function DeliveryView({ info }: { info: DeliveryInfo }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [aiBusy, setAiBusy] = useState(false);
  const { user, ready } = useSession();
  const uid = user?.id;
  const [job, setJob] = useState<StoredJob | null | undefined>(undefined);
  useEffect(() => {
    if (!uid) return;
    listMyJobs()
      .then((list) => setJob(list.find((j) => j.projectId === info.projectId) ?? null))
      .catch(() => setJob(null));
  }, [uid, info.projectId]);

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...picked].slice(0, MAX_FILES));
    e.target.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function writeNotes() {
    setAiBusy(true);
    try {
      setNotes(await generateDeliveryNotes(info.projectId));
    } catch {
      setStatus("error");
    } finally {
      setAiBusy(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (files.length === 0 && !notes.trim()) return;
    setStatus("sending");
    try {
      if (!job) throw new Error("no active job");
      await deliverJob(job, notes.trim(), files);
      setJob({ ...job, status: "delivered", progress: 90 });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (!ready || job === undefined) return null;
  if (!job) {
    return <AuthNotice text="المشروع ده مش متعيّن ليك. التسليم بيتفتح لما يتقبل عرضك." href="/projects?view=work" cta="أعمالي" />;
  }
  const locked = job.status !== "active";

  const review = info.review;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>تسليم المشروع والتقييم</h1>
          <div className={s.sub}>إدارة التسليمات وطلبات التعديل والتقييمات</div>
        </div>
      </div>

      {locked ? (
        <div role="status" className={s.emptyNote}>
          {job.status === "delivered" ? "سلّمت الشغل وبانتظار اعتماد العميل." : "العميل اعتمد التسليم، المشروع منجز ✓"}
        </div>
      ) : null}

      <section className={`${s.card} ${s.stack}`} style={{ gap: 24 }}>
        <div className={s.spread}>
          <div className={s.row} style={{ gap: 8 }}>
            <span className={s.chip}>موعد التسليم: {info.deadlineLabel}</span>
            <span className={`${s.chip} ${s.chipAmber}`}>قيد المراجعة</span>
          </div>
          <b style={{ fontSize: 22, fontWeight: 800 }}>مشروع: {info.projectTitle}</b>
        </div>

        <ol className={s.stepper} aria-label="مراحل المشروع">
          {info.milestones.map((m, i) => {
            const done = m.state === "done";
            return (
              <li key={m.label} className={s.step} aria-current={m.state === "current" ? "step" : undefined}>
                <span className={`${s.stepDot} ${done ? s.stepDotDone : ""}`.trim()}>
                  {done ? <Icon name="check" size={18} /> : i + 1}
                </span>
                <span className={done || m.state === "current" ? s.stepLabel : s.stepLabelMuted}>{m.label}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className={s.row} style={{ alignItems: "flex-start", gap: 24 }}>
        <div className={s.main} style={{ gap: 24 }}>
          <section className={s.box}>
            <header className={`${s.boxHead} ${s.boxHeadRule}`}>
              <div>
                <h2 className={s.boxTitle}>تسليم الملفات</h2>
                <p className={s.boxSub}>ارفع الملفات النهائية وأضف ملاحظات التسليم</p>
              </div>
            </header>
            <form className={`${s.boxBody} ${s.stack}`} onSubmit={onSubmit}>
              <label className={s.dropzone}>
                <Icon name="upload" size={30} />
                <span>اسحب الملفات هنا أو اضغط لإرفاقها</span>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={onPick}
                  aria-label="إرفاق ملفات التسليم"
                />
              </label>

              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className={s.fileRow}>
                  <span className={s.muted} style={{ fontSize: 13 }}>{formatSize(f.size)}</span>
                  <b className={s.row} style={{ gap: 8 }}>
                    <Icon name="file" size={18} />
                    {f.name}
                  </b>
                  <button type="button" className={s.chipRemove} aria-label={`حذف ${f.name}`} onClick={() => removeFile(i)}>
                    <Icon name="x" size={14} />
                  </button>
                </div>
              ))}

              <label className={s.label} htmlFor="delivery-notes">ملاحظات التسليم</label>
              <textarea
                id="delivery-notes"
                className={`${s.input} ${s.textarea}`}
                style={{ minHeight: 90 }}
                placeholder="ملاحظات التسليم…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div className={s.row} style={{ gap: 12, flexWrap: "wrap" }}>
                <button type="submit" className={`${s.btn} ${s.btnPri} ${s.btnMd}`} disabled={status === "sending" || locked}>
                  سلّم المشروع
                </button>
                <button
                  type="button"
                  className={`${s.btn} ${s.btnAi}`}
                  style={{ padding: "10px 18px", fontSize: 14 }}
                  disabled={aiBusy}
                  onClick={() => void writeNotes()}
                >
                  <Icon name="sparkle" size={16} />
                  اكتب ملاحظات التسليم
                </button>
                {status === "sent" ? <span className={s.muted}>تم تسليم المشروع للمراجعة</span> : null}
                {status === "error" ? <span role="alert" style={{ color: "#b3261e" }}>تعذّر التسليم، حاول مرة أخرى</span> : null}
              </div>
            </form>
          </section>
        </div>

        <div className={s.sideCol}>
          <section className={s.box}>
            <header className={`${s.boxHead} ${s.boxHeadRule}`}>
              <div>
                <h2 className={s.boxTitle}>التقييم والمراجعة</h2>
                <p className={s.boxSub}>بعد قبول التسليم، يقيّم العميل جودة العمل</p>
              </div>
            </header>
            <div className={s.boxBody}>
              {review ? (
                <>
                  <div className={s.rateRow}>
                    <Stars value={review.quality} />
                    <span className={s.rateLabel}>جودة العمل</span>
                  </div>
                  <div className={s.rateRow}>
                    <Stars value={review.communication} />
                    <span className={s.rateLabel}>التواصل</span>
                  </div>
                  <div className={s.rateRow}>
                    <Stars value={review.onTime} />
                    <span className={s.rateLabel}>الالتزام بالموعد</span>
                  </div>
                  <blockquote className={s.quote}>
                    «{review.comment}»
                    <div className={s.muted} style={{ fontSize: 12.5, marginTop: 4 }}>— {review.author}</div>
                  </blockquote>
                </>
              ) : (
                <p className={s.muted}>لم يتم التقييم بعد.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
