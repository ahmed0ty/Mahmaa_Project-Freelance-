"use client";

// hook الجلسة للكومبوننتات (client only)
import { useEffect, useState } from "react";
import { getSession, SESSION_EVENT } from "@/lib/session";
import type { AuthUser } from "@/lib/types";

/** الجلسة الحالية في الكومبوننتات. ready=false لحد ما المتصفح يقرأها (عشان مفيش hydration mismatch) */
export function useSession(): { user: AuthUser | null; ready: boolean } {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => {
      setUser(getSession());
      setReady(true);
    };
    sync();
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return { user, ready };
}
