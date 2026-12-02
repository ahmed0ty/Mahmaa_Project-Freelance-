import Link from "next/link";
import { AvatarMenu } from "./AvatarMenu";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, type NavLink } from "./NavLinks";
import { RoleOnly } from "./RoleOnly";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import styles from "./Navbar.module.css";

/**
 * ثلاث صيغ من النافبار موجودة في الديزاين:
 * - public:    الصفحة الرئيسية وتفاصيل المشروع (دخول / حساب جديد)
 * - dashboard: المشاريع، أضف مشروع، رصيد الحساب (أيقونات الإشعارات والرسائل والبحث)
 * - profile:   ملف المستقل (أيقونة الإشعارات + زر أضف مشروعك)
 * على الشاشات الصغيرة الروابط بتتحول لقايمة همبرجر (MobileMenu).
 */
type Props =
  | { variant: "public"; links: NavLink[]; activeIndex?: number }
  | { variant: "dashboard"; links: NavLink[]; activeIndex?: number }
  | { variant: "profile"; links: NavLink[]; activeIndex?: number; hideAddProject?: boolean };

export function Navbar(props: Props) {
  const { variant, links, activeIndex } = props;
  const hideAddProject = props.variant === "profile" && props.hideAddProject === true;

  if (variant === "public") {
    return (
      <header className={styles.navPublic}>
        <div className={styles.logoSlot}>
          <Logo />
        </div>
        <nav className={styles.publicLinks} aria-label="القائمة الرئيسية">
          <NavLinks links={links} activeIndex={activeIndex} activeClass={styles.on} />
        </nav>
        <div className={styles.acts}>
          <AvatarMenu />
          <MobileMenu links={links} activeIndex={activeIndex} />
        </div>
      </header>
    );
  }

  return (
    <header className={styles.navGrid}>
      <div className={styles.start}>
        <Logo />
      </div>
      <nav className={styles.center} aria-label="القائمة الرئيسية">
        <NavLinks links={links} activeIndex={activeIndex} activeClass={styles.on} />
      </nav>
      <div className={styles.end}>
        <AvatarMenu />
        {variant === "dashboard" ? (
          <>
            <Link href="/notifications" className={styles.iconBtn} aria-label="الإشعارات"><Icon name="bell" size={18} /></Link>
            <Link href="/messages" className={styles.iconBtn} aria-label="الرسائل"><Icon name="mail" size={18} /></Link>
            <Link href="/projects" className={styles.iconBtn} aria-label="بحث"><Icon name="search" size={18} /></Link>
          </>
        ) : (
          <>
            <Link href="/notifications" className={styles.iconBtn} aria-label="الإشعارات"><Icon name="bell" size={18} /></Link>
            {hideAddProject ? null : (
              <RoleOnly roles={["guest", "freelancer"]}>
                {/* <Link href="/projects/new" className={styles.primaryBtn}>
                  <Icon name="plus" size={15} style={{ color: "#0B2B3F" }} />
                  أضف مشروعك
                </Link> */}
                                <span className={styles.primaryBtn} aria-disabled="true" style={{ opacity: 0.45, cursor: "default" }}>
                  <Icon name="plus" size={15} style={{ color: "#0B2B3F" }} />
                  أضف مشروعك
                </span>
              </RoleOnly>
            )}
          </>
        )}
        <MobileMenu links={links} activeIndex={activeIndex} />
      </div>
    </header>
  );
}