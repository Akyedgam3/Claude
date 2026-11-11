-- هذا الملف يعمل داخل سياق مورد vrp_arabic (وليس سياق vRP)،
-- لذلك SendNUIMessage هنا يرسل إلى واجهة vrp_arabic.

local Proxy = module("vrp", "lib/Proxy")
local vRP = Proxy.getInterface("vRP")

-- تحميل امتداد العميل داخل سياق vRP
async(function()
  vRP.loadScript("vrp_arabic", "vrp_client")
end)

-- استقبال الإشعارات من امتداد vRP وعرضها في NUI
AddEventHandler("vrp_arabic:notify", function(data)
  SendNUIMessage({ act = "notify", data = data })
end)

-- يمكن لأي سكربت آخر عرض إشعار عربي:
--   exports.vrp_arabic:notify("تم الحفظ ~g~بنجاح")
--   exports.vrp_arabic:notify("نص الرسالة", { title = "العنوان", duration = 8000 })
exports("notify", function(text, options)
  local data = options or {}
  data.text = text
  SendNUIMessage({ act = "notify", data = data })
end)
