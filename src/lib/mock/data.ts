// بيانات تجريبية مأخوذة من الديزاين (Figma). بتتستخدم لما NEXT_PUBLIC_USE_MOCKS=true
import type { Candidate, Freelancer, Project, Transaction, WalletSummary } from "@/lib/types";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const MOCK_CATEGORIES = [
  "أعمال وخدمات استشارية",
  "برمجة، تطوير المواقع والتطبيقات",
  "ذكاء اصطناعي وتعلّم الآلة",
  "هندسة وعمارة وتصميم داخلي",
  "تصميم وفيديو وصوتيات",
  "تسويق إلكتروني ومبيعات",
] as const;

export const MOCK_PROJECTS: Project[] = [
  {
    id: "saas-platform",
    title: "تطوير منصة SaaS متعددة المنشآت بصلاحيات متقدمة وإدارة مستندات",
    description:
      "نبحث عن مطوّر Full Stack لتنفيذ منصة ويب متكاملة من التحليل والتصميم إلى الاختبار والإطلاق، مع تسليم الكود المصدري والتوثيق.",
    category: "برمجة، تطوير المواقع والتطبيقات",
    budgetUSD: 5000,
    durationDays: 30,
    offersCount: 7,
    postedAt: minutesAgo(4),
    ownerName: "Ruba A.",
    skills: ["Flutter", "PostgreSQL", "NestJS", "Next.js"],
    matchScore: 94,
    status: "open",
    scope: [
      "تسجيل الدخول واستعادة الحساب بأنواع مختلفة من الحسابات",
      "بنية متعددة المنشآت (Multi-Tenant) مع عزل بيانات كل منشأة",
      "إدارة الأدوار والصلاحيات RBAC ولوحة تحكم Super Admin",
      "قوالب مستندات قابلة للتخصيص وتصديرها PDF بالعربية والإنجليزية",
    ],
  },
  {
    id: "research-trainer",
    title: "مدرّب لإعطاء دورات في البحث العلمي لطلبة البكالوريوس والماجستير",
    description:
      "أكاديمية ناشئة تبحث عن مدرّب لتقديم دورات تغطي كيفية البدء في البحث العلمي والتميّز في مشروع التخرج.",
    category: "أعمال وخدمات استشارية",
    budgetUSD: 300,
    durationDays: 14,
    offersCount: 0,
    postedAt: minutesAgo(4),
    ownerName: "Ayham A.",
    skills: ["بحث علمي", "تدريب"],
    matchScore: 94,
    status: "open",
  },
  {
    id: "food-delivery-brand",
    title: "تصميم هوية بصرية وواجهات تطبيق توصيل طعام باللغة العربية",
    description: "مطلوب مصمم لبناء هوية كاملة وواجهات تطبيق iOS وAndroid مع دليل استخدام للمطورين.",
    category: "تصميم وفيديو وصوتيات",
    budgetUSD: 1200,
    durationDays: 21,
    offersCount: 3,
    postedAt: minutesAgo(60),
    ownerName: "Mona K.",
    skills: ["هوية", "Figma", "UI/UX"],
    matchScore: 94,
    status: "open",
  },
];

export const MOCK_CANDIDATES: Candidate[] = [
  { id: "c1", name: "سارة المنصور", title: "مطوّرة Flutter", matchScore: 96 },
  { id: "c2", name: "كريم عادل", title: "مطوّر Node.js", matchScore: 92 },
  { id: "c3", name: "نور الهدى", title: "مصمّمة UI/UX", matchScore: 88 },
];

export const MOCK_FREELANCER: Freelancer = {
  id: "jamal-eid",
  name: "جمال عيد",
  initial: "ج",
  title: "مهندس بيانات",
  country: "مصر",
  verified: true,
  rating: 4.9,
  reviewsCount: 38,
  responseTime: "خلال ساعة",
  avgHourlyRateUSD: 18,
  onTimeDeliveryPercent: 98,
  completedProjects: 42,
  skills: ["Dashboards", "Python", "SQL", "Power BI"],
  portfolio: [
    { id: "p1", title: "أداء مركز اتصال", tag: "Analytics", gradient: "linear-gradient(153deg,#D6EBF6 0%,#B7D3E5 100%)" },
    { id: "p2", title: "مشروع صيدلية", tag: "Dashboard", gradient: "linear-gradient(153deg,#C5E2F1 0%,#9CC3DA 100%)" },
    { id: "p3", title: "تحليل مبيعات متجر إلكترونيات", tag: "Power BI", gradient: "linear-gradient(153deg,#E8F3F8 0%,#A5D5EE 100%)" },
    { id: "p4", title: "لوحة تحكم لأسطول المركبات", tag: "Power BI", gradient: "linear-gradient(153deg,#0B2B3F 0%,#16445F 100%)" },
  ],
};

export const MOCK_WALLET: WalletSummary = {
  totalUSD: 0,
  pendingUSD: 0,
  availableUSD: 0,
  withdrawableUSD: 0,
};

export const MOCK_TRANSACTIONS: Transaction[] = [];
