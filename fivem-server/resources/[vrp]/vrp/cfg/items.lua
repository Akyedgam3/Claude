
local cfg = {}

-- (see vRP.EXT.Inventory:defineItem)
-- map of id => {name, description, menu_builder, weight}
--- name: display name, value or genfunction(args)
--- description: value or genfunction(args) (html)
--- menu_builder: (optional) genfunction(args, menu)
--- weight: (optional) value or genfunction(args)
--
-- genfunction are functions returning a correct value as: function(args, ...)
-- where args is a list of {base_idname,args...}
cfg.items = {
  ["gold_ore"] = {"خام الذهب","",nil,1},
  ["gold_processed"] = {"ذهب معالج","",nil,1.2},
  ["gold_ingot"] = {"سبيكة ذهب","",nil,12},
  ["gold_catalyst"] = {"محفّز الذهب","يُستخدم لتحويل الذهب المعالج إلى سبائك.",nil,0.1},
  ["weed"] = {"ورق حشيش", "", nil, 0.05},
  ["weed_processed"] = {"حشيش معالج", "", nil, 0.1},
  ["demineralized_water"] = {"ماء مقطّر (1 لتر)","",nil,1}
}

return cfg
