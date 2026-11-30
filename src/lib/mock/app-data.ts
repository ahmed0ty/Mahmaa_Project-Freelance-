import type { Freelancer, Portfolio } from "@/lib/types";
import { MOCK_FREELANCER } from "@/lib/mock/data";
// بيانات الديزاين للشاشات الإضافية (تجريبية)
import type {
  AppNotification,
  ChatMessage,
  ChatThread,
  ClientDashboard,
  DeliveryInfo,
  DirectoryFreelancer,
  FreelancerDashboard,
  ProfileEditData,
  Proposal,
  SettingsData,
} from "@/lib/app-types";

export const MOCK_PROPOSALS: Proposal[] = [
  { id: "o1", freelancerId: "ahmed-mohamed", name: "أحمد محمد", initial: "أ", avatarBg: "#C5E2F1", rating: 4.9, priceUSD: 650, deliveryDays: 14, matchScore: 96, status: "new", note: "سعره ضمن الميزانية ولديه 6 متاجر مشابهة." },
  { id: "o2", freelancerId: "sara-ali", name: "سارة علي", initial: "س", avatarBg: "#E3D9F2", rating: 5.0, priceUSD: 580, deliveryDays: 14, matchScore: 92, status: "new", note: "أعلى تقييم وأسرع تسليم بين العروض." },
  { id: "o3", freelancerId: "mahmoud-hassan", name: "محمود حسن", initial: "م", avatarBg: "#D6EBF6", rating: 4.8, priceUSD: 700, deliveryDays: 14, matchScore: 85, status: "reviewing", note: "خبرة جيدة لكن السعر قريب من الحد الأعلى." },
];

export const MOCK_FREELANCER_DASHBOARD: FreelancerDashboard = {
  stats: {
    activeProjects: 3,
    activeProjectsNew: 1,
    offersSent: 12,
    offersUnderReview: 4,
    availableUSD: 1250,
    withdrawableUSD: 1250,
    rating: 4.9,
    ratingCount: 38,
  },
  activeProjects: [
    { id: "store-design", title: "تصميم متجر إلكتروني", client: "متجر العطور", progress: 72, deadline: "12 ديسمبر" },
    { id: "dashboard-dev", title: "تطوير لوحة تحكم", client: "شركة النخبة", progress: 45, deadline: "20 ديسمبر" },
    { id: "booking-app", title: "تطبيق حجوزات", client: "عيادات الأمل", progress: 88, deadline: "2 ديسمبر" },
  ],
  recentOffers: [
    { id: "r1", projectId: "saas-platform", amountUSD: 900, title: "تطوير موقع شركة", ageLabel: "منذ يومين", status: "pending" },
    { id: "r2", projectId: "food-delivery-brand", amountUSD: 600, title: "تصميم تطبيق", ageLabel: "منذ 5 أيام", status: "accepted" },
    { id: "r3", projectId: "research-trainer", amountUSD: 350, title: "هوية بصرية لمطعم", ageLabel: "منذ أسبوع", status: "pending" },
  ],
};

export const MOCK_CLIENT_DASHBOARD: ClientDashboard = {
  stats: {
    totalSpentUSD: 3400,
    completedProjects: 9,
    satisfactionPercent: 100,
    offersReceived: 18,
    newOffers: 6,
    activeProjects: 4,
    offersAwaitingYou: 2,
  },
  projects: [
    { id: "store-project", title: "تطوير متجر إلكتروني", offersCount: 12, status: "active" },
    { id: "brand-identity", title: "تصميم هوية بصرية", offersCount: 5, status: "active" },
    { id: "delivery-app", title: "تطبيق توصيل", offersCount: 1, status: "open" },
  ],
  latestOffers: [
    { id: "lo1", name: "أحمد محمد", initial: "أ", avatarBg: "#C5E2F1", amountUSD: 450, matchScore: 96, rating: 4.9 },
    { id: "lo2", name: "سارة علي", initial: "س", avatarBg: "#E3D9F2", amountUSD: 520, matchScore: 92, rating: 5.0 },
  ],
};

export const MOCK_THREADS: ChatThread[] = [
  { id: "t1", name: "أحمد محمد", initial: "أ", avatarBg: "#C5E2F1", lastMessage: "شكرًا، سأراجع الملفات وأرسل ملاحظاتي.", time: "الآن", unread: 2, online: true, project: "تصميم واجهة تطبيق" },
  { id: "t2", name: "سارة علي", initial: "س", avatarBg: "#E3D9F2", lastMessage: "تمام، هبعتلك النسخة النهائية بكرة.", time: "10:42", unread: 0, online: false },
  { id: "t3", name: "محمود حسن", initial: "م", avatarBg: "#D6EBF6", lastMessage: "هل ممكن نعدّل الميزانية قليلًا؟", time: "أمس", unread: 1, online: false },
  { id: "t4", name: "فريق التصميم", initial: "ف", avatarBg: "#F6D9CF", lastMessage: "تم رفع ملفات الهوية البصرية.", time: "الأحد", unread: 0, online: false },
];

export const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
  t1: [
    { id: "m1", from: "them", text: "مرحبًا، أرفقت النسخة الأولى للمشروع.", attachment: { name: "app-design-v1.fig", size: "4.2MB" }, time: "09:15" },
    { id: "m2", from: "me", text: "شكرًا، سأراجع الملفات وأرسل ملاحظاتي.", time: "09:20" },
  ],
  t2: [{ id: "m3", from: "them", text: "تمام، هبعتلك النسخة النهائية بكرة.", time: "10:42" }],
  t3: [{ id: "m4", from: "them", text: "هل ممكن نعدّل الميزانية قليلًا؟", time: "أمس" }],
  t4: [{ id: "m5", from: "them", text: "تم رفع ملفات الهوية البصرية.", time: "الأحد" }],
};

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: "n1", kind: "offer", title: "عرض جديد على مشروعك", text: "قدّم أحمد محمد عرضًا على مشروع تطوير المتجر.", ageLabel: "منذ 5 دقائق", unread: true },
  { id: "n2", kind: "accepted", title: "تم قبول عرضك", text: "وافق العميل على عرضك وبدأ المشروع.", ageLabel: "منذ ساعة", unread: true },
  { id: "n3", kind: "message", title: "رسالة جديدة", text: "لديك رسالة جديدة بخصوص المشروع.", ageLabel: "منذ 3 ساعات", unread: false },
  { id: "n4", kind: "delivered", title: "تم تسليم المشروع", text: "تم رفع الملفات النهائية للمراجعة.", ageLabel: "أمس", unread: false },
];

export const MOCK_PROFILE_EDIT: ProfileEditData = {
  fullName: "أحمد محمد",
  title: "مصمم UI/UX",
  bio: "مصمم واجهات وتجربة مستخدم بخبرة 5 سنوات في تصميم التطبيقات والمواقع.",
  skills: ["تصميم Figma", "UI/UX", "تصميم المواقع", "Prototyping"],
  portfolio: [
    { id: "w1", title: "عمل 1", gradient: "linear-gradient(135deg,#A5D5EE,#E8F3F8)" },
    { id: "w2", title: "عمل 2", gradient: "linear-gradient(135deg,#0B2B3F,#3F7A9C)" },
    { id: "w3", title: "عمل 3", gradient: "linear-gradient(135deg,#C5E2F1,#E3D9F2)" },
  ],
};

export const MOCK_DELIVERY: DeliveryInfo = {
  projectId: "ui-app",
  projectTitle: "تصميم واجهة تطبيق",
  deadlineLabel: "25 نوفمبر",
  status: "in_review",
  milestones: [
    { label: "بدء المشروع", state: "done" },
    { label: "قيد التنفيذ", state: "done" },
    { label: "التسليم", state: "done" },
    { label: "مراجعة العميل", state: "current" },
    { label: "الإغلاق والتقييم", state: "todo" },
  ],
  review: {
    quality: 5,
    communication: 5,
    onTime: 4,
    comment: "عمل احترافي وتواصل ممتاز، سلّم قبل الموعد.",
    author: "عميل سابق",
  },
};

export const MOCK_DIRECTORY: DirectoryFreelancer[] = [
  { id: "jamal-eid", name: "جمال عيد", initial: "ج", avatarBg: "#D6EBF6", title: "مهندس بيانات", rating: 4.9, skills: ["Dashboards", "Python", "SQL", "Power BI"], hourlyRateUSD: 18 },
  { id: "mahmoud-hassan", name: "محمود حسن", initial: "م", avatarBg: "#D6EBF6", title: "متخصص تسويق رقمي", rating: 4.8, skills: ["SEO", "إعلانات", "محتوى"], hourlyRateUSD: 20 },
  { id: "ahmed-mohamed", name: "أحمد محمد", initial: "أ", avatarBg: "#C5E2F1", title: "مطور مواقع", rating: 4.9, skills: ["React", "Node.js", "MongoDB"], hourlyRateUSD: 25 },
  { id: "sara-ali", name: "سارة علي", initial: "س", avatarBg: "#E3D9F2", title: "مصممة UI/UX", rating: 5.0, skills: ["Figma", "هوية", "Prototyping"], hourlyRateUSD: 30 },
  { id: "karim-adel", name: "كريم عادل", initial: "ك", avatarBg: "#F6D9CF", title: "مطور Flutter", rating: 4.9, skills: ["Flutter", "Firebase", "Dart"], hourlyRateUSD: 28 },
  { id: "laila-hassan", name: "ليلى حسن", initial: "ل", avatarBg: "#C5E2F1", title: "كاتبة ومترجمة", rating: 4.7, skills: ["ترجمة", "كتابة", "تدقيق"], hourlyRateUSD: 15 },
  { id: "nour-elhoda", name: "نور الهدى", initial: "ن", avatarBg: "#E3D9F2", title: "محللة بيانات", rating: 4.8, skills: ["Power BI", "SQL", "Python"], hourlyRateUSD: 26 },
];

export const MOCK_SETTINGS: SettingsData = {
  email: "ahmed@example.com",
  phone: "+20 100 000 0000",
  language: "ar",
  twoFactorEnabled: true,
  notifyOffers: true,
  notifyMessages: true,
  showInDirectory: false,
  sessions: [
    { id: "s1", device: "Chrome · Windows", location: "القاهرة", current: true, lastActive: "الجهاز الحالي" },
    { id: "s2", device: "iPhone 15", location: "القاهرة", current: false, lastActive: "منذ يومين" },
  ],
};

// ملفات المستقلين الكاملة (تجريبية): كل مستقل ببياناته ومعرض أعماله الخاص
const pf = (id: string, title: string, tag: string, from: string, to: string): Portfolio => ({
  id,
  title,
  tag,
  gradient: `linear-gradient(153deg,${from} 0%,${to} 100%)`,
});

export const MOCK_FREELANCER_PROFILES: Record<string, Freelancer> = {
  "jamal-eid": MOCK_FREELANCER,
  "mahmoud-hassan": {
    id: "mahmoud-hassan", name: "محمود حسن", initial: "م", title: "متخصص تسويق رقمي", country: "مصر", verified: true,
    rating: 4.8, reviewsCount: 31, responseTime: "خلال ساعتين", avgHourlyRateUSD: 20, onTimeDeliveryPercent: 95, completedProjects: 27,
    skills: ["SEO", "إعلانات", "محتوى"],
    portfolio: [
      pf("p1", "حملة إعلانية لمتجر ملابس", "Ads", "#D6EBF6", "#B7D3E5"),
      pf("p2", "استراتيجية محتوى لعيادة أسنان", "Content", "#C5E2F1", "#9CC3DA"),
      pf("p3", "تحسين SEO لموقع عقارات", "SEO", "#E8F3F8", "#A5D5EE"),
    ],
  },
  "ahmed-mohamed": {
    id: "ahmed-mohamed", name: "أحمد محمد", initial: "أ", title: "مطور مواقع", country: "مصر", verified: true,
    rating: 4.9, reviewsCount: 44, responseTime: "خلال ساعة", avgHourlyRateUSD: 25, onTimeDeliveryPercent: 97, completedProjects: 51,
    skills: ["React", "Node.js", "MongoDB"],
    portfolio: [
      pf("p1", "متجر إلكتروني بلوحة إدارة", "React", "#D6EBF6", "#B7D3E5"),
      pf("p2", "منصة حجز مواعيد", "Node.js", "#C5E2F1", "#9CC3DA"),
      pf("p3", "موقع شركة مقاولات", "Next.js", "#0B2B3F", "#16445F"),
    ],
  },
  "sara-ali": {
    id: "sara-ali", name: "سارة علي", initial: "س", title: "مصممة UI/UX", country: "مصر", verified: true,
    rating: 5.0, reviewsCount: 19, responseTime: "خلال ساعة", avgHourlyRateUSD: 30, onTimeDeliveryPercent: 100, completedProjects: 23,
    skills: ["Figma", "هوية", "Prototyping"],
    portfolio: [
      pf("p1", "تطبيق توصيل طعام", "UI/UX", "#E3D9F2", "#C9B8E6"),
      pf("p2", "هوية بصرية لمقهى", "Branding", "#F6D9CF", "#E9B9A6"),
      pf("p3", "لوحة تحكم SaaS", "Dashboard", "#E8F3F8", "#A5D5EE"),
    ],
  },
  "karim-adel": {
    id: "karim-adel", name: "كريم عادل", initial: "ك", title: "مطور Flutter", country: "مصر", verified: true,
    rating: 4.9, reviewsCount: 36, responseTime: "خلال ساعتين", avgHourlyRateUSD: 28, onTimeDeliveryPercent: 96, completedProjects: 33,
    skills: ["Flutter", "Firebase", "Dart"],
    portfolio: [
      pf("p1", "تطبيق حجز ملاعب", "Flutter", "#D6EBF6", "#B7D3E5"),
      pf("p2", "تطبيق متابعة تمارين", "Firebase", "#C5E2F1", "#9CC3DA"),
      pf("p3", "تطبيق توصيل لمطعم", "Dart", "#F6D9CF", "#E9B9A6"),
    ],
  },
  "laila-hassan": {
    id: "laila-hassan", name: "ليلى حسن", initial: "ل", title: "كاتبة ومترجمة", country: "مصر", verified: false,
    rating: 4.7, reviewsCount: 22, responseTime: "خلال 3 ساعات", avgHourlyRateUSD: 15, onTimeDeliveryPercent: 99, completedProjects: 40,
    skills: ["ترجمة", "كتابة", "تدقيق"],
    portfolio: [
      pf("p1", "ترجمة كتاب تقني", "Translation", "#E3D9F2", "#C9B8E6"),
      pf("p2", "مقالات تسويق لشركة ناشئة", "Writing", "#D6EBF6", "#B7D3E5"),
      pf("p3", "تدقيق لغوي لتقرير مالي", "Proofreading", "#C5E2F1", "#9CC3DA"),
    ],
  },
  "nour-elhoda": {
    id: "nour-elhoda", name: "نور الهدى", initial: "ن", title: "محللة بيانات", country: "مصر", verified: true,
    rating: 4.8, reviewsCount: 27, responseTime: "خلال ساعة", avgHourlyRateUSD: 26, onTimeDeliveryPercent: 98, completedProjects: 35,
    skills: ["Power BI", "SQL", "Python"],
    portfolio: [
      pf("p1", "تحليل أداء مبيعات", "Power BI", "#E8F3F8", "#A5D5EE"),
      pf("p2", "لوحة مؤشرات لمستشفى", "Dashboard", "#0B2B3F", "#16445F"),
      pf("p3", "نموذج تنبؤ بالطلب", "Python", "#C5E2F1", "#9CC3DA"),
    ],
  },
};
