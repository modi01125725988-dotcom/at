# 🍕 Etlob Ya Fandem - موقع طلبات متكامل

## نظرة عامة | Overview

موقع طلبات احترافي متكامل مبني بالكامل باستخدام HTML, CSS, و JavaScript فقط. يتميز بواجهة مستخدم جذابة، قاعدة بيانات ثابتة باستخدام LocalStorage، ونظام صلاحيات متقدم.

A professional ordering platform built entirely with HTML, CSS, and JavaScript. Features an attractive UI, persistent database using LocalStorage, and advanced permission system.

---

## 🌟 المميزات الرئيسية | Main Features

### ✅ للعملاء | For Customers
- ✨ تسجيل حساب جديد بإيميل وكلمة مرور
- 🔐 تسجيل دخول آمن
- 📦 إنشاء طلبات جديدة
- 📍 تحديد الموقع الجغرافي تلقائياً
- 📊 متابعة جميع الطلبات
- 🔄 تصنيف الطلبات حسب الحالة
- 📱 واجهة متجاوبة مع جميع الأجهزة

### 🔒 للمدير | For Admin
- 🎯 دخول آمن بكود وباسورد ثابتين
- 📈 لوحة تحكم شاملة بالإحصائيات
- 👥 عرض جميع العملاء وإدارتهم
- 📦 التحكم الكامل في جميع الطلبات
- ✏️ تعديل حالة أي طلب
- 🗑️ حذف الطلبات والعملاء
- 🖨️ طباعة الطلبات
- 📊 تصدير البيانات إلى Excel و Word
- 📧 نظام إشعارات للطلبات الجديدة
- 🔄 تحديث تلقائي للبيانات
- 💾 نسخ احتياطي للبيانات

### 💾 قاعدة البيانات | Database
- ثابتة ولا تفقد البيانات أبداً (LocalStorage)
- تخزين جميع الحسابات والطلبات
- إحصائيات تتحدث تلقائياً
- سجل كامل لجميع العمليات

---

## 📁 هيكل المشروع | Project Structure

```
etlob-ya-fandem/
│
├── index.html              # الصفحة الرئيسية والتسجيل
├── dashboard.html          # لوحة تحكم العميل
├── admin.html              # لوحة تحكم المدير
│
├── styles/
│   ├── main.css           # تنسيقات الصفحة الرئيسية
│   ├── dashboard.css      # تنسيقات لوحة العميل
│   └── admin.css          # تنسيقات لوحة المدير
│
├── js/
│   ├── database.js        # قاعدة البيانات المركزية
│   ├── main.js           # منطق الصفحة الرئيسية
│   ├── dashboard.js      # منطق لوحة العميل
│   └── admin.js          # منطق لوحة المدير
│
└── README.md             # هذا الملف
```

---

## 🚀 كيفية الاستخدام | How to Use

### 1️⃣ تشغيل الموقع | Run the Website
```bash
# فقط افتح ملف index.html في المتصفح
# Just open index.html in your browser
```

لا يحتاج الموقع لأي خادم - يعمل مباشرة من الملفات!

The website doesn't need a server - it works directly from files!

### 2️⃣ تسجيل حساب جديد | Register New Account
1. افتح الصفحة الرئيسية
2. اضغط على "Register | سجل الآن"
3. أدخل بياناتك (الاسم، الإيميل، الهاتف، كلمة المرور)
4. اضغط "Register | تسجيل"
5. سيتم تسجيل دخولك تلقائياً

### 3️⃣ إنشاء طلب | Create Order
1. سجل دخولك إلى حسابك
2. اضغط "New Order | طلب جديد"
3. أدخل تفاصيل الطلب
4. حدد العنوان أو استخدم الموقع الحالي
5. اضغط "Submit Order | إرسال الطلب"

### 4️⃣ الدخول كمدير | Login as Admin

**بيانات دخول المدير الثابتة:**
- **الكود:** `202510040`
- **الباسورد:** `poiulkjhm`

**طريقة الدخول:**
1. اضغط على شعار الموقع "🍕 Etlob Ya Fandem" في أعلى الصفحة
2. ستظهر نافذة سرية لإدخال بيانات المدير
3. أدخل الكود والباسورد
4. اضغط "Access | دخول"

---

## 🎨 التصميم والألوان | Design & Colors

### نظام الألوان | Color Scheme
- **الرئيسي:** `#667eea` - `#764ba2` (بنفسجي متدرج)
- **الأخضر:** `#56ab2f` - `#a8e063` (للنجاح)
- **الأحمر:** `#f5576c` - `#f093fb` (للتحذيرات)
- **الخلفية:** `#f5f7fa` - `#c3cfe2` (رمادي فاتح)

### التجاوب | Responsiveness
- ✅ متجاوب مع الموبايل (Mobile)
- ✅ متجاوب مع التابلت (Tablet)
- ✅ متجاوب مع سطح المكتب (Desktop)

---

## 🔒 الأمان والصلاحيات | Security & Permissions

### حماية البيانات | Data Protection
- ✅ كل مستخدم لا يرى إلا طلباته الخاصة
- ✅ صلاحيات المدير محمية بكود وباسورد
- ✅ لا يمكن الوصول للوحة المدير بدون تسجيل دخول

### بيانات الأدمن الثابتة | Fixed Admin Credentials
```javascript
الكود: 202510040
الباسورد: poiulkjhm
```

**⚠️ مهم:** في التطبيق الحقيقي، يجب:
1. تشفير كلمات المرور
2. استخدام قاعدة بيانات حقيقية (MySQL, MongoDB, etc.)
3. إضافة SSL/HTTPS
4. استخدام JWT للمصادقة

---

## 📊 قاعدة البيانات | Database

### الجداول المستخدمة | Tables Used
1. **etlob_users** - بيانات المستخدمين
2. **etlob_orders** - جميع الطلبات
3. **etlob_stats** - الإحصائيات العامة
4. **etlob_admin_settings** - إعدادات المدير
5. **etlob_notifications** - سجل الإشعارات

### مثال على بيانات المستخدم | User Data Example
```json
{
  "id": "id_1234567890_abc123",
  "name": "Ahmed Ali",
  "email": "ahmed@example.com",
  "phone": "+20 123 456 7890",
  "password": "123456",
  "createdAt": "2025-01-15T10:30:00.000Z",
  "totalOrders": 5
}
```

### مثال على بيانات الطلب | Order Data Example
```json
{
  "id": "id_1234567890_xyz789",
  "userId": "id_1234567890_abc123",
  "userEmail": "ahmed@example.com",
  "userName": "Ahmed Ali",
  "details": "2 Pizza Margherita, 1 Cola",
  "address": "123 Main Street, Cairo",
  "location": {
    "latitude": 30.0444,
    "longitude": 31.2357
  },
  "phone": "+20 123 456 7890",
  "notes": "Extra cheese please",
  "status": "pending",
  "adminNotes": "",
  "createdAt": "2025-01-15T12:00:00.000Z",
  "updatedAt": "2025-01-15T12:00:00.000Z"
}
```

---

## 🛠️ التطوير المستقبلي | Future Development

### مقترحات للتحسين | Improvement Suggestions

1. **Backend Integration**
   - ربط بقاعدة بيانات حقيقية (MySQL/MongoDB)
   - إضافة API باستخدام Node.js/PHP
   - إضافة نظام مصادقة JWT

2. **Payment System**
   - دمج بوابة دفع إلكتروني
   - إضافة سلة المشتريات
   - حساب الأسعار والضرائب

3. **Notifications**
   - إشعارات Push للعملاء
   - إرسال إيميلات حقيقية
   - رسائل SMS للطلبات

4. **Advanced Features**
   - نظام تقييم وتعليقات
   - برنامج ولاء ونقاط
   - عروض وخصومات
   - تتبع الطلب على الخريطة

5. **Admin Dashboard**
   - تقارير مفصلة
   - رسوم بيانية
   - تحليل المبيعات
   - إدارة المنتجات

---

## 📱 التوافق | Compatibility

### المتصفحات المدعومة | Supported Browsers
- ✅ Chrome (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

### متطلبات النظام | System Requirements
- متصفح حديث يدعم HTML5
- JavaScript مفعّل
- دعم LocalStorage
- إذن الوصول للموقع الجغرافي (اختياري)

---

## 📝 ملاحظات مهمة | Important Notes

### LocalStorage
- البيانات محفوظة في متصفح المستخدم
- لن تُحذف إلا بمسح بيانات المتصفح
- كل متصفح له بيانات منفصلة
- الحد الأقصى: ~5-10 MB

### الموقع الجغرافي | Geolocation
- يحتاج إذن المستخدم
- يعمل فقط مع HTTPS (أو localhost)
- دقة الموقع تعتمد على الجهاز

### الأداء | Performance
- الموقع سريع جداً (لا يوجد خادم)
- جميع العمليات محلية
- لا يحتاج اتصال بالإنترنت بعد تحميل الصفحة

---

## 🎓 تعليمات للمطورين | Developer Instructions

### تخصيص الموقع | Customize the Site

1. **تغيير الألوان:**
   - افتح ملفات CSS
   - ابحث عن `linear-gradient`
   - غيّر قيم الألوان

2. **إضافة حقول جديدة:**
   - عدّل `database.js` لإضافة حقول جديدة
   - حدّث HTML Forms
   - عدّل JavaScript للتعامل مع الحقول الجديدة

3. **تغيير بيانات الأدمن:**
   - افتح `database.js`
   - ابحث عن `ADMIN_CREDENTIALS`
   - غيّر القيم

4. **إضافة صفحات جديدة:**
   - أنشئ ملف HTML جديد
   - أنشئ ملف CSS مقابل
   - أضف منطق JavaScript

---

## 🐛 استكشاف الأخطاء | Troubleshooting

### المشاكل الشائعة | Common Issues

**1. لا يتم حفظ البيانات:**
- تأكد من تفعيل LocalStorage في المتصفح
- تأكد من عدم استخدام وضع التصفح الخاص

**2. لا يعمل الموقع الجغرافي:**
- امنح إذن الوصول للموقع
- استخدم HTTPS أو localhost
- تأكد من تفعيل GPS في الجهاز

**3. لا تظهر الإشعارات:**
- تحقق من Console للأخطاء
- تأكد من تحميل جميع الملفات

**4. مشاكل في التصميم:**
- تأكد من تحميل ملفات CSS بشكل صحيح
- امسح ذاكرة المتصفح (Ctrl + F5)

---

## 📞 الدعم | Support

للأسئلة أو المشاكل، يمكنك:
- فحص الكود في Console (F12)
- التأكد من تحميل جميع الملفات
- قراءة التعليقات داخل الكود

---

## ⚖️ الترخيص | License

هذا المشروع مفتوح المصدر ومتاح للاستخدام التعليمي والتجاري.

This project is open source and available for educational and commercial use.

---

## 🎉 شكراً | Thank You

شكراً لاستخدام **Etlob Ya Fandem**!

Thank you for using **Etlob Ya Fandem**!

---

**© 2025 Etlob Ya Fandem. All rights reserved | جميع الحقوق محفوظة**