import { API_URL } from "@/lib/config";
import type { ApiErrorBody } from "@/lib/types";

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
