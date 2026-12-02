// "use client";

// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";
// import { logout } from "@/lib/services";
// import { useSession } from "@/lib/use-session";
// import styles from "./Navbar.module.css";

// const FREELANCER_ITEMS = [
//   { label: "لوحة المستقل", href: "/dashboard/freelancer" },
//   { label: "عروضي", href: "/projects?view=offers" },
//   { label: "أعمالي", href: "/projects?view=work" },
//   { label: "الملف الشخصي", href: "/settings/profile" },
//   { label: "الإعدادات", href: "/settings" },
// ];

// const OWNER_ITEMS = [
//   { label: "لوحة العميل", href: "/dashboard/client" },
//   { label: "أضف مشروع", href: "/projects/new" },
//   { label: "عروضي", href: "/projects?view=offers" },
//   { label: "الإعدادات", href: "/settings" },
// ];

// /** الحساب في الشريط العلوي: لو مسجّل دخول قايمة حسب نوع حسابه، ولو لأ دخول/حساب جديد */
// export function AvatarMenu() {
//   const { user, ready } = useSession();
//   const router = useRouter();
//   const [open, setOpen] = useState(false);
//   const wrapRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!open) return;
//     function onDown(e: MouseEvent) {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
//     }
//     function onKey(e: KeyboardEvent) {
//       if (e.key === "Escape") setOpen(false);
//     }
//     document.addEventListener("mousedown", onDown);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("mousedown", onDown);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [open]);

//   if (!ready) return <span className={styles.avatar} aria-hidden="true" />;

//   if (!user) {
//     return (
//       <div className={styles.guestActs}>
//         <Link href="/login" className="btn-outline">دخول</Link>
//         <Link href="/signup" className="btn-dark">حساب جديد</Link>
//       </div>
//     );
//   }

//   const items = user.role === "owner" ? OWNER_ITEMS : FREELANCER_ITEMS;

//   async function onLogout() {
//     await logout();
//     setOpen(false);
//     router.push("/");
//     router.refresh();
//   }

//   return (
//     <div className={styles.menuWrap} ref={wrapRef}>
//       <button
//         type="button"
//         className={styles.avatar}
//         aria-label="قايمة الحساب"
//         aria-haspopup="menu"
//         aria-expanded={open}
//         onClick={() => setOpen((v) => !v)}
//       >
//         {user.firstName.charAt(0)}
//       </button>
//       {open ? (
//         <div className={styles.menu} role="menu">
//           <div className={styles.menuHead}>
//             <b>{user.firstName} {user.lastName}</b>
//             <span>{user.role === "owner" ? "صاحب مشروع" : "مستقل"}</span>
//           </div>
//           {items.map((item) => (
//             <Link key={item.href} href={item.href} role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
//               {item.label}
//             </Link>
//           ))}
//           <button type="button" role="menuitem" className={styles.menuItem} onClick={() => void onLogout()}>
//             تسجيل الخروج
//           </button>
//         </div>
//       ) : null}
//     </div>
//   );
// }



// ده اللي همسحه 

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/lib/services";
import { useSession } from "@/lib/use-session";
import styles from "./Navbar.module.css";

type Item = { label: string; href: string; disabled?: boolean };

const FREELANCER_ITEMS: Item[] = [
  { label: "لوحة المستقل", href: "/dashboard/freelancer" },
  { label: "عروضي", href: "/projects?view=offers", disabled: true },
  { label: "أعمالي", href: "/projects?view=work", disabled: true },
  { label: "الملف الشخصي", href: "/settings/profile" },
  { label: "الإعدادات", href: "/settings" },
];

const OWNER_ITEMS: Item[] = [
  { label: "لوحة العميل", href: "/dashboard/client" },
  { label: "أضف مشروع", href: "/projects/new", disabled: true },
  { label: "عروضي", href: "/projects?view=offers", disabled: true },
  { label: "الإعدادات", href: "/settings" },
];

/** الحساب في الشريط العلوي: لو مسجّل دخول قايمة حسب نوع حسابه، ولو لأ دخول/حساب جديد */
export function AvatarMenu() {
  const { user, ready } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!ready) return <span className={styles.avatar} aria-hidden="true" />;

  if (!user) {
    return (
      <div className={styles.guestActs}>
        <Link href="/login" className="btn-outline">دخول</Link>
        <Link href="/signup" className="btn-dark">حساب جديد</Link>
      </div>
    );
  }

  const items = user.role === "owner" ? OWNER_ITEMS : FREELANCER_ITEMS;

  async function onLogout() {
    await logout();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className={styles.menuWrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.avatar}
        aria-label="قايمة الحساب"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {user.firstName.charAt(0)}
      </button>
      {open ? (
        <div className={styles.menu} role="menu">
          <div className={styles.menuHead}>
            <b>{user.firstName} {user.lastName}</b>
            <span>{user.role === "owner" ? "صاحب مشروع" : "مستقل"}</span>
          </div>
          {items.map((item) =>
            item.disabled ? (
              <span key={item.label} role="menuitem" aria-disabled="true" className={styles.menuItem} style={{ opacity: 0.45, cursor: "default" }}>
                {item.label}
              </span>
            ) : (
              <Link key={item.href} href={item.href} role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ),
          )}
          <button type="button" role="menuitem" className={styles.menuItem} onClick={() => void onLogout()}>
            تسجيل الخروج
          </button>
        </div>
      ) : null}
    </div>
  );
}
