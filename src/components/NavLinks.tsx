// "use client";

// import Link from "next/link";
// import type { UserRole } from "@/lib/types";
// import { useSession } from "@/lib/use-session";

// export type NavLink = { label: string; href: string; roles?: (UserRole | "guest")[] };

// /** روابط النافبار. الروابط اللي ليها roles بتتخفي لأي دور مش داخل عليه (مثلًا عروضي وأعمالي للمستقل بس) */
// export function NavLinks({ links, activeIndex, activeClass }: { links: NavLink[]; activeIndex?: number; activeClass?: string }) {
//   const { user, ready } = useSession();
//   const role = user?.role ?? "guest";
//   return (
//     <>
//       {links.map((l, i) => {
//         if (l.roles && (!ready || !l.roles.includes(role))) return null;
//         const on = i === activeIndex;
//         return (
//           <Link key={l.label} href={l.href} className={on ? activeClass : undefined} aria-current={on ? "page" : undefined}>
//             {l.label}
//           </Link>
//         );
//       })}
//     </>
//   );
// }



// ده اللي همسحه 

"use client";

import Link from "next/link";
import type { UserRole } from "@/lib/types";
import { useSession } from "@/lib/use-session";

export type NavLink = { label: string; href: string; roles?: (UserRole | "guest")[]; disabled?: boolean };

/** روابط النافبار. الروابط اللي ليها roles بتتخفي لأي دور مش داخل عليه. disabled = span باهت مش بيتدوس */
export function NavLinks({ links, activeIndex, activeClass }: { links: NavLink[]; activeIndex?: number; activeClass?: string }) {
  const { user, ready } = useSession();
  const role = user?.role ?? "guest";
  return (
    <>
      {links.map((l, i) => {
        if (l.roles && (!ready || !l.roles.includes(role))) return null;
        if (l.disabled) {
          return (
            <span key={l.label} aria-disabled="true" style={{ opacity: 0.45, cursor: "default", userSelect: "none" }}>
              {l.label}
            </span>
          );
        }
        const on = i === activeIndex;
        return (
          <Link key={l.label} href={l.href} className={on ? activeClass : undefined} aria-current={on ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
