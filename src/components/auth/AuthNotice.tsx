import Link from "next/link";
import styles from "./auth-notice.module.css";

/** رسالة بسيطة بزراير لما الصفحة مش متاحة للحساب الحالي */
export function AuthNotice({
  text,
  href,
  cta,
  secondaryHref,
  secondaryLabel,
}: {
  text: string;
  href: string;
  cta: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <div className={styles.box} role="status">
      <p>{text}</p>
      <div className={styles.actions}>
        <Link href={href} className="btn-dark">{cta}</Link>
        {secondaryHref && secondaryLabel ? <Link href={secondaryHref} className="btn-outline">{secondaryLabel}</Link> : null}
      </div>
    </div>
  );
}
