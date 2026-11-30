import type { Metadata } from "next";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { SettingsForm } from "@/components/screens/SettingsForm";
import s from "@/components/screens/screens.module.css";
import { getSettings } from "@/lib/services-app";

export const metadata: Metadata = { title: "الإعدادات والأمان" };

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <ScreenFrame>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>الإعدادات والأمان</h1>
          <div className={s.sub}>تحكم في بيانات حسابك وخصوصيتك</div>
        </div>
      </div>
      <SettingsForm initial={settings} />
    </ScreenFrame>
  );
}
