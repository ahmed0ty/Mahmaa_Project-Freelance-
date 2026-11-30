import type { Metadata } from "next";
import { DeliveryView } from "@/components/screens/DeliveryView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getProject } from "@/lib/services";
import { getDelivery } from "@/lib/services-app";

export const metadata: Metadata = { title: "تسليم المشروع والتقييم" };

export default async function DeliveryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, info] = await Promise.all([getProject(id), getDelivery(id)]);

  return (
    <ScreenFrame activeIndex={1}>
      <DeliveryView info={{ ...info, projectId: id, projectTitle: project?.title ?? info.projectTitle }} />
    </ScreenFrame>
  );
}
