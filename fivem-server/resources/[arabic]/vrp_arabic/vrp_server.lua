-- امتداد vRP (جهة السيرفر) - يعمل داخل سياق vRP
-- استخدمه كنقطة بداية لسكربتاتك: أضف أحداثاً (event) ودوال tunnel/proxy هنا.

local Arabic = class("Arabic", vRP.Extension)

function Arabic:__construct()
  vRP.Extension.__construct(self)
end

Arabic.event = {}

-- مثال: يُستدعى عند ظهور اللاعب
function Arabic.event:playerSpawn(user, first_spawn)
  if first_spawn then
    self:log("دخل اللاعب user_id="..tostring(user.id))
  end
end

vRP:registerExtension(Arabic)
