-- اللغة العربية لـ vRP 2
-- ملاحظة: رموز الألوان (~r~ ~g~ ~b~ ~s~ ~n~ ...) يحوّلها مورد vrp_arabic إلى ألوان داخل إشعارات NUI.

local lang = {
  common = {
    welcome = "أهلاً بك. استخدم أسهم لوحة المفاتيح للتنقل في القائمة.~n~آخر دخول: {1}",
    no_player_near = "~r~لا يوجد لاعب بالقرب منك.",
    invalid_value = "~r~قيمة غير صحيحة.",
    invalid_name = "~r~اسم غير صحيح.",
    not_found = "~r~غير موجود.",
    request_refused = "~r~تم رفض الطلب.",
    wearing_uniform = "~r~انتبه، أنت ترتدي زياً رسمياً.",
    not_allowed = "~r~غير مسموح.",
    must_wait = "~r~يجب الانتظار {1} ثانية قبل تنفيذ هذا الإجراء.",
    menu = {
      title = "القائمة"
    }
  },
  characters = {
    title = "[الشخصيات]",
    character = {
      title = "#{1}: {2} {3}",
      error = "~r~شخصية غير صحيحة."
    },
    create = {
      title = "إنشاء",
      error = "~r~تعذّر إنشاء شخصية جديدة."
    },
    delete = {
      title = "حذف",
      prompt = "رقم الشخصية المراد حذفها ؟",
      error = "~r~تعذّر حذف الشخصية #{1}."
    }
  },
  login = {
    info = {
      title = "معلومات الدخول",
      description = "<em>في القائمة البيضاء: </em>{1}<br /><em>محظور: </em>{2}<br /><em>سبب الحظر: </em>{3}<br /><br />(اضغط تأكيد للتحديث)"
    },
    ban = {
      title = "حظر",
      prompt_duration = "المدة (-1: \"دائم\"، X: ثوانٍ، Xm: دقائق، Xh: ساعات، Xd: أيام):",
      prompt_reason = "السبب: "
    },
    unban = {
      title = "فك الحظر"
    },
    whitelist = {
      title = "إضافة للقائمة البيضاء"
    },
    unwhitelist = {
      title = "إزالة من القائمة البيضاء"
    }
  },
  admin = {
    title = "الإدارة",
    call_admin = {
      title = "طلب إداري",
      prompt = "اشرح مشكلتك: ",
      notify_taken = "استلم أحد الإداريين طلبك.",
      notify_already_taken = "تم استلام هذا الطلب مسبقاً.",
      request = "طلب إداري (user_id = {1}) استلام/انتقال إليه ؟: {2}"
    },
    tptocoords = {
      title = "انتقال إلى إحداثيات",
      prompt = "الإحداثيات x,y,z: "
    },
    tptomarker = {
      title = "انتقال إلى العلامة"
    },
    noclip = {
      title = "وضع الطيران (Noclip)"
    },
    coords = {
      title = "الإحداثيات",
      hint = "انسخ الإحداثيات باستخدام Ctrl-A ثم Ctrl-C"
    },
    custom_upper_emote = {
      title = "حركة مخصصة (علوية)",
      prompt = "تسلسل الحركات ('dict anim optional_loops' في كل سطر): "
    },
    custom_full_emote = {
      title = "حركة مخصصة (كاملة)"
    },
    custom_emote_task = {
      title = "مهمة حركة مخصصة",
      prompt = "اسم المهمة: "
    },
    custom_sound = {
      title = "صوت مخصص",
      prompt = "الصوت 'dict name': "
    },
    custom_model = {
      title = "مجسّم مخصص",
      prompt = "اسم المجسّم أو الـ hash: "
    },
    custom_audiosource = {
      title = "مصدر صوت مخصص",
      prompt = "مصدر الصوت: name=url، اترك الرابط فارغاً لحذف المصدر."
    },
    users = {
      title = "اللاعبون",
      by_id = {
        title = "> بحث بالرقم",
        prompt = "رقم اللاعب: "
      },
      user = {
        title = "#{1}: {2}",
        info = {
          title = "معلومات",
          description = "<em>العنوان: </em>{1}<br /><em>المصدر: </em>{2}<br /><em>آخر دخول: </em>{3}<br /><em>رقم الشخصية: </em>{4}<br /><br /><br />(اضغط تأكيد للتحديث)"
        },
        kick = {
          title = "طرد",
          prompt = "السبب: "
        },
        tptome = {
          title = "إحضاره إليّ"
        },
        tpto = {
          title = "الانتقال إليه"
        },
        groups = {
          title = "المجموعات",
          description = "{1}<br /><br />(اضغط تأكيد للتحديث)"
        },
        group_add = {
          title = "إضافة مجموعة",
          prompt = "المجموعة المراد إضافتها: "
        },
        group_remove = {
          title = "إزالة مجموعة",
          prompt = "المجموعة المراد إزالتها: "
        },
        give_money = {
          title = "إعطاء مال",
          prompt = "المبلغ: "
        },
        give_item = {
          title = "إعطاء غرض",
          prompt = "المعرّف الكامل للغرض: ",
          prompt_amount = "الكمية: ",
          notify_failed = "غرض غير صحيح أو الحقيبة ممتلئة."
        }
      }
    }
  },
  weapon = {
    -- ترجمة الأسلحة حسب اسم السلاح في GTA 5 (بأحرف صغيرة)
    pistol = "مسدس",
    combatpistol = "مسدس قتالي",
    stungun = "صاعق كهربائي",
    nightstick = "هراوة",
    flashlight = "كشاف",
    knife = "سكين",
    bat = "مضرب",
    smg = "رشاش خفيف",
    assaultrifle = "بندقية هجومية",
    carbinerifle = "بندقية كاربين",
    pumpshotgun = "شوزن",
    sniperrifle = "قناصة"
  },
  item = {
    medkit = {
      name = "حقيبة إسعاف",
      description = "تُستخدم لإنعاش الأشخاص فاقدي الوعي."
    },
    repairkit = {
      name = "عدة تصليح",
      description = "تُستخدم لتصليح المركبات."
    },
    dirty_money = {
      name = "أموال غير شرعية",
      description = "أموال مكتسبة بطرق غير قانونية."
    },
    money = {
      name = "نقود",
      description = "رزمة نقود.",
      unpack = {
        title = "فك الرزمة",
        prompt = "كم تريد أن تفك ؟ (الحد الأقصى {1})"
      }
    },
    money_binder = {
      name = "رابطة نقود",
      description = "تُستخدم لحزم 1000$ من النقود.",
      bind = {
        title = "حزم النقود"
      }
    },
    wbody = {
      name = "سلاح {1}",
      description = "جسم سلاح {1}.",
      equip = {
        title = "تجهيز"
      }
    },
    wammo = {
      name = "ذخيرة {1}",
      name_box = "ذخيرة {1} x{2}",
      description = "ذخيرة لسلاح {1}.",
      load = {
        title = "تعبئة",
        prompt = "الكمية المراد تعبئتها ؟ (الحد الأقصى {1})"
      },
      open = {
        title = "فتح"
      }
    },
    bulletproof_vest = {
      name = "سترة واقية",
      description = "حماية مفيدة من الرصاص.",
      wear = {
        title = "ارتداء"
      }
    }
  },
  edible = {
    liquid = {
      action = "شرب",
      notify = "~b~تشرب {1}."
    },
    solid = {
      action = "أكل",
      notify = "~o~تأكل {1}."
    },
    drug = {
      action = "تناول",
      notify = "~g~تتناول {1}."
    }
  },
  survival = {
    starving = "جائع",
    thirsty = "عطشان",
    coma_display = [[أنت في غيبوبة، يمكنك الاستسلام <span class="key">[زر القفز]</span> أو انتظار المساعدة (أقل مدة <span class="countdown" data-duration="{1}"></span>).<br /> المتبقي <span class="countdown" data-duration="{2}"></span>.]]
  },
  money = {
    display = "<span class=\"symbol\">$</span>{1}",
    given = "أعطيت ~r~${1}.",
    received = "استلمت ~g~${1}.",
    not_enough = "~r~لا تملك مالاً كافياً.",
    paid = "دفعت ~r~${1}.",
    give = {
      title = "إعطاء مال",
      description = "أعطِ مالاً لأقرب لاعب.",
      prompt = "المبلغ المراد إعطاؤه:"
    },
    transformer_recipe = "${1}<br />"
  },
  inventory = {
    title = "الحقيبة",
    description = "افتح الحقيبة.",
    iteminfo = "({1})<br /><br />{2}<br /><em>{3} كغ</em>",
    info_weight = "الوزن {1}/{2} كغ",
    give = {
      title = "إعطاء",
      description = "أعطِ أغراضاً لأقرب لاعب.",
      prompt = "الكمية المراد إعطاؤها (الحد الأقصى {1}):",
      given = "أعطيت ~r~{1} ~s~{2}.",
      received = "استلمت ~g~{1} ~s~{2}.",
    },
    trash = {
      title = "رمي",
      description = "إتلاف الأغراض.",
      prompt = "الكمية المراد رميها (الحد الأقصى {1}):",
      done = "رميت ~r~{1} ~s~{2}."
    },
    missing = "~r~ينقصك {2} {1}.",
    full = "~r~الحقيبة ممتلئة.",
    chest = {
      title = "صندوق",
      already_opened = "~r~هذا الصندوق مفتوح من قبل شخص آخر.",
      full = "~r~الصندوق ممتلئ.",
      take = {
        title = "أخذ",
        prompt = "الكمية المراد أخذها (الحد الأقصى {1}):"
      },
      put = {
        title = "وضع",
        prompt = "الكمية المراد وضعها (الحد الأقصى {1}):"
      }
    },
    transformer_recipe = "{2} {1}<br />"
  },
  atm = {
    title = "صراف آلي",
    info = {
      title = "معلومات",
      bank = "الرصيد البنكي: ${1}"
    },
    deposit = {
      title = "إيداع",
      description = "من المحفظة إلى البنك",
      prompt = "أدخل المبلغ المراد إيداعه:",
      deposited = "تم إيداع ~r~${1}~s~."
    },
    withdraw = {
      title = "سحب",
      description = "من البنك إلى المحفظة",
      prompt = "أدخل المبلغ المراد سحبه:",
      withdrawn = "تم سحب ~g~${1}~s~.",
      not_enough = "~r~لا تملك رصيداً كافياً في البنك."
    }
  },
  business = {
    title = "غرفة التجارة",
    identity = {
      title = "الشركة",
      info = "<em>الاسم: </em>{1}<br /><em>رأس المال: </em>${2}"
    },
    directory = {
      title = "الدليل",
      description = "دليل الشركات.",
      dprev = "> السابق",
      dnext = "> التالي",
      info = "<em>رأس المال: </em>${1}<br /><em>المالك: </em>{2} {3}<br /><em>رقم السجل: </em>{4}<br /><em>الهاتف: </em>{5}"
    },
    info = {
      title = "معلومات الشركة",
      info = "<em>الاسم: </em>{1}<br /><em>رأس المال: </em>${2}<br /><em>تحويل رأس المال: </em>${3}<br /><br/>تحويل رأس المال هو المبلغ المحوَّل خلال الفترة الاقتصادية للشركة، والحد الأقصى هو رأس مال الشركة."
    },
    addcapital = {
      title = "إضافة رأس مال",
      description = "أضف رأس مال إلى شركتك.",
      prompt = "المبلغ المراد إضافته إلى رأس مال الشركة:",
      added = "تمت إضافة ~r~${1} ~s~إلى رأس مال الشركة."
    },
    launder = {
      title = "غسيل أموال",
      description = "استخدم شركتك لغسيل الأموال غير الشرعية.",
      prompt = "مبلغ الأموال غير الشرعية المراد غسلها (الحد الأقصى ${1}): ",
      laundered = "تم غسل ~g~${1}~s~.",
      not_enough = "~r~لا تملك أموالاً غير شرعية كافية."
    },
    open = {
      title = "فتح شركة",
      description = "افتح شركتك، الحد الأدنى لرأس المال ${1}.",
      prompt_name = "اسم الشركة (لا يمكن تغييره لاحقاً، {1} حرفاً كحد أقصى):",
      prompt_capital = "رأس المال الابتدائي (الحد الأدنى {1})",
      created = "~g~تم إنشاء الشركة."
    }
  },
  identity = {
    title = "الهوية",
    citizenship = {
      title = "بطاقة الهوية",
      info = "<em>اسم العائلة: </em>{1}<br /><em>الاسم: </em>{2}<br /><em>العمر: </em>{3}<br /><em>رقم السجل: </em>{4}<br /><em>الهاتف: </em>{5}",
    },
    cityhall = {
      title = "البلدية",
      new_identity = {
        title = "هوية جديدة",
        description = "أنشئ هوية جديدة، التكلفة = ${1}.",
        prompt_firstname = "أدخل اسمك الأول:",
        prompt_name = "أدخل اسم العائلة:",
        prompt_age = "أدخل عمرك:",
      }
    }
  },
  police = {
    title = "الشرطة",
    wanted = "مطلوب مستوى {1}",
    not_handcuffed = "~r~غير مكبّل",
    cloakroom = {
      title = "غرفة الملابس",
      uniform = {
        title = "الزي الرسمي",
        description = "ارتدِ الزي الرسمي."
      }
    },
    pc = {
      title = "حاسوب الشرطة",
      searchreg = {
        title = "بحث برقم السجل",
        description = "ابحث عن هوية عبر رقم السجل.",
        prompt = "أدخل رقم السجل:"
      },
      closebusiness = {
        title = "إغلاق شركة",
        description = "أغلق شركة أقرب لاعب.",
        request = "هل أنت متأكد من إغلاق شركة {3} المملوكة لـ {1} {2} ؟",
        closed = "~g~تم إغلاق الشركة."
      },
      trackveh = {
        title = "تتبع مركبة",
        description = "تتبع مركبة عبر رقم تسجيلها.",
        prompt_reg = "أدخل رقم التسجيل:",
        prompt_note = "أدخل ملاحظة/سبب التتبع:",
        tracking = "~b~بدأ التتبع.",
        track_failed = "~b~تتبع {1}~s~ ({2}) ~n~~r~فشل.",
        tracked = "تم تتبع {1} ({2})"
      },
      records = {
        title = "السجل الجنائي",
        description = "إدارة السجلات الجنائية عبر رقم السجل.",
        add = {
          title = "إضافة",
          prompt = "سجل جديد:"
        },
        delete = {
          title = "حذف",
          prompt = "رقم السجل المراد حذفه ؟"
        }
      }
    },
    menu = {
      handcuff = {
        title = "تكبيل",
        description = "كبّل/فك تكبيل أقرب لاعب."
      },
      drag = {
        title = "سحب",
        description = "اجعل أقرب لاعب يتبعك أو يتوقف عن اتباعك."
      },
      putinveh = {
        title = "وضع في المركبة",
        description = "ضع أقرب لاعب مكبّل في أقرب مركبة كراكب."
      },
      getoutveh = {
        title = "إخراج من المركبة",
        description = "أخرج أقرب لاعب مكبّل من المركبة."
      },
      askid = {
        title = "طلب الهوية",
        description = "اطلب بطاقة الهوية من أقرب لاعب.",
        request = "هل تريد إعطاء بطاقة هويتك ؟",
        request_hide = "إخفاء بطاقة الهوية.",
        asked = "جارٍ طلب الهوية..."
      },
      check = {
        title = "تفتيش لاعب",
        description = "فتّش محفظة وحقيبة وأسلحة أقرب لاعب.",
        checked = "~b~تم تفتيشك.",
        info = {
          title = "معلومات",
          description = "<em>المحفظة: </em>${1}"
        }
      },
      seize = {
        seized = "~b~تمت مصادرة أسلحتك وأغراضك غير القانونية.",
        title = "مصادرة الأسلحة/الممنوعات",
        description = "صادر أسلحة وممنوعات أقرب لاعب."
      },
      jail = {
        title = "سجن",
        description = "اسجن/أفرج عن أقرب لاعب في أقرب زنزانة.",
        not_found = "~r~لا توجد زنزانة قريبة.",
        jailed = "~b~تم السجن.",
        unjailed = "~b~تم الإفراج.",
        notify_jailed = "~b~تم سجنك.",
        notify_unjailed = "~b~تم الإفراج عنك."
      },
      fine = {
        title = "مخالفة",
        description = "حرّر مخالفة لأقرب لاعب.",
        fined = "~b~تمت المخالفة ~s~${2} بسبب ~b~{1}.",
        notify_fined = "~b~تمت مخالفتك ~s~ ${2} بسبب ~b~{1}.",
        record = "[مخالفة] ${2} بسبب {1}"
      },
      store_weapons = {
        title = "تخزين الأسلحة",
        description = "خزّن أسلحتك في حقيبتك."
      }
    }
  },
  emergency = {
    menu = {
      revive = {
        title = "إنعاش",
        description = "أنعش أقرب لاعب.",
        not_in_coma = "~r~ليس في غيبوبة."
      }
    }
  },
  phone = {
    title = "الهاتف",
    directory = {
      title = "جهات الاتصال",
      description = "افتح جهات الاتصال.",
      add = {
        title = "> إضافة",
        prompt_number = "أدخل رقم الهاتف المراد إضافته:",
        prompt_name = "أدخل اسم جهة الاتصال:",
        added = "~g~تمت الإضافة."
      },
      sendsms = {
        title = "إرسال رسالة",
        prompt = "أدخل الرسالة ({1} حرفاً كحد أقصى):",
        sent = "~g~ تم الإرسال إلى الرقم {1}.",
        not_sent = "~r~ الرقم {1} غير متاح."
      },
      sendpos = {
        title = "إرسال الموقع",
      },
      remove = {
        title = "حذف"
      },
      call = {
        title = "اتصال",
        not_reached = "~r~ تعذّر الوصول إلى الرقم {1}."
      }
    },
    sms = {
      title = "سجل الرسائل",
      description = "سجل الرسائل المستلمة.",
      info = "<em>{1}</em><br /><br />{2}",
      notify = "رسالة~b~ {1}:~s~ ~n~{2}"
    },
    smspos = {
      notify = "رسالة موقع ~b~ {1}"
    },
    service = {
      title = "الخدمات",
      description = "اتصل بخدمة أو برقم طوارئ.",
      prompt = "إن لزم، أدخل رسالة للخدمة:",
      ask_call = "وصل اتصال {1}، هل تستلمه ؟ <em>{2}</em>",
      taken = "~r~تم استلام هذا الاتصال مسبقاً."
    },
    announce = {
      title = "إعلان",
      description = "انشر إعلاناً يظهر للجميع لبضع ثوانٍ.",
      item_desc = "${1}<br /><br/>{2}",
      prompt = "محتوى الإعلان (10-1000 حرف): "
    },
    call = {
      ask = "قبول الاتصال من {1} ؟",
      notify_to = "جارٍ الاتصال بـ~b~ {1}...",
      notify_from = "اتصال وارد من ~b~ {1}...",
      notify_refused = "الاتصال بـ ~b~ {1}... ~r~ مرفوض."
    },
    hangup = {
      title = "إنهاء المكالمة",
      description = "أغلق الخط (إنهاء المكالمة الحالية)."
    }
  },
  emotes = {
    title = "الحركات",
    clear = {
      title = "> إيقاف",
      description = "أوقف جميع الحركات الجارية."
    }
  },
  home = {
    address = {
      title = "العنوان",
      info = "{1}, {2}"
    },
    buy = {
      title = "شراء",
      description = "اشترِ منزلاً هنا، السعر ${1}.",
      bought = "~g~تم الشراء.",
      full = "~r~المكان ممتلئ.",
      have_home = "~r~أنت تملك منزلاً بالفعل."
    },
    sell = {
      title = "بيع",
      description = "بع منزلك بسعر ${1}",
      sold = "~g~تم البيع.",
      no_home = "~r~لا تملك منزلاً هنا."
    },
    intercom = {
      title = "الإنتركم",
      description = "استخدم الإنتركم للدخول إلى منزل.",
      prompt = "الرقم:",
      not_available = "~r~غير متاح.",
      refused = "~r~تم رفض الدخول.",
      prompt_who = "عرّف عن نفسك:",
      asked = "جارٍ الطلب...",
      request = "شخص يريد فتح باب منزلك: <em>{1}</em>"
    },
    slot = {
      leave = {
        title = "خروج"
      },
      ejectall = {
        title = "إخراج الجميع",
        description = "أخرج جميع زوار المنزل بمن فيهم أنت وأغلق المنزل."
      }
    },
    wardrobe = {
      title = "خزانة الملابس",
      save = {
        title = "> حفظ",
        prompt = "اسم الحفظ:"
      }
    },
    gametable = {
      title = "طاولة الألعاب",
      bet = {
        title = "بدء رهان",
        description = "ابدأ رهاناً مع اللاعبين القريبين، وسيتم اختيار الفائز عشوائياً.",
        prompt = "مبلغ الرهان:",
        request = "[رهان] هل تريد المراهنة بـ ${1} ؟",
        started = "~g~بدأ الرهان."
      }
    },
    radio = {
      title = "الراديو",
      off = {
        title = "> إطفاء"
      }
    }
  },
  garage = {
    title = "كراج ({1})",
    owned = {
      title = "مركباتي",
      description = "المركبات المملوكة.",
      already_out = "هذه المركبة خارج الكراج بالفعل.",
      force_out = {
        request = "هذه المركبة خارج الكراج، هل تريد دفع رسوم ${1} لاستعادتها ؟"
      }
    },
    buy = {
      title = "شراء",
      description = "شراء المركبات.",
      info = "${1}<br /><br />{2}"
    },
    sell = {
      title = "بيع",
      description = "بيع المركبات."
    },
    rent = {
      title = "استئجار",
      description = "استأجر مركبة لهذه الجلسة (حتى تخرج من السيرفر)."
    },
    store = {
      title = "تخزين",
      description = "ضع مركبتك الحالية في الكراج.",
      too_far = "المركبة بعيدة جداً.",
      wrong_garage = "لا يمكن تخزين هذه المركبة في هذا الكراج.",
      stored = "تم تخزين المركبة."
    }
  },
  vehicle = {
    title = "المركبة",
    no_owned_near = "~r~لا توجد مركبة مملوكة لك بالقرب.",
    trunk = {
      title = "الصندوق",
      description = "افتح صندوق المركبة."
    },
    detach_trailer = {
      title = "فصل المقطورة",
      description = "افصل المقطورة."
    },
    detach_towtruck = {
      title = "فصل شاحنة السحب",
      description = "افصل شاحنة السحب."
    },
    detach_cargobob = {
      title = "فصل مروحية الشحن",
      description = "افصل مروحية الشحن."
    },
    lock = {
      title = "قفل/فتح",
      description = "اقفل أو افتح المركبة.",
      locked = "تم قفل المركبة.",
      unlocked = "تم فتح المركبة."
    },
    engine = {
      title = "تشغيل/إطفاء المحرك",
      description = "شغّل أو أطفئ المحرك."
    },
    custom = {
      title = "تعديل",
      description = "تعديلات المركبة."
    },
    asktrunk = {
      title = "طلب فتح الصندوق",
      asked = "~g~جارٍ الطلب...",
      request = "هل تريد فتح الصندوق ؟"
    },
    replace = {
      title = "تعديل وضع المركبة",
      description = "أعد أقرب مركبة إلى وضعها الصحيح على الأرض."
    },
    repair = {
      title = "تصليح المركبة",
      description = "صلّح أقرب مركبة."
    }
  },
  custom = {
    title = "تعديل",
    plate_txt = {
      title = "نص اللوحة",
      description = "ضع نصاً مخصصاً للوحة المركبة.",
      prompt = "نص اللوحة الجديد (8 أحرف إنجليزية/أرقام كحد أقصى):",
      completed = "تم تغيير نص اللوحة إلى ~g~{1}"
    }
  },
  shop = {
    title = "متجر ({1})",
    prompt = "الكمية المراد شراؤها من {1}:",
    info = "${1}<br /><br />{2}"
  },
  skinshop = {
    title = "متجر المظهر",
    info = {
      title = "معلومات",
      description = "اختر جزءاً من المظهر بالأسفل.<br /><br /><em>السعر الحالي: </em>${1}"
    },
    model = "الشكل",
    texture = "النقشة",
    palette = "لوحة الألوان",
    color_primary = "اللون الأساسي",
    color_secondary = "اللون الثانوي",
    opacity = "الشفافية",
    select_description = "{1}/{2} (يسار/يمين للاختيار)"
  },
  cloakroom = {
    title = "غرفة الملابس ({1})",
    undress = {
      title = "> خلع الزي"
    }
  },
  transformer = {
    recipe_description = [[{1}<br /><br />{2}<div style="color: rgb(0,255,125)">=></div>{3}]],
    empty_bar = "فارغ"
  },
  hidden_transformer = {
    informer = {
      title = "المُخبر",
      description = "${1}",
      bought = "~g~تم إرسال الموقع إلى الـ GPS."
    }
  },
  mission = {
    title = "مهمة ({1}) {2}/{3}",
    display = "<span class=\"name\">{1}</span> <span class=\"step\">{2}/{3}</span><br /><br />{4}",
    cancel = {
      title = "إلغاء المهمة"
    }
  },
  aptitude = {
    title = "المهارات",
    description = "عرض المهارات.",
    lose_exp = "مهارة ~b~{1}/{2} ~r~-{3} ~s~خبرة.",
    earn_exp = "مهارة ~b~{1}/{2} ~g~+{3} ~s~خبرة.",
    level_down = "مهارة ~b~{1}/{2} ~r~انخفض المستوى ({3}).",
    level_up = "مهارة ~b~{1}/{2} ~g~ارتفع المستوى ({3}).",
    display = {
      group = "{1}",
      aptitude = "{1} مستوى {3} خبرة {2}"
    },
    transformer_recipe = "[خبرة] {3} {1}/{2}<br />"
  },
  radio = {
    title = "تشغيل/إطفاء اللاسلكي",
    description = "يسمح بالتحدث عبر [محادثة الفريق] ويبث إشارة GPS عند التشغيل."
  },
  profiler = {
    title_server = "[Profiler:server]",
    title_client = "[Profiler:client]",
    prompt_resources = "أسماء الموارد المراد فحصها (مفصولة بسطر/مسافة؛ فارغ للكل) ؟",
    prompt_duration = "المدة (بالثواني) ؟",
    prompt_stack_depth = "عمق تتبع المكدس ؟ قيمة أعلى تساعد على تحديد مواضع البطء بدقة أكبر.",
    prompt_aggregate = "دمج النتائج (yes/no) ؟ عند الدمج تُجمع كل النتائج في تقرير واحد بدل تقرير لكل مورد.",
    prompt_report = "تقرير الفحص (انسخه باستخدام Ctrl-A ثم Ctrl-C)."
  }
}

return lang
