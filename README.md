# منصة حاضر (Hader) لإدارة الفعاليات

منصة ويب متكاملة لاكتشاف الفعاليات القادمة (ورش عمل، محاضرات، لقاءات) والتسجيل فيها إلكترونياً، مع لوحة تحكم محمية للإدارة.

---

## التقنيات المستخدمة

- **الخادم (Backend):** Node.js + Express.js (`server.js`)
- **قاعدة البيانات (Database):** MongoDB + Mongoose
- **إدارة الجلسات:** `express-session` + `connect-mongo` مع ملفات تعريف ارتباط `HttpOnly`
- **الواجهة الأمامية (Frontend):** HTML5 + CSS3 + Vanilla JavaScript (دعم كامل للغة العربية واتجاه `RTL` وتصميم متجاوب)

---

## المتطلبات الأساسية

- [Node.js](https://nodejs.org/) الإصدار `18` أو أحدث
- قاعدة بيانات [MongoDB](https://www.mongodb.com/) (محلية أو عبر MongoDB Atlas / Railway)

---

## خطوات التشغيل محلياً

### 1. تثبيت الاعتماديات

```bash
npm install
```

### 2. إعداد متغيرات البيئة

انسخ ملف `.env.example` إلى ملف جديد باسم `.env` وأدخل القيم الخاصة بك:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/hader
ADMIN_PASSWORD=your_secure_admin_password
SESSION_SECRET=your_long_random_session_secret
NODE_ENV=development
```

> **تنبيه أمني:** لا تقم أبداً برفع ملف `.env` إلى Git. الملف مستثنى تلقائياً داخل `.gitignore`.

### 3. إضافة الفعاليات التجريبية (Seed)

لإضافة 3 فعاليات تجريبية (ورشة عمل، محاضرة، لقاء):

```bash
npm run seed
```

### 4. تشغيل الخادم

```bash
npm start
```

بعد التشغيل، يمكنك فتح المتصفح على الرابط:

- الموقع العام: `http://localhost:3000`
- دخول الإدارة: `http://localhost:3000/admin-login.html`

---

## النشر على Railway

1. أنشئ مشروعاً جديداً على Railway واربط المستودع.
2. أضف خدمة MongoDB أو استخدم رابط MongoDB Atlas.
3. أضف متغيرات البيئة التالية في **Railway Variables**:
   - `MONGODB_URI`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
   - `NODE_ENV=production`
   - (`PORT` يتم توفيره تلقائياً من Railway)
4. أمر البدء الافتراضي هو `npm start` (`node server.js`).

---

## هيكل المشروع

```text
├── models/
│   ├── Event.js           # موديل الفعاليات
│   └── Registration.js    # موديل التسجيلات والفهارس الفريدة
├── middleware/
│   ├── auth.js            # التحقق من صلاحية الأدمن
│   └── errorHandler.js    # معالجة الأخطاء الموحدة
├── routes/
│   ├── events.js          # مسارات API العامة
│   └── admin.js           # مسارات API الإدارية المحمية
├── utils/
│   └── validators.js      # التحقق من المدخلات ومنع الحقن على الخادم
├── public/                # ملفات الواجهة الأمامية (HTML / CSS / JS)
├── seed.js                # سكربت إضافة الفعاليات التجريبية
├── server.js              # نقطة تشغيل التطبيق
├── .env.example           # نموذج متغيرات البيئة
└── .gitignore             # الملفات والمجلدات المستثناة من Git
```
