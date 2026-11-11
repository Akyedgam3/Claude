fx_version "cerulean"
game "gta5"

name "vrp_arabic"
description "طبقة التعريب لـ vRP 2: إشعارات عربية عبر NUI + معالجة النصوص التي لا يدعمها خط اللعبة"
version "1.0.0"

dependency "vrp"

ui_page "nui/index.html"

server_scripts {
  "@vrp/lib/utils.lua",
  "server.lua"
}

client_scripts {
  "@vrp/lib/utils.lua",
  "client.lua"
}

files {
  "cfg/arabic.lua",
  "vrp_client.lua",
  "nui/index.html",
  "nui/style.css",
  "nui/app.js"
}
