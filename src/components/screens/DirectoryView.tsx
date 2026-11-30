"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import type { DirectoryFreelancer } from "@/lib/app-types";
import { recommendFreelancers } from "@/lib/services-app";
import { Avatar, Stars } from "./ui";
import s from "./screens.module.css";

export function DirectoryView({ freelancers }: { freelancers: DirectoryFreelancer[] }) {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiResults, setAiResults] = useState<DirectoryFreelancer[] | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [invited, setInvited] = useState<string[]>([]);

  async function recommend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!aiText.trim()) return;
    setAiBusy(true);
    try {
      setAiResults(await recommendFreelancers(aiText.trim()));
    } finally {
      setAiBusy(false);
    }
  }

  const results = useMemo(() => {
    if (aiResults) return aiResults;
    const q = submitted.trim().toLowerCase();
    if (!q) return freelancers;
    return freelancers.filter(
      (f) => f.name.toLowerCase().includes(q) || f.title.toLowerCase().includes(q) || f.skills.some((k) => k.toLowerCase().includes(q)),
    );
  }, [freelancers, submitted, aiResults]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(query);
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>دليل المستقلين</h1>
          <div className={s.sub}>اكتشف المواهب المناسبة لمشروعك</div>
        </div>
      </div>

      <form className={s.searchBar} role="search" onSubmit={onSubmit}>
        <label className={s.searchField} style={{ flex: 1, padding: "13px 16px" }}>
          <Icon name="search" size={17} />
          <input
            className={s.searchInput}
            type="search"
            placeholder="ابحث عن مستقل حسب المهارة أو الاسم…"
            aria-label="ابحث عن مستقل"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button type="submit" className={`${s.btn} ${s.btnPri}`} style={{ padding: "13px 30px" }}>
          بحث
        </button>
      </form>

      <div className={s.aiBanner}>
        <button type="button" className={`${s.btn} ${s.btnDark}`} aria-expanded={aiOpen} onClick={() => setAiOpen((v) => !v)}>
          <Icon name="sparkle" size={17} />
          رشّح لي بالـ AI
        </button>
        <div className={s.aiBannerText}>
          <b style={{ fontSize: 18 }}>لا تعرف من تختار؟</b>
          <span style={{ fontSize: 14, color: "var(--ink2)" }}>اكتب وصف مشروعك وسيرشّح لك Mahama AI أنسب المستقلين.</span>
        </div>
      </div>

      {aiOpen ? (
        <form className={s.searchBar} style={{ marginTop: 16, alignItems: "flex-start" }} onSubmit={recommend}>
          <label className={s.field}>
            <span className={s.label}>وصف المشروع</span>
            <textarea
              className={`${s.input} ${s.textarea}`}
              placeholder="مثال: أحتاج مصمم واجهات لتطبيق توصيل طعام باللغة العربية"
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
            />
          </label>
          <div className={s.stack} style={{ gap: 8 }}>
            <button type="submit" className={`${s.btn} ${s.btnPri}`} disabled={aiBusy || !aiText.trim()}>
              {aiBusy ? "جاري الترشيح…" : "رشّح"}
            </button>
            {aiResults ? (
              <button type="button" className={s.btn} onClick={() => setAiResults(null)}>
                عرض الكل
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {results.length === 0 ? <div className={s.emptyNote}>لا يوجد مستقلون يطابقون البحث.</div> : null}

      <div className={s.grid3}>
        {results.map((f) => (
          <article key={f.id} className={s.freeCard}>
            <Avatar initial={f.initial} bg={f.avatarBg} size={88} font={33} />
            <b className={s.freeName}>{f.name}</b>
            <span className={s.muted}>{f.title}</span>
            <span className={s.freeRating}>
              {f.rating.toFixed(1)}
              <Stars value={Math.round(f.rating)} size={15} />
            </span>
            <div className={s.freeSkills}>
              {f.skills.map((k) => (
                <span key={k} className={s.chip}>
                  {k}
                </span>
              ))}
            </div>
            <div className={s.freeFoot}>
              <span className={s.price}>
                ${f.hourlyRateUSD}
                <span className={s.priceUnit}>/ساعة</span>
              </span>
              <div className={s.row} style={{ gap: 8 }}>
                <button
                  type="button"
                  className={`${s.btn} ${s.btnSm}`}
                  disabled={invited.includes(f.id)}
                  onClick={() => setInvited((prev) => [...prev, f.id])}
                >
                  {invited.includes(f.id) ? "تمت الدعوة" : "دعوة"}
                </button>
                <Link href={`/freelancers/${f.id}`} className={`${s.btn} ${s.btnPri} ${s.btnSm}`}>
                  عرض الملف
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
