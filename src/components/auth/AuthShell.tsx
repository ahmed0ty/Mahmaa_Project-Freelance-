import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import styles from "./auth.module.css";

// الإطار المشترك لصفحتي التسجيل والدخول (الفورم يسار + لوحة البراند يمين)
export function AuthShell({
  children,
  brandTitle,
  brandAccent,
  brandText,
  showSecondCandidate = true,
}: {
  children: React.ReactNode;
  brandTitle: string;
  brandAccent: string;
  brandText: string;
  showSecondCandidate?: boolean;
}) {
  return (
    <main className={styles.auth}>
      <section className={styles.formPanel}>{children}</section>

      <aside className={styles.brand} aria-hidden="true">
        <div className={styles.e1} />
        <div className={styles.e2} />

        <div className={styles.brandLogo}>
          <Logo light />
        </div>

        <h2>
          {brandTitle} <span>{brandAccent}</span>
        </h2>
        <p>{brandText}</p>

        <div className={styles.aiCard}>
          <div className={styles.aiHdr}>
            <b>أفضل المتقدمين لمهمتك</b>
            <span className="ai-tag">
              AI <Icon name="sparkle" size={12} strokeWidth={1.5} />
            </span>
          </div>
          <CandidateRow name="سارة المنصور" role="مطوّرة Flutter" initial="س" match={96} />
          {showSecondCandidate && <CandidateRow name="كريم عادل" role="مطوّر Node.js" initial="ك" match={92} bg="#E3D9F2" />}
        </div>
      </aside>
    </main>
  );
}

function CandidateRow({ name, role, initial, match, bg }: { name: string; role: string; initial: string; match: number; bg?: string }) {
  return (
    <div className={styles.cand}>
      <div className={styles.candWho}>
        <div className={styles.av} style={{ background: bg ?? "var(--mint)" }}>{initial}</div>
        <div>
          <b>{name}</b>
          <span>{role}</span>
        </div>
      </div>
      <span className={styles.match}>{match}%</span>
    </div>
  );
}
