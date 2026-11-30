import type { Metadata } from "next";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { WorkEditor } from "@/components/screens/WorkEditor";

export const metadata: Metadata = { title: "تعديل العمل" };

export default async function EditWorkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <ScreenFrame>
      <WorkEditor id={id} />
    </ScreenFrame>
  );
}
