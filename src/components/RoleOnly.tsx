"use client";

import type { ReactNode } from "react";
import { useSession } from "@/lib/use-session";
import type { UserRole } from "@/lib/types";

/**
 * بيعرض اللي جواه بس للأدوار المسموحة. guest = مش مسجّل دخول.
 * مش بيعرض حاجة قبل ما الجلسة تتحمّل، عشان صاحب المشروع ميشوفش حاجة للمستقل ولو للحظة.
 */
export function RoleOnly({ roles, children }: { roles: (UserRole | "guest")[]; children: ReactNode }) {
  const { user, ready } = useSession();
  if (!ready) return null;
  const role = user?.role ?? "guest";
  return roles.includes(role) ? <>{children}</> : null;
}
