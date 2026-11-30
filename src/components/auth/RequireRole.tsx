"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSession } from "@/lib/use-session";
import { AuthNotice } from "./AuthNotice";

type Need = "owner" | "freelancer" | "any";

/** بيوري الـ children بس لو الحساب مسجّل ونوعه مناسب */
export function RequireRole({ need, children }: { need: Need; children: ReactNode }) {
  const pathname = usePathname();
  const { user, ready } = useSession();

  if (!ready) return null;
  if (!user) {
    return (
      <AuthNotice
        text="سجّل دخولك عشان تكمل."
        href={`/login?next=${encodeURIComponent(pathname)}`}
        cta="تسجيل الدخول"
        secondaryHref="/signup"
        secondaryLabel="حساب جديد"
      />
    );
  }
  if (need !== "any" && user.role !== need) {
    return (
      <AuthNotice
        text={need === "owner" ? "الصفحة دي لحسابات أصحاب المشاريع (العملاء). سجّل بحساب عميل عشان تستخدمها." : "الصفحة دي لحسابات المستقلين. سجّل بحساب مستقل عشان تستخدمها."}
        href="/projects"
        cta="تصفّح المشاريع"
      />
    );
  }
  return <>{children}</>;
}

const RULES: { test: (p: string) => boolean; need: Need }[] = [
  { test: (p) => p.startsWith("/dashboard/client") || /^\/projects\/[^/]+\/proposals/.test(p), need: "owner" },
  { test: (p) => p.startsWith("/dashboard/freelancer") || /^\/projects\/[^/]+\/delivery/.test(p), need: "freelancer" },
  { test: (p) => p.startsWith("/settings/profile/works"), need: "freelancer" },
  { test: (p) => ["/balance", "/messages", "/notifications", "/settings", "/projects/new"].some((x) => p === x || p.startsWith(`${x}/`)), need: "any" },
];

/** حماية الصفحات حسب الدور (لكل الصفحات اللي محتاجة تسجيل دخول) */
export function RouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const rule = RULES.find((r) => r.test(pathname));
  if (!rule) return <>{children}</>;
  return <RequireRole need={rule.need}>{children}</RequireRole>;
}
