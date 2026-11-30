import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      brandTitle="ابدأ مهمتك القادمة"
      brandAccent="بثقة"
      brandText="منصة عربية تختار لك أفضل المستقلين بالذكاء الاصطناعي، وتحمي دفعتك حتى تستلم عملك."
      showSecondCandidate={false}
    >
      <LoginForm nextPath={next} />
    </AuthShell>
  );
}
