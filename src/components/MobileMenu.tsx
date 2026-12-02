// "use client";

// import Link from "next/link";
// import { useEffect, useRef, useState } from "react";
// import { Icon } from "./Icon";
// import type { NavLink } from "./NavLinks";
// import { useSession } from "@/lib/use-session";
// import styles from "./Navbar.module.css";

// /** زر همبرجر + قايمة منسدلة بروابط النافبار. بيظهر على الموبايل والتابلت بس (CSS) */
// export function MobileMenu({ links, activeIndex }: { links: NavLink[]; activeIndex?: number }) {
//   const [open, setOpen] = useState(false);
//   const wrapRef = useRef<HTMLDivElement>(null);
//   const { user, ready } = useSession();
//   const role = user?.role ?? "guest";

//   useEffect(() => {
//     if (!open) return;
//     function onDown(e: MouseEvent | TouchEvent) {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
//     }
//     function onKey(e: KeyboardEvent) {
//       if (e.key === "Escape") setOpen(false);
//     }
//     document.addEventListener("mousedown", onDown);
//     document.addEventListener("touchstart", onDown);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("mousedown", onDown);
//       document.removeEventListener("touchstart", onDown);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [open]);

//   const visible = links
//     .map((l, i) => ({ l, i }))
//     .filter(({ l }) => !l.roles || (ready && l.roles.includes(role)));

//   return (
//     <div className={styles.mobileWrap} ref={wrapRef}>
//       <button
//         type="button"
//         className={styles.iconBtn}
//         aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
//         aria-expanded={open}
//         aria-controls="mobile-nav"
//         onClick={() => setOpen((v) => !v)}
//       >
//         <Icon name={open ? "x" : "menu"} size={20} />
//       </button>
//       {open ? (
//         <nav id="mobile-nav" className={styles.mobilePanel} aria-label="القائمة الرئيسية">
//           {visible.map(({ l, i }) => (
//             <Link
//               key={l.label}
//               href={l.href}
//               className={i === activeIndex ? `${styles.mobileLink} ${styles.mobileLinkOn}` : styles.mobileLink}
//               aria-current={i === activeIndex ? "page" : undefined}
//               onClick={() => setOpen(false)}
//             >
//               {l.label}
//             </Link>
//           ))}
//         </nav>
//       ) : null}
//     </div>
//   );
// }


// ده اللي همسحه 

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { NavLink } from "./NavLinks";
import { useSession } from "@/lib/use-session";
import styles from "./Navbar.module.css";

/** زر همبرجر + قايمة منسدلة بروابط النافبار. بيظهر على الموبايل والتابلت بس (CSS) */
export function MobileMenu({ links, activeIndex }: { links: NavLink[]; activeIndex?: number }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { user, ready } = useSession();
  const role = user?.role ?? "guest";

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const visible = links
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => !l.roles || (ready && l.roles.includes(role)));

  return (
    <div className={styles.mobileWrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.iconBtn}
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? "x" : "menu"} size={20} />
      </button>
      {open ? (
        <nav id="mobile-nav" className={styles.mobilePanel} aria-label="القائمة الرئيسية">
          {visible.map(({ l, i }) =>
            l.disabled ? (
              <span key={l.label} className={styles.mobileLink} aria-disabled="true" style={{ opacity: 0.45, cursor: "default" }}>
                {l.label}
              </span>
            ) : (
              <Link
                key={l.label}
                href={l.href}
                className={i === activeIndex ? `${styles.mobileLink} ${styles.mobileLinkOn}` : styles.mobileLink}
                aria-current={i === activeIndex ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>
      ) : null}
    </div>
  );
}