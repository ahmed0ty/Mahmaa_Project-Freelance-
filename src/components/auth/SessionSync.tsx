"use client";

import { useEffect } from "react";
import { ApiError, apiFetch, UNAUTHORIZED_EVENT } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import { clearSession, getSession, setSession } from "@/lib/session";
import type { AuthUser } from "@/lib/types";

/**
 * وضع الباك: الجلسة في الـ cookie (httpOnly). عند فتح الموقع بنسأل /auth/me
 * عشان بيانات المستخدم في الواجهة تطابق الجلسة الحقيقية. 401 = مفيش جلسة.
 * وكمان لو أي طلب بعد كده رجّع 401 (الجلسة انتهت) بنمسح الجلسة ونحوّل لصفحة الدخول.
 */
export function SessionSync() {
  useEffect(() => {
    if (USE_MOCKS) return;

    function onUnauthorized() {
      const hadSession = getSession() !== null;
      clearSession();
      if (!hadSession) return;
      const { pathname, search } = window.location;
      if (pathname !== "/login") {
        window.location.assign(`/login?next=${encodeURIComponent(pathname + search)}`);
      }
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);

    apiFetch<AuthUser>(ENDPOINTS.auth.me)
      .then((user) => setSession(user))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) clearSession();
      });

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);
  return null;
}