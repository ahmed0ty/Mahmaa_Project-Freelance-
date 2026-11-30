import type { Metadata } from "next";
import { ProfileTabs } from "@/components/screens/ProfileTabs";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import s from "@/components/screens/screens.module.css";
import { getProfileEdit } from "@/lib/services-app";

export const metadata: Metadata = { title: "الملف الشخصي" };

export default async function EditProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const profile = await getProfileEdit();

  return (
    <ScreenFrame>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>الملف الشخصي</h1>
          <div className={s.sub}>حدّث بيانات حسابك وإعداداتك الشخصية</div>
        </div>
      </div>
      <ProfileTabs profile={profile} initialTab={tab === "works" ? "works" : "profile"} />
    </ScreenFrame>
  );
}
