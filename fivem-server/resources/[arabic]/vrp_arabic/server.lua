-- تحميل امتداد السيرفر داخل سياق vRP
local Proxy = module("vrp", "lib/Proxy")
local vRP = Proxy.getInterface("vRP")

async(function()
  vRP.loadScript("vrp_arabic", "vrp_server")
end)
