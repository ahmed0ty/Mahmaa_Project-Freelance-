import Link from "next/link";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Logo />
      <nav className={styles.links} aria-label="روابط الفوتر">
        <Link href="/terms">الشروط</Link>
        <Link href="/privacy">الخصوصية</Link>
        <Link href="/help">المساعدة</Link>
      </nav>
      <div>© 2026 مهمة · جميع الحقوق محفوظة</div>
    </footer>
  );
}
