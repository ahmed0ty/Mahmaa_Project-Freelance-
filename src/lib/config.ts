// إعدادات البيئة في مكان واحد
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

// لو المتغير مكتوب بنحترمه. لو مش مكتوب: mocks في التطوير بس، وفي الإنتاج API (عشان منشتغلش بالـ mocks بالغلط)
const mocksFlag = process.env.NEXT_PUBLIC_USE_MOCKS;
export const USE_MOCKS = mocksFlag !== undefined && mocksFlag !== "" ? mocksFlag !== "false" : process.env.NODE_ENV !== "production";

export const SESSION_COOKIE = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "mahama_session";