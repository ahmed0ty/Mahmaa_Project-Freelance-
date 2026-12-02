// واجهة موحّدة لبيانات السوق: مشاريع العميل، العروض، المهام المتعيّنة، التسليم، والأعمال.
// USE_MOCKS=true  -> بتقرأ وتكتب في المتصفح (marketplace-store / works-store)
// USE_MOCKS=false -> بتكلم الباك اند (endpoints.ts)
import { ApiError, apiFetch } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import { fileToDataUrl } from "@/lib/image-utils";
import {
  approveJob,
  decideOffer,
  markDelivered,
  readJobs,
  readOffers,
  readPublishedProjects,
  saveOffer,
  type StoredJob,
  type StoredOffer,
} from "@/lib/marketplace-store";
import { readProfileOf, type StoredProfile } from "@/lib/profile-store";
import { getSession } from "@/lib/session";
import type { AuthUser, Project } from "@/lib/types";
import { getSubmittedWork, readSubmittedWorks, removeSubmittedWork, saveSubmittedWork, type SubmittedWork } from "@/lib/works-store";
/** شكل العرض اللي الباك بيرجّعه: بيانات العرض + بيانات المستقل */
export type RawOffer = Omit<StoredOffer, "freelancerId" | "freelancerName"> & {
  freelancer: { id: string; name: string; title?: string; skills?: string[] };
};
export type OfferRow = { offer: StoredOffer; profile: StoredProfile | null };
export type OwnProject = Project & { offersCount: number };

function fromRaw(r: RawOffer): OfferRow {
  const hasProfile = Boolean(r.freelancer.title) || (r.freelancer.skills?.length ?? 0) > 0;
  return {
    offer: {
      id: r.id,
      projectId: r.projectId,
      projectTitle: r.projectTitle,
      freelancerId: r.freelancer.id,
      freelancerName: r.freelancer.name,
      amountUSD: r.amountUSD,
      deliveryDays: r.deliveryDays,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
    },
    profile: hasProfile ? { title: r.freelancer.title ?? "", bio: "", skills: r.freelancer.skills ?? [] } : null,
  };
}

const uid = (): string => getSession()?.id ?? "";

// ---------- العروض ----------

/** كل عروض مشروع (للعميل صاحب المشروع) */
export async function listProjectOffers(projectId: string): Promise<OfferRow[]> {
  if (USE_MOCKS) {
    return readOffers()
      .filter((o) => o.projectId === projectId)
      .map((offer) => ({ offer, profile: readProfileOf(offer.freelancerId) }));
  }
  const raw = await apiFetch<RawOffer[]>(ENDPOINTS.proposals.list(projectId));
  return raw.map(fromRaw);
}

/** عروض المستقل الحالي */
export async function listMyOffers(): Promise<StoredOffer[]> {
  if (USE_MOCKS) return readOffers().filter((o) => o.freelancerId === uid());
  const raw = await apiFetch<RawOffer[]>(ENDPOINTS.marketplace.myOffers);
  return raw.map((r) => fromRaw(r).offer);
}

/** إرسال عرض على مشروع */
export async function sendOffer(input: {
  projectId: string;
  projectTitle: string;
  user: AuthUser;
  amountUSD: number;
  deliveryDays: number;
  message: string;
  files: File[];
}): Promise<void> {
  if (USE_MOCKS) {
    saveOffer({
      id: `o${Date.now()}`,
      projectId: input.projectId,
      projectTitle: input.projectTitle,
      freelancerId: input.user.id,
      freelancerName: `${input.user.firstName} ${input.user.lastName}`,
      amountUSD: input.amountUSD,
      deliveryDays: input.deliveryDays,
      message: input.message,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    return;
  }
  const url = ENDPOINTS.projects.offers(input.projectId);
  if (input.files.length === 0) {
    await apiFetch<void>(url, {
      method: "POST",
      body: JSON.stringify({ amountUSD: input.amountUSD, deliveryDays: input.deliveryDays, message: input.message }),
    });
    return;
  }
  const form = new FormData();
  form.append("amountUSD", String(input.amountUSD));
  form.append("deliveryDays", String(input.deliveryDays));
  form.append("message", input.message);
  input.files.forEach((f) => form.append("attachments", f));
  await apiFetch<void>(url, { method: "POST", body: form });
}

/** قبول أو رفض عرض (القبول بيقفل المشروع وبيرفض باقي العروض في الباك) */
export async function decideOfferFor(projectId: string, offer: StoredOffer, decision: "accept" | "reject", clientName: string): Promise<void> {
  if (USE_MOCKS) {
    decideOffer(offer.id, decision, clientName);
    return;
  }
  await apiFetch<void>(ENDPOINTS.proposals.decide(projectId, offer.id), {
    method: "POST",
    body: JSON.stringify({ decision }),
  });
}

// ---------- المشاريع والمهام ----------

/** مشاريع العميل الحالي مع عدد العروض عليها */
export async function listOwnProjects(): Promise<OwnProject[]> {
  if (USE_MOCKS) {
    return readPublishedProjects()
      .filter((p) => p.ownerId === uid())
      .map((p) => ({ ...p, offersCount: readOffers().filter((o) => o.projectId === p.id).length }));
  }
  return apiFetch<OwnProject[]>(ENDPOINTS.marketplace.myProjects);
}

/** المهام المتعيّنة للمستقل الحالي */
export async function listMyJobs(): Promise<StoredJob[]> {
  if (USE_MOCKS) return readJobs().filter((j) => j.freelancerId === uid());
  return apiFetch<StoredJob[]>(ENDPOINTS.marketplace.myJobs);
}

/** مهام مشروع معيّن (للعميل صاحب المشروع) */
export async function listProjectJobs(projectId: string): Promise<StoredJob[]> {
  if (USE_MOCKS) return readJobs().filter((j) => j.projectId === projectId);
  return apiFetch<StoredJob[]>(ENDPOINTS.marketplace.projectJobs(projectId));
}

/** المستقل بيسلّم الشغل (ملاحظات + ملفات) */
export async function deliverJob(job: StoredJob, notes: string, files: File[]): Promise<void> {
  if (USE_MOCKS) {
    markDelivered(job.id, notes, files.map((f) => f.name));
    return;
  }
  const form = new FormData();
  form.append("notes", notes);
  files.forEach((f) => form.append("files", f));
  await apiFetch<void>(ENDPOINTS.delivery.submit(job.projectId), { method: "POST", body: form });
}

/** العميل بيعتمد التسليم */
export async function approveDelivery(job: StoredJob): Promise<void> {
  if (USE_MOCKS) {
    approveJob(job.id);
    return;
  }
  await apiFetch<void>(ENDPOINTS.marketplace.approveJob(job.id), { method: "POST" });
}

// ---------- معرض الأعمال ----------

export async function listMyWorks(): Promise<SubmittedWork[]> {
  if (USE_MOCKS) return readSubmittedWorks();
  return apiFetch<SubmittedWork[]>(ENDPOINTS.freelancers.portfolio);
}

export async function getMyWork(id: string): Promise<SubmittedWork | null> {
  if (USE_MOCKS) return getSubmittedWork(id);
  try {
    return await apiFetch<SubmittedWork>(ENDPOINTS.marketplace.portfolioWork(id));
    } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export type WorkInput = {
  id?: string;
  title: string;
  description: string;
  link: string;
  completedOn: string;
  createdAt?: string;
  skills: string[];
  tag: string;
  gradient: string;
  thumbnailFile: File | null;
  existingThumbnail: string;
  imageFiles: File[];
  existingImages: string[];
  fileNames: string[];
};

/** إضافة أو تعديل عمل في المعرض. بيرمي Error("STORAGE_FULL") لو مساحة المتصفح خلصت */
export async function saveMyWork(input: WorkInput): Promise<SubmittedWork> {
  if (USE_MOCKS) {
    const thumbnail = input.thumbnailFile ? await fileToDataUrl(input.thumbnailFile) : input.existingThumbnail;
    const images = input.imageFiles.length > 0 ? await Promise.all(input.imageFiles.map((f) => fileToDataUrl(f))) : input.existingImages;
    const work: SubmittedWork = {
      id: input.id ?? `w${Date.now()}`,
      title: input.title,
      description: input.description,
      link: input.link,
      completedOn: input.completedOn,
      createdAt: input.createdAt ?? new Date().toISOString(),
      skills: input.skills,
      tag: input.tag,
      gradient: input.gradient,
      thumbnail,
      images,
      fileNames: input.fileNames,
    };
    if (!saveSubmittedWork(work)) throw new Error("STORAGE_FULL");
    return work;
  }
  const form = new FormData();
  form.append("title", input.title);
  form.append("description", input.description);
  form.append("link", input.link);
  form.append("completedOn", input.completedOn);
  form.append("skills", JSON.stringify(input.skills));
  form.append("tag", input.tag);
  form.append("gradient", input.gradient);
  if (input.thumbnailFile) form.append("thumbnail", input.thumbnailFile);
  input.imageFiles.forEach((f) => form.append("images", f));
  if (input.id) return apiFetch<SubmittedWork>(ENDPOINTS.marketplace.portfolioWork(input.id), { method: "PUT", body: form });
  return apiFetch<SubmittedWork>(ENDPOINTS.freelancers.portfolio, { method: "POST", body: form });
}

/** حذف عمل من المعرض */
export async function deleteMyWork(id: string): Promise<void> {
  if (USE_MOCKS) {
    if (!removeSubmittedWork(id)) throw new Error("STORAGE_FAILED");
    return;
  }
  await apiFetch<void>(ENDPOINTS.marketplace.portfolioWork(id), { method: "DELETE" });
}
