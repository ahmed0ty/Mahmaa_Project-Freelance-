import type { Metadata } from "next";
import { NotificationsView } from "@/components/screens/NotificationsView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getNotifications } from "@/lib/services-app";

export const metadata: Metadata = { title: "مركز الإشعارات" };

export default async function NotificationsPage() {
  const items = await getNotifications();

  return (
    <ScreenFrame>
      <NotificationsView initial={items} />
    </ScreenFrame>
  );
}
