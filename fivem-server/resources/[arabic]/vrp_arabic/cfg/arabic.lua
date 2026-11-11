-- إعدادات طبقة التعريب (تُحمَّل جهة العميل)

local cfg = {}

-- عرض إشعارات vRP عبر NUI (ضروري لظهور العربية)
cfg.nui_notifications = true

-- تحويل النصوص العربية المرسلة لخط اللعبة (أسماء العلامات على الخريطة) إلى مقابل لاتيني
cfg.fix_native_text = true

-- النص البديل إذا لم يوجد مقابل لاتيني
cfg.native_fallback = "Point"

-- عربي => لاتيني (يُستخدم لأسماء العلامات على الخريطة فقط)
-- عند إضافة عناوين عربية جديدة في إعدادات vRP أضف مقابلها هنا.
cfg.native_names = {
  -- عناوين من ملف اللغة
  ["صراف آلي"] = "ATM",
  ["غرفة التجارة"] = "Chamber of Commerce",
  ["البلدية"] = "City Hall",
  ["حاسوب الشرطة"] = "Police PC",
  ["غرفة الملابس"] = "Cloakroom",
  ["متجر المظهر"] = "Skinshop",
  ["متجر"] = "Shop",
  ["كراج"] = "Garage",
  ["المُخبر"] = "Informer",
  ["صندوق"] = "Chest",
  ["مطلوب مستوى"] = "Wanted",
  ["العنوان"] = "Home",
  ["رسالة موقع"] = "SMS Position",
  -- متاجر
  ["بقالة"] = "Food",
  ["مواد كيميائية"] = "Chemicals",
  ["صيدلية"] = "Drugstore",
  ["أدوات"] = "Tools",
  -- وظائف وخدمات
  ["مكتب التوظيف"] = "Jobs",
  ["التوظيف - الشرطة"] = "Police job",
  ["التوظيف - الإسعاف"] = "Emergency job",
  ["الشرطة"] = "Police",
  ["شرطة"] = "Police",
  ["الإسعاف"] = "Emergency",
  ["إسعاف"] = "Emergency",
  ["تاكسي"] = "Taxi",
  ["ميكانيكي"] = "Repair",
  ["المهام"] = "Missions",
  ["صندوق المصادرات"] = "Seized chest",
  -- خريطة
  ["نادي رياضي"] = "Body training",
  ["حقل الخوخ"] = "Peaches field",
  ["بيع الخوخ"] = "Peaches resale",
  ["منجم الذهب"] = "Gold deposit",
  ["معالجة الذهب"] = "Gold processing",
  ["تكرير الذهب"] = "Gold refinement",
  ["بيع الذهب"] = "Gold resale"
}

return cfg
