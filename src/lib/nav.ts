// // روابط النافبار لصفحات الـ dashboard (المشاريع / أضف مشروع / رصيد الحساب)
// // roles: الرابط بيظهر للأدوار دي بس. "عروضي" للعميل (مشاريعه) والمستقل (عروضه)، و"أعمالي" للمستقل بس
// export const DASHBOARD_LINKS: { label: string; href: string; roles?: ("owner" | "freelancer" | "guest")[] }[] = [
//   { label: "تصفّح المشاريع", href: "/projects" },
//   { label: "أضف مشروع", href: "/projects/new" },
//   { label: "عروضي", href: "/projects?view=offers", roles: ["owner", "freelancer"] },
//   { label: "أعمالي", href: "/projects?view=work", roles: ["freelancer"] },
// ];

// // روابط النافبار (الصيغة profile) للشاشات الإضافية
// export const APP_LINKS: { label: string; href: string }[] = [
//   { label: "الرئيسية", href: "/" },
//   { label: "المشاريع", href: "/projects" },
//   { label: "المستقلون", href: "/freelancers" },
//   { label: "كيف تعمل", href: "/#how" },
// ];




// ده اللي همسحه 

// روابط النافبار لصفحات الـ dashboard (المشاريع / أضف مشروع / رصيد الحساب)
// roles: الرابط بيظهر للأدوار دي بس. disabled: true = بيظهر باهت ومش بيتدوس (لرجوعه شيل السطر disabled)
export const DASHBOARD_LINKS: { label: string; href: string; roles?: ("owner" | "freelancer" | "guest")[]; disabled?: boolean }[] = [
  { label: "تصفّح المشاريع", href: "/projects" },
  { label: "أضف مشروع", href: "/projects/new", disabled: true },
  { label: "عروضي", href: "/projects?view=offers", roles: ["owner", "freelancer"], disabled: true },
  { label: "أعمالي", href: "/projects?view=work", roles: ["freelancer"], disabled: true },
];

// روابط النافبار (الصيغة profile) للشاشات الإضافية
export const APP_LINKS: { label: string; href: string }[] = [
  { label: "الرئيسية", href: "/" },
  { label: "المشاريع", href: "/projects" },
  { label: "المستقلون", href: "/freelancers" },
  { label: "كيف تعمل", href: "/#how" },
];