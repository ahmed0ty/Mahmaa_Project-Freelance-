// طبقة الخدمات: كل صفحة بتنادي دوال هنا. لو USE_MOCKS=true بترجع بيانات الديزاين، لو لأ بتكلّم الباك اند.
import { ApiError, apiFetch } from "@/lib/api/client";
import { newId } from "@/lib/id";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { USE_MOCKS } from "@/lib/config";
import { clearSession, getSession, mockLogin, mockSignup, setSession } from "@/lib/session";
import { savePublishedProject } from "@/lib/marketplace-store";
import { MOCK_CATEGORIES, MOCK_PROJECTS, MOCK_TRANSACTIONS, MOCK_WALLET } from "@/lib/mock/data";
import { MOCK_FREELANCER_PROFILES } from "@/lib/mock/app-data";
import type {
  AuthUser,
  Freelancer,
  OfferInput,
  Project,
  ProjectDraftInput,
  Transaction,
  WalletSummary,
} from "@/lib/types";

const simulate = <T,>(value: T, ms = 150): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

// ---------- Auth ----------
export async function login(email: string, password: string): Promise<AuthUser> {
  if (USE_MOCKS) return mockLogin(email, password);
  const user = await apiFetch<AuthUser>(ENDPOINTS.auth.login, { method: "POST", body: JSON.stringify({ email, password }) });
  setSession(user);
  return user;
}

export async function signup(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "owner" | "freelancer";
  acceptedTerms: true;
}): Promise<AuthUser> {
  if (USE_MOCKS) return mockSignup(input);
  const user = await apiFetch<AuthUser>(ENDPOINTS.auth.signup, { method: "POST", body: JSON.stringify(input) });
  setSession(user);
  return user;
}

export async function logout(): Promise<void> {
  if (!USE_MOCKS) {
    try {
      await apiFetch<void>(ENDPOINTS.auth.logout, { method: "POST" });
    } catch {
      // الجلسة بتتقفل محليًا على كل حال
    }
  }
  clearSession();
}

// ---------- Categories & projects ----------
export async function getCategories(): Promise<readonly string[]> {
  if (USE_MOCKS) return MOCK_CATEGORIES;
  return apiFetch<string[]>(ENDPOINTS.categories, { revalidate: 3600 });
}

export async function getProjects(): Promise<Project[]> {
  if (USE_MOCKS) return simulate(MOCK_PROJECTS);
  return apiFetch<Project[]>(ENDPOINTS.projects.list, { revalidate: 30 });
}

export async function getProject(id: string): Promise<Project | null> {
  if (USE_MOCKS) return MOCK_PROJECTS.find((p) => p.id === id) ?? null;
    try {
    return await apiFetch<Project>(ENDPOINTS.projects.detail(id));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function createProject(input: ProjectDraftInput): Promise<Project> {
  if (USE_MOCKS) {
    const me = getSession();
    const created: Project = {
      ...input,
     id: newId(),
      offersCount: 0,
      postedAt: new Date().toISOString(),
      ownerId: me?.id,
      ownerName: me ? `${me.firstName} ${me.lastName}` : "أنت",
      status: "open",
    };
    savePublishedProject(created);
    return simulate(created);
  }
  return apiFetch<Project>(ENDPOINTS.projects.create, { method: "POST", body: JSON.stringify(input) });
}

export async function saveProjectDraft(input: ProjectDraftInput): Promise<Project> {
  if (USE_MOCKS) {
    const draft: Project = {
      ...input,
      id: newId(),
      offersCount: 0,
      postedAt: new Date().toISOString(),
      ownerName: "أنت",
      status: "draft",
    };
    return simulate(draft);
  }
  return apiFetch<Project>(ENDPOINTS.projects.saveDraft, { method: "POST", body: JSON.stringify(input) });
}

/** صافي المستقل بعد عمولة مهمة - الباك اند هو اللي يحسب العمولة الفعلية */
export async function previewOfferNet(projectId: string, amountUSD: number): Promise<number> {
  if (USE_MOCKS) return simulate(amountUSD, 50); // placeholder: بدون عمولة في الـ mock
  const res = await apiFetch<{ netUSD: number }>(
    `${ENDPOINTS.projects.offerPreview(projectId)}?amountUSD=${encodeURIComponent(amountUSD)}`,
  );
  return res.netUSD;
}

export async function generateOfferDraft(projectId: string): Promise<string> {
  if (USE_MOCKS) {
    await simulate(null, 600);
    return "مرحبًا، لدي خبرة في هذا النوع من المشاريع وأستطيع التسليم في الموعد مع توثيق كامل.";
  }
  const res = await apiFetch<{ message: string }>(ENDPOINTS.ai.generateOfferDraft, {
    method: "POST",
    body: JSON.stringify({ projectId }),
  });
  return res.message;
}

export async function generateProjectDescription(idea: string): Promise<string> {
  if (USE_MOCKS) {
    await simulate(null, 600);
    return `مطلوب ${idea}. يشمل التحليل والتنفيذ والاختبار والتسليم مع التوثيق.`;
  }
  const res = await apiFetch<{ description: string }>(ENDPOINTS.ai.generateProjectDescription, {
    method: "POST",
    body: JSON.stringify({ idea }),
  });
  return res.description;
}

// ---------- Freelancers ----------
export async function getFreelancer(id: string): Promise<Freelancer | null> {
  if (USE_MOCKS) return MOCK_FREELANCER_PROFILES[id] ?? null;
   try {
    return await apiFetch<Freelancer>(ENDPOINTS.freelancers.detail(id), { revalidate: 60 });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

// ---------- Wallet ----------
export async function getWalletSummary(): Promise<WalletSummary> {
  if (USE_MOCKS) return simulate(MOCK_WALLET);
  return apiFetch<WalletSummary>(ENDPOINTS.wallet.summary);
}

/** الباك بيرجع رابط الدفع (Stripe Checkout). الرصيد بيتزود لما الدفع يخلص. في الـ mock بيرجع null والرصيد بيتزود على طول */
export async function topUpWallet(amountUSD: number): Promise<string | null> {
  if (USE_MOCKS) {
    await simulate(null);
    return null;
  }
  const res = await apiFetch<{ checkoutUrl: string }>(ENDPOINTS.wallet.topUp, { method: "POST", body: JSON.stringify({ amountUSD }) });
  return res.checkoutUrl;
}

export async function getTransactions(params: { from?: string; to?: string; types?: string[] } = {}): Promise<Transaction[]> {
  if (USE_MOCKS) return simulate(MOCK_TRANSACTIONS);
  const qs = new URLSearchParams();
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);
  if (params.types?.length) qs.set("types", params.types.join(","));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiFetch<Transaction[]>(`${ENDPOINTS.wallet.transactions}${suffix}`);
}
