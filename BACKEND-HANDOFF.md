# مهمة (MAHAMA) — ملف تسليم الباك اند

الغرض من الملف ده: إن الباك اند يتبنى بالشكل اللي الفرونت شغّال عليه دلوقتي، من غير ما نرجع نخمّن أي سلوك.
الفرونت شغّال بالكامل بـ mock (`NEXT_PUBLIC_USE_MOCKS=true`). لما الباك يتوصل، بيتقفل الـ mock بـ `NEXT_PUBLIC_USE_MOCKS=false` والـ endpoints في `src/lib/api/endpoints.ts`.

---

## 1) الأدوار والمصادقة

- نوعين حسابات: **owner** (صاحب مشروع/عميل) و**freelancer** (مستقل). الدور بيتحدد عند التسجيل ومينفعش يتغير من الواجهة.
- الجلسة: الباك بيعمل cookie اسمها `mahama_session` (HttpOnly، SameSite=Lax، path=/). الـ middleware بيتحقق من وجودها على الصفحات المحمية.
- التسجيل: الإيميل فريد (غير حساس لحالة الحروف). كلمة المرور 8 حروف على الأقل، وتتخزن hashed (bcrypt/argon2). `acceptedTerms` لازم تكون true.
- الدخول: لو الإيميل مش موجود → 404 برسالة "الحساب ده مش موجود". لو الباسورد غلط → 401 "كلمة المرور غلط". (الفرونت بيعرض `message` من الـ body.)
- الخروج: `POST /auth/logout` بيمسح الـ cookie.
- `GET /auth/me` بيرجع المستخدم الحالي (`id, firstName, lastName, email, role`)، ده اللي الفرونت لازم يعتمد عليه بعد الريفريش.

### الصلاحيات (Authorization)
| المسار | الدور المطلوب |
|---|---|
| `/projects/new` (إنشاء مشروع) | owner |
| `/dashboard/client`, `/projects/:id/proposals` | owner (ولازم يكون صاحب المشروع نفسه) |
| `/dashboard/freelancer`, `/projects/:id/delivery`, عروضي/أعمالي | freelancer |
| `/balance`, `/messages`, `/notifications`, `/settings` | أي حساب مسجّل |
| تقديم عرض على مشروع | freelancer، ومينفعش على مشروع هو اللي نشره (403) |

---

## 2) نماذج البيانات

**User** — `id, firstName, lastName, email, role ("owner"|"freelancer"), passwordHash, createdAt`

**Freelancer (ملف عام)** — يتبني من User + Profile:
`id, name, initial, title, country, verified, rating, reviewsCount, responseTime, avgHourlyRateUSD, onTimeDeliveryPercent, completedProjects, skills[], portfolio[{id,title,tag,gradient|thumbnail}]`

**Project** — `id, title, description, category, budgetUSD, durationDays, offersCount, postedAt, ownerId, ownerName, skills[], scope[], status ("open"|"closed"|"draft")`

**Offer (عرض)** — `id, projectId, freelancerId, amountUSD, deliveryDays, message, attachments[], status ("pending"|"accepted"|"rejected"), createdAt`
- قيمة `amountUSD` > 0، `deliveryDays` ≥ 1، `message` 20 حرف على الأقل.

**Job (مشروع متعيّن)** — بيتعمل تلقائيًا لما العرض يتقبل. `id` = id العرض، `projectId, freelancerId, clientId, amountUSD, status ("active"|"delivered"|"done"), progress (0|90|100), acceptedAt, deliveredAt, deliveryNotes, deliveryFiles[]`

**Delivery** — `projectId, jobId, notes, files[], submittedAt, approvedAt`

**Portfolio work (عمل)** — `id, freelancerId, title, description, link, completedOn, createdAt, skills[], tag, thumbnail (url), images[] (urls), fileNames[]`
- الفرونت بيضغط الصور لـ JPEG بحد أقصى 900px قبل الإرسال. الباك يقبل الـ multipart ويرجّع URLs.

**Settings** — `email, phone, language, twoFactorEnabled, notifyOffers, notifyMessages, showInDirectory, sessions[]`

---

## 3) الـ Endpoints المطلوبة

### موجودة في `endpoints.ts` (الفرونت بيناديها دلوقتي)
| Method | Path | الاستخدام |
|---|---|---|
| POST | /auth/signup | إنشاء حساب `{firstName,lastName,email,password,role,acceptedTerms}` |
| POST | /auth/login | دخول `{email,password}` |
| POST | /auth/logout | خروج |
| GET | /auth/me | المستخدم الحالي |
| POST | /auth/forgot-password | استعادة كلمة المرور (الفرونت لسه mock) |
| GET | /categories | قائمة التصنيفات |
| GET | /projects | قائمة المشاريع `?q=&categories=&sort=&page=` |
| GET | /projects/:id | تفاصيل مشروع (+ `ownerId`) |
| POST | /projects | إنشاء مشروع (owner) |
| POST | /projects/drafts | حفظ مسودة |
| POST | /projects/:id/publish | نشر مسودة |
| POST | /projects/:id/offers | تقديم عرض (multipart لو فيه مرفقات) |
| GET | /projects/:id/offers/preview?amountUSD= | صافي المستقل بعد العمولة `{netUSD}` |
| GET | /projects/:id/candidates/ranked | ترتيب المرشحين بالـ AI |
| GET | /projects/:id/proposals | عروض المشروع (owner صاحبه بس) |
| POST | /projects/:id/proposals/ranked | ترتيب العروض بالـ AI (matchScore 0–100 تنازلي) |
| POST | /projects/:id/proposals/:offerId/decision | `{decision:"accept"|"reject"}` |
| GET / POST | /projects/:id/delivery | تفاصيل التسليم / تسليم الشغل (multipart `files`, `notes`) |
| POST | /projects/:id/review | تقييم `{quality,communication,onTime,comment}` |
| GET | /freelancers | دليل المستقلين `?q=&skill=` |
| GET | /freelancers/:id | ملف مستقل عام |
| GET / PATCH | /freelancers/me | بيانات المستقل |
| POST | /freelancers/me/portfolio | إضافة عمل (multipart) |
| GET | /me/profile | بيانات تعديل الملف |
| PATCH | /me/profile | تحديث `{fullName,title,bio,skills}` |
| GET | /dashboard/freelancer | لوحة المستقل |
| GET | /dashboard/client | لوحة العميل |
| GET | /messages/threads | المحادثات |
| GET | /messages/threads/:id | رسائل محادثة |
| POST | /messages/threads/:id/messages | إرسال رسالة `{text}` (أو multipart) |
| GET | /notifications | الإشعارات |
| POST | /notifications/read-all | تعليم الكل كمقروء |
| GET | /wallet/summary, /wallet/transactions, /wallet/invoices | المحفظة |
| POST | /wallet/top-up | شحن `{amountUSD,method}` |
| GET / PATCH | /settings | الإعدادات |
| POST | /settings/password | `{currentPassword,newPassword}` |
| POST | /settings/sessions/logout-others | تسجيل الخروج من الأجهزة التانية |
| POST | /ai/project-description | `{idea}` → `{description}` |
| POST | /ai/offer-draft | `{projectId}` → `{message}` |
| POST | /ai/recommend-freelancers | `{description}` → Freelancer[] |
| POST | /ai/improve-bio | `{bio}` → `{bio}` |
| POST | /ai/suggest-skills | `{title,bio}` → `{skills}` |
| POST | /ai/delivery-notes | `{projectId}` → `{notes}` |

### مطلوبة ومش موجودة في `endpoints.ts` (لازم تتضاف)
| Method | Path | الاستخدام |
|---|---|---|
| GET | /me/offers | عروض المستقل الحالي (لصفحة "عروضي") |
| GET | /me/jobs | المشاريع المتعيّنة للمستقل (لصفحة "أعمالي") |
| GET | /me/projects | مشاريع العميل الحالي (لوحة العميل) |
| PUT | /freelancers/me/portfolio/:id | تعديل عمل |
| DELETE | /freelancers/me/portfolio/:id | حذف عمل |
| POST | /delivery/:jobId/approve | العميل يعتمد التسليم (المشروع يتقفل `done`) |
| GET | /projects/:id/jobs | التسليمات على المشروع (لصفحة إدارة العروض) |
| POST | /auth/reset-password | تعيين كلمة مرور جديدة بالتوكن |

---

## 4) قواعد العمل (Business rules)

1. **تقديم العرض:** مستقل واحد يقدّم عرض واحد بس على كل مشروع. التكرار → 409.
2. **صاحب المشروع ميقدرش يقدّم على مشروعه** → 403.
3. **قبول العرض:** لما العميل يقبل عرض:
   - العرض يتحول `accepted` والـ Job يتعمل `active` بـ progress 0.
   - **كل العروض التانية على نفس المشروع** تتحول `rejected` تلقائيًا.
   - المشروع يتعلّم كـ "متعيّن" (ميقبلش عروض جديدة).
4. **رفض العرض:** العرض يتحول `rejected` ومايتعملش Job.
5. **التسليم:** المستقل يسلّم (notes + files) → Job يتحول `delivered` وprogress 90.
   - ممكن يسلّم أكتر من مرة قبل الاعتماد (كل تسليم بيحل محل اللي قبله).
   - لازم يكون في ملاحظات أو ملف على الأقل.
6. **الاعتماد:** العميل يعتمد → Job يتحول `done` وprogress 100، والمشروع يتقفل. ده المكان الوحيد اللي بيتحسب فيه الدخل (للمحفظة).
7. **صافي المستقل:** `netUSD = amountUSD − commission`. العمولة من إعدادات المنصة (الفرونت بيعرض "بعد عمولة مهمة").
8. **المشروع المسودة** مايظهرش في قائمة المشاريع العامة.
9. **المرفقات:** الحد الأقصى 20 ملف لكل عرض/عمل. الصور تتخزن كـ URLs.
10. **الحذف:** حذف عمل من البورتفوليو مايأثرش على العروض أو الـ Jobs القديمة.
11. **ترتيب العروض بالـ AI:** `matchScore` من 0 لـ 100، والترتيب تنازلي. الفرونت بيعرض الـ matchScore لو أكبر من صفر.

---

## 5) الإشعارات اللي لازم الباك يولّدها

| الحدث | المستلم | النص المقترح |
|---|---|---|
| عرض جديد على مشروع | صاحب المشروع | "وصلك عرض جديد على {project}" |
| قبول عرض | المستقل | "تم قبول عرضك على {project}" |
| رفض عرض | المستقل | "تم رفض عرضك على {project}" |
| تسليم شغل | صاحب المشروع | "{freelancer} سلّم الشغل على {project}" |
| اعتماد التسليم | المستقل | "تم اعتماد تسليمك على {project}" |
| رسالة جديدة | الطرف التاني | "رسالة جديدة من {name}" |

---

## 6) تخزين مؤقت في المتصفح (mock) ومقابله في الباك

الفرونت حاليًا بيحفظ البيانات دي في `localStorage` عشان الفلو يتجرب. كل مفتاح ليه مقابل في الباك:

| المفتاح في المتصفح | المحتوى | الباك |
|---|---|---|
| `mahama:session` | المستخدم الحالي | `/auth/me` |
| `mahama:accounts` | الحسابات (hash الباسورد) | جدول Users |
| `mahama:projects` | المشاريع المنشورة | جدول Projects |
| `mahama:offers` | العروض | جدول Offers |
| `mahama:jobs` | المشاريع المتعيّنة | جدول Jobs |
| `mahama:submitted-works:<userId>` | البورتفوليو | جدول Works |

الفرونت بيكتب في الـ store المحلي بس. لما الباك يتوصل، الدوال دي (`marketplace-store.ts`, `works-store.ts`, `session.ts`) بتتبدل بـ `apiFetch` على الـ endpoints اللي فوق.

---

## 7) اللي لسه مش موصّل في الفرونت (لازم الباك يغطيه)

- **لوحة المستقل ولوحة العميل:** إحصائيات وقوائم تجريبية (mock). لازم تترجع من `/dashboard/*`.
- **الرسائل:** المحادثات والإرسال تجريبي. محتاجة ربط بالـ Job (محادثة لكل مشروع متعيّن).
- **المحفظة والشحن:** تجريبية.
- **استعادة كلمة المرور:** الفرونت بيعرض رسالة تأكيد بس.
- **تقييم بعد التسليم:** الـ endpoint موجود في `endpoints.ts` بس الواجهة مش بتناديه.
- **الإشعارات:** الواجهة بتعرض mock. محتاجة `/notifications`.
- **فلترة الدليل والمشاريع:** الفلترة حاليًا على الفرونت. لو الداتا كبرت، تتنقل للسيرفر بـ query params.

---

## 8) سيناريو الاختبار اللي لازم يعدّي (Acceptance)

1. عميل يسجّل حساب (owner) وينشر مشروع → المشروع يظهر في `/projects`.
2. مستقل يسجّل حساب (freelancer) ويقدّم عرض → العرض يظهر عند العميل، والعميل يتلقى إشعار.
3. المستقل يحاول يقدّم عرض تاني على نفس المشروع → 409.
4. العميل يحاول يقدّم عرض على مشروعه → 403.
5. العميل يقبل العرض → العرض `accepted`، Job `active`، باقي العروض `rejected`، المستقل يتلقى إشعار.
6. المستقل يسلّم (notes + file) → Job `delivered`، العميل يتلقى إشعار.
7. العميل يعتمد → Job `done`، المشروع يتقفل، المستقل يتلقى إشعار.
8. مستقل تاني يحاول يسلّم على المشروع ده → 403 (مش متعيّن ليه).
9. الصفحات المحمية بدون cookie → redirect لـ `/login?next=...`.

---

## 9) ملحوظات تشغيل

- `NEXT_PUBLIC_API_URL`: عنوان الباك.
- `NEXT_PUBLIC_USE_MOCKS=false` عشان الفرونت يكلّم الباك.
- `NEXT_PUBLIC_SESSION_COOKIE` لو اسم الـ cookie غير `mahama_session`.
- الـ CORS لازم يسمح بـ credentials من عنوان الفرونت.
