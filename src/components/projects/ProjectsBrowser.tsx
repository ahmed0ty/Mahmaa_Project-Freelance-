"use client";

import { useEffect, useMemo, useState } from "react";
import { relativeAr } from "@/lib/format";
import { readPublishedProjects } from "@/lib/marketplace-store";
import { USE_MOCKS } from "@/lib/config";
import { Icon } from "@/components/Icon";
import { ProjectCard } from "./ProjectCard";
import type { Project } from "@/lib/types";
import d from "@/components/dashboard.module.css";
import styles from "./projects.module.css";

export type ProjectView = Project & { postedLabel: string };
type SortKey = "newest" | "budget" | "match";

const SORT_LABELS: Record<SortKey, string> = {
  newest: "الأحدث",
  budget: "الأعلى ميزانية",
  match: "الأنسب لي",
};

/**
 * قائمة المشاريع مع البحث والفلترة والترتيب.
 * الفلترة بتحصل على الكلاينت عشان تكون فورية. لو المشاريع كتير، انقلها للسيرفر بـ query params.
 */
export function ProjectsBrowser({
  projects: seedProjects,
  categories,
  initialQuery = "",
}: {
  projects: ProjectView[];
  categories: readonly string[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  // المشاريع المنشورة من حسابات العملاء بتظهر مع المشاريع الأساسية
  const [published, setPublished] = useState<ProjectView[]>([]);
  useEffect(() => {
    setPublished(
      USE_MOCKS
        ? readPublishedProjects().filter((p) => p.status !== "closed").map((p): ProjectView => ({ ...p, postedLabel: relativeAr(p.postedAt) }))
        : [],
    );
  }, []);
  const projects = useMemo(() => [...published, ...seedProjects], [published, seedProjects]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [sort, setSort] = useState<SortKey>("newest");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (selected.size > 0 && !selected.has(p.category)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.skills.some((s) => s.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "budget") return b.budgetUSD - a.budgetUSD;
      if (sort === "match") return (b.matchScore ?? 0) - (a.matchScore ?? 0);
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    });
  }, [projects, query, selected, sort]);

  function toggleCategory(cat: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <>
      <div className={d.headRow}>
        <div>
          <div className={d.crumb}>الرئيسية / المشاريع</div>
          <h1 className={d.h1}>المشاريع المفتوحة</h1>
        </div>
        <label className={styles.sortBtn}>
          <span className="sr-only">ترتيب النتائج</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>{SORT_LABELS[k]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className={d.layout}>
        <section className={styles.list} aria-live="polite" aria-label="نتائج المشاريع">
          {visible.length === 0 ? (
            <div className={styles.empty}>لا توجد مشاريع تطابق بحثك حاليًا.</div>
          ) : (
            visible.map((p) => <ProjectCard key={p.id} project={p} postedLabel={p.postedLabel} />)
          )}
        </section>

        <aside className={d.side}>
          <div className={d.panel}>
            <label htmlFor="project-search" className={d.label}>بحث</label>
            <input
              id="project-search"
              type="search"
              className={d.input}
              placeholder="ابحث عن مشروع…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className={d.aiBox}>
            <span className="ai-tag">
              AI <Icon name="sparkle" size={12} strokeWidth={1.5} />
            </span>
            <h4>مشاريع مرشّحة لك</h4>
            <p>نرتّب المشاريع حسب مهاراتك وتقييماتك السابقة.</p>
            <button
              type="button"
              className={`${d.btn} ${d.btnPri} ${d.btnFull}`}
              aria-pressed={sort === "match"}
              onClick={() => setSort((s) => (s === "match" ? "newest" : "match"))}
            >
              {sort === "match" ? "عرض الأحدث" : "اعرض المرشّحة لي"}
            </button>
          </div>

          <fieldset className={d.panel}>
            <legend className={d.label} style={{ marginBottom: 14 }}>التصنيف</legend>
            <div className={d.checkList}>
              {categories.map((c) => (
                <label key={c} className={d.checkItem}>
                  <input type="checkbox" checked={selected.has(c)} onChange={() => toggleCategory(c)} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
        </aside>
      </div>
    </>
  );
}
