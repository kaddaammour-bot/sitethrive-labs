# SiteThrive Labs — وكالة رقمية متكاملة | Full-Stack Digital Agency Platform

موقع وكالة رقمية احترافي متعدد اللغات (العربية RTL أولاً، ثم الفرنسية والإنجليزية) مع صفحة عروض وأسعار، مسار دفع مباشر، ولوحة تحكم متقدمة لإدارة جميع أعمال الوكالة: الموظفون، المهام، العملاء، الـ Leads و CRM، العقود، والطلبات.

A bilingual (Arabic-first RTL, French, English) digital agency website with transparent pricing, a direct checkout flow, and an advanced agency control panel covering employees, tasks, clients, CRM leads, contracts, and orders.

![SiteThrive Labs](public/images/hero.jpg)

---

## المحتويات | Contents

- [المزايا الرئيسية](#المزايا-الرئيسية)
- [التقنيات المستخدمة](#التقنيات-المستخدمة)
- [التشغيل المحلي](#التشغيل-المحلي)
- [متغيرات البيئة](#متغيرات-البيئة)
- [قاعدة البيانات والبيانات التجريبية](#قاعدة-البيانات-والبيانات-التجريبية)
- [لوحة التحكم](#لوحة-التحكم)
- [المدفوعات](#المدفوعات)
- [بنية المشروع](#بنية-المشروع)
- [النشر](#النشر)
- [English Summary](#english-summary)

---

## المزايا الرئيسية

### الموقع العام
- **العربية كلغة أولى** بواجهة RTL كاملة + الفرنسية والإنجليزية، مع تبديل فوري للغة وتذكّر اختيار الزائر.
- تصميم هادئ وراقٍ بألوان متعددة الدرجات (تيل بترولي، أخضر زمردي، نحاسي دافئ، كوبالت، بنفسجي) لإيحاء الثقة والأمان.
- صفحة رئيسية بواجهة بطل متعددة الطبقات، مؤشرات ثقة، خدمات، منهجية عمل، ومعرض أعمال تفاعلي (دراسات حالة).
- **صفحة العروض والأسعار:** تبديل العملة (USD / SAR / EUR)، حاسبة نطاق مشروع تفاعلية، جدول مقارنة تفصيلي بين الباقات، وأسئلة شائعة.
- **مسار الدفع:** اختيار الباقة ← صفحة الدفع (بطاقة دفع حية تفاعلية + تحويل بنكي مع IBAN) ← صفحة تأكيد بإيصال قابل للطباعة/PDF.
- نموذج تواصل يُسجّل الطلب مباشرة كـ Lead في CRM.
- صفحة تسجيل دخول محمية للوحة التحكم.

### لوحة تحكم الوكالة
- **نظرة عامة:** 6 مؤشرات أداء + تنبيه الطلبات المعلقة + مخططات SVG تفاعلية (الأداء المالي الشهري، توزيع مسار المبيعات، أعباء عمل الفريق) + أحدث الـ Leads والمهام المتأخرة.
- **CRM والـ Leads:** لوحة Kanban بالسحب والإفلات بين 6 مراحل، تبديل لوحة/جدول، بحث وفلترة، درج تفاصيل Lead مع التحويل إلى عميل وإنشاء عقد مرتبط.
- **العملاء:** إجمالي قيمة التعاقدات لكل عميل + درج تفاصيل 360° يعرض العقود والمهام المرتبطة.
- **المهام:** لوحة Kanban بالسحب والإفلات (4 مراحل) + عرض جدولي، فلاتر أولوية ومسؤول، تنبيه المهام المتأخرة.
- **العقود:** إنشاء العقود، معاينة اتفاقية خدمات رسمية قابلة للطباعة/PDF، ومتابعة حالة التوقيع.
- **الطلبات والمدفوعات:** توزيع الباقات، تأكيد الدفع بنقرة (مع مزامنة تلقائية للعميل و CRM)، ومعاينة إيصال.
- **الموظفون:** عرض بطاقات/جدول، فلترة بالأقسام، ومؤشرات عبء العمل ونسبة الإنجاز.
- **بحث شامل `⌘K / Ctrl+K`** وإنشاء سريع لأي سجل من أي صفحة.

---

## التقنيات المستخدمة

| الطبقة | التقنية |
| --- | --- |
| الإطار | Next.js 16 (App Router, Server Components, Server Actions, Proxy) |
| الواجهة | React 19 + Tailwind CSS v4 + lucide-react |
| قاعدة البيانات | PostgreSQL + Drizzle ORM (node-postgres) |
| المصادقة | جلسات موقّعة HMAC-SHA256 + كلمات مرور scrypt (مكتبة `node:crypto` فقط) |
| المدفوعات | Stripe Checkout (اختياري) مع وضع تجريبي تلقائي |
| اللغات | قاموس داخلي مكتوب النوع (ar / fr / en) + توجيه عبر `src/proxy.ts` |
| الجودة | TypeScript strict + ESLint (Next.js config) + GitHub Actions CI |

---

## التشغيل المحلي

```bash
# 1) تثبيت الحزم
npm install

# 2) إعداد متغيرات البيئة
cp .env.example .env
# عدّل DATABASE_URL و SESSION_SECRET عند الحاجة

# 3) إنشاء الجداول في قاعدة البيانات
npx drizzle-kit push --force

# 4) تعبئة بيانات تجريبية (حساب مدير + عملاء + Leads + مهام + عقود + طلبات)
npx tsx src/db/seed.ts

# 5) التشغيل
npm run dev
```

ثم افتح <http://localhost:3000> — سيتم تحويلك تلقائياً إلى `/ar`.

### أوامر مفيدة

| الأمر | الوصف |
| --- | --- |
| `npm run dev` | خادم التطوير |
| `npm run build` | بناء الإنتاج |
| `npm run start` | تشغيل نسخة الإنتاج |
| `npm run lint` | ESLint |
| `npm run typecheck` | فحص الأنواع |
| `npx next typegen` | توليد أنواع المسارات |
| `npx drizzle-kit push --force` | مزامنة المخطط مع قاعدة البيانات |
| `npx tsx src/db/seed.ts` | تعبئة بيانات تجريبية (آمن للتكرار) |

---

## متغيرات البيئة

| المتغير | إلزامي | الوصف |
| --- | --- | --- |
| `DATABASE_URL` | نعم | رابط اتصال PostgreSQL المستخدم في `src/db/index.ts` |
| `SESSION_SECRET` | نعم في الإنتاج | مفتاح سري طويل لتوقيع كوكيز جلسة لوحة التحكم |
| `STRIPE_SECRET_KEY` | لا | عند تعيينه يتم تحويل الدفع إلى Stripe Checkout الحقيقي؛ وبدونه يعمل الدفع في الوضع التجريبي |

> لا ترفع ملف `.env` إلى المستودع — تمت إضافته إلى `.gitignore`، واستخدم `.env.example` كمرجع.

---

## قاعدة البيانات والبيانات التجريبية

المخطط معرّف في `src/db/schema.ts`:

`users` · `employees` · `clients` · `leads` · `tasks` · `contracts` · `orders`

- يُطبَّق المخطط بالأمر `npx drizzle-kit push --force`.
- ينشئ سكربت البذور `src/db/seed.ts` حساب مدير وبيانات واقعية للعرض، ولا يفعل شيئاً إذا كان المستخدمون موجودين مسبقاً.

### بيانات الدخول الافتراضية (بعد البذور)

| الحقل | القيمة |
| --- | --- |
| البريد الإلكتروني | `admin@sitethrive-labs.com` |
| كلمة المرور | `Admin@2026` |

> ⚠️ غيّر كلمة المرور هذه قبل أي نشر إنتاجي.

---

## لوحة التحكم

- المسار: `/{lang}/dashboard` — محمي عبر `src/proxy.ts` (تحقق أولي) و`src/app/[lang]/dashboard/layout.tsx` (تحقق كامل من الجلسة).
- كل الإجراءات في `src/app/[lang]/dashboard/actions.ts` تتحقق من الجلسة قبل التنفيذ.
- عند تأكيد دفع طلب، تُنشأ/تُفعَّل بطاقة العميل ويُسجَّل Lead بحالة "تم التعاقد" تلقائياً (`src/lib/orders.ts`).

---

## المدفوعات

- **الوضع التجريبي (بدون مفاتيح):** يُسجَّل الطلب في قاعدة البيانات ثم يُعلَّم كمدفوع لتجربة المسار كاملاً دون أي خصم حقيقي.
- **الوضع الحقيقي:** عند تعيين `STRIPE_SECRET_KEY` يُنشأ Stripe Checkout Session ويُحوَّل العميل إلى صفحة Stripe الآمنة، ويتم التحقق من حالة الدفع من الخادم في صفحة النجاح.
- **التحويل البنكي:** يبقى الطلب بحالة "قيد الانتظار" حتى يؤكده فريق الوكالة من لوحة التحكم.

---

## بنية المشروع

```
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.tsx            # الهيكل الجذري (lang/dir + الخطوط)
│   │   ├── (site)/               # الموقع العام
│   │   │   ├── page.tsx          # الرئيسية
│   │   │   ├── services/         # الخدمات
│   │   │   ├── pricing/          # العروض والأسعار + الحاسبة
│   │   │   ├── about/            # من نحن
│   │   │   ├── contact/          # التواصل (Lead → CRM)
│   │   │   ├── checkout/         # الدفع + صفحة النجاح/الإيصال
│   │   │   └── login/            # تسجيل الدخول
│   │   └── dashboard/            # لوحة التحكم (محمية)
│   │       ├── page.tsx          # نظرة عامة + مخططات
│   │       ├── crm/ clients/ tasks/ contracts/ orders/ employees/
│   │       └── actions.ts        # Server Actions
│   └── api/health/               # فحص الصحة
├── components/                   # مكوّنات الواجهة (عامة + لوحة التحكم)
├── db/                           # المخطط، الاتصال، سكربت البذور
├── i18n/                         # إعدادات اللغات والقاموس (ar/fr/en)
├── lib/                          # المصادقة، التنسيق، الباقات، الطلبات
└── proxy.ts                      # توجيه اللغات + حماية اللوحة
```

---

## النشر

1. أنشئ قاعدة بيانات PostgreSQL (Neon / Supabase / RDS …) وضع رابطها في `DATABASE_URL`.
2. أضف `SESSION_SECRET` بقيمة عشوائية طويلة، و`STRIPE_SECRET_KEY` إن أردت الدفع الحقيقي.
3. طبّق المخطط: `npx drizzle-kit push --force`.
4. انشر على Vercel (أو أي منصة تدعم Next.js) — لا حاجة لإعدادات إضافية.
5. (اختياري) شغّل `npx tsx src/db/seed.ts` مرة واحدة لإنشاء حساب المدير.

### تنبيهات قبل الإنتاج
- لا يوجد إرسال بريد إلكتروني فعلي (تأكيد الطلب / إشعارات التواصل) — يُنصح بربط مزوّد بريد.
- حساب المدير يملك صلاحيات كاملة؛ لم تُضف أدوار/صلاحيات تفصيلية بعد.
- أسعار الباقات ونِسَب تحويل العملة معرّفة في `src/lib/plans.ts`.

---

## English Summary

**SiteThrive Labs** is a production-ready full-stack agency platform built with Next.js 16 (App Router), React 19, Tailwind CSS v4, PostgreSQL and Drizzle ORM.

- **Public site:** Arabic-first RTL with French and English, calm multi-hue trust-focused design, interactive portfolio case studies, pricing with multi-currency switching, an interactive project scope estimator, a comparison matrix, a polished checkout (live card preview, bank transfer with IBAN, printable receipt) and a contact form that feeds the CRM.
- **Control panel:** overview with interactive SVG charts, drag-and-drop CRM pipeline and task boards, clients with contract totals and a 360° drawer, contracts with printable formal agreements, orders with one-click payment confirmation + CRM sync, employee workload cards, and a global `⌘K` search palette.

**Quick start:** `npm install` → `cp .env.example .env` → `npx drizzle-kit push --force` → `npx tsx src/db/seed.ts` → `npm run dev`.
**Admin login (after seeding):** `admin@sitethrive-labs.com` / `Admin@2026`.

---

© SiteThrive Labs. جميع الحقوق محفوظة / All rights reserved.
