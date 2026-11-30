import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { APP_LINKS } from "@/lib/nav";
import s from "./screens.module.css";

/** الهيكل المشترك للشاشات الإضافية: نافبار (صيغة profile) + محتوى الصفحة */
export function ScreenFrame({ activeIndex = 0, hideAddProject = false, children }: { activeIndex?: number; hideAddProject?: boolean; children: ReactNode }) {
  return (
    <div className={s.page}>
      <Navbar variant="profile" links={APP_LINKS} activeIndex={activeIndex} hideAddProject={hideAddProject} />
      <main className={s.pg}>{children}</main>
    </div>
  );
}
