// أنواع البيانات - لازم تطابق الـ responses اللي الباك اند يرجعها (راجع الـ PDF للباك اند)

export type UserRole = "owner" | "freelancer";

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetUSD: number;
  durationDays: number;
  offersCount: number;
  /** ISO date string */
  postedAt: string;
  ownerName: string;
  /** صاحب المشروع (الحساب اللي نشره) */
  ownerId?: string;
  skills: string[];
  /** نسبة التطابق مع المستقل الحالي (0-100) - تظهر لو المستخدم مستقل */
  matchScore?: number;
  status: "open" | "closed" | "draft";
  /** النطاق الوظيفي (اختياري) - بيتعرض في تفاصيل المشروع */
  scope?: string[];
}

export interface Candidate {
  id: string;
  name: string;
  title: string;
  matchScore: number;
}

export interface Portfolio {
  id: string;
  title: string;
  tag: string;
  /** CSS gradient (من الديزاين) */
  gradient: string;
}

export interface Freelancer {
  id: string;
  name: string;
  initial: string;
  title: string;
  country: string;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  responseTime: string;
  avgHourlyRateUSD: number;
  onTimeDeliveryPercent: number;
  completedProjects: number;
  skills: string[];
  /** نبذة المستقل (اختياري) */
  bio?: string;
  portfolio: Portfolio[];
}

export interface WalletSummary {
  totalUSD: number;
  pendingUSD: number;
  availableUSD: number;
  withdrawableUSD: number;
}

export type TransactionType = "top_up" | "vip_fee" | "withdrawal" | "project_end" | "project_start_fee";

export interface Transaction {
  id: string;
  type: TransactionType;
  amountUSD: number;
  /** ISO date string */
  createdAt: string;
  status: "pending" | "completed" | "failed";
}

export interface ProjectDraftInput {
  title: string;
  description: string;
  category: string;
  budgetUSD: number;
  durationDays: number;
  skills: string[];
}

export interface OfferInput {
  projectId: string;
  amountUSD: number;
  deliveryDays: number;
  message: string;
  attachments?: File[];
}

export interface ApiErrorBody {
  message: string;
  code?: string;
  fieldErrors?: Record<string, string>;
}
