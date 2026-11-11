
local cfg = {}

-- size of the sms history
cfg.sms_history = 15

-- maximum size of an sms
cfg.sms_size = 500

-- duration of a sms position marker (in seconds)
cfg.smspos_duration = 300

-- {ent,cfg} will fill cfg.title, cfg.pos
cfg.smspos_map_entity = {"PoI", {blip_id = 162, blip_color = 37}}

cfg.clear_phone_on_death = true

-- phone sounds (playAudioSource)
cfg.dialing_sound = "sounds/phone_dialing.ogg" -- loop
cfg.ringing_sound = "sounds/phone_ringing.ogg" -- loop
cfg.sms_sound = "sounds/phone_sms.ogg"

-- phone voice config (see Audio:registerVoiceChannel)
cfg.phone_voice = {
}

cfg.phone_call_css = [[
.div_phone_call{
  position: absolute;
  right: 0;
  top: 35%;
  margin: 6px;
  width: 200px;
  overflow: hidden;
  font-weight: bold;
  border-radius: 8px;
  padding: 5px;
  color: #3facff;
  background-color: rgb(0,0,0,0.75);
}

.div_phone_call:before{
  content: "\260E";
  color: white;
  padding-right: 5px;
}
]]

-- define phone services
-- map_entity: {ent,cfg} will fill cfg.title, cfg.pos
-- alert_time (alert blip display duration in seconds)
-- alert_permission (permission required to receive the alert)
-- alert_notify (notification received when an alert is sent)
-- notify (notification when sending an alert)
cfg.services = {
  ["الشرطة"] = {
    map_entity = {"PoI", {blip_id = 304, blip_color = 38}},
    alert_time = 300, -- 5 minutes
    alert_permission = "police.service",
    alert_notify = "~r~بلاغ للشرطة:~n~~s~",
    notify = "~b~تم الاتصال بالشرطة.",
    answer_notify = "~b~الشرطة في الطريق إليك."
  },
  ["الإسعاف"] = {
    map_entity = {"PoI", {blip_id = 153, blip_color = 1}},
    alert_time = 300, -- 5 minutes
    alert_permission = "emergency.service",
    alert_notify = "~r~بلاغ للإسعاف:~n~~s~",
    notify = "~b~تم الاتصال بالإسعاف.",
    answer_notify = "~b~الإسعاف في الطريق إليك."
  },
  ["تاكسي"] = {
    map_entity = {"PoI", {blip_id = 198, blip_color = 5}},
    alert_time = 300,
    alert_permission = "taxi.service",
    alert_notify = "~y~طلب تاكسي:~n~~s~",
    notify = "~y~تم طلب تاكسي.",
    answer_notify = "~y~التاكسي في الطريق إليك."
  },
  ["ميكانيكي"] = {
    map_entity = {"PoI", {blip_id = 446, blip_color = 5}},
    alert_time = 300,
    alert_permission = "repair.service",
    alert_notify = "~y~طلب ميكانيكي:~n~~s~",
    notify = "~y~تم طلب ميكانيكي.",
    answer_notify = "~y~الميكانيكي في الطريق إليك."
  }
}

-- define phone announces
-- image: background image for the announce (800x150 px)
-- price: amount to pay to post the announce
-- description (optional)
-- permission (optional): permission required to post the announce
cfg.announces = {
  ["إداري"] = {
    --image = "nui://vrp_mod/announce_admin.png",
    image = "http://i.imgur.com/kjDVoI6.png",
    price = 0,
    description = "للإدارة فقط.",
    permission = "admin.announce"
  },
  ["الشرطة"] = {
    --image = "nui://vrp_mod/announce_police.png",
    image = "http://i.imgur.com/DY6DEeV.png",
    price = 0,
    description = "للشرطة فقط، مثال: إعلان عن مطلوب.",
    permission = "police.announce"
  },
  ["تجاري"] = {
    --image = "nui://vrp_mod/announce_commercial.png",
    image = "http://i.imgur.com/b2O9WMa.png",
    description = "إعلانات تجارية (بيع، شراء، عمل).",
    price = 5000
  },
  ["مناسبة"] = {
    --image = "nui://vrp_mod/announce_party.png",
    image = "http://i.imgur.com/OaEnk64.png",
    description = "تنظّم مناسبة ؟ أخبر الجميع بالموعد.",
    price = 5000
  }
}

return cfg

