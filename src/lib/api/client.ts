import { API_URL } from "@/lib/config";
import type { ApiErrorBody } from "@/lib/types";

export const UNAUTHORIZED_EVENT = "mahama:unauthorized";

// مسارات الـ 401 فيها معناه "بيانات غلط" مش "الجلسة انتهت"
const AUTH_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/me",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/settings/password",
];

export class ApiError extends Error {
  status: number;
  body: ApiErrorBody | null;

  constructor(status: number, body: ApiErrorBody | null) {
    super(body?.message ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type FetchOptions = RequestInit & {
  /** ثواني الـ cache في Next (مثلاً 60). الافتراضي: no-store */
  revalidate?: number;
};

/**
 * عميل موحّد للباك اند.
 * - بيبعت الكوكي (credentials: include) عشان الجلسة httpOnly.
 * - بيرمي ApiError بشكل ثابت عشان الـ UI يعرض رسالة واحدة.
 * - عند 401 (جلسة منتهية) بيبعت event والـ SessionSync بيمسح الجلسة ويحوّل لـ /login.
 */
export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { revalidate, headers, body, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    body,
    credentials: "include",
    cache: revalidate ? "force-cache" : "no-store",
    next: revalidate ? { revalidate } : undefined,
    headers: {
      Accept: "application/json",
      ...(isFormData || body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
  });

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !AUTH_PATHS.some((p) => path.startsWith(p))) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    let parsed: ApiErrorBody | null = null;
    try {
      parsed = (await res.json()) as ApiErrorBody;
    } catch {
      parsed = null;
    }
    throw new ApiError(res.status, parsed);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}