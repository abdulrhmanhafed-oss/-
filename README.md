# استغفار

## 1) التشغيل فورًا (بدون أي إعداد)
ارفع المجلد كما هو على أي استضافة HTTPS مجانية (Netlify / Vercel / GitHub Pages) ثم افتح الرابط:
- أندرويد: Chrome ← ⋮ ← «تثبيت التطبيق».
- آيفون: Safari ← مشاركة ← «إضافة إلى الشاشة الرئيسية».
الدخول بالاسم يعمل مباشرة، لكن البيانات تبقى على الجهاز فقط (بدون مزامنة بين المستخدمين).

## 2) المزامنة وتسجيل Google (Firebase)
1. أنشئ مشروعًا في console.firebase.google.com.
2. فعّل Authentication ← Sign-in method: Google + Anonymous.
3. فعّل Firestore Database، وضع القواعد:
   rules_version='2'; service cloud.firestore { match /databases/{d}/documents {
     match /users/{u} { allow read: if request.auth!=null; allow write: if request.auth.uid==u && request.resource.data.total is int; }
     match /groups/{g} { allow read, write: if request.auth!=null; }
     match /posts/{p} { allow read, write: if request.auth!=null; } } }
4. أضف تطبيق ويب، وانسخ الإعدادات داخل config.js.
5. أضف نطاق استضافتك في Authentication ← Authorized domains.

## 3) ملفات APK و IPA الحقيقية (Capacitor)
npm install && npx cap add android && npx cap add ios
npm run android   (يفتح Android Studio ← Build ← Build APK/AAB)
npm run ios       (يتطلب Mac + Xcode + حساب Apple Developer)
لتسجيل Google داخل التطبيق الأصلي: اتبع إعداد @capacitor-firebase/authentication (ملف google-services.json و GoogleService-Info.plist).

## القرآن والفيديو
- نص المصحف (الرسم العثماني) يُحمَّل من واجهة api.alquran.cloud عند أول قراءة لكل سورة، ثم يُحفظ للقراءة دون إنترنت.
- قسم «مرئيات»: الصق أي رابط فيديو أو قائمة تشغيل من يوتيوب، أو ضع معرّف قائمة قناة محددة في config.js (YT_PLAYLIST).
 
