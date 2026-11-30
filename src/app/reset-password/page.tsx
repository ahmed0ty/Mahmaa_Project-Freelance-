import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "كلمة مرور جديدة", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  return (
    <AuthShell
      brandTitle="كلمة مرور جديدة"
      brandAccent="وخلاص"
      brandText="اختار كلمة مرور قوية، وارجع لحسابك."
      showSecondCandidate={false}
    >
      <ResetForm token={value} />
    </AuthShell>
  );
}
