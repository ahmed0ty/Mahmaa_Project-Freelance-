import type { Metadata } from "next";
import { DirectoryView } from "@/components/screens/DirectoryView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getDirectory } from "@/lib/services-app";

export const metadata: Metadata = { title: "دليل المستقلين" };

export default async function FreelancersDirectoryPage() {
  const freelancers = await getDirectory();

  return (
    <ScreenFrame activeIndex={2}>
      <DirectoryView freelancers={freelancers} />
    </ScreenFrame>
  );
}
