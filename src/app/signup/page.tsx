import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "إنشاء حساب" };

export default function SignupPage() {
  return (
    <AuthShell
      brandTitle="ابدأ مهمتك القادمة"
      brandAccent="بثقة"
      brandText="منصة عربية تختار لك أفضل المستقلين بالذكاء الاصطناعي، وتحمي دفعتك حتى تستلم عملك."
    >
      <SignupForm />
    </AuthShell>
  );
}
