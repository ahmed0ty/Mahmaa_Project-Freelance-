"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/use-session";
import type { SubmittedWork } from "@/lib/works-store";
import { getMyWork } from "@/lib/marketplace-api";
import s from "./screens.module.css";
import w from "./work-detail.module.css";

type Fallback = { title: string; gradient: string } | null;

/** رابط يوتيوب أو فيميو يتحول لرابط تضمين، غير كده null */
function embedUrl(link: string): string | null {
  const yt = link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt?.[1]) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = link.match(/vimeo\.com\/(\d+)/);
  if (vm?.[1]) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

function fmt(date: string | undefined): string {
  if (!date) return "—";
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("ar-EG", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** تفاصيل العمل: الصور والفيديو والوصف، وبطاقة العمل */
export function WorkDetail({ id, ownerName, fallback }: { id: string; ownerName: string; fallback: Fallback }) {
  const { user } = useSession();
  const owner = user ? `${user.firstName} ${user.lastName}` : ownerName;
  // undefined = لسه بيتقري من المتصفح
  const [work, setWork] = useState<SubmittedWork | null | undefined>(undefined);
  useEffect(() => {
    getMyWork(id).then(setWork).catch(() => setWork(null));
  }, [id]);

  if (work === undefined) return <div className={s.emptyNote}>جارٍ التحميل…</div>;
  if (!work && !fallback) return <div className={s.emptyNote}>العمل ده مش موجود.</div>;

  const title = work?.title ?? fallback?.title ?? "";
  const embed = work?.link ? embedUrl(work.link) : null;
  const gallery = work ? [...(work.thumbnail ? [work.thumbnail] : []), ...(work.images ?? [])] : [];

  return (
    <>
      <nav className={s.sub} aria-label="مسار الصفحة">
        <Link href="/">الرئيسية</Link> / <Link href="/settings/profile?tab=works">أعمالي</Link> / <span>{title}</span>
      </nav>
      <div className={s.head}>
        <h1 className={s.h1}>{title}</h1>
        <div className={s.row} style={{ gap: 10 }}>
          {work ? (
            <Link href={`/settings/profile/works/${work.id}/edit`} className={`${s.btn} ${s.btnDark}`}>
              <Icon name="pen" size={16} />
              تعديل العمل
            </Link>
          ) : null}
          <Link href="/settings/profile?tab=works" className={s.btn}>رجوع للمعرض</Link>
        </div>
      </div>

      <div className={s.cols}>
        <section className={`${s.box} ${s.main}`}>
          <div className={s.boxHead}>
            <h2 className={s.boxTitle}>تفاصيل العمل</h2>
          </div>
          <div className={w.body}>
            <div className={w.media}>
              {embed ? (
                <div className={w.embed}>
                  <iframe src={embed} title={title} allowFullScreen />
                </div>
              ) : null}
              {gallery.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt={`${title} - صورة ${i + 1}`} />
              ))}
              {!embed && gallery.length === 0 ? <div className={w.placeholder} style={{ background: work?.gradient ?? fallback?.gradient }} /> : null}
            </div>
            {work?.description ? <p className={w.desc}>{work.description}</p> : null}
            {work?.link && !embed ? (
              <a href={work.link} target="_blank" rel="noopener noreferrer" className={s.link}>فتح رابط المعاينة</a>
            ) : null}
            {work?.fileNames && work.fileNames.length > 0 ? (
              <div>
                <b>الملفات المرفقة:</b>
                <ul style={{ margin: "6px 0 0", paddingInlineStart: 20 }}>
                  {work.fileNames.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        <aside className={`${s.box} ${s.side}`}>
          <div className={s.boxHead}>
            <h2 className={s.boxTitle}>بطاقة العمل</h2>
          </div>
          <div className={w.body} style={{ paddingTop: 4 }}>
            <div className={w.kv}><span>اسم المستقل</span><span>{owner}</span></div>
            <div className={w.kv}><span>عدد الإعجابات</span><span>0</span></div>
            <div className={w.kv}><span>تاريخ الإضافة</span><span>{fmt(work?.createdAt)}</span></div>
            <div className={w.kv}><span>تاريخ الإنجاز</span><span>{fmt(work?.completedOn)}</span></div>
            <div className={w.kv}>
              <span>المهارات</span>
              <span className={w.chips}>
                {(work?.skills ?? []).map((k) => (
                  <span key={k} className={s.chip}>{k}</span>
                ))}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
