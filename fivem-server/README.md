# سيرفر FiveM عربي — أساس vRP 2

أساس سيرفر FiveM جاهز مبني على **vRP 2** (النسخة الرسمية الأحدث من ImagicTheCat) ومعرَّب بالكامل، ليكون نقطة البداية لبناء سكربتات جديدة.

## التشغيل

### ويندوز
1. شغّل `start.bat` (ضغطتان).
2. أول مرة فقط: يُنزّل السكربت كل ما يلزم (FXServer، الموارد الافتراضية، oxmysql، وقاعدة بيانات MariaDB محمولة) ثم يطلب **مفتاح الترخيص**.
   - المفتاح مجاني من <https://portal.cfx.re> ← Server Keys ← Generate.
3. بعد ظهور السيرفر في النافذة، افتح FiveM واضغط `F8` واكتب: `connect localhost`

إذا كان عندك XAMPP أو أي MySQL يعمل على المنفذ 3306 فسيستخدمه السكربت بدل تنزيل MariaDB.

### لينكس
```bash
sudo apt install mariadb-server curl unzip xz-utils
```
```bash
./start.sh
```

> أول لاعب يدخل السيرفر (user id = 1) يحصل تلقائياً على مجموعتي `superadmin` و `admin`.
> تُنشأ جداول vRP في قاعدة البيانات تلقائياً عند أول تشغيل.

## محتوى المجلد

| المسار | الوصف |
|---|---|
| `server.cfg` | إعدادات السيرفر وترتيب تشغيل الموارد |
| `start.bat` / `scripts/start.ps1` | تجهيز وتشغيل على ويندوز |
| `start.sh` | تجهيز وتشغيل على لينكس |
| `resources/[vrp]/vrp` | إطار vRP 2 (من المصدر الرسمي، الإيداع `8d35fdf`) مع تعريب مجلد `cfg/` |
| `resources/[vrp]/vrp_oxmysql` | مشغّل قاعدة البيانات لـ vRP عبر oxmysql |
| `resources/[arabic]/vrp_arabic` | طبقة التعريب (انظر بالأسفل) |
| `resources/[local]` | مكان سكربتاتك الجديدة |

ملفات تُنزَّل عند أول تشغيل ولا تُرفع إلى Git: `server/`، `mariadb/`، `resources/[cfx-default]`، `resources/[standalone]/oxmysql`، `license.cfg`.

## ما الذي تم تعريبه

- **ملف اللغة** `resources/[vrp]/vrp/cfg/lang/ar.lua`: ترجمة كاملة لكل نصوص vRP (القوائم، الإشعارات، الشرطة، الهاتف، الحقيبة، الكراج...)، ومفعَّل عبر `cfg.lang = "ar"` في `cfg/base.lua`.
- **الواجهة** `cfg/gui.lua`: اتجاه من اليمين لليسار وخط يدعم العربية لقوائم vRP ونوافذ الإدخال.
- **الإعدادات**: أسماء الأغراض، المأكولات، المهارات، الوظائف، خدمات الهاتف، المخالفات، أجزاء المظهر، المتاجر الأساسية.
- بقيت بالإنجليزية عمداً: المعرّفات الداخلية (أسماء المجموعات والصلاحيات)، أسماء السيارات، ومعرّفات أنواع الكراجات ومتاجر الأسلحة في `cfg/garages.lua` و `cfg/shops.lua` — غيّرها كما تريد.

### مورد `vrp_arabic`

خط لعبة GTA V لا يحتوي على الحروف العربية، فالنص العربي المرسل لدوال اللعبة مباشرة يظهر فارغاً. هذا المورد يحل ذلك:

1. **الإشعارات**: يستبدل `notify` و `notifyPicture` في vRP بإشعارات NUI تدعم العربية ورموز ألوان GTA (`~r~`، `~g~`، `~n~`...).
2. **أسماء العلامات على الخريطة**: يحوّل العناوين العربية إلى مقابلها اللاتيني من `cfg/arabic.lua` (مثال: `متجر (بقالة)` ← `Shop (Food)`). عند إضافة عنوان عربي جديد لعلامة على الخريطة أضف مقابله في `cfg.native_names`.

عرض إشعار عربي من أي سكربت (جهة العميل):
```lua
exports.vrp_arabic:notify("تم الحفظ ~g~بنجاح")
```
ومن جهة السيرفر داخل امتداد vRP:
```lua
vRP.EXT.Base.remote._notify(user.source, "~g~أهلاً بك")
```

## كتابة سكربت جديد (امتداد vRP 2)

في vRP 2 تُكتب السكربتات كـ **امتدادات (Extensions)** تُحمَّل داخل سياق vRP. استخدم `resources/[arabic]/vrp_arabic` كقالب:

- `fxmanifest.lua`: يضمّن `@vrp/lib/utils.lua` للجهتين.
- `server.lua` / `client.lua`: يستدعيان `vRP.loadScript("اسم_المورد", "اسم_الملف")`.
- `vrp_server.lua` / `vrp_client.lua`: الصنف `class("Name", vRP.Extension)` ثم `vRP:registerExtension(Name)`.

التوثيق الرسمي: <https://vrp-framework.github.io/vRP>

## ملاحظات

- الصوت: `cfg/audio.lua` مضبوط على صوت FiveM الافتراضي (`cfg.vrp_voip = false`) حتى لا تحتاج سيرفر VoIP خارجي.
- قاعدة البيانات: الاتصال يُضبط من `mysql_connection_string` في `server.cfg` (الافتراضي: `root` بدون كلمة مرور، قاعدة `vrp`). غيّر كلمة المرور قبل فتح السيرفر للعامة.
- التراخيص: vRP و vrp_oxmysql برخصة MIT (ملفات `LICENSE` داخل كل مورد).
