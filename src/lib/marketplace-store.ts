import type { Project } from "@/lib/types";

// سوق المشاريع في المتصفح (mock لحد ما الباك يربط): العروض والمشاريع المتعيّنة بين العملاء والمستقلين
export type OfferStatus = "pending" | "accepted" | "rejected";
export type JobStatus = "active" | "delivered" | "done";

export type StoredOffer = {
  id: string;
  projectId: string;
  projectTitle: string;
  freelancerId: string;
  freelancerName: string;
  amountUSD: number;
  deliveryDays: number;
  message: string;
  status: OfferStatus;
  createdAt: string;
};

export type StoredJob = {
  id: string; // = id العرض المقبول
  projectId: string;
  projectTitle: string;
  freelancerId: string;
  freelancerName: string;
  clientName: string;
  amountUSD: number;
  progress: number;
  status: JobStatus;
  acceptedAt: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  deliveryFiles?: string[];
};

const OFFERS_KEY = "mahama:offers";
const JOBS_KEY = "mahama:jobs";
const PROJECTS_KEY = "mahama:projects";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, list: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // التخزين غير متاح: نتجاهل
  }
}

export const readOffers = () => read<StoredOffer>(OFFERS_KEY);
export const readJobs = () => read<StoredJob>(JOBS_KEY);

export function saveOffer(offer: StoredOffer): void {
  write(OFFERS_KEY, [offer, ...readOffers().filter((o) => o.id !== offer.id)]);
}

/** المستقل قدّم عرض على المشروع ده قبل كده؟ */
export function hasOfferFor(projectId: string, freelancerId: string): boolean {
  return readOffers().some((o) => o.projectId === projectId && o.freelancerId === freelancerId);
}

/** العميل بيقبل أو يرفض عرض. القبول بيحوّل العرض لمشروع نشط عند المستقل، وبيرفض باقي عروض المشروع */
export function decideOffer(offerId: string, decision: "accept" | "reject", clientName: string): void {
  const offers = readOffers();
  const target = offers.find((o) => o.id === offerId);
  if (!target) return;

  if (decision === "reject") {
    write(OFFERS_KEY, offers.map((o): StoredOffer => (o.id === offerId ? { ...o, status: "rejected" } : o)));
    return;
  }

  write(
    OFFERS_KEY,
    offers.map((o): StoredOffer => {
      if (o.id === offerId) return { ...o, status: "accepted" };
      if (o.projectId === target.projectId && o.status === "pending") return { ...o, status: "rejected" };
      return o;
    }),
  );

  // المشروع اتقفل بعد القبول: مش هيظهر للمستقلين ومينفعش يتقدّم عليه تاني
  write(PROJECTS_KEY, readPublishedProjects().map((p) => (p.id === target.projectId ? { ...p, status: "closed" as const } : p)));

  const jobs = readJobs();
  if (!jobs.some((j) => j.id === offerId)) {
    write(JOBS_KEY, [
      {
        id: offerId,
        projectId: target.projectId,
        projectTitle: target.projectTitle,
        freelancerId: target.freelancerId,
        freelancerName: target.freelancerName,
        clientName,
        amountUSD: target.amountUSD,
        progress: 0,
        status: "active",
        acceptedAt: new Date().toISOString(),
      },
      ...jobs,
    ]);
  }
}

/** المستقل بيسلّم الشغل */
export function markDelivered(jobId: string, notes: string, files: string[]): void {
  write(
    JOBS_KEY,
    readJobs().map((j): StoredJob => (j.id === jobId ? { ...j, status: "delivered", progress: 90, deliveredAt: new Date().toISOString(), deliveryNotes: notes, deliveryFiles: files } : j)),
  );
}

/** العميل بيعتمد التسليم فيتقفل المشروع */
export function approveJob(jobId: string): void {
  write(JOBS_KEY, readJobs().map((j): StoredJob => (j.id === jobId ? { ...j, status: "done", progress: 100 } : j)));
}

/** المشاريع اللي اتنشرت من حسابات العملاء في المتصفح (mock) */
export const readPublishedProjects = () => read<Project>(PROJECTS_KEY);

export function savePublishedProject(project: Project): void {
  write(PROJECTS_KEY, [project, ...readPublishedProjects().filter((p) => p.id !== project.id)]);
}
