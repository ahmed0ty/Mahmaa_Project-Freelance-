"use client";

import type { ComponentProps } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { useSession } from "@/lib/use-session";
import { MyListings } from "./MyListings";
import { OwnerProjects } from "./OwnerProjects";
import { ProjectsBrowser } from "./ProjectsBrowser";

type BrowserProps = ComponentProps<typeof ProjectsBrowser>;

/**
 * المشاريع للعميل بتتعرض كاملة، و"عروضي" / "أعمالي" للمستقل بس.
 * صاحب المشروع مش بيشوف الشاشتين دول خالص.
 */
export function ProjectsMain({ view, ...browser }: BrowserProps & { view?: string }) {
  const { user, ready } = useSession();
  if (view === "offers" && ready && user?.role === "owner") return <OwnerProjects />;
  const mine = view === "offers" || view === "work";
  if (!mine || (ready && user?.role === "owner")) return <ProjectsBrowser {...browser} />;
  if (!ready) return null;
  return (
    <RequireRole need="freelancer">
      <MyListings view={view === "offers" ? "offers" : "work"} />
    </RequireRole>
  );
}
