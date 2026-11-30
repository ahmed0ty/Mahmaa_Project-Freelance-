"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { formatUSD } from "@/lib/format";
import { generateOfferDraft, previewOfferNet } from "@/lib/services";
import { Icon } from "@/components/Icon";
import { listMyOffers, sendOffer } from "@/lib/marketplace-api";
import { useSession } from "@/lib/use-session";
import { AuthNotice } from "@/components/auth/AuthNotice";
import d from "@/components/dashboard.module.css";
import styles from "./offer.module.css";

/** نموذج تقديم العرض على المشروع - بيحسب صافي المستقل ويقترح صياغة بالـ AI */
export function OfferForm({
  projectId,
  projectTitle = "مشروع",
  ownerId,
  closed = false,
}: {
  projectId: string;
  projectTitle?: string;
  ownerId?: string | undefined;
  closed?: boolean;
}) {
  const [amount, setAmount] = useState<string>("");
  const [days, setDays] = useState<string>("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [net, setNet] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { user, ready } = useSession();
  const [alreadyOffered, setAlreadyOffered] = useState(false);
  useEffect(() => {
    if (!user || user.role !== "freelancer") return;
    listMyOffers()
      .then((list) => setAlreadyOffered(list.some((o) => o.projectId === projectId)))
      .catch(() => setAlreadyOffered(false));
  }, [projectId, user, done]);

  // صافي الأرباح: بنسأل الـ API بعد ما المستخدم يوقف الكتابة 400ms (debounce)
  useEffect(() => {
    const value = Number(amount);
    if (!value || value <= 0) {
      setNet(null);
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      previewOfferNet(projectId, value)
        .then((n) => !cancelled && setNet(n))
        .catch(() => !cancelled && setNet(null));
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [amount, projectId]);

  async function onAiDraft() {
    setAiPending(true);
    try {
      setMessage(await generateOfferDraft(projectId));
    } catch {
      setError("تعذّر توليد الصياغة، حاول مرة أخرى.");
    } finally {
      setAiPending(false);
    }
  }

  function onFiles(e: ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(e.target.files ?? []).slice(0, 5));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setPending(true);
    try {
      await sendOffer({
        projectId,
        projectTitle,
        user,
        amountUSD: Number(amount),
        deliveryDays: Number(days),
        message,
        files,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذّر إرسال العرض، حاول مرة أخرى.");
    } finally {
      setPending(false);
    }
  }

  if (!ready) return null;
  if (!user) {
    return (
      <AuthNotice
        text="سجّل دخولك عشان تقدّم عرض على المشروع ده."
        href={`/login?next=${encodeURIComponent(`/projects/${projectId}`)}`}
        cta="تسجيل الدخول"
        secondaryHref="/signup"
        secondaryLabel="حساب جديد"
      />
    );
  }
  // صاحب المشروع (العميل) مش بيشوف فورم العرض خالص، ومينفعش يقدّم على مشروعه هو
  if (user.role !== "freelancer" || (ownerId && user.id === ownerId)) {
    return null;
  }
  if (alreadyOffered && !done) {
    return <AuthNotice text="قدّمت عرض على المشروع ده قبل كده. تقدر تتابعه من عروضي." href="/projects?view=offers" cta="عروضي" />;
  }

  if (closed && !done) {
    return <AuthNotice text="صاحب المشروع اختار مستقل وقفل المشروع ده، فمش بيستقبل عروض جديدة." href="/projects" cta="تصفّح المشاريع" />;
  }

  if (done) {
    return (
      <div className={styles.success} role="status">
        <Icon name="checkCircle" size={28} />
        <b>تم إرسال عرضك بنجاح</b>
        <p>ستصلك إشعارات بأي تحديث من صاحب المشروع.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="offer-amount" className={d.label}>قيمة العرض</label>
          <div className={styles.inputWrap}>
            <span className={styles.prefix}>$</span>
            <input
              id="offer-amount"
              name="amount"
              type="number"
              min={1}
              step="1"
              inputMode="numeric"
              className={d.input}
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="offer-days" className={d.label}>مدة التسليم</label>
          <div className={styles.inputWrap}>
            <input
              id="offer-days"
              name="days"
              type="number"
              min={1}
              step="1"
              className={d.input}
              placeholder="أيام"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              required
            />
          </div>
        </div>
        <div className={styles.field}>
          <span className={d.label}>صافي أرباحك</span>
          <div className={`${d.input} ${styles.netBox}`} aria-live="polite">
            {net === null ? "$ 0 بعد عمولة مهمة" : `${formatUSD(net)} بعد عمولة مهمة`}
          </div>
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.rowBetween}>
          <label htmlFor="offer-message" className={d.label}>تفاصيل العرض</label>
          <button type="button" className={`${d.chip} ${d.chipL} ${styles.aiChip}`} onClick={onAiDraft} disabled={aiPending}>
            {aiPending ? "جارٍ الصياغة…" : "اقترح عليّ صياغة"}
            <Icon name="sparkle" size={13} style={{ color: "var(--ink2)" }} />
          </button>
        </div>
        <textarea
          id="offer-message"
          name="message"
          className={`${d.input} ${d.textarea}`}
          placeholder="اشرح كيف ستنفّذ المشروع ولماذا أنت الأنسب…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          minLength={20}
          required
        />
      </div>

      <div className={styles.rowBetween}>
        <label className={d.chip} style={{ cursor: "pointer" }}>
          أرفق ملفات (اختياري)
          <Icon name="clip" size={14} style={{ color: "var(--ink2)" }} />
          <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.zip,.fig" onChange={onFiles} className="sr-only" />
        </label>
        {files.length > 0 && <span className={styles.fileCount}>{files.length} ملف</span>}
        <div className={styles.actions}>
          <button type="submit" className={`${d.btn} ${d.btnDark}`} style={{ padding: "13px 34px" }} disabled={pending}>
            {pending ? "جارٍ الإرسال…" : "أضف عرضك"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className={styles.error}>{error}</p>}
    </form>
  );
}
