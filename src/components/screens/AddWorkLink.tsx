"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSession } from "@/lib/use-session";

/** زرار "أضف عمل" بيظهر بس لصاحب الملف نفسه لو مستقل - مش لأي حد بيتصفح الملف */
export function AddWorkLink({ freelancerId, className, children }: { freelancerId: string; className?: string; children: ReactNode }) {
  const { user, ready } = useSession();
  if (!ready || !user || user.role !== "freelancer" || user.id !== freelancerId) return null;
  return (
    <Link href="/settings/profile/works/new" className={className}>
      {children}
    </Link>
  );
}
