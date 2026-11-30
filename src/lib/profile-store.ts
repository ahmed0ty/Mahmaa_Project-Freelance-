// بيانات الملف المهني لكل حساب (المسمى والنبذة والمهارات) - بتتحفظ في المتصفح لحد ما الباك يتوصل
export type StoredProfile = { title: string; bio: string; skills: string[] };

const key = (uid: string) => `mahama:profile:${uid}`;

export function readProfileOf(uid: string): StoredProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key(uid));
    return raw ? (JSON.parse(raw) as StoredProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfileOf(uid: string, profile: StoredProfile): void {
  window.localStorage.setItem(key(uid), JSON.stringify(profile));
}
