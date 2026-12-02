// import type { Metadata } from "next";
// import { DirectoryView } from "@/components/screens/DirectoryView";
// import { ScreenFrame } from "@/components/screens/ScreenFrame";
// import { getDirectory } from "@/lib/services-app";

// export const metadata: Metadata = { title: "دليل المستقلين" };

// export default async function FreelancersDirectoryPage() {
//   const freelancers = await getDirectory();

//   return (
//     <ScreenFrame activeIndex={2}>
//       <DirectoryView freelancers={freelancers} />
//     </ScreenFrame>
//   );
// }

import type { Metadata } from "next";
import { DirectoryView } from "@/components/screens/DirectoryView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import { getDirectory } from "@/lib/services-app";

export const metadata: Metadata = { title: "دليل المستقلين" };

// الصفحة متتعملش prerender وقت الـ build
export const dynamic = "force-dynamic";

export default async function FreelancersDirectoryPage() {
  let freelancers: Awaited<ReturnType<typeof getDirectory>> = [];
  try {
    freelancers = await getDirectory();
  } catch {
    // الباك مش متاح، نعرض قايمة فاضية بدل ما الصفحة تكسر
    freelancers = [];
  }

  return (
    <ScreenFrame activeIndex={2}>
      <DirectoryView freelancers={freelancers} />
    </ScreenFrame>
  );
}