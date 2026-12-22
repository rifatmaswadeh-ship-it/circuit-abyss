/**
 * Cyber Vanguard - UI Manager, Dual Joysticks, Armory Shop, Skins & Localization
 * Arabic/English bilingual text, mobile controls, persistent save data, and 10 infinite-ammo weapons
 */

const TRANSLATIONS = {
  ar: {
    headerSubtitle: 'سيركت أبيس: حرب الروبوتات والسايبر 3D',
    health: 'الصحة',
    shield: 'الدرع الطاقي',
    wave: 'الموجة',
    robotsLeft: 'الروبوتات المتبقية',
    scrap: 'الخردة:',
    score: 'النقاط:',
    arcadeShooter: 'أكشن وتصويب سايبربانك',
    titleMenu: 'CIRCUIT ABYSS: هاوية الدوائر الإلكترونية',
    descMenu: 'تصدّ لجحافل الروبوتات الآلية والزعماء الفولاذيين بترسانة من الأسلحة الفتاكة والمعدلات التكتيكية المتطورة!',
    totalScrapSaved: 'إجمالي الخردة الدائمة:',
    bestScore: 'أعلى نتيجة:',
    bestWave: 'أقصى موجة:',
    chooseDifficulty: 'اختر مستوى الصعوبة:',
    diffEasy: 'سهل',
    diffEasySub: 'روبوتات هادئة وزعماء أبطأ',
    diffMedium: 'متوسط',
    diffMediumSub: 'تحدٍ متوازن وزعماء بمرحلتين',
    diffHard: 'صعب',
    diffHardSub: 'أعداد كثيفة وموجات صادمة أسرع',
    diffImpossible: 'مستحيل',
    diffImpossibleSub: 'نيران كثيفة وزعماء يغضبون مبكراً',
    diffInsane: 'جنوني 🔥',
    diffInsaneSub: 'جحافل لا ترحم وتحدي أسطوري',
    deployCombat: 'بدء المعركة الآن',
    skinsBtn: 'المظاهر',
    gameOptionsBtn: 'خيارات اللعب',
    selectSkinBtn: 'اختيار المظهر',
    skinsModalTitle: 'خزانة المظاهر والقدرات الخارقة',
    skinsModalSubtitle: '30 مظهراً عبر 3 فئات قتالية مع قدرات أسطورية',
    tabFree: 'مجاناً',
    tabSpecial: 'مميز',
    tabUltra: 'فائقة 🔥',
    scrapLabel: 'الخردة:',
    free: 'مجاناً',
    buySkin: 'شراء',
    superpowerLabel: 'القدرة الخارقة:',
    equipped: 'مُجهز الآن ✓',
    equip: 'اختيار وتفعيل',
    waveCleared: 'تم تطهير الموجة بنجاح!',
    armoryShop: 'متجر الترقية والعتاد والأسلحة',
    availableScrap: 'الخردة المتوفرة:',
    startNextWave: 'الموجة التالية',
    gamePaused: 'المعركة متوقفة مؤقتاً',
    resume: 'استئناف',
    restart: 'إعادة المحاولة',
    mainMenu: 'القائمة الرئيسية',
    quitGameBtn: 'خروج',
    fullscreenBtn: 'ملء الشاشة',
    exitFullscreenBtn: 'شاشة عادية',
    firstPersonBtn: 'منظور الشخص الأول',
    thirdPersonBtn: 'منظور الشخص الثالث',
    firstPersonActiveToast: '👁️ تم تفعيل منظور الشخص الأول (1P)',
    thirdPersonActiveToast: '👤 تم تفعيل منظور الشخص الثالث (3P)',
    normal3DToast: '🎥 تم الرجوع لمنظور الـ 3D الطبيعي',
    need3DModeToast: '⚠️ هذه الميزة تعمل فقط في وضع الـ 3D! قم بتفعيل وضع الـ 3D أولاً.',
    rotateForBestExperience: 'لتجربة لعب غامرة وتعبئة الشاشة بالكامل، اقلب هاتفك بالعرض 🔄',
    quitConfirmTitle: 'تأكيد الخروج من المعركة',
    quitConfirmDesc: 'هل أنت متأكد من رغبتك في مغادرة المعركة والعودة للقائمة الرئيسية؟',
    quitConfirmNote: '⚠️ سيتم حفظ كافة النقاط والخردة والتقدم الذي أحرزته حتى الآن.',
    confirmQuit: 'نعم، تأكيد الخروج',
    cancelQuit: 'إلغاء ومتابعة اللعب',
    alreadyInMenu: 'أنت متواجد بالفعل في القائمة الرئيسية',
    quitSuccess: '🚪 تم الخروج والعودة للقائمة الرئيسية',
    defeated: 'تم تدميرك في المعركة!',
    finalScore: 'النقاط الإجمالية',
    wavesSurvived: 'الموجات المكتملة',
    robotsDestroyed: 'الروبوتات المدمرة',
    timeSurvived: 'مدة الصمود',
    deployAgain: 'القتال مجدداً',
    tabUpgrades: 'ترقيات العتاد',
    tabWeapons: 'ترسانة الأسلحة (شراء)',
    buyWeapon: 'شراء السلاح',
    ownedWeapon: 'مملوك (جاهز للقتال)',
    activeWeapon: 'مجهّز الآن',
    victoryTitle: 'تم تختيم المستوى بنجاح! 🏆',
    victorySub: 'لقد صمدت وهزمت كافة الموجات الـ 6 والزعيم النهائي!',
    completedBadge: 'تم التختيم ✓',
    bonusScrapReward: 'مكافأة التختيم: +100 خردة سايبر! 🪙',
    playNextDiff: 'تحدي المستوى التالي',
    completedDiff: 'المستوى المكتمل',
    musicBtn: 'الموسيقى',
    manualBtn: 'كتيب التعليمات',
    scopesBtn: 'المنظار',
    scopesModalTitle: 'ترسانة المناظير والسكوبات (Scopes & Optics)',
    mapsBtn: 'المابات',
    mapsModalTitle: 'اختيار الماب وحجم الساحة (Map Themes & Arena Sizes)',
    mapsModalSubtitle: 'اختر بيئة المعركة ومظهر الأرضية وحدد حجم الساحة المناسب لأسلوب قتالك',
    mapSizeHeaderTitle: 'حجم ساحة المعركة (Arena Size):',
    mapSizeHeaderDesc: 'اختر أبعاد الساحة وتوزيع أعمدة الروبوتات الـ 24',
    mapThemesHeaderTitle: 'البيئات والمابات المتاحة (Available Maps):',
    jump: 'القفز (النط)',
    jumpReady: 'جاهز للنط',
    jumpInAir: 'في الهواء',
    musicModalTitle: 'مشغل الموسيقى والأغاني الحماسية (اختيارية)',
    nowPlaying: 'المشغل الحالي:',
    statusPlaying: 'قيد التشغيل 🎵',
    statusPaused: 'متوقف مؤقتاً ⏸',
    statusStopped: 'الموسيقى متوقفة ⏹',
    selectTrack: 'اختر الأغنية لتشغيلها (اختيارية):',
    uploadCustomSong: 'تشغيل ملف صوتي / أغنية MP3 من جهازك 🎵',
    lyricsTitle: 'كلمات الأغنية بصوت المغني 🎙️:',
    stopMusic: 'إيقاف الموسيقى',
    playSong: 'تشغيل',
    dash: 'اندفاع سريع',
    egoOverdrive: 'طاقة الإيغو (Overdrive)',
    egoAwakenBtn: 'إيقاظ الإيغو [E]',
    toAwakenEgo: 'إيقاظ الإيغو [Overdrive]',
    joyMove: 'الحركة',
    joyAim: 'التصويب والإطلاق',
    toMove: 'للحركة',
    toAimShoot: 'للتصويب والإطلاق',
    or: 'أو',
    toSwitchWep: 'لتبديل الأسلحة (ذخيرة ∞)',
    toDash: 'اندفاع تفادي',
    toPause: 'إيقاف مؤقت',
    guideTitle: 'دليل المعركة والأسلحة وفئات الروبوتات والزعماء',
    weaponsListTitle: 'ترسانة الأسلحة المتوفرة (ذخيرة لا نهائية ∞):',
    enemiesListTitle: 'ترسانة الروبوتات والزعماء:',
    robotScout: 'طائرة مقاتلة نفاثة سريعة',
    descScout: 'طائرة حربية نفاثة واقعية بأجنحة دلتا وقمرة قيادة ومحركات نفاثة متوهجة تشن غارات جوية.',
    robotAssault: 'جندي المشاة التكتيكي',
    descAssault: 'جندي بشري مقاتل يرتدي خوذة عسكرية وسترة باليستية مدرعة ويطلق نيران بندقيته التكتيكية.',
    robotKamikaze: 'طائرة نفاثة انتحارية',
    descKamikaze: 'مقاتلة انقضاضية نفاثة سريعة جداً تنقض بأقصى سرعة وتنفجر مسببة دماراً كبيراً.',
    robotSpider: 'الروبوت العنكبوتي السريع',
    descSpider: 'يتحرك بست أرجل سريعة ويطلق 3 طلقات كهرومغناطيسية متفرقة.',
    robotSniper: 'قناص النخبة البشري',
    descSniper: 'جندي قناص محترف يرتدي عتاداً عسكرياً متطوراً ويثبت شعاع ليزر تحذيري قبل إطلاق رصاصة خارقة مميتة.',
    robotShield: 'جندي الاقتحام والدرع التكتيكي',
    descShield: 'مقاتل بشري مدرع يحمل درع مكافحة شغب باليستي يصد الطلقات من الأمام، التفت حوله لمباغتته.',
    robotMortar: 'جندي المدفعية والهاون',
    descMortar: 'جندي عسكري يحمل قاذف هاون تكتيكي يقصف بقذائف تنشئ دائرة تحذيرية قبل الانفجار.',
    robotTitan: 'جندي الجاثوم المدرع (Titan)',
    descTitan: 'مقاتل عملاق بدرع باليستي مدعم ومدفعية ثنائية يحدث هزات أرضية ونيراناً كاسحة.',
    robotShotgun: 'جندي الشوتجن التكتيكي',
    descShotgun: 'جندي مدرع يحمل بندقية شوتجن مزدوجة يطلق 8 مقذوفات متشتتة قريبة المدى بضرر هائل.',
    robotKingSniper: 'قناص الملوك النخبة',
    descKingSniper: 'جندي ملكي يحمل قناص Sovereign King Sniper فتاك مع ليزر ذهبي وقذيفة خارقة فائقة السرعة.',
    robotTesla: 'جندي عاصفة التسلا',
    descTesla: 'جندي تقني بحقيبة طاقة ومكثفات يطلق صواعق تسلا كهرومغناطيسية تصعق وتفرغ شحناتها.',
    robotHoming: 'جندي الصواريخ الموجهة',
    descHoming: 'جندي ثقيل بحجيرات صواريخ يطلق 3 صواريخ دقيقة موجهة تتعقب وتلتف نحو موقعك.',
    robotVortex: 'جندي فورتكس الجاذبية',
    descVortex: 'جندي كوانتي يحمل مدفع فورتكس يطلق ثقباً جاذبياً دواراً يسحب الأجسام نحوه قبل انفجاره.',
    robotNano: 'سرب المقاتلات المصغرة',
    descNano: 'طائرات مقاتلة نفاثة صغيرة وسريعة تشن هجمات جوية خاطفة في أسراب.',
    robotBoss: 'الزعماء الجبابرة (كل 3 موجات)',
    descBoss: 'زعماء عمالقة (الموجة 3، 6، 9، 12+) بموجات صادمة، صواريخ، وأشعة ماسحة وطور غضب!',
    
    // Game Modes & Options Strings
    chooseGameMode: 'اختر نمط اللعب:',
    mutatorsSettingsBtn: 'خيارات ومعدلات المعركة ⚙️',
    modeBadge: 'الطور',
    modeCampaign: 'الحملة والتختيم',
    modeBadgeClassic: '6 موجات',
    modeCampaignSub: 'تحدٍ متصاعد وزعماء بالموجة 3 و 6 مع مكافأة +100 خردة للتختيم',
    modeCampaignDetail: 'تخطي 6 موجات متتالية، مواجهة الزعماء كل 3 موجات، والحصول على مكافآت الخردة والتصنيفات الكاملة لكل مستوى صعوبة.',
    modeEndless: 'البقاء اللانهائي',
    modeBadgeEndless: 'لا نهائي 🔥',
    modeEndlessSub: 'موجات لا تنتهي وزعماء كل 3 موجات، حطم أرقامك القياسية!',
    modeEndlessDetail: 'موجات غير محدودة لا تنتهي، تزداد أعداد وسرعة الروبوتات تدريجياً، مع زعماء كل 3 موجات، وتتبع رقم الموجة القياسية!',
    modeBossRush: 'هجوم الزعماء (Boss Rush)',
    modeBadgeBosses: '4 زعماء 👑',
    modeBossRushSub: 'مواجهة فورية متتالية للزعماء الأربعة الكبار واحداً تلو الآخر',
    modeBossRushDetail: 'قتال مباشر للزعماء الأربعة الكبار على التوالي: Goliath ➔ Hydra ➔ Apex ➔ Overlord، مع ترقية سريعة ومكافأة +250 خردة!',
    modeTimeAttack: 'سباق الوقت (Time Attack)',
    modeBadgeBlitz: '90 ثانية ⏱️',
    modeTimeAttackSub: 'تبدأ بـ 90 ثانية، كل روبوت تقتله يمنحك +2.5 ثوانٍ ونقاطاً إضافية',
    modeTimeAttackDetail: 'تبدأ بـ 90 ثانية وموجات سريعة؛ كل روبوت تدمره يمنحك +2.5 ثوانٍ إضافية ونقاطاً مضاعفة. كم روبوت ستدمر قبل انتهاء الوقت؟',
    modeSandbox: 'الساحة الحرة (Sandbox)',
    modeBadgeFree: 'تدريب وحرية 🧪',
    modePvP: 'تحدي صديق (2 لاعبين)',
    modeBadgePvP: '2 Players ⚔️',
    modePvPSub: 'اللاعب 1 (WASD / V / Space) ضد اللاعب 2 (الأسهم / L / Shift) على نفس الجهاز!',
    modePvPDetail: 'طور مواجهة وقتال حماسي لشخصين على نفس الجهاز! اللاعب الأول يتحرك بـ WASD والإطلاق بـ V والاندفاع بـ Space، واللاعب الثاني يتحرك بالأسهم والإطلاق بـ L والاندفاع بـ Shift.',
    p1Label: 'اللاعب 1 (P1)',
    p2Label: 'اللاعب 2 (P2)',
    pvpFirstTo5: 'أول من يسجل 5 نقاط يفوز! 🏆',
    modeSandboxSub: 'استدعاء أي روبوت أو زعيم فوراً وتفعيل وضع الدرع المنيع وتجربة الأسلحة',
    modeSandboxDetail: 'ساحة تدريب مفتوحة مزودة بلوحة تحكم كاملة: استدعاء أي من الروبوتات أو الزعماء، وضع الدرع المنيع، وتجربة كافة الأسلحة.',
    optionsModalTitle: 'خيارات ومعدلات اللعب المتقدمة',
    optionsModalSubtitle: 'أنماط المعركة، سرعة اللعب، المساعدات، والمعدلات التكتيكية',
    tabGameModes: 'أنماط اللعب',
    tabMutators: 'معدلات المعركة 🔥',
    tabAssistSettings: 'التحكم والمساعدات',
    selectMode: 'تحديد الطور',
    recordWave: 'أعلى موجة:',
    recordScore: 'أعلى نقاط:',
    bestTime: 'أفضل وقت:',
    bestKills: 'أعلى قتلى:',
    timerRemaining: 'الوقت',
    mutatorsIntro: 'فعّل أو عطل معدلات المعركة لتغيير قواعد الاشتباك وتجربة تحديات فريدة:',
    mutatorVampirism: 'مصاص الدماء (Vampirism)',
    mutatorVampirismDesc: 'كل روبوت تدمره يعالجك فوراً بـ +4 صحة و +3 درع، لكن تلغى حقائب العلاج الأرضية تماماً!',
    mutatorChains: 'الانفجارات المتسلسلة (Chain Explosions)',
    mutatorChainsDesc: 'كل روبوت يسقط ينفجر فوراً مسبباً ضرراً جماعياً بالروبوتات المجاورة في دائرة الانفجار!',
    mutatorRoulette: 'فوضى الأسلحة (Weapon Roulette)',
    mutatorRouletteDesc: 'يتغير سلاحك تلقائياً كل 15 ثانية إلى سلاح عشوائي من ترسانتك لتجربة لعب مفاجئة وممتعة!',
    mutatorOneHit: 'الضربة القاضية (One-Hit KO)',
    mutatorOneHitDesc: 'ضربة واحدة تقتلك وتقتل الروبوتات العادية! تحدٍ فائق لأصحاب ردات الفعل الخارقة.',
    settingSpeed: 'سرعة اللعبة (Game Speed):',
    settingSpeedDesc: 'تحكم بسرعة الحركة والإطلاق والانفجارات في ساحة المعركة',
    speedTactical: 'تكتيكي',
    speedNormal: 'عادي',
    speedFast: 'سريع',
    speedInsane: 'فائق 🔥',
    settingAutoAim: 'مساعد التصويب الذكي (Smart Auto-Aim)',
    settingAutoAimDesc: 'توجيه طلقات السلاح بمرونة نحو أقرب روبوت عند إطلاق النار.',
    settingAutoFire: 'إطلاق النار التلقائي (Auto-Fire)',
    settingAutoFireDesc: 'إطلاق النار تلقائياً عند وجود أعداء في نطاق الرؤية.',
    settingLaser: 'مؤشر الليزر التكتيكي (Laser Sight)',
    settingLaserDesc: 'شعاع ليزر توجيهي من فوهة السلاح نحو نقطة التصويب.',
    settingDamageNumbers: 'أرقام الضرر العائمة (Damage Numbers)',
    settingDamageNumbersDesc: 'عرض أرقام الضرر والضربات الحرجة عند إصابة الأعداء.',
    settingScreenShake: 'اهتزاز الشاشة (Screen Shake FX)',
    settingScreenShakeDesc: 'اهتزاز الشاشة السينمائي أثناء الانفجارات والموجات الصادمة.',
    sandboxControls: 'لوحة تحكم الساحة الحرة',
    spawnRobots: 'استدعاء روبوت:',
    spawnBosses: 'استدعاء زعيم:',
    bossRushVictoryTitle: 'تم إنهاء هجوم الزعماء! 👑',
    bossRushVictorySub: 'لقد سحقت كافة الزعماء الأربعة الكبار بجدارة ونلت +250 خردة إضافية!',
    timeAttackVictoryTitle: 'انتهى وقت سباق الزمن! ⏱️',
    timeAttackVictorySub: 'لقد صمدت وقضيت على أعداد هائلة من الروبوتات وحققت نتيجة قياسية جديدة!',

    // Shop items
    shop_hp: 'ترقية سعة الصحة القصوى',
    shop_hp_desc: '+25 نقطة صحة مع استعادة الصحة كاملة فوراً.',
    shop_shield: 'ترقية سعة الدرع الطاقي',
    shop_shield_desc: '+20 نقطة درع واقٍ إضافي.',
    shop_speed: 'ترقية سرعة الحركة',
    shop_speed_desc: 'زيادة سرعة المناورة والحركة بنسبة +12%.',
    shop_damage: 'ترقية قوة الأسلحة',
    shop_damage_desc: 'زيادة ضرر جميع الأسلحة بنسبة +18%.',
    shop_firerate: 'ترقية سرعة إطلاق النار',
    shop_firerate_desc: 'زيادة معدل الإطلاق لجميع الأسلحة بنسبة +15%.'
  },
  en: {
    headerSubtitle: 'CIRCUIT ABYSS: Cyber Robot Warfare 3D',
    health: 'Health',
    shield: 'Energy Shield',
    wave: 'Wave',
    robotsLeft: 'Robots Left',
    scrap: 'Scrap:',
    score: 'Score:',
    arcadeShooter: 'Cyberpunk Action Shooter',
    titleMenu: 'CIRCUIT ABYSS: ROBOT INVASION',
    descMenu: 'Repel hordes of rogue combat mechs and giant bosses with an arsenal of advanced weapons and tactical gameplay mutators!',
    totalScrapSaved: 'Total Saved Scrap:',
    bestScore: 'High Score:',
    bestWave: 'Best Wave:',
    chooseDifficulty: 'Select Difficulty:',
    diffEasy: 'Easy',
    diffEasySub: 'Gentle robots & slower bosses',
    diffMedium: 'Medium',
    diffMediumSub: 'Balanced challenge & 2-phase bosses',
    diffHard: 'Hard',
    diffHardSub: 'Dense swarms & rapid shockwaves',
    diffImpossible: 'Impossible',
    diffImpossibleSub: 'Heavy firepower & early enrage bosses',
    diffInsane: 'Insane 🔥',
    diffInsaneSub: 'Relentless onslaught & epic challenge',
    deployCombat: 'Deploy to Battle',
    skinsBtn: 'Skins',
    gameOptionsBtn: 'Game Options',
    selectSkinBtn: 'Choose Skin',
    skinsModalTitle: 'Wardrobe & Mythic Superpowers',
    skinsModalSubtitle: '30 Unique Skins across 3 Tiers with Mythic Powers',
    tabFree: 'Free',
    tabSpecial: 'Special',
    tabUltra: 'Mythic Ultra 🔥',
    scrapLabel: 'Scrap:',
    free: 'Free',
    buySkin: 'Buy',
    superpowerLabel: 'Superpower:',
    equipped: 'Equipped ✓',
    equip: 'Equip Skin',
    waveCleared: 'Wave Cleared Successfully!',
    armoryShop: 'Armory & Upgrades Shop',
    availableScrap: 'Available Scrap:',
    startNextWave: 'Next Wave',
    gamePaused: 'Combat Paused',
    resume: 'Resume',
    restart: 'Restart',
    mainMenu: 'Main Menu',
    quitGameBtn: 'Exit',
    quitConfirmTitle: 'Confirm Exit Battle',
    quitConfirmDesc: 'Are you sure you want to leave the battle and return to the main menu?',
    quitConfirmNote: '⚠️ All your accumulated score and scrap will be saved.',
    confirmQuit: 'Yes, Confirm Exit',
    cancelQuit: 'Cancel & Keep Playing',
    alreadyInMenu: 'You are already in the main menu',
    quitSuccess: '🚪 Returned to Main Menu',
    defeated: 'You Were Destroyed!',
    finalScore: 'Total Score',
    wavesSurvived: 'Waves Cleared',
    robotsDestroyed: 'Robots Destroyed',
    timeSurvived: 'Time Survived',
    deployAgain: 'Fight Again',
    tabUpgrades: 'Upgrades',
    tabWeapons: 'Weapons Armory (Buy)',
    buyWeapon: 'Buy Weapon',
    ownedWeapon: 'Owned (Ready)',
    activeWeapon: 'Equipped',
    victoryTitle: 'Level Completed! 🏆',
    victorySub: 'You survived all 6 waves and crushed the final boss!',
    completedBadge: 'COMPLETED ✓',
    bonusScrapReward: 'Completion Reward: +100 Cyber Scrap! 🪙',
    playNextDiff: 'Challenge Next Difficulty',
    completedDiff: 'Completed Level',
    fullscreenBtn: 'Fullscreen',
    exitFullscreenBtn: 'Exit Fullscreen',
    firstPersonBtn: '1st Person',
    thirdPersonBtn: '3rd Person',
    firstPersonActiveToast: '👁️ First-Person Perspective (1P)',
    thirdPersonActiveToast: '👤 Third-Person Perspective (3P)',
    normal3DToast: '🎥 Returned to Normal 3D Mode',
    need3DModeToast: '⚠️ This feature works only in 3D Mode! Switch to 3D first.',
    rotateForBestExperience: 'For immersive fullscreen view, rotate device to landscape 🔄',
    musicBtn: 'Music',
    manualBtn: 'Game Manual',
    scopesBtn: 'Scopes',
    scopesModalTitle: 'Scopes & Optics Armory',
    mapsBtn: 'Maps',
    mapsModalTitle: 'Map Themes & Arena Sizes',
    mapsModalSubtitle: 'Choose battlefield environment, floor theme and customize arena scale',
    mapSizeHeaderTitle: 'Battlefield Arena Size:',
    mapSizeHeaderDesc: 'Select arena dimensions & 24 robot towers layout',
    mapThemesHeaderTitle: 'Available Map Environments:',
    jump: 'Jump',
    jumpReady: 'Ready',
    jumpInAir: 'In Air',
    musicModalTitle: 'Cyber Music Player & Soundtrack (Optional)',
    nowPlaying: 'Now Playing:',
    statusPlaying: 'Playing 🎵',
    statusPaused: 'Paused ⏸',
    statusStopped: 'Music Stopped ⏹',
    selectTrack: 'Select Track to Play (Optional):',
    uploadCustomSong: 'Play Custom MP3 / Audio File from Device 🎵',
    lyricsTitle: 'Song Lyrics & Real Vocals 🎙️:',
    stopMusic: 'Stop Music',
    playSong: 'Play',
    dash: 'Evasive Dash',
    egoOverdrive: 'Ego Overdrive',
    egoAwakenBtn: 'Awaken Ego [E]',
    toAwakenEgo: 'Awaken Ego [Overdrive]',
    joyMove: 'Move',
    joyAim: 'Aim & Fire',
    toMove: 'to Move',
    toAimShoot: 'to Aim & Shoot',
    or: 'or',
    toSwitchWep: 'to Switch Guns (∞ Ammo)',
    toDash: 'Dash Dodge',
    toPause: 'Pause',
    guideTitle: 'Battle Guide, Weapons & Robot Classes',
    weaponsListTitle: 'Weapons Arsenal (Infinite Ammo ∞):',
    enemiesListTitle: 'Robot Classes & Bosses:',
    robotScout: 'Supersonic Fighter Jet',
    descScout: 'Realistic supersonic fighter aircraft with delta wings, cockpit canopy, and glowing jet afterburners.',
    robotAssault: 'Tactical Assault Soldier',
    descAssault: 'Realistic military combatant with combat helmet, ballistic plate carrier vest, and assault rifle.',
    robotKamikaze: 'Kamikaze Dive-Bomber Jet',
    descKamikaze: 'High-speed interceptor jet that dives directly into targets to detonate on impact.',
    robotSpider: 'Arachnid Scuttler',
    descSpider: '6-legged fast crawler firing 3-way spread energy darts.',
    robotSniper: 'Elite Sniper Marksman',
    descSniper: 'Human military sniper armed with a long-range precision rail rifle and laser guide.',
    robotShield: 'Tactical Riot Shield Soldier',
    descShield: 'Human vanguard soldier wielding a heavy ballistic riot shield and sidearm.',
    robotMortar: 'Heavy Mortar Specialist',
    descMortar: 'Heavy military soldier carrying a tactical mortar launcher creating blast warning zones.',
    robotTitan: 'Titan Juggernaut Soldier',
    descTitan: 'Heavily armored juggernaut soldier equipped with reinforced exoskeleton and dual cannons.',
    robotShotgun: 'Shotgun Vanguard Soldier',
    descShotgun: 'Armored combatant firing 8-pellet heavy shotgun spread blasts at close-to-medium range.',
    robotKingSniper: 'Sovereign King Marksman',
    descKingSniper: 'Elite marksman armed with the legendary King Sniper, firing hyper-velocity piercing rounds.',
    robotTesla: 'Tesla Storm Trooper',
    descTesla: 'High-tech soldier equipped with Tesla energy coils, firing arcing chain-lightning bolts.',
    robotHoming: 'Homing Missile Seeker',
    descHoming: 'Heavy specialist launching volleys of 3 target-seeking micro-missiles that steer toward you.',
    robotVortex: 'Vortex Singularity Mech',
    descVortex: 'Quantum heavy mech firing swirling gravity singularities that draw nearby matter inward.',
    robotNano: 'Micro Fighter Jet Swarm',
    descNano: 'Agile miniature supersonic fighter jets attacking in tactical aerial squadrons.',
    robotBoss: 'Epic Bosses (Every 3 Waves)',
    descBoss: 'Colossal mechs (Wave 3, 6, 9, 12+) with EMP shockwaves, missile barrages & enrage mode!',

    // Game Modes & Options Strings
    chooseGameMode: 'Select Game Mode:',
    mutatorsSettingsBtn: 'Options & Mutators ⚙️',
    modeBadge: 'Mode',
    modeCampaign: 'Campaign & Victory',
    modeBadgeClassic: '6 Waves',
    modeCampaignSub: 'Escalating waves, bosses on 3 & 6 with +100 Scrap reward',
    modeCampaignDetail: 'Clear 6 consecutive waves, battle mid and final bosses, and earn victory badges with scrap rewards.',
    modeEndless: 'Endless Survival',
    modeBadgeEndless: 'Endless 🔥',
    modeEndlessSub: 'Infinite waves and bosses every 3 waves, break your high score!',
    modeEndlessDetail: 'Never-ending onslaught of robots with scaling stats and giant bosses every 3 waves. Track your best wave record!',
    modeBossRush: 'Boss Rush',
    modeBadgeBosses: '4 Bosses 👑',
    modeBossRushSub: 'Back-to-back colossal battle against all 4 legendary bosses',
    modeBossRushDetail: 'Direct sequential confrontation against all 4 bosses with quick upgrade breaks and a massive +250 Scrap bonus!',
    modeTimeAttack: 'Time Attack Blitz',
    modeBadgeBlitz: '90s Blitz ⏱️',
    modeTimeAttackSub: 'Start with 90 seconds; every robot kill grants +2.5s and bonus score',
    modeTimeAttackDetail: 'Fast-paced swarm trial starting with 90s. Slaying bots grants extra time and multiplier score. Survive as long as you can!',
    modeSandbox: 'Sandbox Arena',
    modeBadgeFree: 'Free Testing 🧪',
    modePvP: 'Challenge a Friend (2P)',
    modeBadgePvP: '2 Players ⚔️',
    modePvPSub: 'Player 1 (WASD / V / Space) vs Player 2 (Arrows / L / Shift) on same device!',
    modePvPDetail: 'Exciting 2-player local battle mode on the same device! Player 1 uses WASD, V to shoot, Space to dash. Player 2 uses Arrow keys, L to shoot, Shift to dash.',
    p1Label: 'Player 1 (P1)',
    p2Label: 'Player 2 (P2)',
    pvpFirstTo5: 'First to 5 Points Wins! 🏆',
    modeSandboxSub: 'Instant spawn of any robot or boss, Invincible Shield Mode, and weapon testing',
    modeSandboxDetail: 'Open training arena with interactive spawner toolbar for all 9 bots, 4 bosses, invulnerability, and full weapon arsenal.',
    optionsModalTitle: 'Advanced Gameplay Options & Mutators',
    optionsModalSubtitle: 'Game Modes, Combat Speed, Assist Features & Tactical Mutators',
    tabGameModes: 'Game Modes',
    tabMutators: 'Combat Mutators 🔥',
    tabAssistSettings: 'Controls & Assists',
    selectMode: 'Select Mode',
    recordWave: 'Best Wave:',
    recordScore: 'High Score:',
    bestTime: 'Best Time:',
    bestKills: 'Total Kills:',
    timerRemaining: 'Time',
    mutatorsIntro: 'Enable or disable combat mutators to alter battle rules for unique challenges:',
    mutatorVampirism: 'Vampirism (Life Steal)',
    mutatorVampirismDesc: 'Every destroyed bot heals +4 HP & +3 Shield, but ground health packs are removed!',
    mutatorChains: 'Chain Reaction Explosions',
    mutatorChainsDesc: 'Destroyed robots explode on death, dealing heavy AoE splash damage to nearby enemies!',
    mutatorRoulette: 'Weapon Roulette (Gun Game)',
    mutatorRouletteDesc: 'Your weapon automatically switches every 15 seconds to a random unlocked firearm!',
    mutatorOneHit: 'One-Hit KO (Hardcore)',
    mutatorOneHitDesc: 'A single hit destroys the player and regular robots! Ultimate test of reflexes.',
    settingSpeed: 'Game Speed Multiplier:',
    settingSpeedDesc: 'Adjust the flow of movement, firing rates, and combat physics',
    speedTactical: 'Tactical',
    speedNormal: 'Normal',
    speedFast: 'Fast',
    speedInsane: 'Insane 🔥',
    settingAutoAim: 'Smart Auto-Aim / Aim Assist',
    settingAutoAimDesc: 'Smoothly pulls weapon aim angle towards closest robot in range.',
    settingAutoFire: 'Auto-Fire Mode',
    settingAutoFireDesc: 'Automatically discharges current weapon whenever enemies are active.',
    settingLaser: 'Tactical Laser Sight',
    settingLaserDesc: 'Renders precision laser beam extending from gun tip.',
    settingDamageNumbers: 'Floating Damage Numbers',
    settingDamageNumbersDesc: 'Display popup damage & crit numbers upon hitting targets.',
    settingScreenShake: 'Screen Shake FX',
    settingScreenShakeDesc: 'Cinematic screen tremors during heavy explosions and boss attacks.',
    sandboxControls: 'Sandbox Arena Controller',
    spawnRobots: 'Spawn Robot:',
    spawnBosses: 'Spawn Boss:',
    bossRushVictoryTitle: 'Boss Rush Conquered! 👑',
    bossRushVictorySub: 'You crushed all 4 legendary titan bosses back-to-back and earned +250 Scrap bonus!',
    timeAttackVictoryTitle: 'Time Attack Complete! ⏱️',
    timeAttackVictorySub: 'You survived and wiped out hordes of combat mechs before the clock expired!',

    // Shop items
    shop_hp: 'Max Health Upgrade',
    shop_hp_desc: '+25 max health points with instant full heal.',
    shop_shield: 'Max Shield Upgrade',
    shop_shield_desc: '+20 energy shield maximum capacity.',
    shop_speed: 'Movement Speed Upgrade',
    shop_speed_desc: 'Increase player maneuvering speed by +12%.',
    shop_damage: 'Weapon Damage Upgrade',
    shop_damage_desc: 'Increase all weapon damage output by +18%.',
    shop_firerate: 'Fire Rate Upgrade',
    shop_firerate_desc: 'Increase firing rate for all weapons by +15%.'
  }
};

const UPGRADE_TYPES = [
  { id: 'hp', titleKey: 'shop_hp', descKey: 'shop_hp_desc', icon: 'fa-heart text-red', cost: 15, maxLvl: 5 },
  { id: 'shield', titleKey: 'shop_shield', descKey: 'shop_shield_desc', icon: 'fa-shield-halved text-cyan', cost: 15, maxLvl: 5 },
  { id: 'speed', titleKey: 'shop_speed', descKey: 'shop_speed_desc', icon: 'fa-person-running text-yellow', cost: 12, maxLvl: 4 },
  { id: 'damage', titleKey: 'shop_damage', descKey: 'shop_damage_desc', icon: 'fa-fire text-orange', cost: 20, maxLvl: 5 },
  { id: 'firerate', titleKey: 'shop_firerate', descKey: 'shop_firerate_desc', icon: 'fa-bolt text-cyan', cost: 18, maxLvl: 4 }
];

class UIManager {
  constructor() {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N && window.CIRCUIT_I18N.TRANSLATIONS_BY_LANG) {
      Object.entries(window.CIRCUIT_I18N.TRANSLATIONS_BY_LANG).forEach(([code, dict]) => {
        if (!TRANSLATIONS[code]) TRANSLATIONS[code] = {};
        Object.assign(TRANSLATIONS[code], dict);
      });
    }
    this.lang = (typeof saveManager !== 'undefined' && saveManager.data.language) ? saveManager.data.language : 'ar';
    if (!TRANSLATIONS[this.lang]) this.lang = 'ar';
    this.keys = {};
    this.activeShopTab = 'upgrades';
    this.rotateHintDismissed = false;

    this.initDOM();
    this.applyLanguage();
    this.setupEventListeners();
    this.setupMobileJoysticks();
    this.renderSkinsCards();
    this.renderGuideWeapons();
    this.updateCareerStatsDisplay();
    this.syncGameModeMenuUI();
    this.syncOptionsSettingsUI();
    this.checkMobileOrientation();
    this.updateWeaponQuickbar();
    this.updateStanceHUD();
    this.updateHeaderProfileButton();
    this.setupIntroAndTutorialUI();
    this.openOnboardingModalIfNeeded();
  }

  t(key) {
    const dict = TRANSLATIONS[this.lang] || TRANSLATIONS.en || TRANSLATIONS.ar;
    return (dict && dict[key]) || (TRANSLATIONS.en && TRANSLATIONS.en[key]) || (TRANSLATIONS.ar && TRANSLATIONS.ar[key]) || key;
  }

  getWeaponTxt(wep) {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N) {
      return window.CIRCUIT_I18N.getWeaponText(wep, this.lang);
    }
    return { name: this.lang === 'ar' ? wep.nameAr : wep.nameEn, desc: this.lang === 'ar' ? wep.descAr : wep.descEn };
  }

  getMapThemeTxt(theme) {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N) {
      return window.CIRCUIT_I18N.getMapThemeText(theme, this.lang);
    }
    return { name: this.lang === 'ar' ? theme.nameAr : theme.nameEn, desc: this.lang === 'ar' ? theme.descAr : theme.descEn, tag: theme.nameEn, features: theme.featuresEn || [] };
  }

  getMapSizeTxt(sz) {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N) {
      return window.CIRCUIT_I18N.getMapSizeText(sz, this.lang);
    }
    return { name: this.lang === 'ar' ? sz.nameAr : sz.nameEn, desc: this.lang === 'ar' ? sz.descAr : sz.descEn };
  }

  getScopeTxt(sc) {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N) {
      return window.CIRCUIT_I18N.getScopeText(sc, this.lang);
    }
    return { name: this.lang === 'ar' ? sc.nameAr : sc.nameEn, desc: this.lang === 'ar' ? sc.descAr : sc.descEn, perk: sc.perkNameEn || '' };
  }

  getSkinTxt(sk) {
    if (typeof window !== 'undefined' && window.CIRCUIT_I18N) {
      return window.CIRCUIT_I18N.getSkinText(sk, this.lang);
    }
    return { name: this.lang === 'ar' ? sk.nameAr : sk.nameEn, tagline: this.lang === 'ar' ? sk.taglineAr : sk.taglineEn, powerName: sk.powerNameEn || '', powerDesc: sk.powerDescEn || '' };
  }

  initDOM() {
    this.hpText = document.getElementById('hud-hp-text');
    this.hpFill = document.getElementById('hud-hp-fill');
    this.shieldText = document.getElementById('hud-shield-text');
    this.shieldFill = document.getElementById('hud-shield-fill');

    // Ego Overdrive HUD & Screen Flash FX (2D Only)
    this.hudEgoGroup = document.getElementById('hud-ego-group');
    this.hudEgoFill = document.getElementById('hud-ego-fill');
    this.btnEgoAwaken = document.getElementById('btn-ego-awaken');
    this.btnEgoMobile = document.getElementById('mobile-btn-ego');
    this.guideEgoChip = document.getElementById('guide-ego-chip');
    this.egoScreenFx = document.getElementById('ego-screen-fx');

    this.waveVal = document.getElementById('hud-wave-val');
    this.robotsLeftVal = document.getElementById('hud-robots-left');
    this.scrapVal = document.getElementById('hud-scrap-val');
    this.scoreVal = document.getElementById('hud-score-val');

    // Boss HUD
    this.bossBar = document.getElementById('boss-hud-bar');
    this.bossNameText = document.getElementById('boss-name-text');
    this.bossHpFill = document.getElementById('boss-hp-fill');
    this.bossHpText = document.getElementById('boss-hp-text');

    // Overlays
    this.overlayMenu = document.getElementById('overlay-menu');
    this.overlayShop = document.getElementById('overlay-shop');
    this.overlayPause = document.getElementById('overlay-pause');
    this.overlayGameOver = document.getElementById('overlay-gameover');
    this.overlayVictory = document.getElementById('overlay-victory');

    // Modals
    this.modalHelp = document.getElementById('modal-help');
    this.modalSkins = document.getElementById('modal-skins');
    this.modalMusic = document.getElementById('modal-music');
    this.modalOptions = document.getElementById('modal-game-options');
    this.modalQuitConfirm = document.getElementById('modal-quit-confirm');
    this.btnQuitGame = document.getElementById('btn-quit-game');
    this.btnConfirmQuit = document.getElementById('btn-confirm-quit');
    this.btnCancelQuit = document.getElementById('btn-cancel-quit');
    this.wasPlayingBeforeQuit = false;

    // Game Mode & Options Elements
    this.hudModePill = document.getElementById('hud-mode-pill');
    this.hudModeBadgeVal = document.getElementById('hud-mode-badge-val');
    this.hudTimerPill = document.getElementById('hud-timer-pill');
    this.hudTimerVal = document.getElementById('hud-timer-val');
    this.sandboxToolbar = document.getElementById('sandbox-toolbar');
    this.menuDifficultySection = document.getElementById('menu-difficulty-section');

    this.skinsContainer = document.getElementById('skins-grid-container');
    this.skinsScrapVal = document.getElementById('skins-scrap-val');
    this.currentSkinCategory = 'free';
    this.guideWeaponsContainer = document.getElementById('guide-weapons-container');
    this.musicTracksGrid = document.getElementById('music-tracks-grid');

    // Music Player Elements
    this.musicNpTitle = document.getElementById('music-np-title');
    this.musicNpStatus = document.getElementById('music-np-status');
    this.musicPlayIcon = document.getElementById('music-play-icon');
    this.musicVolSlider = document.getElementById('music-vol-slider');
    this.musicVolText = document.getElementById('music-vol-text');
    this.musicVisualizer = document.getElementById('music-visualizer');
    this.musicLyricsContainer = document.getElementById('music-lyrics-container');
    this.musicLyricsText = document.getElementById('music-lyrics-text');

    // Game Over stats
    this.goScore = document.getElementById('go-score');
    this.goWave = document.getElementById('go-wave');
    this.goKills = document.getElementById('go-kills');
    this.goTime = document.getElementById('go-time');

    // Victory stats
    this.vicScore = document.getElementById('vic-score');
    this.vicDiff = document.getElementById('vic-diff');
    this.vicKills = document.getElementById('vic-kills');
    this.vicTime = document.getElementById('vic-time');

    // Main menu career stats
    this.menuTotalScrap = document.getElementById('menu-total-scrap');
    this.menuHighScore = document.getElementById('menu-high-score');
    this.menuHighWave = document.getElementById('menu-high-wave');

    // Weapon quickbar
    this.quickbarContainer = document.getElementById('weapon-quickbar');

    // Fullscreen and Orientation Elements
    this.btnFullscreen = document.getElementById('btn-fullscreen');
    this.btnArenaFullscreen = document.getElementById('btn-arena-fullscreen');
    this.mobileRotateHint = document.getElementById('mobile-rotate-hint');
    this.btnDismissRotateHint = document.getElementById('btn-dismiss-rotate-hint');
    this.modalManual = document.getElementById('modal-manual');
    this.modalScopes = document.getElementById('modal-scopes');
    this.scopesCardsGrid = document.getElementById('scopes-cards-grid');
    this.scopesScrapVal = document.getElementById('scopes-scrap-val');
    this.modalMaps = document.getElementById('modal-maps');
    this.mapSizeButtonsGroup = document.getElementById('map-size-buttons-group');
    this.mapThemesGrid = document.getElementById('map-themes-grid');

    // Shop tabs & containers
    this.shopScrapAmount = document.getElementById('shop-scrap-amount');
    this.shopCardsContainer = document.getElementById('shop-cards-container');
    this.shopWeaponsContainer = document.getElementById('shop-weapons-container');
    this.shopTabUpgradesBtn = document.getElementById('tab-btn-upgrades');
    this.shopTabWeaponsBtn = document.getElementById('tab-btn-weapons');
    this.shopTabUpgradesContent = document.getElementById('shop-tab-upgrades-content');
    this.shopTabWeaponsContent = document.getElementById('shop-tab-weapons-content');

    // PvP HUD Elements
    this.hudPvP = document.getElementById('hud-pvp-duel');
    this.combatHud = document.querySelector('.combat-hud');
    this.p1HpText = document.getElementById('p1-hp-text');
    this.p1HpFill = document.getElementById('p1-hp-fill');
    this.p1ShieldText = document.getElementById('p1-shield-text');
    this.p1ShieldFill = document.getElementById('p1-shield-fill');
    this.p2HpText = document.getElementById('p2-hp-text');
    this.p2HpFill = document.getElementById('p2-hp-fill');
    this.p2ShieldText = document.getElementById('p2-shield-text');
    this.p2ShieldFill = document.getElementById('p2-shield-fill');
    this.pvpScoreP1 = document.getElementById('pvp-score-p1');
    this.pvpScoreP2 = document.getElementById('pvp-score-p2');

    // Streak banner
    this.streakBanner = document.getElementById('banner-streak');
    this.streakBannerText = document.getElementById('banner-streak-text');

    // Online Seamless Matchmaking & Clash UI
    this.onlineStatusBar = document.getElementById('hud-online-status-bar');
    this.onlineStatusText = document.getElementById('hud-online-status-text');
    this.onlineCountVal = document.getElementById('hud-online-count-val');
    this.onlineClashBanner = document.getElementById('online-clash-banner');
    this.clashPlayerLocal = document.getElementById('clash-player-local');
    this.clashPlayerRemote = document.getElementById('clash-player-remote');

    // Mouse pointer toggle state (Ctrl key toggle)
    this.mouseManuallyUnlocked = false;
  }

  applyLanguage() {
    const langsList = (typeof window !== 'undefined' && window.CIRCUIT_I18N && window.CIRCUIT_I18N.LANGUAGES) ? window.CIRCUIT_I18N.LANGUAGES : [];
    const activeLangObj = langsList.find(l => l.code === this.lang);
    document.documentElement.lang = this.lang;
    document.documentElement.dir = activeLangObj ? activeLangObj.dir : (this.lang === 'ar' ? 'rtl' : 'ltr');

    const badgeCode = activeLangObj ? activeLangObj.badge : this.lang.toUpperCase();
    const indicator = document.getElementById('lang-indicator');
    if (indicator) indicator.innerText = badgeCode;
    const headerBadge = document.getElementById('lang-badge-header');
    if (headerBadge) headerBadge.innerText = badgeCode;
    const heroBadge = document.getElementById('lang-badge-hero');
    if (heroBadge) heroBadge.innerText = badgeCode;

    // Translate all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.innerText = this.t(key);
      }
    });

    this.renderSkinsCards();
    this.renderScopesCards();
    if (typeof this.renderMapsModal === 'function') this.renderMapsModal();
    this.renderGuideWeapons();
    this.renderMusicTracks();
    this.renderLanguagesGrid();
    this.updateWeaponQuickbar();
    this.updateStanceHUD();
    this.updateModeBadgeHUD();
    this.updateCareerStatsDisplay();
    this.syncGameModeMenuUI();
    this.syncOptionsSettingsUI();
    this.renderOptionsModalStats();
    this.renderShopCards();
    this.renderShopWeapons();
    this.update3DButtonState();
  }

  openLanguagesModal() {
    const modalLangs = document.getElementById('modal-languages');
    if (!modalLangs) return;
    this.renderLanguagesGrid();
    modalLangs.classList.add('active');
    if (window.audio) audio.playClick();
  }

  renderLanguagesGrid() {
    const grid = document.getElementById('languages-grid');
    if (!grid) return;
    const langsList = (typeof window !== 'undefined' && window.CIRCUIT_I18N && window.CIRCUIT_I18N.LANGUAGES)
      ? window.CIRCUIT_I18N.LANGUAGES
      : [
          { code: 'ar', name: 'Arabic', native: 'العربية', badge: 'AR', flag: '🇸🇦', dir: 'rtl' },
          { code: 'en', name: 'English', native: 'English', badge: 'EN', flag: '🇺🇸', dir: 'ltr' }
        ];

    grid.innerHTML = '';
    langsList.forEach(langItem => {
      const isSelected = (this.lang === langItem.code);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `language-card ${isSelected ? 'active' : ''}`;
      btn.setAttribute('data-lang-code', langItem.code);
      btn.innerHTML = `
        <div class="language-card-left">
          <span class="language-flag">${langItem.flag}</span>
          <div class="language-names">
            <strong class="language-native">${langItem.native}</strong>
            <span class="language-en-name">${langItem.name}</span>
          </div>
        </div>
        <div class="language-card-right">
          <span class="lang-code-pill">${langItem.badge}</span>
          ${isSelected ? '<i class="fa-solid fa-circle-check language-active-check"></i>' : ''}
        </div>
      `;
      btn.addEventListener('click', () => {
        this.setLanguage(langItem.code);
        const modalLangs = document.getElementById('modal-languages');
        if (modalLangs) modalLangs.classList.remove('active');
      });
      grid.appendChild(btn);
    });
  }

  setLanguage(langCode) {
    if (!langCode || !TRANSLATIONS[langCode]) return;
    this.lang = langCode;
    if (typeof saveManager !== 'undefined') {
      saveManager.data.language = this.lang;
      saveManager.save();
    }
    this.applyLanguage();
    this.showToast(this.t('languageChangedToast'), '#00f0ff');
    if (window.audio) audio.playClick();
  }

  openSettingsModal() {
    const modalSettings = document.getElementById('modal-settings');
    if (!modalSettings) return;
    this.updateModeButtonsState();
    this.updatePerspectiveButtonsState();
    this.updateSkinsButtonState();
    modalSettings.classList.add('active');
    if (window.audio) audio.playClick();
  }

  closeSettingsModal() {
    const modalSettings = document.getElementById('modal-settings');
    if (modalSettings) modalSettings.classList.remove('active');
  }

  updateModeButtonsState(is3D) {
    if (typeof is3D === 'undefined') {
      is3D = (window.game && typeof window.game.is3DMode === 'boolean') ? window.game.is3DMode : true;
    }
    const btn2D = document.getElementById('btn-2d');
    const btn3D = document.getElementById('btn-3d');
    const btnMenu2D = document.getElementById('btn-menu-2d');
    const btnMenu3D = document.getElementById('btn-menu-3d');
    const isAr = (this.lang === 'ar');

    if (btn2D) {
      if (!is3D) {
        btn2D.classList.add('active');
        btn2D.title = isAr ? 'وضع 2D الكلاسيكي (مُفعّل حالياً)' : '2D Classic Mode (Active)';
      } else {
        btn2D.classList.remove('active');
        btn2D.title = isAr ? 'التبديل إلى وضع 2D الكلاسيكي' : 'Switch to 2D Classic Mode';
      }
    }

    if (btn3D) {
      if (is3D) {
        btn3D.classList.add('active');
        btn3D.title = isAr ? 'وضع 3D ثلاثي الأبعاد (مُفعّل حالياً)' : '3D Mode (Active)';
      } else {
        btn3D.classList.remove('active');
        btn3D.title = isAr ? 'التبديل إلى وضع 3D ثلاثي الأبعاد' : 'Switch to 3D Mode';
      }
    }

    if (btnMenu2D) {
      if (!is3D) {
        btnMenu2D.classList.add('active');
        btnMenu2D.title = isAr ? 'وضع 2D الكلاسيكي (مُفعّل)' : '2D Classic Mode (Active)';
      } else {
        btnMenu2D.classList.remove('active');
        btnMenu2D.title = isAr ? 'التبديل إلى وضع 2D الكلاسيكي' : 'Switch to 2D Classic Mode';
      }
    }

    if (btnMenu3D) {
      if (is3D) {
        btnMenu3D.classList.add('active');
        btnMenu3D.title = isAr ? 'وضع 3D ثلاثي الأبعاد (مُفعّل)' : '3D Mode (Active)';
      } else {
        btnMenu3D.classList.remove('active');
        btnMenu3D.title = isAr ? 'التبديل إلى وضع 3D ثلاثي الأبعاد' : 'Switch to 3D Mode';
      }
    }

    // Toggle Ego System Visibility: Ego is ONLY active in 2D mode, completely hidden & disabled in 3D
    const hudEgoGroup = this.hudEgoGroup || document.getElementById('hud-ego-group');
    if (hudEgoGroup) {
      hudEgoGroup.style.display = is3D ? 'none' : '';
    }
    const mobileBtnEgo = this.btnEgoMobile || document.getElementById('mobile-btn-ego');
    if (mobileBtnEgo) {
      mobileBtnEgo.style.display = is3D ? 'none' : '';
    }
    const guideEgoChip = this.guideEgoChip || document.getElementById('guide-ego-chip');
    if (guideEgoChip) {
      guideEgoChip.style.display = is3D ? 'none' : '';
    }
    if (is3D && this.egoScreenFx) {
      this.triggerEgoScreenFlash(false);
    }

    this.updatePerspectiveButtonsState();
    this.updateMobileJumpDashButton();
    this.updateSkinsButtonState();
    if (this.weaponSelectionHUD) {
      this.updateWeaponSelectionHUD();
    }
  }

  updateMobileJumpDashButton() {
    const btn = document.getElementById('mobile-btn-dash');
    const is3D = window.game && window.game.is3DMode;
    if (btn) {
      if (is3D) {
        btn.innerHTML = `<i class="fa-solid fa-arrow-up"></i><span>${this.t('jump')}</span>`;
        btn.setAttribute('title', `${this.t('jump')} [Space]`);
        btn.classList.add('btn-jump-3d');
      } else {
        btn.innerHTML = `<i class="fa-solid fa-angles-right"></i><span>${this.t('dashShort')}</span>`;
        btn.setAttribute('title', `${this.t('dash')} [Space]`);
        btn.classList.remove('btn-jump-3d');
      }
    }
    const guideDashSpan = document.querySelector('[data-i18n="toDash"]');
    if (guideDashSpan) {
      guideDashSpan.textContent = is3D ? this.t('jump') : this.t('toDash');
    }
  }

  updatePerspectiveButtonsState(currentMode) {
    const is3D = (window.game && typeof window.game.is3DMode === 'boolean') ? window.game.is3DMode : true;
    if (typeof currentMode === 'undefined') {
      currentMode = (window.game && window.game.engine3d) ? window.game.engine3d.perspectiveMode : 'normal';
    }

    const btnFP = document.getElementById('btn-first-person');
    const btnTP = document.getElementById('btn-third-person');
    const btnMenuFP = document.getElementById('btn-menu-first-person');
    const btnMenuTP = document.getElementById('btn-menu-third-person');
    const isAr = (this.lang === 'ar');

    const updateBtn = (btn, isFPButton) => {
      if (!btn) return;
      btn.disabled = false;
      const isActive = is3D && (isFPButton ? (currentMode === 'first_person') : (currentMode === 'third_person'));
      if (isActive) {
        btn.classList.add('active');
        btn.title = isAr 
          ? (isFPButton ? 'منظور الشخص الأول (مُفعّل - اضغط للرجوع للـ 3D التكتيكي)' : 'منظور الشخص الثالث (مُفعّل - اضغط للرجوع للـ 3D التكتيكي)')
          : (isFPButton ? '1st Person Active (Click for Tactical 3D)' : '3rd Person Active (Click for Tactical 3D)');
      } else {
        btn.classList.remove('active');
        btn.title = isAr 
          ? (isFPButton ? 'التبديل إلى منظور الشخص الأول (3D)' : 'التبديل إلى منظور الشخص الثالث (3D)')
          : (isFPButton ? 'Switch to First-Person (3D)' : 'Switch to Third-Person (3D)');
      }
    };

    updateBtn(btnFP, true);
    updateBtn(btnTP, false);
    updateBtn(btnMenuFP, true);
    updateBtn(btnMenuTP, false);
  }

  cycleCameraMode() {
    if (!window.game) return;
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    const isAr = (this.lang === 'ar');
    if (!window.game.is3DMode) {
      // 2D -> 3D Third Person (3P)
      window.game.set3DMode(true);
      window.game.setPerspective('third_person');
      const text = isAr ? '👤 تم التبديل إلى منظور الشخص الثالث (3P)' : '👤 Switched to Third-Person (3P)';
      if (typeof particleSystem !== 'undefined') {
        particleSystem.createFloatingText(window.game.canvas.width / 2, 90, text, '#ffe600', 20);
      }
    } else {
      const cur = (window.game.engine3d) ? window.game.engine3d.perspectiveMode : 'normal';
      if (cur === 'third_person') {
        // 3P -> 1P
        window.game.setPerspective('first_person');
        const text = isAr ? '👁️ تم التبديل إلى منظور الشخص الأول (1P)' : '👁️ Switched to First-Person (1P)';
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createFloatingText(window.game.canvas.width / 2, 90, text, '#00f0ff', 20);
        }
      } else {
        // 1P or normal -> 2D
        window.game.set3DMode(false);
        const text = isAr ? '🕹️ تم التبديل إلى وضع 2D الكلاسيكي' : '🕹️ Switched to 2D Classic Mode';
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createFloatingText(window.game.canvas.width / 2, 90, text, '#ffe600', 20);
        }
      }
    }
    if (window.audio) audio.playClick();
  }

  update3DButtonState(is3D) {
    this.updateModeButtonsState(is3D);
  }

  toggleLanguage() {
    this.openLanguagesModal();
  }

  updateCareerStatsDisplay() {
    if (typeof saveManager !== 'undefined') {
      if (this.menuTotalScrap) this.menuTotalScrap.innerText = saveManager.data.totalScrap;
      if (this.menuHighScore) this.menuHighScore.innerText = saveManager.data.highScore;
      if (this.menuHighWave) this.menuHighWave.innerText = saveManager.data.highestWave;
    }
  }

  setupEventListeners() {
    // 2D and 3D View Mode Buttons
    // Unfocus buttons immediately on click so keyboard keys (like Space) don't trigger buttons
    document.addEventListener('click', (e) => {
      if (e.target && typeof e.target.closest === 'function') {
        const btn = e.target.closest('button, .cyber-btn, .cyber-btn-small, .cyber-btn-secondary, .cyber-btn-primary');
        if (btn && typeof btn.blur === 'function') {
          btn.blur();
        }
      }
    }, true);

    const btn2D = document.getElementById('btn-2d');
    const btn3D = document.getElementById('btn-3d');
    const btnMenu2D = document.getElementById('btn-menu-2d');
    const btnMenu3D = document.getElementById('btn-menu-3d');

    const switchMode = (target3D) => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      if (window.game) {
        window.game.set3DMode(target3D);
        if (target3D && window.game.engine3d) {
          if (window.game.engine3d.perspectiveMode === 'normal') {
            window.game.setPerspective('third_person');
          }
        }
        this.updateModeButtonsState(target3D);
        const text = (this.lang === 'ar')
          ? (target3D ? '🎮 تم التبديل إلى وضع 3D (منظور الشخص الثالث 3P)' : '🕹️ تم التبديل إلى وضع 2D الكلاسيكي')
          : (target3D ? '🎮 Switched to 3D Mode (3P)' : '🕹️ Switched to 2D Classic Mode');
        const color = target3D ? '#00f0ff' : '#ffe600';
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createFloatingText(window.game.canvas.width / 2, 90, text, color, 20);
        }
      }
    };

    if (btn2D) btn2D.addEventListener('click', () => switchMode(false));
    if (btnMenu2D) btnMenu2D.addEventListener('click', () => switchMode(false));
    if (btn3D) btn3D.addEventListener('click', () => switchMode(true));
    if (btnMenu3D) btnMenu3D.addEventListener('click', () => switchMode(true));

    // Perspective Mode Buttons (1P and 3P)
    const btnFP = document.getElementById('btn-first-person');
    const btnTP = document.getElementById('btn-third-person');
    const btnMenuFP = document.getElementById('btn-menu-first-person');
    const btnMenuTP = document.getElementById('btn-menu-third-person');

    const handlePerspectiveToggle = (mode) => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      if (!window.game) return;
      if (!window.game.is3DMode) {
        window.game.set3DMode(true);
      }
      window.game.setPerspective(mode);
    };

    if (btnFP) btnFP.addEventListener('click', () => handlePerspectiveToggle('first_person'));
    if (btnMenuFP) btnMenuFP.addEventListener('click', () => handlePerspectiveToggle('first_person'));
    if (btnTP) btnTP.addEventListener('click', () => handlePerspectiveToggle('third_person'));
    if (btnMenuTP) btnMenuTP.addEventListener('click', () => handlePerspectiveToggle('third_person'));

    this.updateModeButtonsState();

    // Header & Language Menu Buttons
    const btnLang = document.getElementById('btn-lang');
    if (btnLang) btnLang.addEventListener('click', () => this.openLanguagesModal());
    const btnLanguagesMenu = document.getElementById('btn-languages-menu');
    if (btnLanguagesMenu) btnLanguagesMenu.addEventListener('click', () => this.openLanguagesModal());
    const btnLanguagesHero = document.getElementById('btn-languages-menu-hero');
    if (btnLanguagesHero) btnLanguagesHero.addEventListener('click', () => this.openLanguagesModal());

    const soundBtn = document.getElementById('btn-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const isMuted = audio.toggleMute();
        const icon = soundBtn.querySelector('i');
        if (icon) {
          icon.className = isMuted ? 'fa-solid fa-volume-xmark text-red' : 'fa-solid fa-volume-high';
        }
      });
    }

    // Settings Hub Modal Buttons
    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.addEventListener('click', () => this.openSettingsModal());
    const btnHeaderSettings = document.getElementById('btn-header-settings');
    if (btnHeaderSettings) btnHeaderSettings.addEventListener('click', () => this.openSettingsModal());
    const btnHeaderProfile = document.getElementById('btn-header-profile');
    if (btnHeaderProfile) btnHeaderProfile.addEventListener('click', () => this.openProfileModal());
    this.bindProfileAndOnboardingEvents();
    this.bindPrivateRoomEvents();
    const btnMenuSettings = document.getElementById('btn-menu-settings');
    if (btnMenuSettings) btnMenuSettings.addEventListener('click', () => this.openSettingsModal());

    const btnSkins = document.getElementById('btn-skins');
    if (btnSkins) btnSkins.addEventListener('click', () => { this.closeSettingsModal(); this.openSkinsModal(); });
    const btnMenuSkins = document.getElementById('btn-menu-skins');
    if (btnMenuSkins) btnMenuSkins.addEventListener('click', () => { this.closeSettingsModal(); this.openSkinsModal(); });

    const btnScopes = document.getElementById('btn-scopes');
    if (btnScopes) btnScopes.addEventListener('click', () => this.openScopesModal());

    const btnMenuScopes = document.getElementById('btn-menu-scopes');
    if (btnMenuScopes) btnMenuScopes.addEventListener('click', () => this.openScopesModal());

    const btnMaps = document.getElementById('btn-maps');
    if (btnMaps) btnMaps.addEventListener('click', () => { this.closeSettingsModal(); this.openMapsModal(); });

    const btnMenuMaps = document.getElementById('btn-menu-maps');
    if (btnMenuMaps) btnMenuMaps.addEventListener('click', () => { this.closeSettingsModal(); this.openMapsModal(); });

    // Skins Category Tabs
    document.querySelectorAll('.skin-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab) {
          this.currentSkinCategory = tab;
          this.renderSkinsCards();
          if (window.audio) audio.playClick();
        }
      });
    });

    const musicBtn = document.getElementById('btn-music');
    if (musicBtn) musicBtn.addEventListener('click', () => { this.closeSettingsModal(); this.openMusicModal(); });

    const menuMusicBtn = document.getElementById('btn-menu-music');
    if (menuMusicBtn) menuMusicBtn.addEventListener('click', () => { this.closeSettingsModal(); this.openMusicModal(); });

    const btnMusicPlay = document.getElementById('btn-music-toggle-play');
    if (btnMusicPlay) {
      btnMusicPlay.addEventListener('click', () => {
        musicEngine.togglePlay();
        this.renderMusicTracks();
        this.updateMusicUI();
      });
    }

    const btnMusicStop = document.getElementById('btn-music-stop');
    if (btnMusicStop) {
      btnMusicStop.addEventListener('click', () => {
        musicEngine.stop();
        this.renderMusicTracks();
        this.updateMusicUI();
      });
    }

    const volSlider = document.getElementById('music-vol-slider');
    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        musicEngine.setVolume(val);
        if (this.musicVolText) this.musicVolText.innerText = `${val}%`;
      });
    }

    const btnUploadMusic = document.getElementById('btn-upload-music');
    const inputCustomAudio = document.getElementById('input-custom-audio');
    if (btnUploadMusic && inputCustomAudio) {
      btnUploadMusic.addEventListener('click', () => {
        inputCustomAudio.click();
      });
      inputCustomAudio.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          musicEngine.playCustomAudioFile(e.target.files[0]);
        }
      });
    }

    document.getElementById('btn-help').addEventListener('click', () => {
      this.modalHelp.classList.add('active');
      if (window.audio) audio.playClick();
    });

    const btnManual = document.getElementById('btn-manual');
    if (btnManual) {
      btnManual.addEventListener('click', () => {
        this.openManualModal('controls');
      });
    }

    const btnMenuManual = document.getElementById('btn-menu-manual');
    if (btnMenuManual) {
      btnMenuManual.addEventListener('click', () => {
        this.openManualModal('controls');
      });
    }

    document.querySelectorAll('.manual-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabKey = btn.getAttribute('data-tab');
        this.switchManualTab(tabKey);
        if (window.audio) audio.playClick();
      });
    });

    // Tactical Right Controls Dock Collapse/Expand & Free Draggable Movement
    const btnToggleDock = document.getElementById('btn-toggle-dock');
    const rightControlsDock = document.getElementById('right-controls-dock');
    const dockDragHeader = document.getElementById('dock-drag-header') || (rightControlsDock ? rightControlsDock.querySelector('.dock-header') : null);

    if (btnToggleDock && rightControlsDock) {
      // Collapse tactical dock by default only on phone/tablet screens, never on laptops
      const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
      const isMobileScreen = window.innerWidth <= 950 || isMobileUA;
      if (isMobileScreen) {
        rightControlsDock.classList.add('collapsed');
        btnToggleDock.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
        btnToggleDock.title = 'توسيع لوحة التحكم';
      }

      btnToggleDock.addEventListener('click', (e) => {
        e.stopPropagation();
        const isCollapsed = rightControlsDock.classList.toggle('collapsed');
        btnToggleDock.innerHTML = isCollapsed 
          ? '<i class="fa-solid fa-chevron-up"></i>' 
          : '<i class="fa-solid fa-chevron-down"></i>';
        btnToggleDock.title = isCollapsed ? 'توسيع لوحة التحكم' : 'تصغير لوحة التحكم';
        if (window.audio) audio.playClick();
      });
    }

    if (rightControlsDock && dockDragHeader) {
      // Restore previously saved dock position on desktop only (mobile uses fixed safe CSS top-right corner)
      try {
        const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
        const isMobileViewport = window.innerWidth <= 950 || isMobileUA;
        const savedPos = !isMobileViewport ? localStorage.getItem('circuit_abyss_dock_pos') : null;
        if (savedPos) {
          const { left, top } = JSON.parse(savedPos);
          if (typeof left === 'number' && typeof top === 'number') {
            const maxX = Math.max(10, window.innerWidth - rightControlsDock.offsetWidth - 10);
            const maxY = Math.max(10, window.innerHeight - rightControlsDock.offsetHeight - 10);
            const clampX = Math.min(Math.max(10, left), maxX);
            const clampY = Math.min(Math.max(10, top), maxY);
            rightControlsDock.style.left = `${clampX}px`;
            rightControlsDock.style.top = `${clampY}px`;
            rightControlsDock.style.right = 'auto';
            rightControlsDock.style.bottom = 'auto';
          }
        }
      } catch (err) {
        console.warn('Could not restore dock position:', err);
      }

      let isDraggingDock = false;
      let startPointerX = 0;
      let startPointerY = 0;
      let startDockLeft = 0;
      let startDockTop = 0;

      const onPointerStart = (clientX, clientY, target) => {
        if (target && target.closest('#btn-toggle-dock')) {
          return false; // Don't drag when clicking toggle button
        }
        isDraggingDock = true;
        rightControlsDock.classList.add('is-dragging');

        const rect = rightControlsDock.getBoundingClientRect();
        startPointerX = clientX;
        startPointerY = clientY;
        startDockLeft = rect.left;
        startDockTop = rect.top;

        // Switch positioning model from right/bottom to explicit left/top
        rightControlsDock.style.left = `${rect.left}px`;
        rightControlsDock.style.top = `${rect.top}px`;
        rightControlsDock.style.right = 'auto';
        rightControlsDock.style.bottom = 'auto';
        return true;
      };

      const onPointerMove = (clientX, clientY) => {
        if (!isDraggingDock) return;
        const dx = clientX - startPointerX;
        const dy = clientY - startPointerY;

        let newLeft = startDockLeft + dx;
        let newTop = startDockTop + dy;

        // Viewport bounds clamping
        const dockWidth = rightControlsDock.offsetWidth || 250;
        const dockHeight = rightControlsDock.offsetHeight || 300;
        const minX = 6;
        const minY = 6;
        const maxX = Math.max(minX, window.innerWidth - dockWidth - 6);
        const maxY = Math.max(minY, window.innerHeight - dockHeight - 6);

        newLeft = Math.min(Math.max(minX, newLeft), maxX);
        newTop = Math.min(Math.max(minY, newTop), maxY);

        rightControlsDock.style.left = `${newLeft}px`;
        rightControlsDock.style.top = `${newTop}px`;
      };

      const onPointerEnd = () => {
        if (!isDraggingDock) return;
        isDraggingDock = false;
        rightControlsDock.classList.remove('is-dragging');

        // Save position to localStorage
        try {
          const finalLeft = parseFloat(rightControlsDock.style.left);
          const finalTop = parseFloat(rightControlsDock.style.top);
          if (!isNaN(finalLeft) && !isNaN(finalTop)) {
            localStorage.setItem('circuit_abyss_dock_pos', JSON.stringify({ left: finalLeft, top: finalTop }));
          }
        } catch (e) {}
      };

      // Mouse Events
      dockDragHeader.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; // Primary button only
        if (onPointerStart(e.clientX, e.clientY, e.target)) {
          e.preventDefault();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (isDraggingDock) {
          onPointerMove(e.clientX, e.clientY);
        }
      });

      window.addEventListener('mouseup', () => {
        if (isDraggingDock) {
          onPointerEnd();
        }
      });

      // Touch Events for Mobile & Tablets
      dockDragHeader.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
          if (onPointerStart(e.touches[0].clientX, e.touches[0].clientY, e.target)) {
            e.preventDefault();
          }
        }
      }, { passive: false });

      window.addEventListener('touchmove', (e) => {
        if (isDraggingDock && e.touches && e.touches.length === 1) {
          onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
          e.preventDefault();
        }
      }, { passive: false });

      window.addEventListener('touchend', () => {
        if (isDraggingDock) {
          onPointerEnd();
        }
      });

      // Handle window resize gracefully
      window.addEventListener('resize', () => {
        if (rightControlsDock.style.left && rightControlsDock.style.left !== 'auto') {
          const curLeft = parseFloat(rightControlsDock.style.left);
          const curTop = parseFloat(rightControlsDock.style.top);
          const dockW = rightControlsDock.offsetWidth || 250;
          const dockH = rightControlsDock.offsetHeight || 300;
          const maxLeft = Math.max(6, window.innerWidth - dockW - 6);
          const maxTop = Math.max(6, window.innerHeight - dockH - 6);
          rightControlsDock.style.left = `${Math.min(Math.max(6, curLeft), maxLeft)}px`;
          rightControlsDock.style.top = `${Math.min(Math.max(6, curTop), maxTop)}px`;
        }
      });
    }

    // Close Modals
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close');
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
        if (modalId === 'modal-skins' && window.game && window.game.engine3d && typeof window.game.engine3d.stopSkinPreview3D === 'function') {
          window.game.engine3d.stopSkinPreview3D();
        }
        if (window.audio) audio.playClick();
      });
    });

    // Options & Modes Modal Buttons
    const btnGameOptions = document.getElementById('btn-game-options');
    if (btnGameOptions) btnGameOptions.addEventListener('click', () => { this.closeSettingsModal(); this.openOptionsModal('modes'); });

    const btnMenuOptions = document.getElementById('btn-menu-options');
    if (btnMenuOptions) btnMenuOptions.addEventListener('click', () => { this.closeSettingsModal(); this.openOptionsModal('modes'); });

    const btnQuickOptions = document.getElementById('btn-quick-options');
    if (btnQuickOptions) btnQuickOptions.addEventListener('click', () => this.openOptionsModal('mutators'));

    // Options Modal Tabs Nav
    document.querySelectorAll('.options-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        this.switchOptionsTab(tab);
        if (window.audio) audio.playClick();
      });
    });

    // Main Menu Mode Cards Selection
    document.querySelectorAll('.mode-card').forEach(card => {
      card.addEventListener('click', () => {
        const mode = card.getAttribute('data-mode');
        this.selectGameMode(mode);
        if (window.audio) audio.playClick();
      });
    });

    // Forward backdrop wheel scrolling cleanly into active overlay .menu-box
    document.querySelectorAll('.game-overlay').forEach(overlay => {
      overlay.addEventListener('wheel', (e) => {
        if (!overlay.classList.contains('active')) return;
        const box = overlay.querySelector('.menu-box');
        if (!box) return;
        if (e.target === overlay && box.scrollHeight > box.clientHeight) {
          box.scrollTop += e.deltaY;
          e.preventDefault();
        }
      }, { passive: false });
    });

    // Options Modal Pick Mode Buttons
    document.querySelectorAll('.btn-pick-mode').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode-select');
        this.selectGameMode(mode);
        if (this.modalOptions) this.modalOptions.classList.remove('active');
        if (window.audio) audio.playClick();
      });
    });

    // Mutator Toggle Switches
    ['vampirism', 'explosiveChains', 'weaponRoulette', 'oneHitKO'].forEach(mutKey => {
      const toggleEl = document.getElementById(`mutator-toggle-${mutKey}`);
      if (toggleEl) {
        toggleEl.addEventListener('change', (e) => {
          if (typeof saveManager !== 'undefined') {
            saveManager.toggleMutator(mutKey);
          }
          if (window.audio) audio.playClick();
        });
      }
    });

    // Game Speed Buttons
    document.querySelectorAll('.speed-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const speed = parseFloat(btn.getAttribute('data-speed'));
        if (typeof saveManager !== 'undefined') {
          saveManager.setGameplaySetting('gameSpeed', speed);
        }
        document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (window.audio) audio.playClick();
      });
    });

    // Assist & Combat Settings Toggles
    ['autoAim', 'autoFire', 'laserSight', 'floatingDamage', 'screenShake'].forEach(setKey => {
      const toggleEl = document.getElementById(`setting-toggle-${setKey}`);
      if (toggleEl) {
        toggleEl.addEventListener('change', (e) => {
          if (typeof saveManager !== 'undefined') {
            saveManager.setGameplaySetting(setKey, toggleEl.checked);
          }
          if (window.audio) audio.playClick();
        });
      }
    });

    // Sandbox Floating Toolbar Controls
    document.querySelectorAll('.st-spawn-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const spawnType = btn.getAttribute('data-spawn');
        if (window.game && window.game.state === 'PLAYING') {
          window.game.spawnSandboxEnemy(spawnType);
          if (window.audio) audio.playClick();
        }
      });
    });

    const btnInvincible = document.getElementById('btn-sandbox-invincible');
    if (btnInvincible) {
      btnInvincible.addEventListener('click', () => {
        if (window.game && window.game.player) {
          window.game.player.isInvincibleMode = !window.game.player.isInvincibleMode;
          btnInvincible.classList.toggle('active', window.game.player.isInvincibleMode);
          if (window.audio) audio.playClick();
        }
      });
    }

    const btnHeal = document.getElementById('btn-sandbox-heal');
    if (btnHeal) {
      btnHeal.addEventListener('click', () => {
        if (window.game && window.game.player) {
          window.game.player.hp = window.game.player.maxHp;
          window.game.player.shield = window.game.player.maxShield;
          this.updateVitality();
          if (window.audio) audio.playUpgrade();
        }
      });
    }

    const btnClear = document.getElementById('btn-sandbox-clear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (window.game) {
          window.game.clearAllEnemies();
          if (window.audio) audio.playRobotHit();
        }
      });
    }

    // Difficulty buttons
    document.querySelectorAll('.diff-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.diff-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        const diff = card.getAttribute('data-diff');
        if (window.game) window.game.difficulty = diff;
        if (typeof saveManager !== 'undefined') {
          saveManager.data.difficulty = diff;
          saveManager.save();
        }
        if (window.audio) audio.playClick();
      });
    });

    // Shop Tabs
    if (this.shopTabUpgradesBtn && this.shopTabWeaponsBtn) {
      this.shopTabUpgradesBtn.addEventListener('click', () => {
        this.activeShopTab = 'upgrades';
        this.shopTabUpgradesBtn.classList.add('active');
        this.shopTabWeaponsBtn.classList.remove('active');
        this.shopTabUpgradesContent.classList.add('active');
        this.shopTabWeaponsContent.classList.remove('active');
        if (window.audio) audio.playClick();
      });

      this.shopTabWeaponsBtn.addEventListener('click', () => {
        this.activeShopTab = 'weapons';
        this.shopTabWeaponsBtn.classList.add('active');
        this.shopTabUpgradesBtn.classList.remove('active');
        this.shopTabWeaponsContent.classList.add('active');
        this.shopTabUpgradesContent.classList.remove('active');
        this.renderShopWeapons();
        if (window.audio) audio.playClick();
      });
    }

    // Main Buttons
    document.getElementById('btn-start-game').addEventListener('click', () => {
      if (window.audio) audio.playClick();
      if (typeof saveManager !== 'undefined' && typeof saveManager.hasProfileSetup === 'function' && !saveManager.hasProfileSetup()) {
        this.openOnboardingModal();
        return;
      }
      if (typeof saveManager !== 'undefined' && typeof saveManager.hasIntroCompleted === 'function' && !saveManager.hasIntroCompleted()) {
        this.openIntroGateModal();
        return;
      }
      window.game.startNewGame();
    });

    const btnNextWave = document.getElementById('btn-next-wave');
    if (btnNextWave) {
      btnNextWave.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (this.overlayShop) this.overlayShop.classList.remove('active');
        if (this.overlayMenu) this.overlayMenu.classList.remove('active');
        if (this.overlayPause) this.overlayPause.classList.remove('active');
        if (this.overlayGameOver) this.overlayGameOver.classList.remove('active');
        if (this.overlayVictory) this.overlayVictory.classList.remove('active');
        this.resetAllInputs();
        if (!window.game) return;

        if (window.game.gameMode === 'campaign' && window.game.currentWave >= 6) {
          window.game.startNewGame();
          return;
        }
        window.game.state = 'PLAYING';
        window.game.startWave(window.game.currentWave + 1);
        this.updateWaveHUD();
        this.updateVitality();
        this.updateStats();
      });
    }

    document.getElementById('btn-resume').addEventListener('click', () => {
      if (window.audio) audio.playClick();
      this.overlayPause.classList.remove('active');
      window.game.state = 'PLAYING';
    });

    document.getElementById('btn-restart-pause').addEventListener('click', () => {
      if (window.audio) audio.playClick();
      this.overlayPause.classList.remove('active');
      window.game.startNewGame();
    });

    document.getElementById('btn-menu-pause').addEventListener('click', () => {
      this.requestQuitConfirmation();
    });

    const btnQuit = document.getElementById('btn-quit-game');
    if (btnQuit) {
      btnQuit.addEventListener('click', () => {
        this.requestQuitConfirmation();
      });
    }

    const btnConfirmQuit = document.getElementById('btn-confirm-quit');
    if (btnConfirmQuit) {
      btnConfirmQuit.addEventListener('click', () => {
        this.confirmQuitGame();
      });
    }

    const btnCancelQuit = document.getElementById('btn-cancel-quit');
    if (btnCancelQuit) {
      btnCancelQuit.addEventListener('click', () => {
        this.cancelQuitGame();
      });
    }

    document.getElementById('btn-restart').addEventListener('click', () => {
      if (window.audio) audio.playClick();
      window.game.startNewGame();
    });

    document.getElementById('btn-menu-go').addEventListener('click', () => {
      if (window.audio) audio.playClick();
      this.showMainMenu();
    });

    // Victory Buttons
    const btnVicNext = document.getElementById('btn-victory-next-diff');
    if (btnVicNext) {
      btnVicNext.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (this.overlayVictory) this.overlayVictory.classList.remove('active');
        const diffOrder = ['easy', 'medium', 'hard', 'impossible', 'insane'];
        const currentIdx = diffOrder.indexOf(window.game.difficulty);
        const nextDiff = diffOrder[(currentIdx + 1) % diffOrder.length];
        window.game.difficulty = nextDiff;
        if (typeof saveManager !== 'undefined') {
          saveManager.data.difficulty = nextDiff;
          saveManager.save();
        }
        document.querySelectorAll('.diff-card').forEach(c => {
          if (c.getAttribute('data-diff') === nextDiff) c.classList.add('active');
          else c.classList.remove('active');
        });
        window.game.startNewGame();
      });
    }

    const btnVicMenu = document.getElementById('btn-victory-menu');
    if (btnVicMenu) {
      btnVicMenu.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        this.showMainMenu();
      });
    }

    const btnAdminUnlock = document.getElementById('btn-admin-unlock-portal');
    if (btnAdminUnlock) {
      btnAdminUnlock.addEventListener('click', () => {
        if (typeof saveManager !== 'undefined') {
          saveManager.activateAdminDevMode();
          this.refreshAllUnlocksUI();
        }
      });
    }

    // Admin Code Header & Main Menu Buttons + Modal
    const btnAdminCodeMenu = document.getElementById('btn-admin-code-menu');
    const btnAdminCodeHero = document.getElementById('btn-admin-code-menu-hero');
    const modalAdminCode = document.getElementById('modal-admin-code');
    const adminCodeInput = document.getElementById('admin-code-input');
    const btnSubmitAdminCode = document.getElementById('btn-submit-admin-code');
    const adminCodeFeedback = document.getElementById('admin-code-feedback');

    const syncAdminBtnActive = () => {
      if (typeof saveManager !== 'undefined' && saveManager.data && saveManager.data.isAdminUnlocked) {
        if (btnAdminCodeMenu) btnAdminCodeMenu.classList.add('is-active');
        if (btnAdminCodeHero) btnAdminCodeHero.classList.add('is-active');
      }
    };
    syncAdminBtnActive();

    const openAdminCodeModal = () => {
      if (!modalAdminCode) return;
      if (window.audio) audio.playClick();
      if (adminCodeFeedback) {
        adminCodeFeedback.style.display = 'none';
        adminCodeFeedback.textContent = '';
        adminCodeFeedback.className = 'admin-code-feedback';
      }
      if (adminCodeInput) {
        adminCodeInput.value = '';
      }
      modalAdminCode.classList.add('active');
      setTimeout(() => {
        if (adminCodeInput) adminCodeInput.focus();
      }, 60);
    };

    if (btnAdminCodeMenu) btnAdminCodeMenu.addEventListener('click', openAdminCodeModal);
    if (btnAdminCodeHero) btnAdminCodeHero.addEventListener('click', openAdminCodeModal);

    if (adminCodeInput) {
      adminCodeInput.addEventListener('input', () => {
        adminCodeInput.value = adminCodeInput.value.replace(/\D/g, '').slice(0, 7);
      });
      adminCodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && btnSubmitAdminCode) {
          e.preventDefault();
          btnSubmitAdminCode.click();
        }
      });
    }

    if (btnSubmitAdminCode) {
      btnSubmitAdminCode.addEventListener('click', () => {
        if (typeof saveManager === 'undefined') return;
        const enteredCode = adminCodeInput ? adminCodeInput.value.trim() : '';
        if (enteredCode.length !== 7) {
          if (adminCodeFeedback) {
            adminCodeFeedback.textContent = 'يجب إدخال كود مكون من 7 أرقام!';
            adminCodeFeedback.className = 'admin-code-feedback error';
            adminCodeFeedback.style.display = 'block';
          }
          if (window.audio) audio.playRobotHit();
          return;
        }

        const result = saveManager.redeemAdminCode(enteredCode);
        if (result.success) {
          this.refreshAllUnlocksUI();
          syncAdminBtnActive();
          if (adminCodeFeedback) {
            adminCodeFeedback.textContent = result.message;
            adminCodeFeedback.className = 'admin-code-feedback success';
            adminCodeFeedback.style.display = 'block';
          }
          if (modalAdminCode) {
            setTimeout(() => modalAdminCode.classList.remove('active'), 850);
          }
          this.showToast(result.message, '#ffd700');
          this.triggerAdminCelebration(result.message);
          if (window.audio) {
            if (typeof audio.playAdminCelebration === 'function') audio.playAdminCelebration();
            else if (typeof audio.playEgoAwaken === 'function') audio.playEgoAwaken();
            else if (typeof audio.playUpgrade === 'function') audio.playUpgrade();
          }
        } else {
          if (adminCodeFeedback) {
            adminCodeFeedback.textContent = result.message;
            adminCodeFeedback.className = 'admin-code-feedback error';
            adminCodeFeedback.style.display = 'block';
          }
          if (window.audio) audio.playRobotHit();
        }
      });
    }

    // Keyboard & Mouse Events
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Handle App Switching, Alt-Tab, Focus Loss & Visibility Change
    window.addEventListener('blur', () => this.resetAllInputs());
    window.addEventListener('focus', () => this.resetAllInputs());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.resetAllInputs();
      else if (window.game) window.game.lastFrameTime = performance.now();
    });
    let lastAimMousePos = null;
    document.addEventListener('mouseleave', () => {
      lastAimMousePos = null;
      if (window.game) {
        window.game.isShooting = false;
        window.game.isMouseDown = false;
      }
    });

    const canvas = document.getElementById('game-canvas');
    const updateAimFromEvent = (e) => {
      if (!window.game || !canvas) return;

      const isFPorTP = window.game.is3DMode && window.game.engine3d &&
        (window.game.engine3d.perspectiveMode === 'first_person' || window.game.engine3d.perspectiveMode === 'third_person');

      if (isFPorTP && window.game.player) {
        let deltaX = 0;
        let deltaY = 0;

        const isLocked = (document.pointerLockElement === canvas);
        if (isLocked) {
          deltaX = (typeof e.movementX === 'number') ? e.movementX : 0;
          deltaY = (typeof e.movementY === 'number') ? e.movementY : 0;
        } else {
          // If mouse is unlocked manually to switch games/apps, do not spin the camera
          if (this.mouseManuallyUnlocked) {
            return;
          }
          // Smooth differential delta from previous mouse position (eliminates sudden auto-spinning)
          if (lastAimMousePos) {
            deltaX = e.clientX - lastAimMousePos.x;
            deltaY = e.clientY - lastAimMousePos.y;
          }
          lastAimMousePos = { x: e.clientX, y: e.clientY };
        }

        // Calibrated sensitivity with smooth micro-adjustment (silky smooth control)
        // Automatically scale sensitivity when zoomed in (especially at 15x) for sniper-grade precision
        const isScoped = window.game && window.game.isScoped;
        const zoomMult = isScoped ? (window.game.equippedScopeZoom || 1) : 1;
        const sensDamp = isScoped ? Math.max(1.8, Math.min(3.6, 1 + Math.sqrt(zoomMult) * 0.45)) : 1;
        const sensX = 0.0034 / sensDamp;
        const sensY = 0.0030 / sensDamp;

        if (deltaX !== 0) {
          const curTargetAngle = (typeof window.game.player.targetAngle === 'number') ? window.game.player.targetAngle : window.game.player.angle;
          window.game.player.targetAngle = curTargetAngle + deltaX * sensX;
        }

        if (deltaY !== 0) {
          const curTargetPitch = (typeof window.game.engine3d.targetPitch === 'number') ? window.game.engine3d.targetPitch : (window.game.engine3d.pitch || 0);
          window.game.engine3d.targetPitch = Math.max(-1.48, Math.min(1.48, curTargetPitch - deltaY * sensY));
        }

        window.game.aimPos = {
          x: window.game.player.x + Math.cos(window.game.player.angle) * 300,
          y: window.game.player.y + Math.sin(window.game.player.angle) * 300
        };
        return;
      }
      lastAimMousePos = { x: e.clientX, y: e.clientY };

      const rect = canvas.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      // In 2D or top-down 3D mode, never leave targetAngle locked from 1P/3P or joystick
      if (window.game.player) {
        window.game.player.targetAngle = undefined;
      }

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      let mx = (e.clientX - rect.left) * scaleX;
      let my = (e.clientY - rect.top) * scaleY;

      const isActively3D = !!(window.game.is3DMode && window.game.engine3d && window.game.engine3d.enabled);
      if (isActively3D && typeof window.game.engine3d.screenToWorldNormal3D === 'function') {
        const worldPt = window.game.engine3d.screenToWorldNormal3D(e.clientX, e.clientY, rect, 2.0);
        if (worldPt) {
          window.game.aimPos = worldPt;
          return;
        }
      }

      // Inverse coordinate transform for 2D zoom & world-space aim (also covers 3D->2D fallback)
      if (window.game.player) {
        const effZoom = (!isActively3D && typeof window.game.get2DEffectiveZoom === 'function') ? window.game.get2DEffectiveZoom() : 1.0;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        mx = window.game.player.x + (mx - cx) / effZoom;
        my = window.game.player.y + (my - cy) / effZoom;
      }

      const maxX = window.game.arenaWidth || canvas.width;
      const maxY = window.game.arenaHeight || canvas.height;
      window.game.aimPos = {
        x: Math.max(0, Math.min(maxX, mx)),
        y: Math.max(0, Math.min(maxY, my))
      };
    };

    // Auto Pointer Lock on Canvas click in FP / TP (Only when actively PLAYING and player is alive)
    canvas.addEventListener('click', () => {
      if (!window.game || window.game.state !== 'PLAYING' || !window.game.player || window.game.player.dead) {
        this.releaseMousePointer();
        return;
      }
      this.mouseManuallyUnlocked = false;
      const isFPorTP = window.game.is3DMode && window.game.engine3d &&
        (window.game.engine3d.perspectiveMode === 'first_person' || window.game.engine3d.perspectiveMode === 'third_person');
      if (isFPorTP) {
        if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
          try {
            canvas.requestPointerLock();
          } catch (e) {}
        }
      }
    });

    // Guard: immediately release pointer lock if granted while dead, game over, paused, or victory
    document.addEventListener('pointerlockchange', () => {
      const isLocked = Boolean(document.pointerLockElement === canvas || document.pointerLockElement);
      if (!isLocked) {
        if (canvas) canvas.style.cursor = 'default';
        if (document.body) document.body.style.cursor = 'default';
      } else {
        this.mouseManuallyUnlocked = false;
      }
      if (document.pointerLockElement && window.game && (window.game.state !== 'PLAYING' || (window.game.player && window.game.player.dead))) {
        this.releaseMousePointer();
      }
    });

    window.addEventListener('mousemove', (e) => updateAimFromEvent(e));
    canvas.addEventListener('mouseenter', (e) => {
      lastAimMousePos = { x: e.clientX, y: e.clientY };
      updateAimFromEvent(e);
    });

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    canvas.addEventListener('mousedown', (e) => {
      if (window.game && (window.game.state === 'PLAYING' || (window.game.state === 'TUTORIAL' && window.game.tutorialStep !== 3))) {
        this.mouseManuallyUnlocked = false;
        if (e.button === 0) {
          window.game.isShooting = true;
          window.game.isMouseDown = true;
        } else if (e.button === 2) {
          // Right click: Scope / ADS Zoom (exclusively in 1P & 3P modes)
          e.preventDefault();
          window.game.setScoped(true);
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (window.game) {
        if (e.button === 0 || !e.button) {
          window.game.isShooting = false;
          window.game.isMouseDown = false;
        }
        if (e.button === 2) {
          window.game.setScoped(false);
        }
      }
    });

    // Mouse wheel weapon switching (Scroll up = prev, Scroll down = next)
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (!window.game || window.game.state !== 'PLAYING') return;
      if (window.game.weaponManager) {
        if (e.deltaY > 0) {
          window.game.weaponManager.nextWeapon();
        } else if (e.deltaY < 0) {
          window.game.weaponManager.prevWeapon();
        }
      }
    }, { passive: false });

    // HUD Equipped Weapon Badge Click to Switch Weapon
    const hudCurrentWep = document.getElementById('hud-current-weapon');
    if (hudCurrentWep) {
      hudCurrentWep.addEventListener('click', () => {
        if (window.game && window.game.weaponManager) {
          window.game.weaponManager.nextWeapon();
        }
      });
    }

    // Top Stance Indicator Click to Cycle Stance
    const hudStance = document.getElementById('hud-stance-indicator');
    if (hudStance) {
      hudStance.addEventListener('click', () => {
        if (window.game && window.game.player) {
          const cur = window.game.player.stance || 'stand';
          if (cur === 'stand') window.game.player.setStance('crouch');
          else if (cur === 'crouch') window.game.player.setStance('prone');
          else window.game.player.setStance('stand');
        }
      });
    }

    // Floating Arena In-Game Stance Buttons (Crouch C & Prone Z)
    let lastStanceToggleTime = 0;
    const safeToggleCrouch = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const now = Date.now();
      if (now - lastStanceToggleTime < 180) return;
      lastStanceToggleTime = now;
      if (window.game && window.game.player) {
        window.game.player.toggleCrouch();
      }
    };

    const safeToggleProne = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const now = Date.now();
      if (now - lastStanceToggleTime < 180) return;
      lastStanceToggleTime = now;
      if (window.game && window.game.player) {
        window.game.player.toggleProne();
      }
    };

    const arenaBtnCrouch = document.getElementById('arena-btn-crouch');
    if (arenaBtnCrouch) {
      arenaBtnCrouch.addEventListener('pointerdown', safeToggleCrouch);
      arenaBtnCrouch.addEventListener('click', safeToggleCrouch);
    }

    const arenaBtnProne = document.getElementById('arena-btn-prone');
    if (arenaBtnProne) {
      arenaBtnProne.addEventListener('pointerdown', safeToggleProne);
      arenaBtnProne.addEventListener('click', safeToggleProne);
    }

    // Mobile buttons (Zoom/Scope, Crouch, Prone, Dash, Ego, Gun Switch)
    const mobileBtnScope = document.getElementById('mobile-btn-scope');
    if (mobileBtnScope) {
      let lastScopeTap = 0;
      const handleScopeTap = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        const now = Date.now();
        if (now - lastScopeTap < 180) return;
        lastScopeTap = now;
        if (window.game && window.game.state === 'PLAYING' && typeof window.game.toggleScope === 'function') {
          window.game.toggleScope();
        }
      };
      mobileBtnScope.addEventListener('pointerdown', handleScopeTap);
      mobileBtnScope.addEventListener('click', handleScopeTap);
    }

    const mobileBtnCrouch = document.getElementById('mobile-btn-crouch');
    if (mobileBtnCrouch) {
      mobileBtnCrouch.addEventListener('pointerdown', safeToggleCrouch);
      mobileBtnCrouch.addEventListener('click', safeToggleCrouch);
    }

    const mobileBtnProne = document.getElementById('mobile-btn-prone');
    if (mobileBtnProne) {
      mobileBtnProne.addEventListener('pointerdown', safeToggleProne);
      mobileBtnProne.addEventListener('click', safeToggleProne);
    }

    const mobileBtnDash = document.getElementById('mobile-btn-dash');
    if (mobileBtnDash) {
      let lastDashTap = 0;
      const handleDashTap = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        const now = Date.now();
        if (now - lastDashTap < 180) return;
        lastDashTap = now;
        if (window.game && (window.game.state === 'PLAYING' || (window.game.state === 'TUTORIAL' && window.game.tutorialStep === 2))) {
          if (window.game.is3DMode) {
            window.game.player.jump();
            this.updateDashStatus();
          } else {
            window.game.player.dash();
          }
          if (window.game.state === 'TUTORIAL') {
            window.game.markTutorialStepCompleted(2);
          }
        }
      };
      mobileBtnDash.addEventListener('pointerdown', handleDashTap);
      mobileBtnDash.addEventListener('click', handleDashTap);
    }

    const mobileBtnEgo = document.getElementById('mobile-btn-ego');
    if (mobileBtnEgo) {
      let lastEgoTap = 0;
      const handleEgoTap = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        const now = Date.now();
        if (now - lastEgoTap < 200) return;
        lastEgoTap = now;
        if (window.game && window.game.state === 'PLAYING' && !window.game.is3DMode) {
          window.game.player.activateEgoOverdrive();
        }
      };
      mobileBtnEgo.addEventListener('pointerdown', handleEgoTap);
      mobileBtnEgo.addEventListener('click', handleEgoTap);
    }

    if (this.btnEgoAwaken) {
      this.btnEgoAwaken.addEventListener('click', () => {
        if (window.game && window.game.state === 'PLAYING' && !window.game.is3DMode) {
          window.game.player.activateEgoOverdrive();
        }
      });
    }

    const mobileBtnWep = document.getElementById('mobile-btn-next-wep');
    if (mobileBtnWep) {
      let lastWepTap = 0;
      const handleNextWep = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        const now = Date.now();
        if (now - lastWepTap < 200) return;
        lastWepTap = now;
        if (window.game && window.game.weaponManager) {
          window.game.weaponManager.nextWeapon();
        }
      };
      mobileBtnWep.addEventListener('pointerdown', handleNextWep);
      mobileBtnWep.addEventListener('click', handleNextWep);
    }

    // Fullscreen Toggle Event Listeners (Header & Arena Buttons)
    if (this.btnFullscreen) {
      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
    }
    if (this.btnArenaFullscreen) {
      this.btnArenaFullscreen.addEventListener('click', () => this.toggleFullscreen());
    }

    // Dismiss Mobile Rotation Hint
    if (this.btnDismissRotateHint) {
      this.btnDismissRotateHint.addEventListener('click', () => {
        this.rotateHintDismissed = true;
        if (this.mobileRotateHint) this.mobileRotateHint.style.display = 'none';
      });
    }

    // Monitor Fullscreen Change Events
    const handleFsChange = () => this.updateFullscreenUI();
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    document.addEventListener('mozfullscreenchange', handleFsChange);
    document.addEventListener('MSFullscreenChange', handleFsChange);

    // Responsive Window Resize & Orientation Change Handling
    window.addEventListener('resize', () => {
      this.checkMobileOrientation();
      if (window.game && window.game.engine3d && window.game.engine3d.onWindowResize) {
        window.game.engine3d.onWindowResize();
      }
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.checkMobileOrientation();
        if (window.game && window.game.engine3d && window.game.engine3d.onWindowResize) {
          window.game.engine3d.onWindowResize();
        }
      }, 150);
    });

    // Direct Touch Aiming, Shooting & Pinch-to-Zoom on Canvas for Mobile Players (Multi-touch safe)
    if (canvas) {
      let canvasTouchId = null;
      let lastTouchPos = null;
      let pinchStartDist = 0;
      let pinchStartZoom = 1.0;

      const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

      const applyCanvasTouch = (touch) => {
        if (!window.game) return;
        const canAimTouch = (window.game.state === 'PLAYING') || (window.game.state === 'TUTORIAL' && window.game.tutorialStep !== 3);
        if (!canAimTouch) return;
        const isFPorTP = window.game.is3DMode && window.game.engine3d &&
          (window.game.engine3d.perspectiveMode === 'first_person' || window.game.engine3d.perspectiveMode === 'third_person');

        if (isFPorTP && window.game.player) {
          if (lastTouchPos) {
            const dX = touch.clientX - lastTouchPos.x;
            const dY = touch.clientY - lastTouchPos.y;
            const curTargetAngle = (typeof window.game.player.targetAngle === 'number') ? window.game.player.targetAngle : window.game.player.angle;
            window.game.player.targetAngle = curTargetAngle + dX * 0.0052;
            const curTargetPitch = (typeof window.game.engine3d.targetPitch === 'number') ? window.game.engine3d.targetPitch : (window.game.engine3d.pitch || 0);
            window.game.engine3d.targetPitch = Math.max(-1.48, Math.min(1.48, curTargetPitch - dY * 0.0042));
            window.game.aimPos = {
              x: window.game.player.x + Math.cos(window.game.player.angle) * 300,
              y: window.game.player.y + Math.sin(window.game.player.angle) * 300
            };
          }
          lastTouchPos = { x: touch.clientX, y: touch.clientY };
          window.game.isShooting = true;
          return;
        }

        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (window.game.player) {
            window.game.player.targetAngle = undefined;
          }
          const isActively3D = !!(window.game.is3DMode && window.game.engine3d && window.game.engine3d.enabled);
          if (isActively3D && typeof window.game.engine3d.screenToWorldNormal3D === 'function') {
            const worldPt = window.game.engine3d.screenToWorldNormal3D(touch.clientX, touch.clientY, rect, 2.0);
            if (worldPt) {
              window.game.aimPos = worldPt;
              window.game.isShooting = true;
              return;
            }
          }
          const scaleX = canvas.width / rect.width;
          const scaleY = canvas.height / rect.height;
          let mx = (touch.clientX - rect.left) * scaleX;
          let my = (touch.clientY - rect.top) * scaleY;
          if (window.game.player) {
            const effZoom = (!isActively3D && typeof window.game.get2DEffectiveZoom === 'function') ? window.game.get2DEffectiveZoom() : 1.0;
            mx = window.game.player.x + (mx - canvas.width / 2) / effZoom;
            my = window.game.player.y + (my - canvas.height / 2) / effZoom;
            const maxX = window.game.arenaWidth || canvas.width;
            const maxY = window.game.arenaHeight || canvas.height;
            window.game.aimPos = {
              x: Math.max(0, Math.min(maxX, mx)),
              y: Math.max(0, Math.min(maxY, my))
            };
          } else {
            window.game.aimPos = {
              x: Math.max(0, Math.min(canvas.width, mx)),
              y: Math.max(0, Math.min(canvas.height, my))
            };
          }
          window.game.isShooting = true;
        }
      };

      canvas.addEventListener('touchstart', (e) => {
        if (!window.game) return;
        const canTouchCanvas = (window.game.state === 'PLAYING') || (window.game.state === 'TUTORIAL' && window.game.tutorialStep !== 3);
        if (!canTouchCanvas) return;
        e.preventDefault();
        if (e.touches && e.touches.length === 2) {
          canvasTouchId = null;
          lastTouchPos = null;
          pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
          pinchStartZoom = (typeof window.game.cameraZoom === 'number') ? window.game.cameraZoom : 1.0;
          return;
        }
        if (canvasTouchId === null && e.changedTouches && e.changedTouches.length > 0) {
          const touch = e.changedTouches[0];
          canvasTouchId = touch.identifier;
          lastTouchPos = { x: touch.clientX, y: touch.clientY };
          applyCanvasTouch(touch);
        }
      }, { passive: false });

      canvas.addEventListener('touchmove', (e) => {
        if (!window.game || window.game.state !== 'PLAYING') return;
        e.preventDefault();
        if (e.touches && e.touches.length === 2 && pinchStartDist > 10) {
          const dist = getTouchDist(e.touches[0], e.touches[1]);
          const ratio = dist / pinchStartDist;
          const nextZoom = Math.max(0.85, Math.min(2.4, pinchStartZoom * ratio));
          window.game.cameraZoom = nextZoom;
          const mobScopeBtn = document.getElementById('mobile-btn-scope');
          if (mobScopeBtn) mobScopeBtn.classList.toggle('active', nextZoom > 1.15 || window.game.isScoped);
          return;
        }
        if (canvasTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === canvasTouchId) {
            applyCanvasTouch(e.changedTouches[i]);
            break;
          }
        }
      }, { passive: false });

      const endCanvasTouch = (e) => {
        if (e.touches && e.touches.length < 2) {
          pinchStartDist = 0;
        }
        if (canvasTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === canvasTouchId) {
            canvasTouchId = null;
            lastTouchPos = null;
            if (window.game && !window.game.shootTouchActive && !this._aimJoyActive) {
              window.game.isShooting = false;
            }
            break;
          }
        }
      };
      canvas.addEventListener('touchend', endCanvasTouch, { passive: true });
      canvas.addEventListener('touchcancel', endCanvasTouch, { passive: true });
    }
  }

  toggleFullscreen() {
    const doc = document;
    const docEl = document.documentElement;
    const isFs = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement;

    try {
      if (!isFs) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().catch(e => console.warn('Fullscreen request:', e));
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        } else if (docEl.mozRequestFullScreen) {
          docEl.mozRequestFullScreen();
        } else if (docEl.msRequestFullscreen) {
          docEl.msRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          doc.exitFullscreen().catch(e => console.warn('Exit fullscreen request:', e));
        } else if (doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          doc.msExitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Fullscreen toggle error:', err);
    }
  }

  updateFullscreenUI() {
    const doc = document;
    const isFs = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);

    if (this.btnFullscreen) {
      const icon = this.btnFullscreen.querySelector('i');
      const text = this.btnFullscreen.querySelector('span');
      if (icon) icon.className = isFs ? 'fa-solid fa-compress text-cyan' : 'fa-solid fa-expand text-cyan';
      if (text) text.textContent = isFs ? this.t('exitFullscreenBtn') : this.t('fullscreenBtn');
      if (isFs) this.btnFullscreen.classList.add('active');
      else this.btnFullscreen.classList.remove('active');
    }

    if (this.btnArenaFullscreen) {
      const arenaIcon = this.btnArenaFullscreen.querySelector('i');
      if (arenaIcon) arenaIcon.className = isFs ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
      if (isFs) this.btnArenaFullscreen.classList.add('active');
      else this.btnArenaFullscreen.classList.remove('active');
    }

    if (isFs) {
      document.body.classList.add('fullscreen-mode');
    } else {
      document.body.classList.remove('fullscreen-mode');
    }

    if (window.game && window.game.engine3d && window.game.engine3d.onWindowResize) {
      setTimeout(() => window.game.engine3d.onWindowResize(), 100);
    }
  }

  checkMobileOrientation() {
    if (!this.mobileRotateHint) return;
    const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    const isMobile = window.innerWidth <= 900 || isMobileUA;
    const isPortrait = window.innerHeight > window.innerWidth;

    if (isMobile && isPortrait && !this.rotateHintDismissed) {
      this.mobileRotateHint.style.display = 'flex';
    } else {
      this.mobileRotateHint.style.display = 'none';
    }
  }

  openManualModal(tab = 'controls') {
    if (!this.modalManual) this.modalManual = document.getElementById('modal-manual');
    if (this.modalManual) {
      this.modalManual.classList.add('active');
      this.switchManualTab(tab);
      if (window.audio) audio.playClick();
    }
  }

  switchManualTab(tabKey) {
    document.querySelectorAll('.manual-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabKey);
    });
    document.querySelectorAll('.manual-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `man-panel-${tabKey}`);
    });
  }

  openMusicModal() {
    if (!this.modalMusic) this.modalMusic = document.getElementById('modal-music');
    if (this.modalMusic) {
      this.modalMusic.classList.add('active');
      this.renderMusicTracks();
      this.updateMusicUI();
      if (window.audio) audio.playClick();
    }
  }

  renderMusicTracks() {
    if (!this.musicTracksGrid) this.musicTracksGrid = document.getElementById('music-tracks-grid');
    if (!this.musicTracksGrid || typeof MUSIC_TRACKS === 'undefined') return;

    this.musicTracksGrid.innerHTML = '';
    const activeId = (typeof musicEngine !== 'undefined' && musicEngine.currentTrack) ? musicEngine.currentTrack.id : (MUSIC_TRACKS[0]?.id || 'ransom');

    MUSIC_TRACKS.forEach(track => {
      const isCurrent = track.id === activeId;
      const isPlayingThis = isCurrent && typeof musicEngine !== 'undefined' && musicEngine.isPlaying;

      const card = document.createElement('div');
      card.className = `music-track-card ${isCurrent ? 'active' : ''} ${isPlayingThis ? 'playing' : ''}`;
      
      const desc = this.lang === 'ar' ? (track.descAr || '') : (track.descEn || '');
      
      card.innerHTML = `
        <div class="track-card-header">
          <div class="track-icon-badge" style="background: ${track.color || '#00f0ff'}22; color: ${track.color || '#00f0ff'}; border-color: ${track.color || '#00f0ff'}">
            <i class="fa-solid ${track.icon || 'fa-music'}"></i>
          </div>
          <div class="track-info">
            <h4 class="track-title">${track.title}</h4>
            <span class="track-genre">${track.genre || 'Audio Track'} • ${track.bpm || 128} BPM</span>
          </div>
          <div class="track-status-pill">
            ${isPlayingThis ? '<span class="pill-playing"><i class="fa-solid fa-waveform fa-beat"></i> شغال الآن 🎵</span>' : (isCurrent ? '<span class="pill-selected">محدد</span>' : '')}
          </div>
        </div>
        ${desc ? `<p class="track-desc">${desc}</p>` : ''}
        <div class="track-card-actions">
          <button class="cyber-btn-small track-play-btn ${isCurrent && musicEngine.isPlaying ? 'btn-playing' : ''}">
            <i class="fa-solid ${isCurrent && musicEngine.isPlaying ? 'fa-pause' : 'fa-play'}"></i>
            <span>${isCurrent && musicEngine.isPlaying ? (this.lang === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (this.lang === 'ar' ? 'تشغيل الأغنية 🎵' : 'Play Song 🎵')}</span>
          </button>
        </div>
      `;

      const playBtn = card.querySelector('.track-play-btn');
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.audio) audio.ensureContext();
        if (isCurrent && musicEngine.isPlaying) {
          musicEngine.pause();
        } else {
          musicEngine.playTrack(track.id);
        }
        this.renderMusicTracks();
        this.updateMusicUI();
      });

      card.addEventListener('click', () => {
        if (window.audio) audio.ensureContext();
        musicEngine.playTrack(track.id);
        this.renderMusicTracks();
        this.updateMusicUI();
      });

      this.musicTracksGrid.appendChild(card);
    });
  }

  updateMusicUI() {
    if (!this.musicNpTitle) this.musicNpTitle = document.getElementById('music-np-title');
    if (!this.musicNpStatus) this.musicNpStatus = document.getElementById('music-np-status');
    if (!this.musicPlayIcon) this.musicPlayIcon = document.getElementById('music-play-icon');
    if (!this.musicLyricsText) this.musicLyricsText = document.getElementById('music-lyrics-text');

    if (typeof musicEngine === 'undefined') return;
    const cur = musicEngine.currentTrack;

    if (cur && this.musicNpTitle) {
      this.musicNpTitle.innerText = cur.title;
      this.musicNpTitle.style.color = cur.color || '#00f0ff';
    }

    if (this.musicNpStatus) {
      if (musicEngine.isPlaying) {
        this.musicNpStatus.innerText = this.lang === 'ar' ? 'جاري التشغيل الآن 🎵' : 'Now Playing 🎵';
        this.musicNpStatus.className = 'np-status text-green';
      } else {
        this.musicNpStatus.innerText = this.lang === 'ar' ? 'الموسيقى متوقفة ⏸' : 'Paused / Stopped ⏸';
        this.musicNpStatus.className = 'np-status text-muted';
      }
    }

    if (this.musicPlayIcon) {
      this.musicPlayIcon.className = musicEngine.isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    }

    // Render Lyrics Karaoke if present
    if (!this.musicLyricsContainer) this.musicLyricsContainer = document.getElementById('music-lyrics-container');
    if (this.musicLyricsText) {
      if (cur && cur.lyrics && cur.lyrics.length > 0) {
        if (this.musicLyricsContainer) this.musicLyricsContainer.style.display = 'block';
        this.musicLyricsText.innerHTML = cur.lyrics.map((line, idx) => `
          <div class="lyric-line ${idx === 0 ? 'highlight' : ''}">${line}</div>
        `).join('');
      } else {
        if (this.musicLyricsContainer) this.musicLyricsContainer.style.display = 'none';
        this.musicLyricsText.innerHTML = `<div class="lyric-line text-muted">${this.lang === 'ar' ? 'موسيقى سيبرانية إلكترونية حماسية بدون كلمات 🎧' : 'Instrumental Cyber Synthwave Track 🎧'}</div>`;
      }
    }

    // Visualizer active state
    const vis = document.getElementById('music-visualizer');
    if (vis) {
      vis.classList.toggle('active', musicEngine.isPlaying);
    }
  }

  animateVisualizerStep(step) {
    const vis = document.getElementById('music-visualizer');
    if (!vis || typeof musicEngine === 'undefined' || !musicEngine.isPlaying) return;
    const bars = vis.querySelectorAll('.v-bar');
    bars.forEach((bar, i) => {
      const h = 18 + Math.sin(step * 0.4 + i * 1.1) * 14 + (Math.random() * 8);
      bar.style.height = `${Math.max(4, Math.min(36, h))}px`;
    });
  }

  openSkinsModal() {
    const isPlaying = window.game && (window.game.state === 'PLAYING' || window.game.state === 'PAUSED');
    if (isPlaying) {
      if (window.audio && typeof audio.playRobotHit === 'function') audio.playRobotHit();
      if (window.particleSystem) {
        particleSystem.createFloatingText(
          window.innerWidth / 2,
          window.innerHeight / 2 - 40,
          this.lang === 'ar' ? '🔒 لا يمكن تبديل المظهر أثناء المعركة! التبديل متاح في القائمة الرئيسية.' : '🔒 Cannot switch skins during active battle! Switch skins from the Main Menu.',
          '#ff3366',
          22
        );
      }
      return;
    }
    let curSkinId = 'commando';
    if (window.game && window.game.player && window.game.player.skinId) {
      curSkinId = window.game.player.skinId;
    } else if (typeof saveManager !== 'undefined' && saveManager.data && saveManager.data.selectedSkin) {
      curSkinId = saveManager.data.selectedSkin;
    }
    if (typeof PLAYER_SKINS !== 'undefined' && PLAYER_SKINS[curSkinId]) {
      this.currentSkinCategory = PLAYER_SKINS[curSkinId].category || 'free';
    }
    this.updateSkinsScrapDisplay();
    this.renderSkinsCards();
    this.modalSkins.classList.add('active');
    this.updateSkins3DShowcase(curSkinId);
    if (window.audio) audio.playClick();
  }

  updateSkins3DShowcase(skinId) {
    if (typeof PLAYER_SKINS === 'undefined') return;
    const skin = PLAYER_SKINS[skinId] || PLAYER_SKINS.commando || Object.values(PLAYER_SKINS)[0];
    if (!skin) return;
    const portraitEl = document.getElementById('skin-preview-portrait');
    const nameEl = document.getElementById('skin-preview-name');
    const subEl = document.getElementById('skin-preview-sub');
    const powerEl = document.getElementById('skin-preview-power');
    const skTxt = this.getSkinTxt(skin);

    if (portraitEl) {
      portraitEl.style.background = skin.previewBg || '#0f172a';
      portraitEl.style.borderColor = skin.color || '#00f0ff';
      portraitEl.innerHTML = skin.avatarImg
        ? `<img src="${skin.avatarImg}?v=statue2" alt="${skin.nameEn}">`
        : `<span>${skin.previewIcon || '🤖'}</span>`;
    }
    if (nameEl) nameEl.textContent = skTxt.name || skin.nameEn;
    if (subEl) subEl.textContent = skTxt.tagline || skin.taglineEn || '';
    if (powerEl) powerEl.textContent = (skin.category === 'ultra' && skTxt.powerDesc) ? skTxt.powerDesc : '';

    const canvasEl = document.getElementById('skin-3d-preview-canvas');
    if (canvasEl && window.game && window.game.engine3d && typeof window.game.engine3d.startSkinPreview3D === 'function') {
      const wep = (window.game.weaponManager && typeof window.game.weaponManager.getCurrentWeapon === 'function')
        ? window.game.weaponManager.getCurrentWeapon() : null;
      window.game.engine3d.startSkinPreview3D(canvasEl, skin, wep ? wep.id : 'railgun', wep ? wep.color : '#00f0ff');
      if (!canvasEl._dragBound) {
        canvasEl._dragBound = true;
        let lastX = 0;
        const eng = window.game.engine3d;
        canvasEl.addEventListener('pointerdown', (e) => {
          eng._previewDragging = true;
          lastX = e.clientX;
          if (canvasEl.setPointerCapture) try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
        });
        window.addEventListener('pointermove', (e) => {
          if (!eng._previewDragging) return;
          eng._previewYaw = (eng._previewYaw || 0) + (e.clientX - lastX) * 0.014;
          lastX = e.clientX;
        });
        window.addEventListener('pointerup', () => {
          eng._previewDragging = false;
        });
      }
    }
  }

  updateSkinsScrapDisplay() {
    if (this.skinsScrapVal && typeof saveManager !== 'undefined') {
      this.skinsScrapVal.innerText = saveManager.data.totalScrap;
    }
  }

  updateSkinsButtonState() {
    const btnSkins = document.getElementById('btn-skins');
    if (!btnSkins) return;
    const isPlaying = window.game && (window.game.state === 'PLAYING' || window.game.state === 'PAUSED');
    const isAr = (this.lang === 'ar');
    if (isPlaying) {
      btnSkins.classList.add('in-game-locked');
      btnSkins.title = isAr ? 'المظاهر (مقفل أثناء المعركة - متاح من القائمة الرئيسية)' : 'Skins (Locked during battle - customize from Main Menu)';
    } else {
      btnSkins.classList.remove('in-game-locked');
      btnSkins.title = isAr ? 'اختيار وتجهيز المظهر / Skins' : 'Choose and Equip Skin / Skins';
    }
  }

  renderSkinsCards() {
    const container = this.skinsContainer;
    if (!container) return;
    container.innerHTML = '';
    this.updateSkinsScrapDisplay();

    const isPlaying = window.game && (window.game.state === 'PLAYING' || window.game.state === 'PAUSED');
    if (isPlaying) {
      const banner = document.createElement('div');
      banner.className = 'skin-locked-in-game-notice';
      banner.innerHTML = `
        <div style="background: rgba(255, 51, 102, 0.18); border: 1px solid #ff3366; border-radius: 8px; padding: 10px 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px; color: #ff6b8b; font-weight: bold; font-size: 14px;">
          <i class="fa-solid fa-lock" style="font-size: 18px;"></i>
          <span>${this.lang === 'ar' ? 'المعركة جارية: تبديل وتجهيز المظاهر مقفل أثناء اللعب! يمكنك اختيار المظهر من القائمة الرئيسية.' : 'Battle in progress: Skin switching is locked during gameplay! Switch skins from the Main Menu.'}</span>
        </div>
      `;
      container.appendChild(banner);
    }

    if (!this.currentSkinCategory) this.currentSkinCategory = 'free';

    // Update Tab Buttons UI
    document.querySelectorAll('.skin-tab-btn').forEach(btn => {
      const tab = btn.getAttribute('data-tab');
      btn.classList.toggle('active', tab === this.currentSkinCategory);
    });

    let currentSkinId = 'commando';
    if (window.game && window.game.player) {
      currentSkinId = window.game.player.skinId;
    } else {
      try {
        if (typeof localStorage !== 'undefined') currentSkinId = localStorage.getItem('cyber_vanguard_skin') || 'commando';
      } catch (e) {}
    }
    const categorySkins = Object.values(PLAYER_SKINS).filter(s => s.category === this.currentSkinCategory);

    categorySkins.forEach(skin => {
      const isUnlocked = typeof saveManager !== 'undefined' ? saveManager.isSkinUnlocked(skin.id) : true;
      const isSelected = skin.id === currentSkinId;
      const totalScrap = typeof saveManager !== 'undefined' ? saveManager.data.totalScrap : 0;
      const canAfford = totalScrap >= skin.cost;
      const isUltra = skin.category === 'ultra';

      const card = document.createElement('div');
      card.className = `skin-select-card tier-${skin.category} ${isSelected ? 'selected' : ''} ${isUnlocked ? 'unlocked' : 'locked'}`;

      const skTxt = this.getSkinTxt(skin);
      let powerHtml = '';
      if (isUltra && (skin.powerNameAr || skin.powerNameEn)) {
        powerHtml = `
          <div class="skin-power-pill">
            <div class="power-pill-header">
              <i class="fa-solid fa-bolt-lightning text-yellow"></i>
              <span>${skTxt.powerName}</span>
            </div>
            <p class="power-pill-desc">${skTxt.powerDesc}</p>
          </div>
        `;
      }

      let btnHtml = '';
      if (isSelected) {
        btnHtml = `
          <button class="btn-skin-action active">
            <i class="fa-solid fa-check"></i>
            <span>${this.t('equipped')}</span>
          </button>
        `;
      } else if (isUnlocked) {
        btnHtml = isPlaying ? `
          <button class="btn-skin-action btn-equip disabled" disabled style="opacity: 0.55; cursor: not-allowed; border-color: #ff3366; color: #ff3366;">
            <i class="fa-solid fa-lock"></i>
            <span>${this.t('lockedInBattle')}</span>
          </button>
        ` : `
          <button class="btn-skin-action btn-equip">
            <i class="fa-solid fa-shirt"></i>
            <span>${this.t('equip')}</span>
          </button>
        `;
      } else {
        btnHtml = `
          <button class="btn-skin-action btn-buy" ${!canAfford ? 'disabled' : ''}>
            <i class="fa-solid fa-cart-shopping"></i>
            <span>${this.t('buySkin')} ${skin.cost} 🪙</span>
          </button>
        `;
      }

      const costBadge = skin.cost === 0 
        ? `<span class="skin-cost-badge free-tag"><i class="fa-solid fa-gift"></i> ${this.t('free')}</span>`
        : `<span class="skin-cost-badge"><i class="fa-solid fa-coins"></i> ${skin.cost} 🪙</span>`;

      card.innerHTML = `
        <div class="skin-card-header">
          <div class="skin-avatar-circle" style="background: ${skin.previewBg}; overflow: hidden;">
            ${skin.avatarImg ? `<img src="${skin.avatarImg}?v=statue2" alt="${skin.nameEn}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">` : `<span>${skin.previewIcon}</span>`}
          </div>
          <div class="skin-text-details">
            <strong class="skin-card-title">${skTxt.name}</strong>
            <span class="skin-card-sub">${skTxt.tagline}</span>
          </div>
        </div>
        ${powerHtml}
        <div class="skin-card-footer">
          ${costBadge}
          ${btnHtml}
        </div>
      `;

      card.addEventListener('click', (e) => {
        this.updateSkins3DShowcase(skin.id);
        if (!isUnlocked) {
          if (canAfford) {
            if (typeof saveManager !== 'undefined' && saveManager.unlockSkin(skin.id, skin.cost)) {
              if (!isPlaying) {
                if (window.game && window.game.player) {
                  window.game.player.setSkin(skin.id);
                }
                saveManager.selectSkin(skin.id);
              }
              if (window.audio) audio.playUpgrade();
              particleSystem.createFloatingText(window.innerWidth / 2, window.innerHeight / 2, `✨ ${this.lang === 'ar' ? skin.nameAr : skin.nameEn} UNLOCKED! ✨`, skin.color, 22);
              this.renderSkinsCards();
              this.updateSkins3DShowcase(skin.id);
              this.updateCareerStatsDisplay();
              if (this.scrapVal) this.scrapVal.innerText = saveManager.data.totalScrap;
            }
          } else {
            if (window.audio) audio.playRobotHit();
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 400);
          }
        } else {
          if (isPlaying) {
            if (window.audio) audio.playRobotHit();
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 400);
            if (window.particleSystem) {
              particleSystem.createFloatingText(
                window.innerWidth / 2,
                window.innerHeight / 2,
                this.lang === 'ar' ? '🔒 لا يمكن تبديل المظهر أثناء المعركة!' : '🔒 Cannot change skins during battle!',
                '#ff3366',
                20
              );
            }
            return;
          }
          if (window.game && window.game.player) {
            window.game.player.setSkin(skin.id);
          }
          if (typeof saveManager !== 'undefined') {
            saveManager.selectSkin(skin.id);
          }
          if (window.audio) audio.playClick();
          this.renderSkinsCards();
          this.updateSkins3DShowcase(skin.id);
        }
      });

      container.appendChild(card);
    });
  }

  openMapsModal() {
    if (!this.modalMaps) this.modalMaps = document.getElementById('modal-maps');
    if (this.modalMaps) {
      this.modalMaps.classList.add('active');
      this.renderMapsModal();
      if (window.audio) audio.playClick();
    }
  }

  renderMapsModal() {
    if (!this.mapSizeButtonsGroup) this.mapSizeButtonsGroup = document.getElementById('map-size-buttons-group');
    if (!this.mapThemesGrid) this.mapThemesGrid = document.getElementById('map-themes-grid');
    if (!this.mapSizeButtonsGroup || !this.mapThemesGrid) return;
    if (typeof MAP_SIZES === 'undefined' || typeof MAP_THEMES === 'undefined') return;

    const currentThemeId = (typeof saveManager !== 'undefined') ? saveManager.getMapTheme() : 'nature_grass';
    const currentSizeId = (typeof saveManager !== 'undefined') ? saveManager.getMapSize() : 'giant';

    // 1. Render Map Sizes
    this.mapSizeButtonsGroup.innerHTML = '';
    Object.values(MAP_SIZES).forEach(size => {
      const isSelected = (size.id === currentSizeId);
      const btn = document.createElement('div');
      btn.className = `map-size-btn ${isSelected ? 'active' : ''}`;
      btn.setAttribute('data-size-id', size.id);

      const szTxt = this.getMapSizeTxt(size);
      const name = szTxt.name;
      const desc = szTxt.desc;
      const dimBadge = size.badge || `${size.width} × ${size.height}`;

      btn.innerHTML = `
        <div class="msb-icon text-yellow">
          <i class="fa-solid ${size.icon || 'fa-vector-square'}"></i>
        </div>
        <div class="msb-info">
          <div class="msb-title-row">
            <strong class="msb-name">${name}</strong>
          </div>
          <span class="msb-dim">${dimBadge}</span>
          <span class="msb-desc">${desc}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        const activeTheme = (typeof saveManager !== 'undefined') ? saveManager.getMapTheme() : 'emerald_river_bridges';
        if (typeof saveManager !== 'undefined') {
          saveManager.setMapSize(size.id);
        }
        if (window.game && typeof window.game.applyMapConfig === 'function') {
          window.game.applyMapConfig(activeTheme, size.id);
          window.game._lastIdleDrawTime = 0;
          if (typeof window.game.draw === 'function') window.game.draw();
        }
        if (window.audio) audio.playClick();
        this.renderMapsModal();
        this.showToast(this.t('mapSizeChangedToast').replace('{name}', name));
      });

      this.mapSizeButtonsGroup.appendChild(btn);
    });

    // 2. Render Map Themes
    this.mapThemesGrid.innerHTML = '';
    Object.values(MAP_THEMES).forEach(theme => {
      const isSelected = (theme.id === currentThemeId);
      const card = document.createElement('div');
      card.className = `map-theme-card ${isSelected ? 'active' : ''}`;

      const tTxt = this.getMapThemeTxt(theme);
      const name = tTxt.name;
      const desc = tTxt.desc;
      const tag = tTxt.tag;
      const features = tTxt.features || [];
      const featuresHtml = features.map(f => `<span class="map-feature-tag">${f}</span>`).join('');

      let actionBtnHtml = '';
      if (isSelected) {
        actionBtnHtml = `
          <button class="btn-map-action active-map-btn" disabled>
            <i class="fa-solid fa-check"></i>
            <span>${this.t('activeMapBadge')}</span>
          </button>
        `;
      } else {
        actionBtnHtml = `
          <button class="btn-map-action btn-select-map" data-theme-select="${theme.id}">
            <i class="fa-solid fa-map-location-dot"></i>
            <span>${this.t('selectMapBtn')}</span>
          </button>
        `;
      }

      card.innerHTML = `
        <div class="map-card-header">
          <div class="map-reticle-preview" style="color: ${theme.accentColor}; border-color: ${theme.accentColor}; background: ${theme.accentColor}18;">
            <i class="fa-solid ${theme.icon}"></i>
          </div>
          <div class="map-details">
            <span class="map-tag-pill" style="color: ${theme.accentColor}; border-color: ${theme.accentColor}50; background: ${theme.accentColor}12;">${tag}</span>
            <strong class="map-name">${name}</strong>
          </div>
        </div>
        <p class="map-desc">${desc}</p>
        <div class="map-features-list">
          ${featuresHtml}
        </div>
        <div class="map-card-footer">
          ${actionBtnHtml}
        </div>
      `;

      const activateTheme = () => {
        const activeSize = (typeof saveManager !== 'undefined') ? saveManager.getMapSize() : 'giant';
        if (typeof saveManager !== 'undefined') {
          saveManager.setMapTheme(theme.id);
        }
        if (window.game && typeof window.game.applyMapConfig === 'function') {
          window.game.applyMapConfig(theme.id, activeSize);
          window.game._lastIdleDrawTime = 0;
          if (typeof window.game.draw === 'function') window.game.draw();
        }
        if (window.audio) audio.playClick();
        this.renderMapsModal();
        this.showToast(this.t('mapActivatedToast').replace('{name}', name));
      };

      const selectBtn = card.querySelector(`[data-theme-select="${theme.id}"]`);
      if (selectBtn) {
        selectBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          activateTheme();
        });
      }
      if (!isSelected) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', activateTheme);
      }

      this.mapThemesGrid.appendChild(card);
    });
  }

  openScopesModal() {
    if (!this.modalScopes) this.modalScopes = document.getElementById('modal-scopes');
    if (this.modalScopes) {
      this.modalScopes.classList.add('active');
      this.renderScopesCards();
      if (window.audio) audio.playClick();
    }
  }

  updateScopesScrapDisplay() {
    if (!this.scopesScrapVal) this.scopesScrapVal = document.getElementById('scopes-scrap-val');
    if (this.scopesScrapVal && typeof saveManager !== 'undefined') {
      this.scopesScrapVal.innerText = saveManager.data.totalScrap;
    }
  }

  renderScopesCards() {
    if (!this.scopesCardsGrid) this.scopesCardsGrid = document.getElementById('scopes-cards-grid');
    if (!this.scopesCardsGrid || typeof SCOPES_CONFIG === 'undefined') return;

    this.scopesCardsGrid.innerHTML = '';
    this.updateScopesScrapDisplay();

    const equippedScopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
    const totalScrap = (typeof saveManager !== 'undefined') ? saveManager.data.totalScrap : 0;

    SCOPES_CONFIG.forEach(scope => {
      const isUnlocked = (typeof saveManager !== 'undefined') ? saveManager.isScopeUnlocked(scope.id) : scope.free;
      const isEquipped = (scope.id === equippedScopeId);
      const canAfford = totalScrap >= scope.cost;
      const isMax = scope.zoom === 15;

      const card = document.createElement('div');
      const tierClass = `tier-${scope.tier || 'reflex'}`;
      card.className = `scope-card ${tierClass} ${isEquipped ? 'equipped' : ''} ${isUnlocked ? 'unlocked' : 'locked'}`;

      const scTxt = this.getScopeTxt(scope);
      const name = scTxt.name;
      const desc = scTxt.desc;
      const zoomText = scope.zoomLabel || `${scope.zoom}x`;
      const tierBadge = (this.lang === 'ar') ? (scope.tierBadgeAr || 'تكتيكي') : (scope.tierBadgeEn || scope.tier || 'Tactical');

      const featuresList = (this.lang === 'ar') ? (scope.featuresAr || []) : (scope.featuresEn || scope.featuresAr || []);
      const featuresHtml = featuresList.map(f => `<span class="scope-feature-tag">${f}</span>`).join('');

      let actionBtnHtml = '';
      if (isEquipped) {
        actionBtnHtml = `
          <button class="btn-scope-action equipped-btn" disabled>
            <i class="fa-solid fa-check"></i>
            <span>${this.t('equipped')}</span>
          </button>
        `;
      } else if (isUnlocked) {
        actionBtnHtml = `
          <button class="btn-scope-action btn-equip" data-scope-equip="${scope.id}">
            <i class="fa-solid fa-crosshairs"></i>
            <span>${this.t('equipScopeBtn')}</span>
          </button>
        `;
      } else {
        actionBtnHtml = `
          <button class="btn-scope-action btn-buy" data-scope-buy="${scope.id}" ${!canAfford ? 'disabled' : ''}>
            <i class="fa-solid fa-cart-shopping"></i>
            <span>${this.t('buyBtn')} ${scope.cost} 🪙</span>
          </button>
        `;
      }

      const costBadge = scope.free
        ? `<span class="scope-cost-badge free"><i class="fa-solid fa-gift"></i> ${this.t('freeBadge')}</span>`
        : `<span class="scope-cost-badge"><i class="fa-solid fa-coins"></i> ${scope.cost} 🪙</span>`;

      card.innerHTML = `
        <div class="scope-card-header">
          <div class="scope-reticle-preview" style="color: ${scope.color}; border-color: ${scope.color}; background: ${scope.color}18;">
            <i class="fa-solid ${scope.icon}"></i>
          </div>
          <div class="scope-details">
            <div class="scope-badges-row">
              <span class="scope-tier-tag ${tierClass}">${tierBadge}</span>
              <span class="scope-zoom-pill ${isMax ? 'max-zoom' : ''}">
                <i class="fa-solid fa-magnifying-glass"></i> ${zoomText}
              </span>
            </div>
            <strong class="scope-name">${name}</strong>
          </div>
        </div>
        <p class="scope-desc">${desc}</p>
        <div class="scope-perk-banner" style="display: flex; align-items: center; gap: 6px; font-size: 0.72rem; font-weight: 800; color: ${scope.color}; background: rgba(0,0,0,0.35); padding: 4px 8px; border-radius: 4px; border: 1px solid ${scope.color}40;">
          <i class="fa-solid fa-bolt text-yellow"></i>
          <span>${scTxt.perk}</span>
        </div>
        <div class="scope-features-list">
          ${featuresHtml}
        </div>
        <div class="scope-card-footer">
          ${costBadge}
          ${actionBtnHtml}
        </div>
      `;

      // Equip button listener
      const equipBtn = card.querySelector('[data-scope-equip]');
      if (equipBtn) {
        equipBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof saveManager !== 'undefined') {
            saveManager.equipScope(scope.id);
            if (window.game) {
              window.game.equippedScopeZoom = scope.zoom;
            }
            if (window.audio) audio.playClick();
            this.showToast(this.t('equippedScopeToast').replace('{name}', name), scope.color);
            this.renderScopesCards();
          }
        });
      }

      // Buy button listener
      const buyBtn = card.querySelector('[data-scope-buy]');
      if (buyBtn) {
        buyBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof saveManager !== 'undefined') {
            if (saveManager.unlockScope(scope.id, scope.cost)) {
              saveManager.equipScope(scope.id);
              if (window.game) {
                window.game.equippedScopeZoom = scope.zoom;
              }
              if (window.audio) audio.playPickup();
              this.showToast(this.t('boughtScopeToast').replace('{name}', name), '#00ff88');
              this.renderScopesCards();
              this.updateHUD();
            } else {
              this.showToast(this.t('notEnoughScrapToast'), '#ff3366');
            }
          }
        });
      }

      this.scopesCardsGrid.appendChild(card);
    });
  }

  renderGuideWeapons() {
    const container = this.guideWeaponsContainer;
    if (!container) return;
    container.innerHTML = '';

    WEAPONS.forEach(w => {
      const wTxt = this.getWeaponTxt(w);
      const card = document.createElement('div');
      card.className = 'guide-card';
      card.innerHTML = `
        <span class="gc-icon" style="color: ${w.color}"><i class="fa-solid ${w.icon}"></i></span>
        <div>
          <strong style="color: ${w.color}">${wTxt.name} (∞)</strong>
          <p>${wTxt.desc}</p>
        </div>
      `;
      container.appendChild(card);
    });
  }


  animateVisualizerStep(step) {
    if (!this.musicVisualizer) return;
    const bars = this.musicVisualizer.querySelectorAll('.v-bar');
    bars.forEach((b, idx) => {
      const h = Math.floor(Math.sin((step + idx) * 0.9) * 9 + 14);
      b.style.height = `${h}px`;
    });
  }

  handleKeyDown(e) {
    if (e.code === 'F11') {
      e.preventDefault();
      this.toggleFullscreen();
      return;
    }

    // Toggle mouse cursor with Ctrl key (open mouse to switch games / hide mouse to resume)
    if ((e.code === 'ControlLeft' || e.code === 'ControlRight' || e.key === 'Control') && !e.repeat) {
      if (!e.target || (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA')) {
        e.preventDefault();
        this.toggleMousePointer();
        return;
      }
    }

    this.keys[e.code] = true;
    this.updateMovementInput();

    // Check if Quit Modal is open
    if (this.modalQuitConfirm && this.modalQuitConfirm.classList.contains('active')) {
      if (e.code === 'Escape') {
        this.cancelQuitGame();
        return;
      }
    }

    if (window.game && window.game.state === 'INTRO') {
      if (e.code === 'Escape') {
        const confirmPanel = document.getElementById('intro-confirm-panel');
        if (confirmPanel && confirmPanel.style.display !== 'none') {
          e.preventDefault();
          this.showIntroChoicePanel();
        }
      }
      return;
    }

    if (window.game && window.game.state === 'TUTORIAL') {
      if (e.code === 'Escape') {
        e.preventDefault();
        window.game.cleanupTutorialAndStartWave1();
        return;
      }
      if (e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.advanceInteractiveTutorialStep();
        return;
      }
      if (window.game.tutorialStep === 3) {
        return;
      }
      if (window.game.tutorialStep >= 1) {
        const digitMatch = e.code.match(/^(?:Digit|Numpad)([0-9])$/);
        if (digitMatch) {
          let num = parseInt(digitMatch[1], 10);
          window.game.weaponManager.selectWeapon((num === 0) ? 9 : num - 1);
          return;
        }
      }
      if (window.game.tutorialStep === 2) {
        if (e.code === 'Space') {
          e.preventDefault();
          if (window.game.is3DMode) {
            window.game.player.jump();
            this.updateDashStatus();
          } else {
            window.game.player.dash();
          }
          window.game.markTutorialStepCompleted(2);
        } else if (e.code === 'KeyC') {
          e.preventDefault();
          window.game.player.toggleCrouch();
          window.game.markTutorialStepCompleted(2);
        } else if (e.code === 'KeyZ') {
          e.preventDefault();
          window.game.player.toggleProne();
          window.game.markTutorialStepCompleted(2);
        } else if (e.code === 'KeyV') {
          e.preventDefault();
          this.cycleCameraMode();
          window.game.markTutorialStepCompleted(2);
        }
      }
      return;
    }

    if (window.game && window.game.state === 'PLAYING') {
      if (window.game.gameMode === 'pvp_duel') {
        // Player 1 Shooting & Dash (Left click / Space / V to shoot, F / Q / Shift to dash)
        if (e.code === 'KeyV' || e.code === 'Space') {
          e.preventDefault();
          window.game.p1Shooting = true;
        } else if (e.code === 'KeyF' || e.code === 'KeyQ') {
          e.preventDefault();
          if (window.game.is3DMode) window.game.player.jump();
          else window.game.player.dash();
        }

        // Player 2 Shooting & Dash / Jump (L / Enter / Numpad0 / Slash to shoot, Shift to dash in 2D or jump in 3D)
        if (e.code === 'KeyL' || e.code === 'Enter' || e.code === 'Numpad0' || e.code === 'Slash') {
          e.preventDefault();
          window.game.p2Shooting = true;
        } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'NumpadDecimal') {
          e.preventDefault();
          if (window.game.player2) {
            if (window.game.is3DMode) window.game.player2.jump();
            else window.game.player2.dash();
          }
        }

        // Pause
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          this.togglePause();
        }
      } else {
        // Solo & Online Multiplayer Game Mode Keys
        const digitMatch = e.code.match(/^(?:Digit|Numpad)([0-9])$/);
        if (digitMatch) {
          let num = parseInt(digitMatch[1], 10);
          let slotIdx = (num === 0) ? 9 : num - 1;
          window.game.weaponManager.selectWeapon(slotIdx);
        } else if (e.code === 'KeyQ') {
          window.game.weaponManager.prevWeapon();
        } else if (e.code === 'KeyE') {
          if (window.game && !window.game.is3DMode) {
            const activated = window.game.player.activateEgoOverdrive();
            if (!activated) {
              window.game.weaponManager.nextWeapon();
            }
          } else if (window.game && window.game.weaponManager) {
            // In 3D mode, Ego is disabled - E exclusively switches to next weapon
            window.game.weaponManager.nextWeapon();
          }
        } else if (e.code === 'KeyC') {
          // Tactical Stance: Crouch (الجلوس)
          e.preventDefault();
          if (window.game && window.game.player) {
            window.game.player.toggleCrouch();
          }
        } else if (e.code === 'KeyZ') {
          // Tactical Stance: Prone (الانبطاح)
          e.preventDefault();
          if (window.game && window.game.player) {
            window.game.player.toggleProne();
          }
        } else if (e.code === 'KeyV') {
          // Dedicated Quick Camera Switch: 2D -> 3D (3P) -> 3D (1P) -> 2D
          e.preventDefault();
          this.cycleCameraMode();
        } else if (e.code === 'KeyX') {
          // Keyboard Toggle Scope ADS
          e.preventDefault();
          if (window.game && typeof window.game.toggleScope === 'function') {
            window.game.toggleScope();
          }
        } else if (e.code === 'Space') {
          e.preventDefault();
          if (window.game && window.game.is3DMode) {
            window.game.player.jump();
            this.updateDashStatus();
          } else {
            window.game.player.dash();
          }
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          this.togglePause();
        }
      }
    } else if (window.game && window.game.state === 'PAUSED') {
      if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Space') {
        e.preventDefault();
        this.overlayPause.classList.remove('active');
        window.game.state = 'PLAYING';
      }
    } else if (this.overlayMenu && this.overlayMenu.classList.contains('active')) {
      const tag = e.target ? e.target.tagName : '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        const menuBox = this.overlayMenu.querySelector('.menu-box');
        if (menuBox && menuBox.scrollHeight > menuBox.clientHeight) {
          if (e.code === 'ArrowDown' || e.code === 'PageDown') {
            e.preventDefault();
            menuBox.scrollBy({ top: e.code === 'PageDown' ? 240 : 90, behavior: 'smooth' });
          } else if (e.code === 'ArrowUp' || e.code === 'PageUp') {
            e.preventDefault();
            menuBox.scrollBy({ top: e.code === 'PageUp' ? -240 : -90, behavior: 'smooth' });
          }
        }
      }
    }
  }

  handleKeyUp(e) {
    this.keys[e.code] = false;
    this.updateMovementInput();

    if (window.game && window.game.gameMode === 'pvp_duel') {
      if (e.code === 'KeyV' || e.code === 'Space') window.game.p1Shooting = false;
      if (e.code === 'KeyL' || e.code === 'Enter' || e.code === 'Numpad0' || e.code === 'Slash') window.game.p2Shooting = false;
    }
  }

  updateMovementInput() {
    if (!window.game) return;
    if (window.game.state === 'INTRO' || (window.game.state === 'TUTORIAL' && window.game.tutorialStep === 3)) {
      window.game.moveInput = { x: 0, y: 0 };
      window.game.p1MoveInput = { x: 0, y: 0 };
      window.game.p2MoveInput = { x: 0, y: 0 };
      return;
    }

    if (window.game.gameMode === 'pvp_duel') {
      // Player 1: WASD
      let p1x = 0, p1y = 0;
      if (this.keys['KeyW']) p1y -= 1;
      if (this.keys['KeyS']) p1y += 1;
      if (this.keys['KeyA']) p1x -= 1;
      if (this.keys['KeyD']) p1x += 1;
      window.game.p1MoveInput = { x: p1x, y: p1y };

      // Player 2: Arrow Keys
      let p2x = 0, p2y = 0;
      if (this.keys['ArrowUp']) p2y -= 1;
      if (this.keys['ArrowDown']) p2y += 1;
      if (this.keys['ArrowLeft']) p2x -= 1;
      if (this.keys['ArrowRight']) p2x += 1;
      window.game.p2MoveInput = { x: p2x, y: p2y };
    } else {
      let mx = 0, my = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

      if (mx === 0 && my === 0 && this._touchMoveActive && this._touchMoveInput) {
        mx = this._touchMoveInput.x || 0;
        my = this._touchMoveInput.y || 0;
      }

      const isFPorTP = window.game.is3DMode && window.game.engine3d &&
        (window.game.engine3d.perspectiveMode === 'first_person' || window.game.engine3d.perspectiveMode === 'third_person');

      if (isFPorTP && window.game.player && (mx !== 0 || my !== 0)) {
        const forward = -my;
        const strafe = mx;
        const angle = window.game.player.angle;
        const fwdX = Math.cos(angle);
        const fwdY = Math.sin(angle);
        const rightX = -fwdY;
        const rightY = fwdX;

        const moveX = forward * fwdX + strafe * rightX;
        const moveY = forward * fwdY + strafe * rightY;
        const len = Math.hypot(moveX, moveY);
        const joyMag = Math.min(1, Math.hypot(mx, my));
        if (len > 0) {
          window.game.moveInput = { x: (moveX / len) * joyMag, y: (moveY / len) * joyMag };
        } else {
          window.game.moveInput = { x: 0, y: 0 };
        }
      } else {
        window.game.moveInput = { x: mx, y: my };
      }

      // Smooth mobile right-stick aiming in 3D First-Person / Third-Person modes
      if (isFPorTP && this._aimJoyActive && this._aimJoyVec && window.game.player) {
        const vx = this._aimJoyVec.x || 0;
        const vy = this._aimJoyVec.y || 0;
        if (Math.hypot(vx, vy) > 0.12) {
          const curYaw = (typeof window.game.player.targetAngle === 'number') ? window.game.player.targetAngle : window.game.player.angle;
          window.game.player.targetAngle = curYaw + vx * 0.055;
          const curPitch = (typeof window.game.engine3d.targetPitch === 'number') ? window.game.engine3d.targetPitch : (window.game.engine3d.pitch || 0);
          window.game.engine3d.targetPitch = Math.max(-1.48, Math.min(1.48, curPitch - vy * 0.042));
          window.game.aimPos = {
            x: window.game.player.x + Math.cos(window.game.player.angle) * 300,
            y: window.game.player.y + Math.sin(window.game.player.angle) * 300
          };
        }
      }
    }
  }

  resetAllInputs() {
    this.keys = {};
    this._touchMoveActive = false;
    this._touchMoveInput = { x: 0, y: 0 };
    this._aimJoyActive = false;
    this._aimJoyVec = { x: 0, y: 0 };
    const moveStick = document.getElementById('joy-move-stick');
    const aimStick = document.getElementById('joy-aim-stick');
    if (moveStick) moveStick.style.transform = 'translate(0px, 0px)';
    if (aimStick) aimStick.style.transform = 'translate(0px, 0px)';
    if (window.game) {
      window.game.moveInput = { x: 0, y: 0 };
      window.game.p1MoveInput = { x: 0, y: 0 };
      window.game.p2MoveInput = { x: 0, y: 0 };
      window.game.isShooting = false;
      window.game.p1Shooting = false;
      window.game.p2Shooting = false;
      window.game.isMouseDown = false;
      window.game.isSpaceDown = false;
      window.game.shootTouchActive = false;
      window.game.lastFrameTime = performance.now();
    }
  }

  setupMobileJoysticks() {
    this._touchMoveActive = false;
    this._touchMoveInput = { x: 0, y: 0 };
    this._aimJoyActive = false;
    this._aimJoyVec = { x: 0, y: 0 };

    // Left Move Joystick
    const moveBase = document.getElementById('joy-move-base');
    const moveStick = document.getElementById('joy-move-stick');
    if (!moveBase || !moveStick) return;
    let moveTouchId = null;

    const handleMoveJoy = (touch) => {
      const rect = moveBase.getBoundingClientRect();
      const maxDist = Math.max(10, rect.width / 2);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      moveStick.style.transform = `translate(${dx}px, ${dy}px)`;
      const norm = { x: dx / maxDist, y: dy / maxDist };
      this._touchMoveActive = true;
      this._touchMoveInput = norm;
      if (window.game) {
        window.game.moveInput = norm;
      }
    };

    moveBase.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (moveTouchId === null && e.changedTouches.length > 0) {
        moveTouchId = e.changedTouches[0].identifier;
        handleMoveJoy(e.changedTouches[0]);
      }
    }, { passive: false });

    moveBase.addEventListener('touchmove', (e) => {
      e.preventDefault();
      e.stopPropagation();
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === moveTouchId) {
          handleMoveJoy(e.changedTouches[i]);
          break;
        }
      }
    }, { passive: false });

    const resetMoveJoy = (e) => {
      if (moveTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === moveTouchId) {
          moveTouchId = null;
          this._touchMoveActive = false;
          this._touchMoveInput = { x: 0, y: 0 };
          moveStick.style.transform = 'translate(0px, 0px)';
          if (window.game) window.game.moveInput = { x: 0, y: 0 };
          break;
        }
      }
    };
    moveBase.addEventListener('touchend', resetMoveJoy, { passive: true });
    moveBase.addEventListener('touchcancel', resetMoveJoy, { passive: true });

    // Right Aim & Shoot Joystick
    const aimBase = document.getElementById('joy-aim-base');
    const aimStick = document.getElementById('joy-aim-stick');
    if (!aimBase || !aimStick) return;
    let aimTouchId = null;

    const handleAimJoy = (touch) => {
      const rect = aimBase.getBoundingClientRect();
      const maxDist = Math.max(10, rect.width / 2);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      aimStick.style.transform = `translate(${dx}px, ${dy}px)`;
      this._aimJoyActive = true;
      this._aimJoyVec = { x: dx / maxDist, y: dy / maxDist };

      if (dist > 8 && window.game && window.game.player) {
        const isFPorTP = window.game.is3DMode && window.game.engine3d &&
          (window.game.engine3d.perspectiveMode === 'first_person' || window.game.engine3d.perspectiveMode === 'third_person');

        if (!isFPorTP) {
          const aimAngle = Math.atan2(dy, dx);
          window.game.player.targetAngle = aimAngle;
          window.game.aimPos = {
            x: window.game.player.x + Math.cos(aimAngle) * 260,
            y: window.game.player.y + Math.sin(aimAngle) * 260
          };
        }
        window.game.shootTouchActive = true;
        window.game.isShooting = true;
      } else if (window.game) {
        window.game.shootTouchActive = false;
        window.game.isShooting = false;
      }
    };

    aimBase.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (aimTouchId === null && e.changedTouches.length > 0) {
        aimTouchId = e.changedTouches[0].identifier;
        handleAimJoy(e.changedTouches[0]);
      }
    }, { passive: false });

    aimBase.addEventListener('touchmove', (e) => {
      e.preventDefault();
      e.stopPropagation();
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === aimTouchId) {
          handleAimJoy(e.changedTouches[i]);
          break;
        }
      }
    }, { passive: false });

    const resetAimJoy = (e) => {
      if (aimTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === aimTouchId) {
          aimTouchId = null;
          this._aimJoyActive = false;
          this._aimJoyVec = { x: 0, y: 0 };
          aimStick.style.transform = 'translate(0px, 0px)';
          if (window.game) {
            window.game.shootTouchActive = false;
            window.game.isShooting = false;
          }
          break;
        }
      }
    };
    aimBase.addEventListener('touchend', resetAimJoy, { passive: true });
    aimBase.addEventListener('touchcancel', resetAimJoy, { passive: true });
  }

  showMainMenu() {
    window.game.state = 'MENU';
    if (this.sandboxToolbar) this.sandboxToolbar.style.display = 'none';
    if (this.hudTimerPill) this.hudTimerPill.style.display = 'none';
    if (this.bossBar) this.bossBar.style.display = 'none';
    if (this.hudPvP) this.hudPvP.style.display = 'none';
    if (this.combatHud) this.combatHud.style.display = 'grid';
    if (this.modalQuitConfirm) this.modalQuitConfirm.classList.remove('active');
    this.wasPlayingBeforeQuit = false;
    this.updateCareerStatsDisplay();
    this.updateDifficultyBadges();
    this.syncGameModeMenuUI();
    this.updateWeaponQuickbar();
    this.overlayMenu.classList.add('active');
    this.overlayPause.classList.remove('active');
    this.overlayShop.classList.remove('active');
    this.overlayGameOver.classList.remove('active');
    if (this.overlayVictory) this.overlayVictory.classList.remove('active');
  }

  requestQuitConfirmation() {
    if (!window.game || window.game.state === 'MENU') {
      this.showToast(this.t('alreadyInMenu'), '#ffe600');
      return;
    }

    if (window.audio) audio.playClick();

    if (window.game.state === 'PLAYING') {
      this.wasPlayingBeforeQuit = true;
      window.game.state = 'PAUSED';
    } else {
      this.wasPlayingBeforeQuit = false;
    }

    if (this.modalQuitConfirm) {
      this.modalQuitConfirm.classList.add('active');
    }
  }

  cancelQuitGame() {
    if (window.audio) audio.playClick();
    if (this.modalQuitConfirm) {
      this.modalQuitConfirm.classList.remove('active');
    }

    if (this.wasPlayingBeforeQuit && window.game) {
      window.game.state = 'PLAYING';
      if (this.overlayPause) this.overlayPause.classList.remove('active');
    }
    this.wasPlayingBeforeQuit = false;
  }

  confirmQuitGame() {
    if (window.audio) audio.playClick();
    if (this.modalQuitConfirm) {
      this.modalQuitConfirm.classList.remove('active');
    }

    // If online match is running, disconnect/leave room
    if (window.networkManager && typeof window.networkManager.leaveMatch === 'function') {
      window.networkManager.leaveMatch();
    }

    this.wasPlayingBeforeQuit = false;
    this.showMainMenu();
    this.showToast(this.t('quitSuccess'), '#00ff88');
  }

  showToast(message, color = '#00f0ff') {
    let container = document.getElementById('cyber-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'cyber-toast-container';
      container.className = 'cyber-toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'cyber-toast';
    toast.style.borderColor = color;
    toast.style.boxShadow = `0 0 20px ${color}55`;
    toast.innerHTML = message;

    container.appendChild(toast);

    setTimeout(() => {
      if (toast && toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 2500);
  }

  releaseMousePointer() {
    const doRelease = () => {
      try {
        if (typeof document !== 'undefined') {
          if (typeof document.exitPointerLock === 'function') {
            document.exitPointerLock();
          } else if (typeof document.webkitExitPointerLock === 'function') {
            document.webkitExitPointerLock();
          } else if (typeof document.mozExitPointerLock === 'function') {
            document.mozExitPointerLock();
          }
          const canvas = document.getElementById('game-canvas');
          if (canvas) {
            canvas.style.cursor = 'default';
          }
          if (document.body) {
            document.body.style.cursor = 'default';
          }
        }
      } catch (e) {
        // Safe catch for browsers that throw if not locked
      }
    };

    doRelease();
    // Re-check shortly after to catch any in-flight pointer lock requests
    setTimeout(doRelease, 25);
    setTimeout(doRelease, 100);
    setTimeout(doRelease, 250);
  }

  toggleMousePointer() {
    const canvas = document.getElementById('game-canvas');
    const isLocked = Boolean(
      (document.pointerLockElement && document.pointerLockElement === canvas) ||
      (document.webkitPointerLockElement && document.webkitPointerLockElement === canvas) ||
      (document.mozPointerLockElement && document.mozPointerLockElement === canvas)
    );

    const isCursorHidden = canvas && (canvas.style.cursor === 'none');
    const shouldUnlock = isLocked || isCursorHidden || !this.mouseManuallyUnlocked;

    if (shouldUnlock) {
      // 1. Open/Reveal mouse cursor (unlocks cursor to switch windows or games)
      this.mouseManuallyUnlocked = true;
      this.releaseMousePointer();
      if (window.audio && typeof window.audio.playClick === 'function') {
        window.audio.playClick();
      }
      this.showToast(this.lang === 'ar' ? '🖱️ تم فتح الماوس (Ctrl) لتبديل الألعاب والنوافذ' : '🖱️ Mouse cursor unlocked (Ctrl)', '#00f0ff');
    } else {
      // 2. Hide/Lock mouse cursor back into game for combat
      this.mouseManuallyUnlocked = false;
      if (canvas && typeof canvas.requestPointerLock === 'function') {
        try {
          const p = canvas.requestPointerLock();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (err) {}
      }
      if (canvas) {
        canvas.style.cursor = 'none';
      }
      if (window.audio && typeof window.audio.playClick === 'function') {
        window.audio.playClick();
      }
      this.showToast(this.lang === 'ar' ? '🎯 تم قفل وإخفاء الماوس (Ctrl) للقتال والتصويب' : '🎯 Mouse locked/hidden (Ctrl)', '#00ff88');
    }
  }

  showGameOver() {
    this.onGameOver();
  }

  showVictory() {
    this.onVictory();
  }

  togglePause() {
    if (window.game.state === 'PLAYING') {
      this.releaseMousePointer();
      window.game.state = 'PAUSED';
      this.overlayPause.classList.add('active');
      if (window.audio) audio.playClick();
    } else if (window.game.state === 'PAUSED') {
      window.game.state = 'PLAYING';
      this.overlayPause.classList.remove('active');
      if (window.audio) audio.playClick();
    }
  }

  updateDifficultyBadges() {
    if (typeof saveManager === 'undefined') return;
    document.querySelectorAll('[data-diff-badge]').forEach(badgeEl => {
      const diff = badgeEl.getAttribute('data-diff-badge');
      const isCompleted = saveManager.isDifficultyCompleted(diff);
      if (isCompleted) {
        badgeEl.classList.add('show');
      } else {
        badgeEl.classList.remove('show');
      }
    });
  }

  selectGameMode(mode) {
    if (!mode) return;
    if (typeof saveManager !== 'undefined') {
      saveManager.setGameMode(mode);
    }
    if (window.game) {
      window.game.gameMode = mode;
    }
    this.syncGameModeMenuUI();
  }

  syncGameModeMenuUI() {
    const currentMode = (typeof saveManager !== 'undefined' && saveManager.data.gameMode) ? saveManager.data.gameMode : 'campaign';
    document.querySelectorAll('.mode-card').forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-mode') === currentMode);
    });

    if (this.menuDifficultySection) {
      this.menuDifficultySection.style.display = (currentMode === 'sandbox') ? 'none' : 'block';
    }
  }

  openOptionsModal(defaultTab = 'modes') {
    this.syncOptionsSettingsUI();
    this.renderOptionsModalStats();
    this.switchOptionsTab(defaultTab);
    if (this.modalOptions) this.modalOptions.classList.add('active');
    if (window.audio) audio.playClick();
  }

  switchOptionsTab(tab) {
    document.querySelectorAll('.options-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.options-panel').forEach(pnl => {
      pnl.classList.toggle('active', pnl.id === `opt-panel-${tab}`);
    });
  }

  syncOptionsSettingsUI() {
    if (typeof saveManager === 'undefined') return;

    // Mutator checkboxes
    const muts = saveManager.data.mutators || {};
    ['vampirism', 'explosiveChains', 'weaponRoulette', 'oneHitKO'].forEach(mut => {
      const el = document.getElementById(`mutator-toggle-${mut}`);
      if (el) el.checked = !!muts[mut];
    });

    // Speed buttons
    const speed = saveManager.data.gameplaySettings?.gameSpeed || 1.0;
    document.querySelectorAll('.speed-btn').forEach(btn => {
      const bSpeed = parseFloat(btn.getAttribute('data-speed'));
      btn.classList.toggle('active', Math.abs(bSpeed - speed) < 0.05);
    });

    // Assist checkboxes
    const sett = saveManager.data.gameplaySettings || {};
    ['autoAim', 'autoFire', 'laserSight', 'floatingDamage', 'screenShake'].forEach(setKey => {
      const el = document.getElementById(`setting-toggle-${setKey}`);
      if (el) el.checked = sett[setKey] !== false;
    });
  }

  renderOptionsModalStats() {
    if (typeof saveManager === 'undefined') return;

    const elEndlessWave = document.getElementById('opt-stat-endless-wave');
    if (elEndlessWave) elEndlessWave.innerText = saveManager.data.endlessHighWave || 1;

    const elEndlessScore = document.getElementById('opt-stat-endless-score');
    if (elEndlessScore) elEndlessScore.innerText = saveManager.data.endlessHighScore || 0;

    const elBossRushTime = document.getElementById('opt-stat-bossrush-time');
    if (elBossRushTime) {
      elBossRushTime.innerText = saveManager.data.bossRushBestTime ? `${saveManager.data.bossRushBestTime}s` : '--';
    }

    const elTimeAttackKills = document.getElementById('opt-stat-timeattack-kills');
    if (elTimeAttackKills) elTimeAttackKills.innerText = saveManager.data.timeAttackKills || 0;

    const elTimeAttackScore = document.getElementById('opt-stat-timeattack-score');
    if (elTimeAttackScore) elTimeAttackScore.innerText = saveManager.data.timeAttackHighScore || 0;
  }

  onGameStart() {
    this.overlayMenu.classList.remove('active');
    this.overlayPause.classList.remove('active');
    this.overlayShop.classList.remove('active');
    this.overlayGameOver.classList.remove('active');
    if (this.overlayVictory) this.overlayVictory.classList.remove('active');

    const mode = window.game ? window.game.gameMode : 'campaign';

    // PvP vs Standard Combat HUD toggle
    const isPvP = (mode === 'pvp_duel');
    if (this.hudPvP) this.hudPvP.style.display = isPvP ? 'grid' : 'none';
    if (this.combatHud) this.combatHud.style.display = isPvP ? 'none' : 'grid';

    // Sandbox toolbar display
    if (this.sandboxToolbar) {
      this.sandboxToolbar.style.display = (mode === 'sandbox') ? 'flex' : 'none';
      const btnInvincible = document.getElementById('btn-sandbox-invincible');
      if (btnInvincible && window.game && window.game.player) {
        btnInvincible.classList.toggle('active', !!window.game.player.isInvincibleMode);
      }
    }

    // Time Attack timer HUD
    if (this.hudTimerPill) {
      this.hudTimerPill.style.display = (mode === 'time_attack') ? 'flex' : 'none';
    }

    // Online Mode Top Status Bar
    const isOnlineMode = (mode === 'online_ffa' || mode === 'online_1v1');
    if (isOnlineMode) {
      const activeOpponents = window.networkManager ? window.networkManager.remotePlayers.size : 0;
      if (activeOpponents > 0) {
        const firstOpp = window.networkManager.remotePlayers.values().next().value;
        this.updateOnlineStatusBar(true, activeOpponents + 1, firstOpp ? firstOpp.nickname : null);
      } else {
        this.updateOnlineStatusBar(false, 1, null);
      }
    } else {
      this.hideOnlineStatusBar();
    }

    // Update Mode HUD badge title
    this.updateModeBadgeHUD();

    this.updateVitality();
    this.updateStats();
    this.updateWeaponQuickbar();
  }

  updateModeBadgeHUD() {
    if (!this.hudModeBadgeVal) return;
    const mode = window.game ? window.game.gameMode : ((typeof saveManager !== 'undefined' && saveManager.data.gameMode) || 'campaign');
    const modeKeyMap = {
      campaign: 'hudModeCampaign',
      endless: 'hudModeEndless',
      boss_rush: 'hudModeBossRush',
      time_attack: 'hudModeTimeAttack',
      sandbox: 'hudModeSandbox',
      pvp_duel: 'hudModePvP',
      online_1v1: 'hudModeOnline1v1',
      online_ffa: 'hudModeOnlineFFA'
    };
    const key = modeKeyMap[mode];
    this.hudModeBadgeVal.innerText = key ? this.t(key) : mode;
  }

  updatePvPHUD(p1Score, p2Score, p1, p2) {
    if (this.hudPvP && this.hudPvP.style.display !== 'grid') {
      this.hudPvP.style.display = 'grid';
      if (this.combatHud) this.combatHud.style.display = 'none';
    }

    if (this.pvpScoreP1) this.pvpScoreP1.innerText = p1Score;
    if (this.pvpScoreP2) this.pvpScoreP2.innerText = p2Score;

    if (p1) {
      if (this.p1HpText) this.p1HpText.innerText = `${Math.max(0, Math.ceil(p1.hp))} / ${p1.maxHp}`;
      if (this.p1HpFill) this.p1HpFill.style.width = `${Math.max(0, (p1.hp / p1.maxHp) * 100)}%`;
      if (this.p1ShieldText) this.p1ShieldText.innerText = `${Math.max(0, Math.ceil(p1.shield))} / ${p1.maxShield}`;
      if (this.p1ShieldFill) this.p1ShieldFill.style.width = `${Math.max(0, (p1.shield / p1.maxShield) * 100)}%`;
    }

    if (p2) {
      if (this.p2HpText) this.p2HpText.innerText = `${Math.max(0, Math.ceil(p2.hp))} / ${p2.maxHp}`;
      if (this.p2HpFill) this.p2HpFill.style.width = `${Math.max(0, (p2.hp / p2.maxHp) * 100)}%`;
      if (this.p2ShieldText) this.p2ShieldText.innerText = `${Math.max(0, Math.ceil(p2.shield))} / ${p2.maxShield}`;
      if (this.p2ShieldFill) this.p2ShieldFill.style.width = `${Math.max(0, (p2.shield / p2.maxShield) * 100)}%`;
    }
  }

  onPvPMatchVictory(title, subtitle) {
    if (this.overlayVictory) {
      const titleEl = this.overlayVictory.querySelector('.victory-title');
      const subEl = this.overlayVictory.querySelector('.victory-sub');
      if (titleEl) titleEl.innerText = title;
      if (subEl) subEl.innerText = subtitle;
      this.overlayVictory.classList.add('active');
    }
    if (this.vicScore) this.vicScore.innerText = `${window.game.pvpScore.p1} - ${window.game.pvpScore.p2}`;
    if (this.vicDiff) {
      this.vicDiff.innerText = this.lang === 'ar' ? 'تحدي صديق (2P) ⚔️' : 'PvP Duel (2P) ⚔️';
    }
    if (this.vicKills) this.vicKills.innerText = window.game.pvpScore.p1 + window.game.pvpScore.p2;
    if (this.vicTime) this.vicTime.innerText = `${window.game.gameTimeSeconds}s`;
    this.updateCareerStatsDisplay();
  }

  updateTimeAttackTimer(seconds) {
    if (!this.hudTimerVal) return;
    const totalSec = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    this.hudTimerVal.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  onVictory(difficulty) {
    this.releaseMousePointer();
    if (this.overlayVictory) {
      const titleEl = this.overlayVictory.querySelector('.victory-title');
      const subEl = this.overlayVictory.querySelector('.victory-sub');
      if (titleEl) titleEl.innerText = this.t('victoryTitle');
      if (subEl) subEl.innerText = this.t('victorySub');
      this.overlayVictory.classList.add('active');
    }
    if (this.vicScore) this.vicScore.innerText = window.game.player.score;
    if (this.vicDiff) {
      this.vicDiff.innerText = this.lang === 'ar' ? (DIFFICULTY_CONFIG[difficulty]?.nameAr || difficulty) : (DIFFICULTY_CONFIG[difficulty]?.nameEn || difficulty);
    }
    if (this.vicKills) this.vicKills.innerText = window.game.robotsDestroyedTotal;
    if (this.vicTime) this.vicTime.innerText = `${window.game.gameTimeSeconds}s`;
    this.updateCareerStatsDisplay();
    this.updateDifficultyBadges();
  }

  onBossRushVictory() {
    this.releaseMousePointer();
    if (this.overlayVictory) {
      const titleEl = this.overlayVictory.querySelector('.victory-title');
      const subEl = this.overlayVictory.querySelector('.victory-sub');
      if (titleEl) titleEl.innerText = this.t('bossRushVictoryTitle');
      if (subEl) subEl.innerText = this.t('bossRushVictorySub');
      this.overlayVictory.classList.add('active');
    }
    if (this.vicScore) this.vicScore.innerText = window.game.player.score;
    if (this.vicDiff) {
      this.vicDiff.innerText = this.lang === 'ar' ? 'هجوم الزعماء 👑' : 'Boss Rush 👑';
    }
    if (this.vicKills) this.vicKills.innerText = window.game.robotsDestroyedTotal;
    if (this.vicTime) this.vicTime.innerText = `${window.game.gameTimeSeconds}s`;
    this.updateCareerStatsDisplay();
  }

  onTimeAttackComplete() {
    this.releaseMousePointer();
    if (this.overlayVictory) {
      const titleEl = this.overlayVictory.querySelector('.victory-title');
      const subEl = this.overlayVictory.querySelector('.victory-sub');
      if (titleEl) titleEl.innerText = this.t('timeAttackVictoryTitle');
      if (subEl) subEl.innerText = this.t('timeAttackVictorySub');
      this.overlayVictory.classList.add('active');
    }
    if (this.vicScore) this.vicScore.innerText = window.game.player.score;
    if (this.vicDiff) {
      this.vicDiff.innerText = this.lang === 'ar' ? 'سباق الوقت ⏱️' : 'Time Attack ⏱️';
    }
    if (this.vicKills) this.vicKills.innerText = window.game.robotsDestroyedTotal;
    if (this.vicTime) this.vicTime.innerText = `${window.game.gameTimeSeconds}s`;
    this.updateCareerStatsDisplay();
  }

  onGameOver() {
    this.releaseMousePointer();
    this.overlayGameOver.classList.add('active');
    this.goScore.innerText = window.game.player.score;
    this.goWave.innerText = window.game.currentWave;
    this.goKills.innerText = window.game.robotsDestroyedTotal;
    this.goTime.innerText = `${window.game.gameTimeSeconds}s`;
    this.updateCareerStatsDisplay();
  }

  openShopOverlay() {
    this.releaseMousePointer();
    if (!this.overlayShop) this.overlayShop = document.getElementById('overlay-shop');
    if (!this.overlayShop) return;
    this.overlayShop.classList.add('active');
    if (this.shopScrapAmount && window.game && window.game.player) {
      this.shopScrapAmount.innerText = window.game.player.scrap;
    }
    try {
      this.renderShopCards();
      this.renderShopWeapons();
    } catch (err) {
      console.warn('Shop render error:', err);
    }
  }

  renderShopCards() {
    const container = this.shopCardsContainer;
    if (!container) return;
    container.innerHTML = '';

    const player = window.game ? window.game.player : null;
    const wm = window.game ? window.game.weaponManager : null;
    if (!player || !wm) return;

    UPGRADE_TYPES.forEach(upg => {
      const currentLvl = saveManager.getUpgradeLevel(upg.id);
      const isMax = currentLvl >= upg.maxLvl;
      const currentCost = upg.cost + currentLvl * 8;
      const canAfford = saveManager.data.totalScrap >= currentCost && !isMax;

      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-card-icon"><i class="fa-solid ${upg.icon}"></i></div>
        <span class="shop-card-title">${this.t(upg.titleKey)}</span>
        <span class="shop-card-desc">${this.t(upg.descKey)}</span>
        <span class="shop-card-lvl">Level: ${currentLvl} / ${upg.maxLvl}</span>
        <button class="btn-buy-upgrade" ${!canAfford ? 'disabled' : ''}>
          <i class="fa-solid fa-coins"></i>
          <span>${isMax ? 'MAXED' : `${currentCost} Scrap`}</span>
        </button>
      `;

      const buyBtn = card.querySelector('.btn-buy-upgrade');
      if (canAfford) {
        buyBtn.addEventListener('click', () => {
          const success = saveManager.buyUpgrade(upg.id, currentCost);
          if (success) {
            player.applyPersistentUpgrades();
            wm.applyPersistentUpgrades();
            player.scrap = saveManager.data.totalScrap;

            if (window.audio) audio.playUpgrade();
            this.updateVitality();
            this.updateStats();
            this.openShopOverlay();
          }
        });
      }

      container.appendChild(card);
    });
  }

  renderShopWeapons() {
    const container = this.shopWeaponsContainer;
    if (!container) return;
    container.innerHTML = '';

    const player = window.game ? window.game.player : null;
    const wm = window.game ? window.game.weaponManager : null;
    if (!player || !wm) return;

    WEAPONS.forEach(w => {
      const isUnlocked = saveManager.isWeaponUnlocked(w.id);
      const isEquipped = wm.getCurrentWeapon().id === w.id;
      const isKingSniper = (w.id === 'king_sniper');
      const canAfford = isKingSniper ? true : (saveManager.data.totalScrap >= w.cost && !isUnlocked);

      const wTxt = this.getWeaponTxt(w);
      const card = document.createElement('div');
      card.className = `shop-weapon-card ${isUnlocked ? 'unlocked' : ''} ${isEquipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="shop-weapon-header">
          <div class="shop-wep-icon" style="color: ${w.color}; border-color: ${w.color};">
            <i class="fa-solid ${w.icon}"></i>
          </div>
          <div class="shop-wep-info">
            <strong class="shop-wep-title" style="color: ${w.color}">${wTxt.name}</strong>
            <span class="shop-wep-badge">${w.isBase ? this.t('coreFree') : '∞'}</span>
          </div>
        </div>
        <p class="shop-wep-desc">${wTxt.desc}</p>
        <div class="shop-wep-stats">
          <span><i class="fa-solid fa-burst"></i> Dmg: ${w.type === 'scatter' ? `${w.damage} × ${w.pellets || 8} (${w.damage * (w.pellets || 8)})` : w.damage}</span>
          <span><i class="fa-solid fa-gauge-high"></i> Rate: ${w.fireRate}ms</span>
        </div>
        <button class="btn-weapon-action ${isUnlocked ? 'btn-equip' : 'btn-buy-wep'}" ${(!isUnlocked && !canAfford && !isKingSniper) ? 'disabled' : ''}>
          ${isUnlocked 
            ? (isEquipped ? `<i class="fa-solid fa-check"></i> ${this.t('activeWeapon')}` : `<i class="fa-solid fa-crosshairs"></i> ${this.t('equip')}`) 
            : `<i class="fa-solid fa-coins"></i> ${this.t('buyWeapon')} (${w.cost} Scrap)`}
        </button>
      `;

      const actionBtn = card.querySelector('.btn-weapon-action');
      actionBtn.addEventListener('click', () => {
        if (isUnlocked) {
          wm.selectWeaponById(w.id);
          if (window.audio) audio.playClick();
          this.renderShopWeapons();
          this.updateWeaponQuickbar();
        } else if (canAfford || isKingSniper) {
          if (isKingSniper && saveManager.data.totalScrap < w.cost) {
            saveManager.data.totalScrap = Math.max(saveManager.data.totalScrap || 0, w.cost);
          }
          const success = saveManager.unlockWeapon(w.id, w.cost);
          if (success) {
            wm.syncUnlockedWeapons();
            wm.selectWeaponById(w.id);
            if (player) player.scrap = saveManager.data.totalScrap;
            if (window.audio) audio.playUpgrade();
            this.updateStats();
            this.renderShopWeapons();
            this.updateWeaponQuickbar();
            if (window.particleSystem && player) {
              particleSystem.createExplosion(player.x, player.y, '#ffd700', 35, 7);
              particleSystem.createFloatingText(player.x, player.y - 45, '👑 تم شراء وتجهيز السنايبر الملك!', '#ffd700', 24);
            }
          }
        }
      });

      container.appendChild(card);
    });
  }

  updateVitality() {
    const player = window.game ? window.game.player : null;
    if (!player) return;

    this.hpText.innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    this.hpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;

    this.shieldText.innerText = `${Math.ceil(player.shield)} / ${player.maxShield}`;
    this.shieldFill.style.width = `${Math.max(0, (player.shield / player.maxShield) * 100)}%`;

    this.updateEgoHUD(player.egoMeter, player.isOverdrive);
  }

  updateEgoHUD(percent, isOverdrive) {
    const is3D = (window.game && typeof window.game.is3DMode === 'boolean') ? window.game.is3DMode : false;
    if (is3D) {
      const hudEgoGroup = this.hudEgoGroup || document.getElementById('hud-ego-group');
      if (hudEgoGroup) hudEgoGroup.style.display = 'none';
      if (this.btnEgoMobile) this.btnEgoMobile.style.display = 'none';
      if (this.guideEgoChip) this.guideEgoChip.style.display = 'none';
      return;
    }
    if (this.hudEgoFill) {
      this.hudEgoFill.style.width = `${Math.max(0, Math.min(100, isOverdrive ? 100 : percent))}%`;
      this.hudEgoFill.classList.toggle('charged', percent >= 100 || isOverdrive);
    }
    if (this.btnEgoAwaken) {
      this.btnEgoAwaken.classList.toggle('ready', percent >= 100 && !isOverdrive);
      this.btnEgoAwaken.classList.toggle('active', isOverdrive);
    }
    if (this.btnEgoMobile) {
      this.btnEgoMobile.classList.toggle('ready', percent >= 100 && !isOverdrive);
      this.btnEgoMobile.classList.toggle('active', isOverdrive);
    }
  }

  triggerEgoScreenFlash(isActive) {
    if (this.egoScreenFx) {
      this.egoScreenFx.classList.toggle('active', !!isActive);
    }
  }

  updateWaveHUD() {
    const game = window.game;
    if (!game) return;

    this.waveVal.innerText = game.currentWave;
    const remaining = game.waveRobotsToSpawn.length + game.enemies.length;
    this.robotsLeftVal.innerText = remaining;
    this.updateSkinsButtonState();
  }

  updateStats() {
    const player = window.game ? window.game.player : null;
    if (!player) return;

    this.scrapVal.innerText = player.scrap;
    this.scoreVal.innerText = player.score;
    this.updateCareerStatsDisplay();
  }

  updateWeaponQuickbar() {
    const container = this.quickbarContainer;
    if (!container || !window.game || !window.game.weaponManager) return;
    container.innerHTML = '';

    const wm = window.game.weaponManager;
    const unlocked = wm.getUnlockedWeapons();
    const currentWep = wm.getCurrentWeapon();

    // Update Top Combat HUD Weapon Pill
    const hudWepIcon = document.getElementById('hud-wep-icon');
    const hudWepName = document.getElementById('hud-wep-name');
    if (hudWepIcon && currentWep) {
      hudWepIcon.className = `fa-solid ${currentWep.icon}`;
      hudWepIcon.style.color = currentWep.color;
    }
    if (hudWepName && currentWep) {
      hudWepName.innerText = this.getWeaponTxt(currentWep).name;
    }

    unlocked.forEach((wep, idx) => {
      const isActive = idx === wm.currentIndex;
      const wName = this.getWeaponTxt(wep).name;
      const slot = document.createElement('div');
      slot.className = `weapon-slot ${isActive ? 'active' : ''}`;
      slot.setAttribute('data-slot', idx);
      slot.setAttribute('title', wName + ` [${idx + 1}]`);
      slot.innerHTML = `
        <span class="slot-num">${idx + 1}</span>
        <div class="slot-icon" style="color: ${wep.color}"><i class="fa-solid ${wep.icon}"></i></div>
        <div class="slot-info">
          <span class="slot-name">${wName}</span>
          <span class="slot-ammo">∞</span>
        </div>
      `;

      const selectSlot = (e) => {
        if (e) e.preventDefault();
        wm.selectWeapon(idx);
      };
      slot.addEventListener('click', selectSlot);
      slot.addEventListener('pointerdown', selectSlot);

      container.appendChild(slot);
    });

    // Add Dash / 3D Jump Ability Slot
    const is3D = window.game && window.game.is3DMode;
    const abilityName = is3D ? this.t('jump') : this.t('dash');
    const abilityIcon = is3D ? '<i class="fa-solid fa-arrow-up"></i>' : '<i class="fa-solid fa-angles-right"></i>';

    const dashSlot = document.createElement('div');
    dashSlot.className = 'ability-slot';
    dashSlot.id = 'btn-ability-dash';
    dashSlot.setAttribute('title', abilityName + ' [Space]');
    dashSlot.innerHTML = `
      <span class="slot-num">Space</span>
      <div class="slot-icon text-cyan">${abilityIcon}</div>
      <div class="slot-info">
        <span class="slot-name">${abilityName}</span>
        <span class="slot-ammo" id="dash-status">Ready</span>
      </div>
    `;

    const dashHandler = (e) => {
      if (e) e.preventDefault();
      if (window.game && window.game.state === 'PLAYING') {
        if (window.game.is3DMode) {
          window.game.player.jump();
          this.updateDashStatus();
        } else {
          window.game.player.dash();
        }
      }
    };
    dashSlot.addEventListener('click', dashHandler);
    dashSlot.addEventListener('pointerdown', dashHandler);

    container.appendChild(dashSlot);
  }

  updateDashStatus() {
    const dashStatus = document.getElementById('dash-status');
    if (!dashStatus) return;

    if (window.game && window.game.is3DMode) {
      if (window.game.player && !window.game.player.isGrounded) {
        dashStatus.innerText = this.t('jumpInAir');
        dashStatus.style.color = '#00f0ff';
      } else {
        dashStatus.innerText = this.t('jumpReady');
        dashStatus.style.color = '#00ff88';
      }
      return;
    }

    if (window.game && window.game.player && window.game.player.skinId === 'bachira_monster') {
      dashStatus.innerText = '⚡ INFINITE';
      dashStatus.style.color = '#eab308';
      return;
    }

    dashStatus.innerText = 'Dashing';
    setTimeout(() => {
      dashStatus.innerText = 'Cooling';
    }, 250);
    setTimeout(() => {
      dashStatus.innerText = 'Ready';
    }, (window.game && window.game.player) ? window.game.player.dashCooldown : 1700);
  }

  updateStanceHUD() {
    const player = (window.game && window.game.player) ? window.game.player : null;
    const stance = player ? (player.stance || 'stand') : 'stand';
    const isAr = (this.lang === 'ar');

    // 1. Top HUD stance pill in economy bar
    const stanceNameEl = document.getElementById('hud-stance-name');
    const stanceIconEl = document.getElementById('hud-stance-icon');
    const stancePillEl = document.getElementById('hud-stance-indicator');

    if (stanceNameEl) {
      if (stance === 'crouch') stanceNameEl.textContent = this.t('stanceCrouch');
      else if (stance === 'prone') stanceNameEl.textContent = this.t('stanceProne');
      else stanceNameEl.textContent = this.t('stanceStand');
    }

    if (stanceIconEl) {
      if (stance === 'crouch') {
        stanceIconEl.className = 'fa-solid fa-person-arrow-down-to-line text-cyan';
      } else if (stance === 'prone') {
        stanceIconEl.className = 'fa-solid fa-person-falling text-yellow';
      } else {
        stanceIconEl.className = 'fa-solid fa-person';
      }
    }

    if (stancePillEl) {
      stancePillEl.classList.toggle('stance-active-crouch', stance === 'crouch');
      stancePillEl.classList.toggle('stance-active-prone', stance === 'prone');
    }

    // 2. Floating In-Arena Tactical Stance Buttons
    const arenaBtnCrouch = document.getElementById('arena-btn-crouch');
    if (arenaBtnCrouch) {
      arenaBtnCrouch.classList.toggle('active', stance === 'crouch');
    }
    const arenaBtnProne = document.getElementById('arena-btn-prone');
    if (arenaBtnProne) {
      arenaBtnProne.classList.toggle('active', stance === 'prone');
    }

    // 3. Mobile action buttons
    const mobileBtnCrouch = document.getElementById('mobile-btn-crouch');
    if (mobileBtnCrouch) {
      mobileBtnCrouch.classList.toggle('active', stance === 'crouch');
    }
    const mobileBtnProne = document.getElementById('mobile-btn-prone');
    if (mobileBtnProne) {
      mobileBtnProne.classList.toggle('active', stance === 'prone');
    }
  }

  toggleBossHUD(show, maxHp, nameAr = '', nameEn = '') {
    if (show) {
      this.bossBar.style.display = 'flex';
      this.bossHpFill.style.width = '100%';
      this.bossHpFill.classList.remove('enraged');
      this.bossHpText.innerText = `${maxHp} / ${maxHp}`;
      if (this.bossNameText) {
        this.bossNameText.innerText = this.lang === 'ar' ? (nameAr || this.t('bossDefaultName')) : (nameEn || this.t('bossDefaultName'));
      }
    } else {
      this.bossBar.style.display = 'none';
    }
  }

  updateBossHp(current, max, isEnraged = false) {
    const ratio = Math.max(0, current / max);
    this.bossHpFill.style.width = `${ratio * 100}%`;
    this.bossHpText.innerText = `${Math.ceil(current)} / ${max} ${isEnraged ? '⚡ [ENRAGED]' : ''}`;
    if (isEnraged) {
      this.bossHpFill.classList.add('enraged');
    } else {
      this.bossHpFill.classList.remove('enraged');
    }
  }

  updateBuffsHUD() {
    const player = window.game.player;
    const container = document.getElementById('hud-active-buffs');
    container.innerHTML = '';

    const now = performance.now();
    if (player.buffs.damage > now) {
      const b = document.createElement('div');
      b.className = 'buff-badge damage';
      b.innerHTML = '<i class="fa-solid fa-fire"></i> <span>QUAD DAMAGE x4</span>';
      container.appendChild(b);
    }
    if (player.buffs.speed > now) {
      const b = document.createElement('div');
      b.className = 'buff-badge speed';
      b.innerHTML = '<i class="fa-solid fa-bolt"></i> <span>HYPER SPEED</span>';
      container.appendChild(b);
    }
    if (player.buffs.shield > now) {
      const b = document.createElement('div');
      b.className = 'buff-badge shield';
      b.innerHTML = '<i class="fa-solid fa-shield"></i> <span>INVINCIBLE</span>';
      container.appendChild(b);
    }
  }

  showKillStreak(streak) {
    let title = `${streak} KILLS!`;
    if (streak === 3) title = 'TRIPLE KILL! x3';
    else if (streak === 5) title = 'RAMPAGE! x5';
    else if (streak === 10) title = 'UNSTOPPABLE! x10';
    else if (streak >= 15) title = 'LEGENDARY DOMINATION! 🔥';

    this.streakBannerText.innerText = title;
    this.streakBanner.classList.add('show');
    setTimeout(() => {
      this.streakBanner.classList.remove('show');
    }, 2000);
  }

  // =========================================================================
  // MULTIPLAYER ONLINE HUB & FRIENDS & 1V1 UI ENGINE
  // =========================================================================

  initOnlineUI() {
    // 1. Open / Close Online Hub Modal
    const btnOpenHub = document.getElementById('btn-open-online-hub');
    const modalHub = document.getElementById('modal-online-hub');
    const btnCloseHub = document.getElementById('btn-close-online-hub');

    if (btnOpenHub) {
      btnOpenHub.addEventListener('click', () => {
        if (modalHub) modalHub.style.display = 'flex';
        this.renderPlayerProfileCard();
        this.renderFriendsListUI();
        if (window.networkManager) window.networkManager.queryFriends();
        if (window.audio) audio.playClick();
      });
    }

    if (btnCloseHub && modalHub) {
      btnCloseHub.addEventListener('click', () => {
        modalHub.style.display = 'none';
        if (window.audio) audio.playClick();
      });
    }

    // 2. Nickname Save & ID Copy
    const btnSaveNick = document.getElementById('btn-save-nickname');
    const inputNick = document.getElementById('input-player-nickname');
    if (btnSaveNick && inputNick) {
      btnSaveNick.addEventListener('click', () => {
        if (typeof saveManager !== 'undefined' && typeof saveManager.setProfileName === 'function') {
          const res = saveManager.setProfileName(inputNick.value);
          if (!res.success) {
            const msg = res.reason === 'cooldown'
              ? this.t('profileCooldownErr').replace('{days}', res.remainingDays)
              : this.t('profileNameLengthErr');
            this.showToast(msg, '#ff3366');
            return;
          }
          if (window.networkManager) {
            window.networkManager.playerName = res.playerName;
            window.networkManager.auth();
          }
          this.updateHeaderProfileButton();
          this.renderPlayerProfileCard();
          this.showToast(this.t('profileSavedToast'), '#00ff88');
        } else if (window.networkManager) {
          window.networkManager.setNickname(inputNick.value);
          this.showToast('✅ تم حفظ وتحديث اسمك بنجاح!', '#00ff88');
        }
      });
    }

    const btnCopyId = document.getElementById('btn-copy-my-id');
    if (btnCopyId) {
      btnCopyId.addEventListener('click', () => {
        if (window.networkManager && window.networkManager.playerId) {
          navigator.clipboard.writeText(window.networkManager.playerId).then(() => {
            this.showToast('📋 تم نسخ معرفك: ' + window.networkManager.playerId, '#00f0ff');
          }).catch(() => {
            this.showToast('🆔 معرفك هو: ' + window.networkManager.playerId, '#ffe600');
          });
        }
      });
    }

    // Direct Instant Play Link Copy
    const copyDirectGameLinkAction = () => {
      let base = window.location.origin + window.location.pathname;
      const directUrl = base + (base.includes('?') ? '&' : '?') + 'play=1&mode=ffa';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(directUrl).then(() => {
          this.showToast('📋 تم نسخ رابط اللعب المباشر! أرسله لأي شخص وسيدخل فوراً للعبة حتى لو كان السيرفر غير متصل!', '#00ff88');
        }).catch(() => {
          prompt('انسخ هذا الرابط المباشر للعبة:', directUrl);
        });
      } else {
        prompt('انسخ هذا الرابط المباشر للعبة:', directUrl);
      }
      if (window.audio) audio.playClick();
    };

    const btnDirectLinkMenu = document.getElementById('btn-copy-direct-game-link');
    if (btnDirectLinkMenu) {
      btnDirectLinkMenu.addEventListener('click', copyDirectGameLinkAction);
    }

    const btnDirectLinkHub = document.getElementById('btn-copy-direct-link-hub');
    if (btnDirectLinkHub) {
      btnDirectLinkHub.addEventListener('click', copyDirectGameLinkAction);
    }

    // 3. Instant Online Arena Launch
    const btnMenu1v1 = document.getElementById('btn-menu-mode-1v1');
    const btnLaunch1v1 = document.getElementById('btn-launch-1v1-dialog');
    const dialog1v1 = document.getElementById('dialog-1v1-options');
    const btnClose1v1 = document.getElementById('btn-close-1v1-options');

    const launchOnlineArena = () => {
      if (dialog1v1) dialog1v1.style.display = 'none';
      if (modalHub) modalHub.style.display = 'none';
      if (window.audio) audio.playClick();
      if (window.networkManager) {
        window.networkManager.joinFFA();
      }
    };

    if (btnMenu1v1) btnMenu1v1.addEventListener('click', launchOnlineArena);
    if (btnLaunch1v1) btnLaunch1v1.addEventListener('click', launchOnlineArena);

    if (btnClose1v1 && dialog1v1) {
      btnClose1v1.addEventListener('click', () => {
        dialog1v1.style.display = 'none';
        if (window.audio) audio.playClick();
      });
    }

    // Option 1: Challenge a Friend -> opens online hub and focuses friends list
    const btnOptFriend = document.getElementById('btn-opt-challenge-friend');
    if (btnOptFriend) {
      btnOptFriend.addEventListener('click', () => {
        if (dialog1v1) dialog1v1.style.display = 'none';
        if (modalHub) modalHub.style.display = 'flex';
        this.renderPlayerProfileCard();
        this.renderFriendsListUI();
        if (window.networkManager) window.networkManager.queryFriends();
        this.showToast('👥 اختر صديقاً متصلاً واضغط على "⚔️ تحدي 1v1"', '#ffe600');
      });
    }

    // Option 2: Challenge a Random Online Player -> joins arena immediately
    const btnOptRandom = document.getElementById('btn-opt-random-match');
    if (btnOptRandom) {
      btnOptRandom.addEventListener('click', launchOnlineArena);
    }

    // 4. Launch FFA Multiplayer Arena (الطور الجماعي)
    const btnMenuFFA = document.getElementById('btn-menu-mode-ffa');
    const btnLaunchFFA = document.getElementById('btn-launch-ffa-arena');

    if (btnMenuFFA) btnMenuFFA.addEventListener('click', launchOnlineArena);
    if (btnLaunchFFA) btnLaunchFFA.addEventListener('click', launchOnlineArena);

    // 5. Add Friend Action
    const btnAddFriend = document.getElementById('btn-submit-add-friend');
    const inputFriendId = document.getElementById('input-add-friend-id');
    if (btnAddFriend && inputFriendId) {
      btnAddFriend.addEventListener('click', () => {
        const idVal = inputFriendId.value.trim();
        if (idVal && window.networkManager) {
          window.networkManager.addFriend(idVal);
          inputFriendId.value = '';
        }
      });
      inputFriendId.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const idVal = inputFriendId.value.trim();
          if (idVal && window.networkManager) {
            window.networkManager.addFriend(idVal);
            inputFriendId.value = '';
          }
        }
      });
    }

    // 6. Matchmaking Cancel
    const btnCancelSearch = document.getElementById('btn-cancel-matchmaking');
    if (btnCancelSearch) {
      btnCancelSearch.addEventListener('click', () => {
        if (window.networkManager) {
          window.networkManager.cancelMatchmaking1v1();
        }
      });
    }

    // 7. Invite Toast Actions
    const btnAcceptInvite = document.getElementById('btn-accept-invite-toast');
    const btnDeclineInvite = document.getElementById('btn-decline-invite-toast');
    if (btnAcceptInvite) {
      btnAcceptInvite.addEventListener('click', () => {
        if (window.networkManager) {
          window.networkManager.respondTo1v1Invite(true);
        }
      });
    }
    if (btnDeclineInvite) {
      btnDeclineInvite.addEventListener('click', () => {
        if (window.networkManager) {
          window.networkManager.respondTo1v1Invite(false);
        }
      });
    }
  }

  renderPlayerProfileCard() {
    if (!window.networkManager) return;
    const inputNick = document.getElementById('input-player-nickname');
    const badgeId = document.getElementById('badge-my-player-id');

    if (inputNick) inputNick.value = window.networkManager.playerName || 'CyberHero';
    if (badgeId) badgeId.innerText = '🆔 معرفك: ' + (window.networkManager.playerId || '#CYBER-0000');
  }

  renderFriendsListUI() {
    const container = document.getElementById('friends-list-container');
    const badgeCount = document.getElementById('badge-friends-count');
    if (!container || !window.networkManager) return;

    const friends = window.networkManager.friends || [];
    const onlineCount = friends.filter(f => f.online).length;

    if (badgeCount) {
      badgeCount.innerText = onlineCount + ' متصل';
    }

    if (friends.length === 0) {
      container.innerHTML = '<div class="empty-friends-msg">' +
        '<i class="fa-solid fa-users-slash"></i>' +
        '<p>لا يوجد أصدقاء مضافون بعد. شارك معرفك الفريد (' + window.networkManager.playerId + ') مع أصدقائك وأضفهم هنا لتتحداهم في أي وقت!</p>' +
      '</div>';
      return;
    }

    container.innerHTML = '';
    friends.forEach(friend => {
      const card = document.createElement('div');
      card.className = 'friend-card';

      let statusClass = 'status-offline';
      let statusText = 'غير متصل';
      let canInvite = false;

      if (friend.online) {
        if (friend.status === 'IN_1V1' || friend.status === 'IN_FFA') {
          statusClass = 'status-match';
          statusText = 'في مباراة ⚔️';
        } else {
          statusClass = 'status-online';
          statusText = 'متصل (متاح للنزال) 🟢';
          canInvite = true;
        }
      }

      card.innerHTML = '<div class="friend-info-left">' +
        '<div class="friend-avatar-icon text-cyan"><i class="fa-solid fa-user-astronaut"></i></div>' +
        '<div class="friend-text-box">' +
          '<strong>' + (friend.nickname || 'Player') + '</strong>' +
          '<span class="friend-id-sub">' + friend.id + '</span>' +
        '</div>' +
        '<span class="friend-status-badge ' + statusClass + '">' + statusText + '</span>' +
      '</div>' +
      '<div class="friend-actions-right">' +
        '<button class="btn-invite-1v1-action" type="button" data-friend-id="' + friend.id + '" ' + (!canInvite ? 'disabled title="الصديق غير متاح للنزال حالياً"' : 'title="إرسال دعوة تحدي 1v1"') + '>' +
          '<i class="fa-solid fa-swords"></i> <span>تحدي 1v1</span>' +
        '</button>' +
        '<button class="btn-del-friend" type="button" data-del-id="' + friend.id + '" title="حذف من الأصدقاء">' +
          '<i class="fa-solid fa-trash-can"></i>' +
        '</button>' +
      '</div>';

      const btnInvite = card.querySelector('.btn-invite-1v1-action');
      if (btnInvite && canInvite) {
        btnInvite.addEventListener('click', () => {
          window.networkManager.invite1v1(friend.id);
        });
      }

      const btnDel = card.querySelector('.btn-del-friend');
      if (btnDel) {
        btnDel.addEventListener('click', () => {
          window.networkManager.removeFriend(friend.id);
        });
      }

      container.appendChild(card);
    });
  }

  showInviteToast(senderNick, senderId, senderSkin) {
    const toast = document.getElementById('toast-invite-1v1');
    const senderNameEl = document.getElementById('toast-invite-sender-name');
    if (toast && senderNameEl) {
      senderNameEl.innerText = senderNick + ' (' + senderId + ')';
      toast.style.display = 'flex';
    }
  }

  hideInviteToast() {
    const toast = document.getElementById('toast-invite-1v1');
    if (toast) toast.style.display = 'none';
  }

  showMatchmakingModal() {
    const modal = document.getElementById('modal-matchmaking');
    const timerEl = document.getElementById('matchmaking-timer-sec');
    if (modal) modal.style.display = 'flex';
    if (timerEl) timerEl.innerText = '0';
  }

  hideMatchmakingModal() {
    const modal = document.getElementById('modal-matchmaking');
    if (modal) modal.style.display = 'none';
  }

  updateMatchmakingTimer(sec) {
    const timerEl = document.getElementById('matchmaking-timer-sec');
    if (timerEl) timerEl.innerText = String(sec);
  }

  updateOnlineStatusBadge(isOnline) {
    const dot = document.getElementById('online-status-dot');
    const label = document.getElementById('online-status-label');
    if (dot) {
      dot.style.background = isOnline ? '#00ff88' : '#00f0ff';
      dot.style.boxShadow = isOnline ? '0 0 10px #00ff88' : '0 0 10px #00f0ff';
    }
    if (label) {
      label.innerText = isOnline ? 'الخادم متصل 🌐' : 'جاهز للعب المباشر ⚡';
    }
  }

  onOnlineMatchStart(mode, opponent = null) {
    const modalHub = document.getElementById('modal-online-hub');
    const dialog1v1 = document.getElementById('dialog-1v1-options');
    const modalMatchmaking = document.getElementById('modal-matchmaking');
    const modalMenu = document.getElementById('menu-modal');

    if (modalHub) modalHub.style.display = 'none';
    if (dialog1v1) dialog1v1.style.display = 'none';
    if (modalMatchmaking) modalMatchmaking.style.display = 'none';
    if (modalMenu) modalMenu.style.display = 'none';

    this.onGameStart();
    this.showToast(mode === 'online_1v1' ? ('⚔️ بدأت المواجهة ضد ' + (opponent ? opponent.nickname : 'الخصم') + '!') : '🔥 انضممت إلى ساحة الطور الجماعي مع اللاعبين الآخرين!', '#00f0ff');
  }

  updateOnlineStatusBar(isDuelActive, totalPlayers, opponentName = null) {
    if (!this.onlineStatusBar) return;
    this.onlineStatusBar.style.display = 'flex';
    if (isDuelActive) {
      this.onlineStatusBar.classList.remove('searching');
      this.onlineStatusBar.classList.add('active-duel');
      if (this.onlineStatusText) {
        this.onlineStatusText.innerHTML = `⚔️ نزال مباشر ضد: <strong style="color: #ffe600;">${opponentName || 'المنافس'}</strong>`;
      }
      if (this.onlineCountVal) {
        this.onlineCountVal.innerText = `${totalPlayers} لاعبين في المعركة 🔥`;
      }
    } else {
      this.onlineStatusBar.classList.remove('active-duel');
      this.onlineStatusBar.classList.add('searching');
      if (this.onlineStatusText) {
        this.onlineStatusText.innerText = '🔍 جاري البحث عن منافس في الخلفية... يمكنك التحرك واللعب واختبار أسلحتك بحرية!';
      }
      if (this.onlineCountVal) {
        this.onlineCountVal.innerText = '👤 أنت وحدك بالساحة (بانتظار منافس)';
      }
    }
  }

  showClashBanner(opponentName) {
    if (!this.onlineClashBanner) return;
    const localNick = (typeof saveManager !== 'undefined' && saveManager.data.nickname) ? saveManager.data.nickname : 'أنت';
    if (this.clashPlayerLocal) this.clashPlayerLocal.innerText = localNick;
    if (this.clashPlayerRemote) this.clashPlayerRemote.innerText = opponentName || 'المنافس';
    this.onlineClashBanner.classList.add('show');
    if (window.audio) {
      audio.playBossAlarm();
      audio.playLevelUp();
    }
    setTimeout(() => {
      if (this.onlineClashBanner) this.onlineClashBanner.classList.remove('show');
    }, 3500);
  }

  refreshAllUnlocksUI() {
    if (window.game) {
      if (window.game.player) {
        if (typeof window.game.player.applyPersistentUpgrades === 'function') {
          window.game.player.applyPersistentUpgrades();
        }
        window.game.player.hp = window.game.player.maxHp;
        window.game.player.shield = window.game.player.maxShield;
        if (typeof saveManager !== 'undefined') {
          window.game.player.scrap = saveManager.data.totalScrap;
        }
      }
      if (window.game.weaponManager) {
        if (typeof window.game.weaponManager.syncUnlockedWeapons === 'function') {
          window.game.weaponManager.syncUnlockedWeapons();
        }
        if (typeof window.game.weaponManager.applyPersistentUpgrades === 'function') {
          window.game.weaponManager.applyPersistentUpgrades();
        }
      }
    }
    this.renderSkinsCards();
    this.updateSkinsScrapDisplay();
    this.updateSkinsButtonState();
    this.renderScopesCards();
    this.updateScopesScrapDisplay();
    this.renderShopCards();
    this.renderShopWeapons();
    this.updateDifficultyBadges();
    this.updateCareerStatsDisplay();
    this.updateWeaponQuickbar();
    this.updateVitality();
    this.updateStats();
  }

  triggerAdminCelebration(messageText = 'مبروووك صرت ادمن استمتع في اللعبة!') {
    try {
      const prev = document.getElementById('admin-celebration-layer');
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

      const layer = document.createElement('div');
      layer.id = 'admin-celebration-layer';
      layer.className = 'admin-celebration-layer';

      const flash = document.createElement('div');
      flash.className = 'admin-celebration-flash';
      layer.appendChild(flash);

      const banner = document.createElement('div');
      banner.className = 'admin-celebration-banner';
      banner.innerHTML = `
        <div class="admin-celebration-title">👑 🎉 ${messageText} 🎉 👑</div>
        <div class="admin-celebration-sub">✨ تم فتح جميع الأسلحة • كل السكنات • كل السكوبات • 9,999,999 خردة • ترقيات MAX ✨</div>
      `;
      layer.appendChild(banner);

      const colors = ['#fde047', '#00f0ff', '#00ff88', '#ff007f', '#a855f7', '#ffffff'];
      const symbols = ['👑', '✨', '🎉', '⭐', '💎'];

      // Falling celebratory confetti & crowns
      for (let i = 0; i < 36; i++) {
        const piece = document.createElement('span');
        piece.className = 'admin-confetti-piece';
        const isIcon = i % 4 === 0;
        if (isIcon) {
          piece.textContent = symbols[i % symbols.length];
          piece.style.fontSize = `${14 + (i % 3) * 5}px`;
        } else {
          piece.style.width = `${7 + (i % 4) * 2}px`;
          piece.style.height = `${12 + (i % 3) * 4}px`;
          piece.style.background = colors[i % colors.length];
          piece.style.borderRadius = '3px';
        }
        piece.style.left = `${(i / 36) * 100}%`;
        piece.style.setProperty('--dx', `${((i % 2 === 0 ? 1 : -1) * (25 + (i * 19) % 110))}px`);
        piece.style.setProperty('--rot', `${360 + (i * 75) % 540}deg`);
        piece.style.setProperty('--dur', `${2.4 + (i % 5) * 0.32}s`);
        piece.style.setProperty('--delay', `${(i % 7) * 0.08}s`);
        layer.appendChild(piece);
      }

      // Dual fireworks bursts
      const burstCenters = [
        { left: '18%', top: '34%', delay: 0.05 },
        { left: '82%', top: '34%', delay: 0.25 },
        { left: '50%', top: '26%', delay: 0.5 }
      ];
      burstCenters.forEach((center) => {
        for (let s = 0; s < 14; s++) {
          const spark = document.createElement('span');
          spark.className = 'admin-firework-spark';
          const ang = (s / 14) * Math.PI * 2;
          const dist = 65 + (s % 3) * 35;
          spark.style.left = center.left;
          spark.style.top = center.top;
          spark.style.background = colors[s % colors.length];
          spark.style.boxShadow = `0 0 10px ${colors[s % colors.length]}`;
          spark.style.setProperty('--fx', `${Math.cos(ang) * dist}px`);
          spark.style.setProperty('--fy', `${Math.sin(ang) * dist}px`);
          spark.style.setProperty('--delay', `${center.delay}s`);
          layer.appendChild(spark);
        }
      });

      document.body.appendChild(layer);

      // In-arena VFX fireworks if particleSystem exists
      if (window.particleSystem && window.game && window.game.player) {
        const px = window.game.player.x;
        const py = window.game.player.y;
        window.particleSystem.createExplosion(px, py, '#fde047', 24, 6, false);
        window.particleSystem.createShockwave(px, py, 200, 6, 0, '#00f0ff');
        window.particleSystem.createFloatingText(px, py - 50, '👑 ADMIN CELEBRATION! 👑', '#fde047', 22);
      }

      setTimeout(() => {
        if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      }, 4500);
    } catch (e) {}
  }

  hideOnlineStatusBar() {
    if (this.onlineStatusBar) this.onlineStatusBar.style.display = 'none';
    if (this.onlineClashBanner) this.onlineClashBanner.classList.remove('show');
  }

  // ================= PLAYER PROFILE, FAVORITE CHARACTER & ACCOUNT TRANSFER =================
  bindProfileAndOnboardingEvents() {
    const btnCopyProfId = document.getElementById('btn-copy-profile-id');
    if (btnCopyProfId) {
      btnCopyProfId.addEventListener('click', () => {
        const pid = (typeof saveManager !== 'undefined' && typeof saveManager.getProfileId === 'function')
          ? saveManager.getProfileId()
          : (saveManager && saveManager.data ? saveManager.data.playerId : '');
        if (pid && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pid).then(() => {
            this.showToast('📋 ' + pid, '#00ff88');
          }).catch(() => this.showToast('🆔 ' + pid, '#ffe600'));
        } else if (pid) {
          this.showToast('🆔 ' + pid, '#ffe600');
        }
      });
    }

    const btnSaveProfName = document.getElementById('btn-save-profile-name');
    const inputProfName = document.getElementById('profile-rename-input');
    if (btnSaveProfName && inputProfName) {
      btnSaveProfName.addEventListener('click', () => {
        if (typeof saveManager === 'undefined' || typeof saveManager.setProfileName !== 'function') return;
        const res = saveManager.setProfileName(inputProfName.value);
        if (!res.success) {
          const msg = res.reason === 'cooldown'
            ? this.t('profileCooldownErr').replace('{days}', res.remainingDays)
            : this.t('profileNameLengthErr');
          this.showToast(msg, '#ff3366');
          return;
        }
        this.showToast(this.t('profileSavedToast'), '#00ff88');
        this.renderProfileModal();
        this.updateHeaderProfileButton();
        this.renderPlayerProfileCard();
      });
    }

    const btnTogglePicker = document.getElementById('btn-toggle-fav-picker');
    const favPicker = document.getElementById('profile-fav-picker');
    if (btnTogglePicker && favPicker) {
      btnTogglePicker.addEventListener('click', () => {
        const isHidden = (favPicker.style.display === 'none');
        favPicker.style.display = isHidden ? 'grid' : 'none';
      });
    }

    const btnToggleTrans = document.getElementById('btn-toggle-profile-transfer');
    const transPanel = document.getElementById('profile-transfer-panel');
    if (btnToggleTrans && transPanel) {
      btnToggleTrans.addEventListener('click', () => {
        transPanel.style.display = (transPanel.style.display === 'none' || !transPanel.style.display) ? 'flex' : 'none';
      });
    }

    const btnSubTrans = document.getElementById('btn-submit-profile-transfer');
    if (btnSubTrans) {
      btnSubTrans.addEventListener('click', () => {
        const nameEl = document.getElementById('profile-transfer-name');
        const idEl = document.getElementById('profile-transfer-id');
        this.performAccountTransfer(nameEl ? nameEl.value : '', idEl ? idEl.value : '');
      });
    }

    // Onboarding Gate Modal Listeners
    const tabNew = document.getElementById('btn-onboarding-tab-new');
    const tabTrans = document.getElementById('btn-onboarding-tab-transfer');
    const panelNew = document.getElementById('onboarding-panel-new');
    const panelTrans = document.getElementById('onboarding-panel-transfer');
    if (tabNew && tabTrans && panelNew && panelTrans) {
      tabNew.addEventListener('click', () => {
        tabNew.classList.add('active');
        tabTrans.classList.remove('active');
        panelNew.style.display = 'flex';
        panelTrans.style.display = 'none';
      });
      tabTrans.addEventListener('click', () => {
        tabTrans.classList.add('active');
        tabNew.classList.remove('active');
        panelTrans.style.display = 'flex';
        panelNew.style.display = 'none';
      });
    }

    const onbNameIn = document.getElementById('onboarding-name-input');
    const onbCounter = document.getElementById('onboarding-name-counter');
    if (onbNameIn && onbCounter) {
      onbNameIn.addEventListener('input', () => {
        onbCounter.textContent = `${onbNameIn.value.length} / 10`;
      });
    }

    const btnOnbConfirm = document.getElementById('btn-confirm-onboarding-name');
    if (btnOnbConfirm && onbNameIn) {
      btnOnbConfirm.addEventListener('click', () => {
        if (typeof saveManager === 'undefined' || typeof saveManager.setProfileName !== 'function') return;
        const res = saveManager.setProfileName(onbNameIn.value);
        if (!res.success) {
          this.showToast(this.t('profileNameLengthErr'), '#ff3366');
          return;
        }
        this.closeOnboardingModal();
        this.updateHeaderProfileButton();
        this.renderPlayerProfileCard();
        this.showToast(this.t('profileSavedToast'), '#00ff88');
        if (typeof saveManager !== 'undefined' && typeof saveManager.hasIntroCompleted === 'function' && !saveManager.hasIntroCompleted()) {
          this.openIntroGateModal();
        }
      });
    }

    const btnOnbTrans = document.getElementById('btn-confirm-onboarding-transfer');
    if (btnOnbTrans) {
      btnOnbTrans.addEventListener('click', () => {
        const tName = document.getElementById('onboarding-transfer-name');
        const tId = document.getElementById('onboarding-transfer-id');
        this.performAccountTransfer(tName ? tName.value : '', tId ? tId.value : '');
      });
    }
  }

  async performAccountTransfer(rawName, rawId) {
    if (typeof saveManager === 'undefined' || typeof saveManager.transferAccountByCredentials !== 'function') return;
    const res = await saveManager.transferAccountByCredentials(rawName, rawId);
    if (res && res.success) {
      this.closeOnboardingModal();
      this.updateHeaderProfileButton();
      this.renderProfileModal();
      this.renderPlayerProfileCard();
      this.renderSkinsCards();
      this.updateCareerStatsDisplay();
      this.showToast(this.t('transferSuccessToast'), '#00ff88');
    } else {
      this.showToast(this.t('transferFailToast'), '#ff3366');
    }
  }

  updateHeaderProfileButton() {
    if (typeof saveManager === 'undefined') return;
    const nameEl = document.getElementById('header-profile-name');
    const avatarEl = document.getElementById('header-profile-avatar');
    const pName = (saveManager.data && saveManager.data.playerName) ? String(saveManager.data.playerName).trim() : '';
    if (nameEl) {
      nameEl.textContent = pName || this.t('profileBtn');
    }
    if (avatarEl && typeof PLAYER_SKINS !== 'undefined') {
      const favId = (typeof saveManager.getFavoriteCharacter === 'function') ? saveManager.getFavoriteCharacter() : 'commando';
      const sk = PLAYER_SKINS[favId] || PLAYER_SKINS.commando || Object.values(PLAYER_SKINS)[0];
      if (sk && sk.avatarImg) {
        avatarEl.innerHTML = `<img src="${sk.avatarImg}?v=statue2" alt="">`;
      } else if (sk) {
        avatarEl.innerHTML = `<span>${sk.previewIcon || '👤'}</span>`;
      }
    }
  }

  openOnboardingModalIfNeeded() {
    if (typeof saveManager === 'undefined' || typeof saveManager.hasProfileSetup !== 'function') return;
    if (!saveManager.hasProfileSetup()) {
      this.openOnboardingModal();
    }
  }

  openOnboardingModal() {
    const modal = document.getElementById('modal-profile-onboarding');
    if (modal) modal.classList.add('active');
  }

  closeOnboardingModal() {
    const modal = document.getElementById('modal-profile-onboarding');
    if (modal) modal.classList.remove('active');
  }

  openProfileModal() {
    const modal = document.getElementById('modal-profile');
    if (!modal) return;
    this.renderProfileModal();
    modal.classList.add('active');
    if (window.audio) audio.playClick();
  }

  renderProfileModal() {
    if (typeof saveManager === 'undefined') return;
    const data = saveManager.data || {};
    const pId = (typeof saveManager.getProfileId === 'function') ? saveManager.getProfileId() : (data.playerId || '');
    const favId = (typeof saveManager.getFavoriteCharacter === 'function') ? saveManager.getFavoriteCharacter() : 'commando';
    const isAdmin = (typeof saveManager.isHostOrAdmin === 'function') && saveManager.isHostOrAdmin();

    const dispName = document.getElementById('profile-display-name');
    const dispId = document.getElementById('profile-display-id');
    const roleBadge = document.getElementById('profile-role-badge');
    const renameIn = document.getElementById('profile-rename-input');
    const renameStatus = document.getElementById('profile-rename-status');

    if (dispName) dispName.textContent = data.playerName || this.t('profileBtn');
    if (dispId) dispId.textContent = pId;
    if (roleBadge) roleBadge.style.display = isAdmin ? 'inline-block' : 'none';
    if (renameIn) renameIn.value = data.playerName || '';

    const statScore = document.getElementById('profile-stat-score');
    const statKills = document.getElementById('profile-stat-kills');
    const statWave = document.getElementById('profile-stat-wave');
    if (statScore) statScore.textContent = (data.highScore || 0).toLocaleString();
    if (statKills) statKills.textContent = (data.totalKills || 0).toLocaleString();
    if (statWave) statWave.textContent = data.highestWave || 1;

    if (renameStatus && typeof saveManager.canChangeProfileName === 'function') {
      const perm = saveManager.canChangeProfileName();
      if (perm.isAdminBypass) {
        renameStatus.textContent = this.t('profileAdminAnytime');
        renameStatus.style.color = '#fde047';
      } else if (perm.allowed) {
        renameStatus.textContent = this.t('profileReadyToChange');
        renameStatus.style.color = '#00ff88';
      } else {
        renameStatus.textContent = this.t('profileCooldownRemaining').replace('{days}', perm.remainingDays);
        renameStatus.style.color = '#fb7185';
      }
    }

    // Favorite Character Showcase Portrait
    const favBox = document.getElementById('profile-fav-avatar-box');
    const favLabel = document.getElementById('profile-fav-char-label');
    if (typeof PLAYER_SKINS !== 'undefined') {
      const sk = PLAYER_SKINS[favId] || PLAYER_SKINS.commando || Object.values(PLAYER_SKINS)[0];
      if (favBox && sk) {
        favBox.style.background = sk.previewBg || '#0f172a';
        favBox.style.borderColor = sk.color || '#00f0ff';
        favBox.innerHTML = sk.avatarImg
          ? `<img src="${sk.avatarImg}?v=statue2" alt="">`
          : `<span>${sk.previewIcon || '🤖'}</span>`;
      }
      if (favLabel && sk) {
        const skTxt = this.getSkinTxt(sk);
        favLabel.textContent = skTxt.name || sk.nameEn || sk.id;
      }

      // Render Favorite Character Gallery Picker (clickable anytime!)
      const picker = document.getElementById('profile-fav-picker');
      if (picker) {
        picker.innerHTML = '';
        Object.values(PLAYER_SKINS).forEach((skin) => {
          const opt = document.createElement('button');
          opt.type = 'button';
          opt.className = 'profile-char-option' + (skin.id === favId ? ' active' : '');
          const sTxt = this.getSkinTxt(skin);
          const thumbHtml = skin.avatarImg
            ? `<img src="${skin.avatarImg}?v=statue2" alt="">`
            : `<span>${skin.previewIcon || '🤖'}</span>`;
          opt.innerHTML = `<div class="profile-char-thumb" style="background:${skin.previewBg || '#0f172a'}">${thumbHtml}</div><span>${sTxt.name || skin.nameEn}</span>`;
          opt.addEventListener('click', () => {
            if (typeof saveManager.setFavoriteCharacter === 'function') {
              saveManager.setFavoriteCharacter(skin.id);
              this.renderProfileModal();
              this.updateHeaderProfileButton();
              this.showToast(this.t('profileFavSavedToast'), '#00ff88');
            }
          });
          picker.appendChild(opt);
        });
      }
    }
  }

  // ================= PRIVATE ROOMS (CREATE WITH CODE & JOIN TOGETHER) =================
  bindPrivateRoomEvents() {
    const btnCreate = document.getElementById('btn-create-private-room');
    const btnCopy = document.getElementById('btn-copy-room-code');
    const btnJoin = document.getElementById('btn-join-private-room');
    const inputCode = document.getElementById('input-private-room-code');

    if (btnCreate) {
      btnCreate.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (typeof saveManager !== 'undefined' && typeof saveManager.hasProfileSetup === 'function' && !saveManager.hasProfileSetup()) {
          this.openOnboardingModal();
          return;
        }
        if (window.networkManager && typeof window.networkManager.createPrivateRoom === 'function') {
          window.networkManager.createPrivateRoom();
        }
      });
    }

    if (btnCopy) {
      btnCopy.addEventListener('click', () => {
        const codeEl = document.getElementById('created-room-code-text');
        const code = codeEl ? codeEl.textContent.trim() : '';
        if (code && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            this.showToast('📋 ' + code, '#00ff88');
          }).catch(() => this.showToast('🔑 ' + code, '#fde047'));
        } else if (code) {
          this.showToast('🔑 ' + code, '#fde047');
        }
      });
    }

    if (btnJoin && inputCode) {
      btnJoin.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (typeof saveManager !== 'undefined' && typeof saveManager.hasProfileSetup === 'function' && !saveManager.hasProfileSetup()) {
          this.openOnboardingModal();
          return;
        }
        if (window.networkManager && typeof window.networkManager.joinPrivateRoom === 'function') {
          window.networkManager.joinPrivateRoom(inputCode.value);
        }
      });
    }
  }

  onPrivateRoomCreated(roomCode) {
    const codeBox = document.getElementById('created-room-code-box');
    const codeText = document.getElementById('created-room-code-text');
    const waitStatus = document.getElementById('created-room-wait-status');
    if (codeText) codeText.textContent = roomCode;
    if (codeBox) codeBox.style.display = 'inline-flex';
    if (waitStatus) waitStatus.style.display = 'block';
    this.showToast(this.t('roomCreatedToast').replace('{code}', roomCode), '#00ff88');
  }

  onPrivateRoomLaunch(roomCode, playerCount) {
    this.onOnlineMatchStart('online_ffa');
    this.updateOnlineStatusBar(true, playerCount || 2, `غرفة ${roomCode}`);
    this.showToast(this.t('roomLaunchedToast').replace('{code}', roomCode), '#00ff88');
  }

  // ================= INTRO GATE & INTERACTIVE TUTORIAL UI =================
  setupIntroAndTutorialUI() {
    const btnPro = document.getElementById('btn-intro-pro');
    const btnNew = document.getElementById('btn-intro-new');
    const btnConfirmSkip = document.getElementById('btn-intro-confirm-skip');
    const btnConfirmBack = document.getElementById('btn-intro-confirm-back');

    const btnTutPrev = document.getElementById('btn-tutorial-prev');
    const btnTutNext = document.getElementById('btn-tutorial-next');
    const btnTutSkip = document.getElementById('btn-tutorial-skip');

    const btnPauseReplay = document.getElementById('btn-pause-replay-tutorial');
    const btnSettingsReplay = document.getElementById('btn-settings-replay-tutorial');

    if (btnPro) {
      btnPro.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        this.showIntroConfirmPanel();
      });
    }

    if (btnConfirmBack) {
      btnConfirmBack.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        this.showIntroChoicePanel();
      });
    }

    if (btnConfirmSkip) {
      btnConfirmSkip.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (typeof saveManager !== 'undefined' && typeof saveManager.setIntroCompleted === 'function') {
          saveManager.setIntroCompleted(true);
        }
        this.hideIntroAndTutorialUI();
        if (this.overlayMenu) this.overlayMenu.classList.remove('active');
        if (window.game) {
          window.game.cleanupTutorialStateOnly();
          window.game.startNewGame();
        }
      });
    }

    if (btnNew) {
      btnNew.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        this.launchInteractiveTutorial();
      });
    }

    if (btnTutPrev) {
      btnTutPrev.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (window.game && window.game.tutorialActive) {
          window.game.setTutorialStep(window.game.tutorialStep - 1);
        }
      });
    }

    if (btnTutNext) {
      btnTutNext.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        this.advanceInteractiveTutorialStep();
      });
    }

    if (btnTutSkip) {
      btnTutSkip.addEventListener('click', () => {
        if (window.audio) audio.playClick();
        if (window.game) {
          window.game.cleanupTutorialAndStartWave1();
        }
      });
    }

    const replayHandler = () => {
      if (window.audio) audio.playClick();
      const modalSettings = document.getElementById('modal-settings');
      if (modalSettings) modalSettings.classList.remove('active');
      if (this.overlayPause) this.overlayPause.classList.remove('active');
      if (this.overlayMenu) this.overlayMenu.classList.remove('active');
      this.launchInteractiveTutorial();
    };

    if (btnPauseReplay) btnPauseReplay.addEventListener('click', replayHandler);
    if (btnSettingsReplay) btnSettingsReplay.addEventListener('click', replayHandler);

    // Show Intro Gate automatically before first actual play (once profile setup is complete)
    if (typeof saveManager !== 'undefined' && typeof saveManager.hasProfileSetup === 'function' && saveManager.hasProfileSetup()) {
      if (typeof saveManager.hasIntroCompleted === 'function' && !saveManager.hasIntroCompleted()) {
        this.openIntroGateModal();
      }
    }
  }

  openIntroGateModal() {
    const modal = document.getElementById('modal-intro-gate');
    if (!modal) return;
    this.showIntroChoicePanel();
    modal.classList.add('active');
    if (window.game && typeof window.game.enterIntroGate === 'function') {
      window.game.enterIntroGate();
    }
  }

  showIntroChoicePanel() {
    const choicePanel = document.getElementById('intro-choice-panel');
    const confirmPanel = document.getElementById('intro-confirm-panel');
    if (choicePanel) choicePanel.style.display = 'flex';
    if (confirmPanel) confirmPanel.style.display = 'none';
  }

  showIntroConfirmPanel() {
    const choicePanel = document.getElementById('intro-choice-panel');
    const confirmPanel = document.getElementById('intro-confirm-panel');
    if (choicePanel) choicePanel.style.display = 'none';
    if (confirmPanel) confirmPanel.style.display = 'flex';
  }

  hideIntroAndTutorialUI() {
    const modal = document.getElementById('modal-intro-gate');
    if (modal) modal.classList.remove('active');
    this.showIntroChoicePanel();
    const tutHud = document.getElementById('tutorial-hud-overlay');
    if (tutHud) tutHud.style.display = 'none';
  }

  launchInteractiveTutorial() {
    this.hideIntroAndTutorialUI();
    if (this.overlayMenu) this.overlayMenu.classList.remove('active');
    if (this.overlayPause) this.overlayPause.classList.remove('active');
    if (this.overlayShop) this.overlayShop.classList.remove('active');
    if (this.overlayGameOver) this.overlayGameOver.classList.remove('active');
    if (this.overlayVictory) this.overlayVictory.classList.remove('active');

    if (window.game && typeof window.game.startInteractiveTutorial === 'function') {
      window.game.startInteractiveTutorial();
    }
    const tutHud = document.getElementById('tutorial-hud-overlay');
    if (tutHud) tutHud.style.display = 'block';
    this.refreshTutorialHUD();
  }

  advanceInteractiveTutorialStep() {
    if (!window.game || !window.game.tutorialActive) return;
    if (window.game.tutorialStep < 3) {
      window.game.setTutorialStep(window.game.tutorialStep + 1);
    } else {
      window.game.cleanupTutorialAndStartWave1();
    }
  }

  refreshTutorialHUD() {
    if (!window.game || !window.game.tutorialActive) return;
    const tutHud = document.getElementById('tutorial-hud-overlay');
    if (tutHud) tutHud.style.display = 'block';

    const step = window.game.tutorialStep || 0;
    const doneArr = window.game.tutorialStepCompleted || [];
    const isDone = !!doneArr[step];

    const counterEl = document.getElementById('tutorial-step-counter');
    if (counterEl) counterEl.textContent = `${step + 1} / 4`;

    const dotsWrap = document.getElementById('tutorial-progress-dots');
    if (dotsWrap) {
      const dots = dotsWrap.querySelectorAll('.t-dot');
      dots.forEach((d, idx) => {
        d.classList.remove('active', 'done');
        if (idx === step) d.classList.add('active');
        else if (doneArr[idx] || idx < step) d.classList.add('done');
      });
    }

    const statusEl = document.getElementById('tutorial-step-status');
    if (statusEl) {
      statusEl.className = 'tutorial-step-status ' + (isDone ? 'completed' : 'pending');
      statusEl.textContent = isDone ? this.t('tutorialDoneBadge') : this.t('tutorialPendingBadge');
    }

    const titles = [
      'tutorialStepMoveTitle',
      'tutorialStepCombatTitle',
      'tutorialStepAbilitiesTitle',
      'tutorialStepHazardsTitle'
    ];
    const descs = [
      'tutorialStepMoveDesc',
      'tutorialStepCombatDesc',
      'tutorialStepAbilitiesDesc',
      'tutorialStepHazardsDesc'
    ];

    const titleEl = document.getElementById('tutorial-step-title');
    const descEl = document.getElementById('tutorial-step-desc');
    if (titleEl) titleEl.textContent = this.t(titles[step] || titles[0]);
    if (descEl) descEl.textContent = this.t(descs[step] || descs[0]);

    const hazardsBox = document.getElementById('tutorial-hazards-cards');
    if (hazardsBox) hazardsBox.style.display = (step === 3) ? 'grid' : 'none';

    const prevBtn = document.getElementById('btn-tutorial-prev');
    if (prevBtn) prevBtn.style.display = (step > 0) ? 'inline-flex' : 'none';

    const nextLabel = document.getElementById('tutorial-next-label');
    if (nextLabel) {
      nextLabel.textContent = (step === 3) ? this.t('tutorialStartBattleBtn') : this.t('tutorialNextBtn');
    }
  }
}

// Instantiate upon DOM loading
window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameEngine('game-canvas');
  window.ui = new UIManager();
  window.ui.showMainMenu();

  // Instant direct entry from URL parameters (?play=1, ?join=1, ?mode=..., ?direct=1)
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      const shouldAutoPlay = params.has('play') || params.has('join') || params.has('start') || params.has('direct') || params.has('room');
      const requestedMode = params.get('mode') || (params.has('1v1') ? 'online_1v1' : 'online_ffa');

      if (shouldAutoPlay) {
        console.log("🚀 Direct Link Entry triggered! Mode:", requestedMode);
        setTimeout(() => {
          if (window.ui && typeof window.ui.hideMainMenu === 'function') {
            window.ui.hideMainMenu();
          }
          if (requestedMode === 'online_1v1' || requestedMode === '1v1') {
            if (window.networkManager) window.networkManager.joinMatchmaking1v1();
          } else if (requestedMode === 'online_ffa' || requestedMode === 'ffa') {
            if (window.networkManager) window.networkManager.joinFFA();
          } else {
            if (window.game) {
              window.game.setGameMode(requestedMode || 'campaign');
              window.game.startNewGame();
            }
          }
          if (window.ui && typeof window.ui.showToast === 'function') {
            window.ui.showToast('🚀 تم الدخول المباشر إلى اللعبة من الرابط! بالتوفيق أيها البطل!', '#00ff88');
          }
        }, 400);
      }
    }
  } catch (e) {
    console.warn("Auto-play URL parameter parse error:", e);
  }
});
