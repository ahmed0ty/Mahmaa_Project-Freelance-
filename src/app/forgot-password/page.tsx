import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata: Metadata = { title: "استعادة كلمة المرور" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      brandTitle="مش فاكر الباسورد؟"
      brandAccent="ولا يهمك"
      brandText="اكتب بريدك وهنساعدك ترجع لحسابك في دقيقة."
      showSecondCandidate={false}
    >
      <ForgotForm />
    </AuthShell>
  );
}
