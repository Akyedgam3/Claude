-- امتداد vRP (جهة العميل) - يعمل داخل سياق vRP
--
-- خط لعبة GTA V لا يحتوي على الحروف العربية، لذلك:
--  1) إشعارات vRP (notify / notifyPicture) تُعرض عبر NUI بدل إشعارات اللعبة.
--  2) النصوص التي تُرسل لدوال اللعبة مباشرة (أسماء العلامات على الخريطة) تُحوَّل إلى
--     مقابلها اللاتيني من cfg/arabic.lua حتى لا تظهر فارغة.

local cfg = module("vrp_arabic", "cfg/arabic")

local Arabic = class("Arabic", vRP.Extension)

-- STATIC

local function plain_gsub(s, find, repl)
  find = find:gsub("%p", "%%%0")
  repl = repl:gsub("%%", "%%%%")
  return (s:gsub(find, repl))
end

-- قائمة الاستبدال مرتبة من الأطول إلى الأقصر
local native_pairs = {}
for ar, en in pairs(cfg.native_names) do
  table.insert(native_pairs, {ar, en})
end
table.sort(native_pairs, function(a, b) return #a[1] > #b[1] end)

-- تحويل نص عربي إلى نص يمكن لخط اللعبة عرضه
function Arabic.nativeText(text)
  if type(text) ~= "string" or not text:find("[\128-\255]") then return text end

  for _, pair in ipairs(native_pairs) do
    text = plain_gsub(text, pair[1], pair[2])
  end

  text = text:gsub("[\128-\255]+", "") -- حذف ما تبقى من حروف غير لاتينية
  text = text:gsub("%(%s*%)", ""):gsub("%s+", " "):gsub("^%s+", ""):gsub("%s+$", "")

  if text == "" then return cfg.native_fallback end
  return text
end

-- METHODS

function Arabic:__construct()
  vRP.Extension.__construct(self)

  -- 1) الإشعارات عبر NUI
  if cfg.nui_notifications then
    local base = vRP.EXT.Base

    base.notify = function(_, msg)
      TriggerEvent("vrp_arabic:notify", { text = tostring(msg) })
    end

    base.notifyPicture = function(_, icon, ntype, sender, title, text)
      TriggerEvent("vrp_arabic:notify", {
        text = tostring(text or ""),
        title = sender and tostring(sender) or nil,
        subtitle = title and tostring(title) or nil
      })
    end

    -- واجهة الـ tunnel تحتفظ بالدوال الأصلية، لذلك نستبدلها أيضاً
    base.tunnel_interface.notify = function(msg) base:notify(msg) end
    base.tunnel_interface.notifyPicture = function(...) base:notifyPicture(...) end
  end

  -- 2) النصوص المرسلة لدوال اللعبة (أسماء العلامات)
  if cfg.fix_native_text then
    local add_string = AddTextComponentString
    rawset(_G, "AddTextComponentString", function(text)
      return add_string(Arabic.nativeText(text))
    end)

    local add_substring = AddTextComponentSubstringPlayerName
    rawset(_G, "AddTextComponentSubstringPlayerName", function(text)
      return add_substring(Arabic.nativeText(text))
    end)
  end
end

vRP:registerExtension(Arabic)
