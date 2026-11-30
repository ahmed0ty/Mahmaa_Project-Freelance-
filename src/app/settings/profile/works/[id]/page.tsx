import type { Metadata } from "next";
import { WorkDetail } from "@/components/screens/WorkDetail";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getProfileEdit } from "@/lib/services-app";

export const metadata: Metadata = { title: "تفاصيل العمل" };

export default async function WorkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfileEdit();
  const mock = profile.portfolio.find((p) => p.id === id);

  return (
    <ScreenFrame>
      <WorkDetail id={id} ownerName={profile.fullName} fallback={mock ? { title: mock.title, gradient: mock.gradient } : null} />
    </ScreenFrame>
  );
}
