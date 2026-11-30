// كل الـ endpoints في مكان واحد. لو الباك اند غيّر أي مسار، عدّله هنا بس.
// المسارات دي "مقترحة" من الشاشات - الباك اند يأكدها أو يعدّلها (راجع الـ PDF).

export const ENDPOINTS = {
  auth: {
    signup: "/auth/signup", // POST  { firstName, lastName, email, password, role, acceptedTerms }
    login: "/auth/login", // POST  { email, password }
    logout: "/auth/logout", // POST
    me: "/auth/me", // GET   -> AuthUser
    forgotPassword: "/auth/forgot-password", // POST  { email } -> 204 (always, even for unknown emails)
    resetPassword: "/auth/reset-password", // POST  { token, password } -> 204 | 400 invalid | 410 expired/used
    oauth: (provider: "google" | "microsoft") => `/auth/oauth/${provider}`, // GET (redirect)
  },
  categories: "/categories", // GET -> string[]
  projects: {
    list: "/projects", // GET  ?q=&categories=&sort=&page=
    detail: (id: string) => `/projects/${id}`, // GET
    create: "/projects", // POST { ProjectDraftInput }
    saveDraft: "/projects/drafts", // POST
    publish: (id: string) => `/projects/${id}/publish`, // POST
    offers: (id: string) => `/projects/${id}/offers`, // POST { OfferInput } (multipart لو فيه مرفقات)
    offerPreview: (id: string) => `/projects/${id}/offers/preview`, // GET ?amountUSD= -> { netUSD }
  },
  freelancers: {
    detail: (id: string) => `/freelancers/${id}`, // GET -> Freelancer
    portfolio: "/freelancers/me/portfolio", // POST (multipart)
  },
  wallet: {
    summary: "/wallet/summary", // GET -> WalletSummary
    transactions: "/wallet/transactions", // GET ?from=&to=&types=
    topUp: "/wallet/top-up", // POST { amountUSD, method }
  },
  ai: {
    generateProjectDescription: "/ai/project-description", // POST { idea } -> { description }
    generateOfferDraft: "/ai/offer-draft", // POST { projectId } -> { message }
    recommendFreelancers: "/ai/recommend-freelancers", // POST { description } -> Freelancer[]
    improveBio: "/ai/improve-bio", // POST { bio } -> { bio }
    suggestSkills: "/ai/suggest-skills", // POST { title, bio } -> { skills }
    deliveryNotes: "/ai/delivery-notes", // POST { projectId } -> { notes }
  },
  // ---- الشاشات الإضافية ----
  dashboards: {
    freelancer: "/dashboard/freelancer", // GET -> FreelancerDashboard
    client: "/dashboard/client", // GET -> ClientDashboard
  },
  proposals: {
    list: (projectId: string) => `/projects/${projectId}/proposals`, // GET -> RawOffer[] (عروض المشروع + بيانات المستقل)
    ranked: (projectId: string) => `/projects/${projectId}/proposals/ranked`, // POST -> Proposal[] مرتبة بموديل الـ AI (matchScore)
    decide: (projectId: string, offerId: string) => `/projects/${projectId}/proposals/${offerId}/decision`, // POST { decision: "accept"|"reject" }
  },
  messages: {
    threads: "/messages/threads", // GET -> ChatThread[]
    thread: (id: string) => `/messages/threads/${id}`, // GET -> ChatMessage[]
    send: (id: string) => `/messages/threads/${id}/messages`, // POST { text } (أو multipart لو فيه ملف)
  },
  notifications: {
    list: "/notifications", // GET -> AppNotification[]
    readAll: "/notifications/read-all", // POST
  },
  delivery: {
    detail: (projectId: string) => `/projects/${projectId}/delivery`, // GET -> DeliveryInfo
    submit: (projectId: string) => `/projects/${projectId}/delivery`, // POST multipart { files, notes }
    review: (projectId: string) => `/projects/${projectId}/review`, // POST { quality, communication, onTime, comment }
  },
  profile: {
    me: "/me/profile", // GET -> ProfileEditData
    update: "/me/profile", // PATCH { fullName, title, bio, skills }
  },
  directory: {
    list: "/freelancers", // GET ?q=&skill=
  },
  settings: {
    get: "/settings", // GET -> SettingsData
    update: "/settings", // PATCH { ...partial SettingsData }
    logoutOthers: "/settings/sessions/logout-others", // POST
    password: "/settings/password", // POST { currentPassword, newPassword }
  },
  // ---- السوق: بيانات المستخدم الحالي (الباك بيحدد المستخدم من الجلسة) ----
  marketplace: {
    myOffers: "/me/offers", // GET -> RawOffer[] (عروض المستقل الحالي + بيانات المستقل)
    myJobs: "/me/jobs", // GET -> StoredJob[]
    myProjects: "/me/projects", // GET -> (Project & { offersCount })[]
    projectJobs: (id: string) => `/projects/${id}/jobs`, // GET -> StoredJob[]
    approveJob: (jobId: string) => `/delivery/${jobId}/approve`, // POST
    portfolioWork: (id: string) => `/freelancers/me/portfolio/${id}`, // GET / PUT (multipart) / DELETE
  },
} as const;
