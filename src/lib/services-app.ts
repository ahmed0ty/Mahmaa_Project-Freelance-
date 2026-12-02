import { getSession, updateAccountName } from "@/lib/session";
import { readProfileOf, saveProfileOf } from "@/lib/profile-store";
// خدمات الشاشات الإضافية. نفس قاعدة services.ts: USE_MOCKS=true → بيانات الديزاين، لو لأ → الباك اند.
import { apiFetch } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { newId } from "@/lib/id";
import type {
  AppNotification,
  ChatMessage,
  ChatThread,
  ClientDashboard,
  DeliveryInfo,
  DirectoryFreelancer,
  FreelancerDashboard,
  ProfileEditData,
  Proposal,
  SettingsData,
} from "@/lib/app-types";
import { USE_MOCKS } from "@/lib/config";
import {
  MOCK_CLIENT_DASHBOARD,
  MOCK_DELIVERY,
  MOCK_DIRECTORY,
  MOCK_FREELANCER_DASHBOARD,
  MOCK_MESSAGES,
  MOCK_NOTIFICATIONS,
  MOCK_PROFILE_EDIT,
  MOCK_PROPOSALS,
  MOCK_SETTINGS,
  MOCK_THREADS,
} from "@/lib/mock/app-data";

const simulate = <T,>(value: T, ms = 150): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

// ---------- Dashboards ----------
export async function getFreelancerDashboard(): Promise<FreelancerDashboard> {
  if (USE_MOCKS) return simulate(MOCK_FREELANCER_DASHBOARD);
  return apiFetch<FreelancerDashboard>(ENDPOINTS.dashboards.freelancer);
}

export async function getClientDashboard(): Promise<ClientDashboard> {
  if (USE_MOCKS) return simulate(MOCK_CLIENT_DASHBOARD);
  return apiFetch<ClientDashboard>(ENDPOINTS.dashboards.client);
}


// ---------- Messages ----------
export async function getThreads(): Promise<ChatThread[]> {
  if (USE_MOCKS) return simulate(MOCK_THREADS);
  return apiFetch<ChatThread[]>(ENDPOINTS.messages.threads);
}

export async function getThreadMessages(threadId: string): Promise<ChatMessage[]> {
  if (USE_MOCKS) return simulate(MOCK_MESSAGES[threadId] ?? []);
  return apiFetch<ChatMessage[]>(ENDPOINTS.messages.thread(threadId));
}

export async function sendMessage(threadId: string, text: string): Promise<ChatMessage> {
  if (USE_MOCKS) {
    return simulate({ id: newId(), from: "me", text, time: "الآن" }, 80);
  }
  return apiFetch<ChatMessage>(ENDPOINTS.messages.send(threadId), {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// ---------- Notifications ----------
export async function getNotifications(): Promise<AppNotification[]> {
  if (USE_MOCKS) return simulate(MOCK_NOTIFICATIONS);
  return apiFetch<AppNotification[]>(ENDPOINTS.notifications.list);
}

export async function markAllNotificationsRead(): Promise<void> {
  if (USE_MOCKS) {
    await simulate(null, 80);
    return;
  }
  await apiFetch<void>(ENDPOINTS.notifications.readAll, { method: "POST" });
}

// ---------- Delivery & review ----------
export async function getDelivery(projectId: string): Promise<DeliveryInfo> {
  if (USE_MOCKS) return simulate(MOCK_DELIVERY);
  return apiFetch<DeliveryInfo>(ENDPOINTS.delivery.detail(projectId));
}

// ---------- Directory ----------
export async function getDirectory(query = ""): Promise<DirectoryFreelancer[]> {
  if (USE_MOCKS) return simulate(MOCK_DIRECTORY);
  const qs = query ? `?q=${encodeURIComponent(query)}` : "";
  return apiFetch<DirectoryFreelancer[]>(`${ENDPOINTS.directory.list}${qs}`, { revalidate: 60 });
}

// ---------- Settings & profile ----------
export async function getSettings(): Promise<SettingsData> {
   if (USE_MOCKS) {
    const me = getSession();
    return simulate(me ? { ...MOCK_SETTINGS, email: me.email } : MOCK_SETTINGS);
  }
  return apiFetch<SettingsData>(ENDPOINTS.settings.get);
}

export async function updateSettings(patch: Partial<SettingsData>): Promise<void> {
  if (USE_MOCKS) {
    await simulate(null, 150);
    return;
  }
  await apiFetch<void>(ENDPOINTS.settings.update, { method: "PATCH", body: JSON.stringify(patch) });
}

export async function logoutOtherSessions(): Promise<void> {
  if (USE_MOCKS) {
    await simulate(null, 150);
    return;
  }
  await apiFetch<void>(ENDPOINTS.settings.logoutOthers, { method: "POST" });
}

export async function getProfileEdit(): Promise<ProfileEditData> {
  if (USE_MOCKS) {
    const me = getSession();
    if (!me) return simulate(MOCK_PROFILE_EDIT);
    // حساب حقيقي: بياناته هو بس (مش بيانات مستقل تجريبي)
    const saved = readProfileOf(me.id);
    return simulate({
      fullName: `${me.firstName} ${me.lastName}`,
      title: saved?.title ?? "",
      bio: saved?.bio ?? "",
      skills: saved?.skills ?? [],
      portfolio: [],
    });
  }
  return apiFetch<ProfileEditData>(ENDPOINTS.profile.me);
}

export async function updateProfile(data: Pick<ProfileEditData, "fullName" | "title" | "bio" | "skills">): Promise<void> {
  if (USE_MOCKS) {
    const me = getSession();
    if (me) {
      saveProfileOf(me.id, { title: data.title, bio: data.bio, skills: data.skills });
      // الاسم بيتحفظ في الحساب نفسه: أول كلمة اسم أول، والباقي اسم العيلة
      const name = data.fullName.trim();
      if (name) {
        const [first = name, ...rest] = name.split(/\s+/);
        updateAccountName(me.id, first, rest.join(" "));
      }
    }
    await simulate(null, 150);
    return;
  }
  await apiFetch<void>(ENDPOINTS.profile.update, { method: "PATCH", body: JSON.stringify(data) });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (USE_MOCKS) {
    await simulate(null, 200);
    return;
  }
  await apiFetch<void>(ENDPOINTS.settings.password, {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ---------- Proposals decision ----------
/** ترتيب العروض بموديل الـ AI في الباك اند. الترتيب والـ matchScore بيجوا من الباك. */
export async function rankProposals(projectId: string): Promise<Proposal[]> {
  if (USE_MOCKS) {
    await simulate(null, 600);
    return [...MOCK_PROPOSALS].sort((a, b) => b.matchScore - a.matchScore);
  }
  return apiFetch<Proposal[]>(ENDPOINTS.proposals.ranked(projectId), { method: "POST" });
}

// ---------- AI helpers ----------
export async function improveBio(bio: string): Promise<string> {
  if (USE_MOCKS) {
    await simulate(null, 600);
    return `${bio.trim()} أركّز على تجربة مستخدم واضحة وتسليم في الموعد مع توثيق كامل.`.trim();
  }
  const res = await apiFetch<{ bio: string }>(ENDPOINTS.ai.improveBio, { method: "POST", body: JSON.stringify({ bio }) });
  return res.bio;
}

export async function suggestSkills(title: string, bio: string): Promise<string[]> {
  if (USE_MOCKS) {
    await simulate(null, 500);
    return ["Figma", "Prototyping", "UI/UX"];
  }
  const res = await apiFetch<{ skills: string[] }>(ENDPOINTS.ai.suggestSkills, {
    method: "POST",
    body: JSON.stringify({ title, bio }),
  });
  return res.skills;
}

export async function generateDeliveryNotes(projectId: string): Promise<string> {
  if (USE_MOCKS) {
    await simulate(null, 600);
    return "تم الانتهاء من جميع مراحل المشروع، والملفات النهائية مرفقة مع ملف توضيحي للاستخدام.";
  }
  const res = await apiFetch<{ notes: string }>(ENDPOINTS.ai.deliveryNotes, {
    method: "POST",
    body: JSON.stringify({ projectId }),
  });
  return res.notes;
}

export async function recommendFreelancers(description: string): Promise<DirectoryFreelancer[]> {
  if (USE_MOCKS) {
    await simulate(null, 700);
    return [...MOCK_DIRECTORY].sort((a, b) => b.rating - a.rating).slice(0, 3);
  }
  return apiFetch<DirectoryFreelancer[]>(ENDPOINTS.ai.recommendFreelancers, {
    method: "POST",
    body: JSON.stringify({ description }),
  });
}
