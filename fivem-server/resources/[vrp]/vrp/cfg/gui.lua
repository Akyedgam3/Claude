
-- gui config file

local cfg = {}

-- CSS إضافي لتخصيص الواجهة (تم ضبطه للعربية RTL)
-- additional CSS loaded to customize the gui display (see gui/design.css to know the available css elements)
-- it is not recommended to modify the vRP core files outside the cfg/ directory, create a new resource instead
-- you can load external images/fonts/etc using the NUI absolute path: nui://my_resource/myfont.ttf
-- example, changing the gui font (suppose a vrp_mod resource containing a custom font)
cfg.css = [[
/* واجهة عربية: اتجاه من اليمين لليسار وخط يدعم العربية */
body{
  font-family: "Segoe UI", Tahoma, "Noto Sans Arabic", Arial, sans-serif;
}

.menu, .menu_description, .wprompt, .announce, .request_manager,
.div_mission, .div_phone_call, .radio_display{
  direction: rtl;
}

.menu .options > div, .menu_description, .wprompt, .wprompt textarea{
  text-align: right;
}

.menu h1{
  background-color: rgba(0,122,61,0.85);
}

.div_money{
  direction: ltr;
}
]]

-- list of static menu types (map of name => {.title,.blipid,.blipcolor,.permissions (optional)})
-- static menus are menu with choices defined by menu builders (named "static:name" and with the player parameter)
cfg.static_menu_types = {
  ["missions"] = { -- example of a mission menu that can be filled by other resources
    title = "المهام",
    blipid = 205, 
    blipcolor = 5
  }
}

-- list of static menu points
cfg.static_menus = {
  {"missions", 1855.13940429688,3688.68579101563,34.2670478820801}
}

return cfg
