// أنواع الشاشات الإضافية (لوحات التحكم، الرسائل، الإشعارات، التسليم، الإعدادات، دليل المستقلين)

export type ProposalStatus = "new" | "reviewing" | "accepted" | "rejected";

export interface Proposal {
  id: string;
  freelancerId: string;
  name: string;
  initial: string;
  avatarBg: string;
  rating: number;
  priceUSD: number;
  deliveryDays: number;
  matchScore: number;
  status: ProposalStatus;
  note: string;
}

export interface FreelancerDashboard {
  stats: {
    activeProjects: number;
    activeProjectsNew: number;
    offersSent: number;
    offersUnderReview: number;
    availableUSD: number;
    withdrawableUSD: number;
    rating: number;
    ratingCount: number;
  };
  activeProjects: { id: string; title: string; client: string; progress: number; deadline: string }[];
  recentOffers: { id: string; projectId: string; amountUSD: number; title: string; ageLabel: string; status: "pending" | "accepted" | "rejected" }[];
}

export interface ClientDashboard {
  stats: {
    totalSpentUSD: number;
    completedProjects: number;
    satisfactionPercent: number;
    offersReceived: number;
    newOffers: number;
    activeProjects: number;
    offersAwaitingYou: number;
  };
  projects: { id: string; title: string; offersCount: number; status: "active" | "open" }[];
  latestOffers: { id: string; name: string; initial: string; avatarBg: string; amountUSD: number; matchScore: number; rating: number }[];
}

export interface ChatThread {
  id: string;
  name: string;
  initial: string;
  avatarBg: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  project?: string;
}

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text?: string;
  attachment?: { name: string; size: string };
  time: string;
}

export type NotificationKind = "offer" | "accepted" | "message" | "delivered";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  text: string;
  ageLabel: string;
  unread: boolean;
}

export interface Milestone {
  label: string;
  state: "done" | "current" | "todo";
}

export interface DirectoryFreelancer {
  id: string;
  name: string;
  initial: string;
  avatarBg: string;
  title: string;
  rating: number;
  skills: string[];
  hourlyRateUSD: number;
}

export interface SettingsData {
  email: string;
  phone: string;
  language: "ar" | "en";
  twoFactorEnabled: boolean;
  notifyOffers: boolean;
  notifyMessages: boolean;
  showInDirectory: boolean;
  sessions: { id: string; device: string; location: string; current: boolean; lastActive: string }[];
}

export interface ProfileEditData {
  fullName: string;
  title: string;
  bio: string;
  skills: string[];
  portfolio: { id: string; title: string; gradient: string }[];
}

export interface DeliveryInfo {
  projectId: string;
  projectTitle: string;
  deadlineLabel: string;
  status: "in_review" | "in_progress" | "delivered";
  milestones: Milestone[];
  review?: { quality: number; communication: number; onTime: number; comment: string; author: string };
}
