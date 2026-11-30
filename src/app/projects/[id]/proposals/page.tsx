import type { Metadata } from "next";
import { ProposalsView } from "@/components/screens/ProposalsView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getProject } from "@/lib/services";

export const metadata: Metadata = { title: "إدارة العروض" };

export default async function ProposalsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(id);

  return (
    <ScreenFrame activeIndex={1} hideAddProject>
      <ProposalsView
        projectId={id}
        projectTitle={project?.title ?? "مشروع"}
        budgetLabel={project ? `$${project.budgetUSD.toLocaleString("en-US")}` : "—"}
        durationLabel={project ? `${project.durationDays} يومًا` : "—"}
        postedLabel="تم النشر"
        ownerId={project?.ownerId}
        projectStatus={project?.status}
      />
    </ScreenFrame>
  );
}
