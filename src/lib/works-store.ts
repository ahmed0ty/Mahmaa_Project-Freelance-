// تخزين الأعمال (البورتفوليو) في المتصفح (mock لحد ما الباك يربط). كل حساب ليه أعماله لوحده
import { currentUserId } from "@/lib/session";

export type SubmittedWork = {
  id: string;
  title: string;
  description: string;
  link: string;
  completedOn: string;
  createdAt?: string;
  skills: string[];
  tag: string;
  gradient: string;
  thumbnail?: string;
  images?: string[];
  fileNames?: string[];
};

const BASE = "mahama:submitted-works";

function keyFor(userId: string): string {
  return `${BASE}:${userId}`;
}

/** أعمال حساب معيّن (لعرض البورتفوليو العام) */
export function readSubmittedWorksOf(userId: string): SubmittedWork[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as SubmittedWork[]) : [];
  } catch {
    return [];
  }
}

/** أعمال الحساب الحالي */
export function readSubmittedWorks(): SubmittedWork[] {
  return readSubmittedWorksOf(currentUserId());
}

export function getSubmittedWork(id: string): SubmittedWork | null {
  return readSubmittedWorks().find((w) => w.id === id) ?? null;
}

/** بيضيف أو بيعدّل عمل (بالـ id). بيرجع false لو مساحة التخزين خلصت */
export function saveSubmittedWork(work: SubmittedWork): boolean {
  try {
    const list = readSubmittedWorks().filter((w) => w.id !== work.id);
    window.localStorage.setItem(keyFor(currentUserId()), JSON.stringify([work, ...list].slice(0, 100)));
    return true;
  } catch {
    return false;
  }
}

/** بيحذف عمل من المعرض بالـ id */
export function removeSubmittedWork(id: string): boolean {
  try {
    const list = readSubmittedWorks().filter((w) => w.id !== id);
    window.localStorage.setItem(keyFor(currentUserId()), JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
