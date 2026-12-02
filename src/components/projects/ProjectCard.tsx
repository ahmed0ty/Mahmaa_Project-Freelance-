// import Link from "next/link";
import { Icon } from "@/components/Icon";
import { RoleOnly } from "@/components/RoleOnly";
import { daysAr, formatUSD } from "@/lib/format";
import type { Project } from "@/lib/types";
import d from "@/components/dashboard.module.css";
import styles from "./projects.module.css";

/** بطاقة المشروع - Server Component (بيتعرض على السيرفر بدون JS) */
export function ProjectCard({ project, postedLabel }: { project: Project; postedLabel: string }) {
  return (
    <article className={styles.proj}>
      <div className={styles.projHead}>
        <h3>{project.title}</h3>
        <RoleOnly roles={["guest", "freelancer"]}>
          {/* <Link href={`/projects/${project.id}`} className={d.btnDark} style={{ padding: "10px 18px" }}>
            <Icon name="plus" size={16} style={{ color: "#fff" }} />
            أضف عرضك
          </Link> */}
              <span className={d.btnDark} style={{ padding: "10px 18px", cursor: "default" }} aria-disabled="true">
            <Icon name="plus" size={16} style={{ color: "#fff" }} />
            أضف عرضك
          </span>
        </RoleOnly>
      </div>

      <div className={styles.metaRow}>
        <span className={d.chip}>
          <Icon name="clock" size={13} style={{ color: "var(--ink2)" }} />
          {daysAr(project.durationDays)}
        </span>
        <span className={`${d.chip} ${d.chipM}`}>{formatUSD(project.budgetUSD, { whole: true })}</span>
        <span>{project.offersCount > 0 ? `${project.offersCount} عروض` : "لا عروض بعد"}</span>
        <span>{postedLabel}</span>
        <span>{project.ownerName}</span>
      </div>

      <p>{project.description}</p>

      <div className={styles.tags}>
        {project.matchScore !== undefined && (
          <span className={`${d.chip} ${d.chipL}`}>
            <Icon name="sparkle" size={13} style={{ color: "var(--ink2)" }} />
            تطابق {project.matchScore}% معك
          </span>
        )}
        {project.skills.map((s) => (
          <span key={s} className={d.chip}>{s}</span>
        ))}
      </div>
    </article>
  );
}
