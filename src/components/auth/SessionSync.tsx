"use client";

import { useEffect } from "react";
import { ApiError, apiFetch } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import { clearSession, setSession } from "@/lib/session";
import type { AuthUser } from "@/lib/types";

/**
 * وضع الباك: الجلسة في الـ cookie (httpOnly). عند فتح الموقع بنسأل /auth/me
 * عشان بيانات المستخدم في الواجهة تطابق الجلسة الحقيقية. 401 = مفيش جلسة.
 */
export function SessionSync() {
  useEffect(() => {
    if (USE_MOCKS) return;
    apiFetch<AuthUser>(ENDPOINTS.auth.me)
      .then((user) => setSession(user))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) clearSession();
      });
  }, []);
  return null;
}
