# Football PWA - Online version (Ready to deploy)

هذه نسخة جاهزة للنشر على Vercel (serverless) وتدعم توقعات أونلاين عبر endpoint بسيط `/api/predict`.

## الملفات
- `index.html`, `style.css`, `app.js` — الواجهة الأمامية.
- `api/predict.js` — دالة سيرفرلس (Node) لمعالجة التوقعات.
- `manifest.json`, `sw.js` — لجعلها PWA.
- `package.json` — للـ metadata.

## نشر سريع على Vercel
1. سجل في https://vercel.com (أو استخدم حساب GitHub).
2. أنشئ مشروع جديد واربطه بالمجلد هذا أو ادفعه إلى GitHub ثم اختَر repository للنشر.
3. Vercel سيتعرّف تلقائياً على `api/` كدوال سيرفرلس وسيعرض الموقع بعد دقائق.
4. بعد النشر افتح الموقع من الآيفون واضغط Share → Add to Home Screen لتحويله لتطبيق.

## تطوير لاحق
- لربط بيانات حقيقية استخدم API مثل football-data.org أو API-Football، وحدث `api/predict.js` ليجلب سجلات تاريخية ويحسب المتوسطات ويعيد نتائج أدق.
- إذا تحب أقدر أضبطلك ربط مع API مدفوع أو أرفع المشروع لك على Vercel مباشرة.

صنع لك يا شكو — لو حابب أحضّر النسخة مضغوطة ZIP للتحميل أعمل ذلك دلوقتي.
