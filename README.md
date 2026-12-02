# مهمة (MAHAMA) - Frontend

واجهة المنصة مبنية بـ **Next.js 15 (App Router) + TypeScript + React 19**، والتصميم مأخوذ 1:1 من ملف الديزاين (Figma → code).

## التشغيل

```bash
npm install
cp .env.example .env.local   # عدّل القيم لو محتاج
npm run dev                  # http://localhost:3000
npm run build && npm start   # إنتاج
npm run typecheck            # فحص الـ TypeScript
```

## البيئة (Environment)

| المتغير | المعنى |
|---|---|
| `NEXT_PUBLIC_API_URL` | عنوان الباك اند (مثال `https://api.mahama.app/api`) |
| `NEXT_PUBLIC_USE_MOCKS` | `true` = يشتغل بالبيانات التجريبية من الديزاين بدون باك اند. `false` = يكلّم الـ API |
| `NEXT_PUBLIC_SESSION_COOKIE` | اسم كوكي الجلسة اللي الباك اند بيحطه (httpOnly) |

## الصفحات (Routes)

| المسار | الصفحة | نوعها |
|---|---|---|
| `/` | الرئيسية (Hero، الخطوات، AI، التخصصات، CTA) | Server |
| `/signup` | إنشاء حساب (صاحب مشروع / مستقل) | Client form |
| `/login` | تسجيل الدخول | Client form |
| `/freelancers/[id]` | ملف المستقل ومعرض الأعمال | Server |
| `/projects` | المشاريع المفتوحة + بحث + فلترة + ترتيب | Server + Client |
| `/projects/[id]` | تفاصيل المشروع + تقديم عرض | Server + Client |
| `/projects/new` | إضافة مشروع (يدوي أو بالـ AI) | Server + Client (محمية) |
| `/balance` | رصيد الحساب + المعاملات + شحن | Server + Client (محمية) |

الصفحات المحمية بيحميها `src/middleware.ts` عن طريق كوكي الجلسة (في وضع الـ mocks الواجهة بتكتبها بنفسها، وفي وضع الباك اند الباك هو اللي بيكتبها). وفي الإنتاج `USE_MOCKS` بيبقى `false` تلقائيًا ما لم تكتب غير كده في `.env`.

## هيكل المشروع

```
src/
  app/                 الصفحات (App Router) + globals.css (tokens الألوان والخط)
  components/          Navbar, Footer, Icon, auth/, projects/, balance/
  lib/
    api/endpoints.ts   كل الـ endpoints في مكان واحد
    api/client.ts      عميل fetch موحّد (credentials, ApiError)
    services.ts        طبقة الخدمات: mock أو API حسب USE_MOCKS
    mock/data.ts       بيانات الديزاين التجريبية
    types.ts           أنواع البيانات
    format.ts          عملة USD + وقت نسبي عربي
```

## ملاحظات

- الخط **Cairo** بيتحمّل بـ `next/font` (من نفس الدومين، بدون layout shift).
- الأيقونات SVG components (مفيش sprite ثقيل).
- الـ Server Components هي الافتراضي؛ `"use client"` بس في الفورمات والفلاتر.
- المسارات في `endpoints.ts` **مقترحة**؛ الباك اند يأكدها أو يعدّلها، والتفاصيل في ملف PDF للباك اند.
- روابط مثل "الأسعار" و"الشروط" و"المساعدة" و"عروضي/أعمالي" placeholders لأنها مش في الديزاين.
