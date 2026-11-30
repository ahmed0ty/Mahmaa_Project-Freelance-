"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { USE_MOCKS } from "@/lib/config";
import { readPublishedProjects, type StoredJob, type StoredOffer } from "@/lib/marketplace-store";
import {
  approveDelivery,
  decideOfferFor,
  listProjectJobs,
  listProjectOffers,
  type OfferRow,
} from "@/lib/marketplace-api";
import { rankProposals } from "@/lib/services-app";
import type { Project } from "@/lib/types";
import { useSession } from "@/lib/use-session";
import { Avatar } from "./ui";
import s from "./screens.module.css";

type Filter = "all" | "ai" | "price";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "ai", label: "الأنسب AI" },
  { key: "price", label: "الأقل سعرًا" },
];

type View = {
  id: string;
  freelancerId: string;
  name: string;
  initial: string;
  title: string;
  skills: string[];
  priceUSD: number;
  deliveryDays: number;
  note: string;
  status: StoredOffer["status"];
};

function toView(r: OfferRow): View {
  const o = r.offer;
  return {
    id: o.id,
    freelancerId: o.freelancerId,
    name: o.freelancerName,
    initial: o.freelancerName.charAt(0) || "م",
    title: r.profile?.title ?? "",
    skills: r.profile?.skills ?? [],
    priceUSD: o.amountUSD,
    deliveryDays: o.deliveryDays,
    note: o.message,
    status: o.status,
  };
}

/** إدارة العروض: صاحب المشروع بيشوف عروض المستقلين ويقارن ويقبل واحد. بيقرأ من الباك (أو المتصفح في وضع التجربة) */
export function ProposalsView({
  projectId,
  projectTitle,
  budgetLabel,
  durationLabel,
  postedLabel,
  ownerId,
  projectStatus,
}: {
  projectId: string;
  projectTitle: string;
  budgetLabel: string;
  durationLabel: string;
  postedLabel: string;
  ownerId?: string | undefined;
  projectStatus?: Project["status"] | undefined;
}) {
  const { user, ready } = useSession();
  const [filter, setFilter] = useState<Filter>("all");
  const [rows, setRows] = useState<OfferRow[]>([]);
  const [jobs, setJobs] = useState<StoredJob[]>([]);
  const [rankedIds, setRankedIds] = useState<string[] | null>(null);
  const [rankBusy, setRankBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pub, setPub] = useState<Project | null>(null);
  const [acceptedNow, setAcceptedNow] = useState(false);

  useEffect(() => {
    if (USE_MOCKS) setPub(readPublishedProjects().find((p) => p.id === projectId) ?? null);
  }, [projectId]);

  const owner = pub?.ownerId ?? ownerId;
  const forbidden = ready && (!user || user.role !== "owner" || (!!owner && owner !== user.id));
  const title = pub?.title ?? projectTitle;
  const budget = pub ? `$${pub.budgetUSD}` : budgetLabel;
  const duration = pub ? `${pub.durationDays} يومًا` : durationLabel;
  const closed = acceptedNow || (pub?.status ?? projectStatus) === "closed";

  useEffect(() => {
    if (!ready || forbidden) return;
    let cancelled = false;
    Promise.all([listProjectOffers(projectId), listProjectJobs(projectId)])
      .then(([r, j]) => {
        if (!cancelled) {
          setRows(r);
          setJobs(j);
        }
      })
      .catch(() => {
        if (!cancelled) setError("تعذّر تحميل العروض، حاول تاني.");
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, ready, forbidden]);

  async function reload() {
    const [r, j] = await Promise.all([listProjectOffers(projectId), listProjectJobs(projectId)]);
    setRows(r);
    setJobs(j);
  }

  async function decide(row: OfferRow, decision: "accept" | "reject") {
    if (!user) return;
    setError(null);
    try {
      await decideOfferFor(projectId, row.offer, decision, `${user.firstName} ${user.lastName}`);
      if (decision === "accept") setAcceptedNow(true);
      if (USE_MOCKS) setPub(readPublishedProjects().find((x) => x.id === projectId) ?? null);
      await reload();
    } catch {
      setError("تعذّر تنفيذ القرار، حاول تاني.");
    }
  }

  async function approve(job: StoredJob) {
    setError(null);
    try {
      await approveDelivery(job);
      await reload();
    } catch {
      setError("تعذّر اعتماد التسليم، حاول تاني.");
    }
  }

  const items = useMemo(() => rows.map(toView), [rows]);

  const visible = useMemo(() => {
    const list = [...items];
    if (filter === "ai" && rankedIds) {
      const pos = new Map(rankedIds.map((id, i) => [id, i] as const));
      list.sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0));
    }
    if (filter === "price") list.sort((a, b) => a.priceUSD - b.priceUSD);
    return list;
  }, [items, filter, rankedIds]);

  /** يطلب من الباك اند ترتيب العروض بموديل الـ AI */
  async function aiRank() {
    setRankBusy(true);
    setError(null);
    try {
      const ranked = await rankProposals(projectId);
      setRankedIds(ranked.map((r) => r.id));
      setFilter("ai");
    } catch {
      setError("تعذّر ترتيب العروض بالـ AI، حاول مرة أخرى");
    } finally {
      setRankBusy(false);
    }
  }

  if (!ready) return null;

  if (forbidden) {
    return <AuthNotice text="الصفحة دي لصاحب المشروع بس. ادخل بحساب صاحب المشروع عشان تدير العروض." href="/dashboard/client" cta="لوحة العميل" />;
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>إدارة العروض</h1>
          <div className={s.sub}>قارن بين المستقلين واختر العرض الأنسب</div>
        </div>
        <button type="button" className={`${s.btn} ${s.btnAi}`} disabled={rankBusy || items.length === 0} onClick={() => void aiRank()}>
          <Icon name="sparkle" size={18} />
          {rankBusy ? "جاري الترتيب…" : "رتّب لي أفضل المرشحين"}
        </button>
      </div>

      <div className={s.stack}>
        <div className={`${s.card} ${s.spread}`} style={{ padding: "24px 28px" }}>
          <div className={s.row}>
            <span className={s.chip}>{duration}</span>
            <span className={`${s.chip} ${s.chipM}`}>{budget}</span>
          </div>
          <div className={s.stack} style={{ gap: 8 }}>
            <div className={s.row} style={{ gap: 12 }}>
              <b style={{ fontSize: 22, fontWeight: 800 }}>{title}</b>
              <span className={`${s.chip} ${s.chipM}`}>{closed ? "تم اختيار مستقل" : "مفتوح"}</span>
            </div>
            <span className={s.muted} style={{ fontSize: 14 }}>
              {postedLabel} · {items.length} عرضًا حتى الآن
            </span>
          </div>
        </div>

        {jobs.length > 0 ? (
          <section className={`${s.card} ${s.stack}`} style={{ gap: 14 }}>
            <b style={{ fontSize: 20, fontWeight: 800 }}>التسليمات</b>
            {jobs.map((j) => (
              <div key={j.id} className={s.spread}>
                <div className={s.stack} style={{ gap: 4 }}>
                  <b>{j.freelancerName}</b>
                  <span className={s.muted}>{j.deliveryNotes ?? "لسه مفيش تسليم"}</span>
                  {j.deliveryFiles && j.deliveryFiles.length > 0 ? <span className={s.muted}>{j.deliveryFiles.join("، ")}</span> : null}
                </div>
                {j.status === "delivered" ? (
                  <button type="button" className={`${s.btn} ${s.btnDark} ${s.btnSm}`} onClick={() => void approve(j)}>
                    اعتماد التسليم
                  </button>
                ) : (
                  <span className={`${s.chip} ${j.status === "done" ? s.chipL : ""}`.trim()}>{j.status === "done" ? "منجز" : "قيد التنفيذ"}</span>
                )}
              </div>
            ))}
          </section>
        ) : null}

        <div className={s.spread} style={{ marginTop: 8 }}>
          <div className={s.filters}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`${s.chip} ${s.chipLg} ${s.chipBtn} ${filter === f.key ? s.chipInk : ""}`.trim()}
                aria-pressed={filter === f.key}
                onClick={() => (f.key === "ai" ? void aiRank() : setFilter(f.key))}
              >
                {f.label}
              </button>
            ))}
          </div>
          <b style={{ fontSize: 22, fontWeight: 800 }}>العروض المستلمة ({items.length})</b>
        </div>

        {error ? <div role="alert" style={{ color: "#b3261e" }}>{error}</div> : null}

        {items.length === 0 ? <div className={s.emptyNote}>لسه مفيش عروض على المشروع ده.</div> : null}

        {visible.map((v) => {
          const open = v.status === "pending" && !closed;
          return (
            <div key={v.id} className={s.propCard}>
              <div className={s.propActions}>
                <Link href={`/freelancers/${v.freelancerId}`} className={`${s.btn} ${s.btnPri}`} style={{ padding: "12px 28px" }}>
                  عرض الملف
                </Link>
                {open ? (
                  <>
                    <button type="button" className={`${s.btn} ${s.btnDark} ${s.btnSm}`} onClick={() => void decide(rows.find((r) => r.offer.id === v.id)!, "accept")}>
                      قبول العرض
                    </button>
                    <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => void decide(rows.find((r) => r.offer.id === v.id)!, "reject")}>
                      رفض
                    </button>
                  </>
                ) : (
                  <span className={`${s.chip} ${v.status === "accepted" ? s.chipM : ""}`.trim()}>
                    {v.status === "accepted" ? "تم القبول" : v.status === "rejected" ? "مرفوض" : "مغلق"}
                  </span>
                )}
              </div>
              <div className={s.propInfo}>
                <Avatar initial={v.initial} bg="#D6EBF6" size={56} font={21} />
                <div className={s.propBody}>
                  <b style={{ fontSize: 19 }}>{v.name}</b>
                  {v.title ? <span className={s.muted} style={{ fontSize: 14 }}>{v.title}</span> : null}
                  {v.skills.length > 0 ? (
                    <div className={s.row} style={{ gap: 6, flexWrap: "wrap" }}>
                      {v.skills.map((sk) => (
                        <span key={sk} className={s.chip}>{sk}</span>
                      ))}
                    </div>
                  ) : null}
                  <div className={s.propMeta}>
                    <span>السعر ${v.priceUSD}</span>
                    <span>•</span>
                    <span>التسليم خلال {v.deliveryDays} يومًا</span>
                  </div>
                  {v.note ? (
                    <div className={s.propNote}>
                      <Icon name="sparkle" size={14} style={{ color: "var(--sage)" }} />
                      {v.note}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
