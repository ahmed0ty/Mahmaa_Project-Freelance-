// الجلسة والحسابات. في الـ mock الحسابات بتتخزن في المتصفح (كلمات المرور متشفّرة SHA-256)
// ولما الباك يتوصل: الباك بيعمل الجلسة، والملف ده بيفضل بيحفظ بيانات المستخدم محليًا بس.
import { ApiError } from "@/lib/api/client";
import { USE_MOCKS } from "@/lib/config";
import type { AuthUser, UserRole } from "@/lib/types";

const SESSION_KEY = "mahama:session";
const ACCOUNTS_KEY = "mahama:accounts";
const COOKIE = "mahama_session";
export const SESSION_EVENT = "mahama:session-change";

type Account = AuthUser & { passwordHash: string };

export function getSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

/** معرّف المستخدم الحالي (للتخزين المنفصل لكل حساب) */
export function currentUserId(): string {
  return getSession()?.id ?? "guest";
}

export function setSession(user: AuthUser): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  if (USE_MOCKS) document.cookie = `${COOKIE}=${encodeURIComponent(user.id)}; path=/; max-age=2592000; samesite=lax`;
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
  if (USE_MOCKS) document.cookie = `${COOKIE}=; path=/; max-age=0`;
  window.dispatchEvent(new Event(SESSION_EVENT));
}

function readAccounts(): Account[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Account[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(list: Account[]): void {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
}

async function hashPassword(password: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  // crypto.subtle بيشتغل على https أو localhost بس. من غيره مينفعش نخزن الباسورد، فبنوقف بوضوح بدل ما نحفظه نص عادي
  if (!subtle) throw new ApiError(503, { message: "الموقع لازم يتفتح على https أو localhost عشان الحماية تشتغل." });
  const buf = await subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function toUser(a: Account): AuthUser {
  return { id: a.id, firstName: a.firstName, lastName: a.lastName, email: a.email, role: a.role };
}

export async function mockLogin(email: string, password: string): Promise<AuthUser> {
  const acc = readAccounts().find((a) => a.email === email.trim().toLowerCase());
  if (!acc) throw new ApiError(404, { message: "الحساب ده مش موجود. اعمل حساب جديد الأول." });
  if (acc.passwordHash !== (await hashPassword(password))) throw new ApiError(401, { message: "كلمة المرور غلط." });
  const user = toUser(acc);
  setSession(user);
  return user;
}

export async function mockSignup(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase();
  if (input.password.length < 8) throw new ApiError(422, { message: "كلمة المرور لازم تكون 8 حروف على الأقل." });
  const list = readAccounts();
  if (list.some((a) => a.email === email)) throw new ApiError(409, { message: "الإيميل ده مسجّل قبل كده. سجّل دخولك." });
  const acc: Account = {
    id: `u${Date.now()}`,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    role: input.role,
    passwordHash: await hashPassword(input.password),
  };
  writeAccounts([...list, acc]);
  const user = toUser(acc);
  setSession(user);
  return user;
}

/** بيغيّر اسم الحساب (وبيحدّث الجلسة لو ده الحساب الحالي) */
export function updateAccountName(id: string, firstName: string, lastName: string): AuthUser | null {
  const list = readAccounts();
  const acc = list.find((a) => a.id === id);
  if (!acc) return null;
  acc.firstName = firstName;
  acc.lastName = lastName;
  writeAccounts(list);
  const user = toUser(acc);
  if (getSession()?.id === id) setSession(user);
  return user;
}

/** بيانات عامة لحساب بالـ id (للملف العام للمستقل) */
export function findAccountPublic(id: string): AuthUser | null {
  const acc = readAccounts().find((a) => a.id === id);
  return acc ? toUser(acc) : null;
}
