# دليل مشروع لعبة مافيا — مراحل الت desarrollo والهدف النهائي

## نظرة عامة على المشروع

هذه لعبة **مافيا (Mafia)** جماعية عربية تعمل على المتصفح والموبايل. تتيح للاعبين إنشاء غرف خاصة، الانضمام برمز الغرفة، توزيع الأدوار سرًا (مافيا، طبيب، محقق، قناص، مواطن)، اللعب في جولات ليل ونهار، التصويت لإقصاء المشتبه بهم، والدردشة النصية.

### التقنيات الحالية (قبل التعديل)
- **React 19** مع **TanStack Start** (مسارات مبنية على الملفات، دوال خادم، عرض من lado الخادم)
- **Base44** كمنصة كاملة (Backend-as-a-Service): قاعدة بيانات، مصادقة، اشتراكات זמן حقيقي
- **Tailwind CSS** للتصميم، **Radix UI** للمكونات، **Framer Motion** للحركات
- **PWA** (تطبيق ويب تقدمي) للعمل على الموبايل

---

## الهدف النهائي

إنشاء **تطبيق مافيا على الموبايلات (iOS و Android)** يحتوي على:
1. وضع لعب جماعي حقيقي مع لاعبين حقيقيين عبر الإنترنت
2. وضع **ذكاء اصطناعي (AI)** للعب ضد 컴퓨터 عند عدم توفر لاعبين حقيقيين
3. حسابات مستخدمين، نقاط، مستويات، وترتيب عالمي
4. غرف خاصة وعامة، دعوات، وأصدقاء
5. رفع اللعبة على منصات مجانية (Cloudflare Pages / Supabase / Vercel / Netlify)
6- تطبيق موبايل أصلي (React Native أو Capacitor) أو PWA متقدم

---

## مراحل التطوير (الخريطة الطريق)

### المرحلة 1 — التخلص من Base44 وإعداد النشر المجاني ✅ (مكتمل)

#### ما تم إنجازه:
- [x] حذف مجلد `base44/` مع جميع الكيانات (entities) والإعدادات
- [x] حذف `base44Client.js`, `auth-middleware.js`, `AuthContext.jsx`, `ai.server.js`, `app-params.js`, `authMfa.js`, `authMfaFlow.js`
- [x] حذف `wrangler.jsonc` و `.env.local` (إعدادات Base44 و Cloudflare Workers)
- [x] حذف تبعيات `@base44/sdk`, `@base44/vite-plugin`, `@tanstack/ai`, `@tanstack/ai-openai`, `@tanstack/ai-react` من `package.json`
- [x] إزالة إضافة Base44 من `vite.config.js` وإضافة alias لـ `@` يشير إلى `./src`
- [x] تحديث `start.js` لإزالة middlewares الخاصة بـ Base44
- [x] تحديث `__root.jsx` لاستخدام `SimpleAuthProvider` بدلاً من `AuthProvider` وإزالة `<Base44Scripts />`

#### البدائل التي تم إنشاؤها:
- **`src/lib/simple-storage.js`** — طبقة تخزين محلية باستخدام `localStorage` بديلاً عن قاعدة بيانات Base44. تحتوي على جميع الكيانات: Rooms, RoomPlayers, PlayerRoles, GameActions, ChatMessages, MafiaMessages, Users, Friendships, RoomInvites, Guests.
- **`src/lib/simple-auth.jsx`** — مصادقة بسيطة باستخدام `localStorage` بديلاً عن Base44 Auth.
- **`src/api/simpleClient.js`** — عميل بسيط يوفر نفس واجهة base44Client ولكن باستخدام التخزين المحلي.

#### الملفات التي تم تحديثها لاستخدام البدائل الجديدة:
- `src/lib/server-fns.js` — 모든 دوال الخادم تستخدم `simpleStorage` بدلاً من `base44.asServiceRole`
- `src/lib/game-server-fns.js` — 모든 دوال 게임 الخادم تستخدم `simpleStorage`
- `src/lib/game-engine.server.js` — محرك اللعبة يستخدم `simpleStorage`
- `src/lib/identity.jsx` — يستخدم `useSimpleAuth` بدلاً من `useAuth`
- `src/lib/usePresence.js` — يستخدم `simpleAuth` بدلاً من `base44.auth`
- `src/components/SiteHeader.jsx` — يستخدم `useSimpleAuth`
- `src/components/auth/AuthGate.jsx` — يستخدم `simpleAuthQuery`
- `src/components/auth/UserNotRegistered.jsx` — يستخدم `useSimpleAuth`
- `src/components/lobby/InviteFriendDialog.jsx` — يستخدم `simpleStorage` و `useSimpleAuth`
- `src/routes/_authed/friends.jsx` — يستخدم `simpleStorage` و `useSimpleAuth`
- `src/routes/_authed/profile.jsx` — يستخدم `simpleAuth` و `useSimpleAuth`
- `src/routes/_site/lobby.$code.jsx` — إزالة اشتراكات Base44 (استخدام polling عبر refetchInterval)
- `src/routes/_site/game.$code.jsx` — إزالة اشتراكات Base44
- `src/components/GameNotifications.jsx` — استبدال الاشتراك بـ polling كل 5 ثوانٍ
- `src/components/auth/RegisterPage.jsx` — تسجيل بسيط عبر localStorage
- `src/components/auth/LoginPage.jsx` — تسجيل دخول بسيط عبر localStorage
- `src/components/auth/ForgotPasswordPage.jsx` — إعادة تعيين كلمة مرور بسيطة
- `src/components/auth/ResetPasswordPage.jsx` — إعادة تعيين كلمة مرور بسيطة
- `src/components/auth/MfaFlow.jsx`, `MfaPage.jsx`, `ConsentPage.jsx`, `parts.jsx`, `MfaParts.jsx` — نسخ مبسطة بدون Base44

#### حالة البناء:
✅ البناء نجح (`npm run build`) —项目 يبني دون أخطاء

#### الخطوة التالية الفورية:
إعداد طريقة الرفع على منصات مجانية (Cloudflare Pages / Supabase / Vercel / Netlify) وتوثيق الخطوات في ملف منفصل.

### المرحلة 2 — تحسين اللعبة وجعلها احترافية ✅ (مكتمل)
- [x] تحسين واجهة المستخدم (UI/UX) للغة العربية (اتجاه RTL محسن)
- [x] إضافة تأثيرات صوتية ومرئية احترافية
- [x] تحسين الأداء وسرعة التحميل
- [x] إضافة شاشات ترحيب وقواعد اللعب تفاعلية
- [x] تحسين अनुभव الموبايل (لمس، حجم خط، تنقل)

### المرحلة 3 — البنية التحتية الجديدة (بديل Base44) ✅ (مكتمل)
- [x] ربط قاعدة بيانات حقيقية (Supabase PostgreSQL)
- [x] نظام مصادقة بسيط (تسجيل الدخول، حساب)
- [x] نظام غرف وحضور لاعبين في الوقت الفعلي عبر Supabase
- [x] حفظ تقدم اللاعبين (نقاط، مستويات، سجل ألعاب)

#### ما تم إنجازه في المرحلة 3:
- [x] إنشاء ملف `src/lib/supabaseClient.js` — عميل Supabase للاتصال بقاعدة البيانات
- [x] تحديث `src/lib/server-fns.js` — جميع دوال الخادم تستخدم Supabase بدلاً من simpleStorage
- [x] تحديث `src/lib/game-server-fns.js` — جميع دوال 게임 الخادم تستخدم Supabase
- [x] تحديث `src/lib/game-engine.server.js` — محرك اللعبة يستخدم Supabase
- [x] إضافة依赖 `@supabase/supabase-js@^2.39.0` إلى package.json
- [x] بناء المشروع نجح (`npm run build`) دون أخطاء

### المرحلة 4 — الذكاء الاصطناعي (مرحلة متقدمة)
- [ ] إضافة لاعبين اصطناعيين (Bots) يلعبون دور المافيا والطبيب والمحقق
- [ ] اتخاذ قرارات الذكاء الاصطناعي بناءً على حالة اللعبة
- [ ] صعوبة متدرجة (سهل، متوسط، صعب)
- [ ] اللعب ضد الذكاء الاصطناعي عندما لا يتوفر لاعبون حقيقيون

### المرحلة 5 — التطبيق على الموبايل
- [ ] تحويل المشروع إلى PWA متقدم (قابل للتثبيت على الموبايل)
- [ ] أو بناء تطبيق أصلي باستخدام Capacitor / React Native
- [ ] رفع التطبيق على متاجر التطبيقات (Google Play / App Store)

---

## تعليمات التطوير المهمة

- اكتب بلغة **JavaScript فقط** (لا TypeScript) وفقًا لاتفاقيات المشروع
- لا تعدل على ملفات Base44 المدارة (`src/server.js`, `src/lib/error-capture.js`, `src/lib/error-capture.server.js`)
- تم الاتجاه RTL (من اليمين لليسار) للغة العربية
- Todas las rutas están en `src/routes/` usando el sistema de archivos de TanStack Start

---

## أوامر التشغيل المفيدة

```bash
# تثبيت الحزم
npm ci

# تشغيل بيئة التطوير المحلية
npm run dev

# بناء المشروع للإنتاج
npm run build

# المعاينة محلياً بعد البناء
npm run preview

# فحص الكود
npm run lint
```

---

## هيكل المجلدات

```
mafia-game-local/
├── src/
│   ├── routes/          # صفحات ومسارات التطبيق
│   ├── components/      # مكونات واجهة المستخدم القابلة لإعادة الاستخدام
│   ├── lib/             # دوال مساعدة، منطق اللعبة، دوال الخادم
│   ├── hooks/           # هوكسات React مخصصة
│   ├── api/             # مسارات API (خادم)
│   ├── index.css        # الأنماط generales
│   ├── router.jsx       # إعداد الموجه (Router)
│   ├── server.js        # نقطة دخول الخادم (Base44 managed)
│   ├── start.js         # إعداد تطبيق Start
│   └── index.css
├── public/              # ملفات ثابتة (صوتيات، أيقونات، manifest)
├── base44/              # كيانات وإعدادات Base44 (سيتم حذفها في المرحلة 1)
├── package.json         # تبعيات المشروع
├── vite.config.js       # إعدادات Vite
├── wrangler.jsonc       # إعدادات Cloudflare Workers
├── .env.local           # متغيرات بيئة محلية
├── .gitignore           # ملفات ومجلدات متجاهلة من Git
├── AGENTS.md            # دليل المطور (Base44/TanStack Start)
├── CLAUDE.md            # تعليمات المساعدة البرمجية
├── README.md            # وثيقة المشروع الأساسية
└── PROJECT_GUIDE.md     # هذا الملف - دليل مراحل التطوير
```

---

## ملخص المراحل القادمة

| المرحلة | الهدف | الحالة |
|---------|-------|--------|
| 1 | حذف Base44 + إعداد النشر المجاني | جاري التنفيذ |
| 2 | تحسين الواجهة وجعل اللعبة احترافية | قادم |
| 3 | بنية تحتية جديدة (قاعدة بيانات + مصادقة) | قادم |
| 4 | ذكاء اصطناعي للعب ضد الكمبيوتر | متقدم جداً |
| 5 | تطبيق موبايل ورفع على المتاجر | الهدف النهائي |

---

> **ملاحظة:** جميع التعليمات في هذا الملف dotها للمطور (أنا كمدير مشروع) وللمساعد البرمجي الذي سينفذ المراحل sequentially.
