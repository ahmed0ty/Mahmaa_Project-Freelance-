import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { RouteGuard } from "@/components/auth/RequireRole";
import { SessionSync } from "@/components/auth/SessionSync";

// الخط الأساسي من الديزاين: Cairo (عربي + لاتيني) - مُحمّل بـ next/font فيتخدم من نفس الدومين (أسرع وبدون layout shift)
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "مهمة | MAHAMA",
    template: "%s | مهمة",
  },
  description: "منصة العمل الحر المدعومة بالذكاء الاصطناعي - انشر مهمتك واستلم عروضًا من مستقلين موثّقين.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B2B3F",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body>
        <SessionSync />
        <RouteGuard>{children}</RouteGuard>
      </body>
    </html>
  );
}
