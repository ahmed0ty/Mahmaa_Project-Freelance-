// إعدادات البيئة في مكان واحد
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

// افتراضيًا المشروع يشتغل بالبيانات التجريبية (من الديزاين) لحد ما الباك اند يجهز
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

export const SESSION_COOKIE = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "mahama_session";
