/**
 * Cyber Vanguard - Realistic Player Character Engine & Tactical Skins Database
 * 30 Unique Skins across 3 Categorized Tiers:
 *  - 10 Free Skins (مجاناً - 0 Scrap): Commando, Cadet, Soldier, Scout, Marine, Mechanic, Sentinel, Agent, Pilot, Veteran
 *  - 10 Special Skins (مميز - 200 to 400 Scrap): Juggernaut, Stealth, Android, Crimson, Cosmic, Cyberpunk, Glitch, Phantom, Valkyrie, Venom
 *  - 10 Mythic Ultra Skins (فائقة - 500 to 1000 Scrap): Dragon, StormTitan, Void, ShadowMaster, StarlightGuard, Behemoth, TimeEmperor, FrostKing, Berserker, Supernova
 * Features: Devastating Superpowers, Tactical Laser Guide, Dynamic Recoil, Walking Animation Physics, Orbital Blades, Decoy Clones, Chain Lightning
 */

const PLAYER_SKINS = {
  // ================= 1. CATEGORY: مجاناً (FREE - 10 SKINS - COST 0) =================
  commando: {
    id: 'commando',
    category: 'free',
    cost: 0,
    nameAr: 'الكوماندوز التكتيكي',
    nameEn: 'Cyber Spec-Ops Commando',
    taglineAr: 'جندي النخبة التكتيكي بدرع كربوني وبندقية بلازما',
    taglineEn: 'Elite Spec-Ops Soldier with Carbon Armor',
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.85)',
    previewIcon: '🪖',
    previewBg: 'linear-gradient(135deg, #0284c7, #0f172a)'
  },
  cadet: {
    id: 'cadet',
    category: 'free',
    cost: 0,
    nameAr: 'المتدرب السايبر',
    nameEn: 'Cyber Cadet',
    taglineAr: 'بدلة تدريب خفيفة ورشيقة لضباط السايبر الجدد',
    taglineEn: 'Agile cyber training suit for rookie officers',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.85)',
    previewIcon: '🎖️',
    previewBg: 'linear-gradient(135deg, #0369a1, #0c4a6e)'
  },
  soldier: {
    id: 'soldier',
    category: 'free',
    cost: 0,
    nameAr: 'الجندي الميداني',
    nameEn: 'Field Trooper',
    taglineAr: 'درع قتالي مدعم لمواجهة أسراب الروبوتات الميدانية',
    taglineEn: 'Reinforced combat armor for frontline robot warfare',
    color: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.85)',
    previewIcon: '💂',
    previewBg: 'linear-gradient(135deg, #2563eb, #1e3a8a)'
  },
  scout: {
    id: 'scout',
    category: 'free',
    cost: 0,
    nameAr: 'المستكشف السريع',
    nameEn: 'Recon Scout',
    taglineAr: 'هيكل نانوي فائق الخفة مخصص للاستطلاع السريع',
    taglineEn: 'Ultra-light nanotech suit for rapid reconnaissance',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.85)',
    previewIcon: '⚡',
    previewBg: 'linear-gradient(135deg, #059669, #064e3b)'
  },
  marine: {
    id: 'marine',
    category: 'free',
    cost: 0,
    nameAr: 'مشاة البحرية الفضائية',
    nameEn: 'Space Marine',
    taglineAr: 'خوذة فضاء متطورة مقاومة للإشعاع مع درع مضغوط',
    taglineEn: 'Pressurized radiation-proof deep space marine armor',
    color: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.85)',
    previewIcon: '🚀',
    previewBg: 'linear-gradient(135deg, #16a34a, #14532d)'
  },
  mechanic: {
    id: 'mechanic',
    category: 'free',
    cost: 0,
    nameAr: 'مهندس الدروع',
    nameEn: 'Armor Engineer',
    taglineAr: 'خبير إصلاح بمعدات طاقية وأدوات صيانة بلازمية',
    taglineEn: 'Field technician with plasma repair tools and energy rig',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.85)',
    previewIcon: '🔧',
    previewBg: 'linear-gradient(135deg, #d97706, #78350f)'
  },
  sentinel: {
    id: 'sentinel',
    category: 'free',
    cost: 0,
    nameAr: 'الحارس الحديدي',
    nameEn: 'Iron Sentinel',
    taglineAr: 'هيكل دفاعي صلب مطلي بالفولاذ الكربوني لحراسة القواعد',
    taglineEn: 'Heavy carbon-steel defense suit built for base guarding',
    color: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.85)',
    previewIcon: '🛡️',
    previewBg: 'linear-gradient(135deg, #475569, #0f172a)'
  },
  agent: {
    id: 'agent',
    category: 'free',
    cost: 0,
    nameAr: 'العميل السري',
    nameEn: 'Shadow Agent',
    taglineAr: 'بدلة تكتيكية سرية مضادة للرادارات مع نظارات ليلية',
    taglineEn: 'Covert tactical suit with radar-absorbing mesh',
    color: '#a1a1aa',
    glow: 'rgba(161, 161, 170, 0.85)',
    previewIcon: '🕶️',
    previewBg: 'linear-gradient(135deg, #52525b, #18181b)'
  },
  pilot: {
    id: 'pilot',
    category: 'free',
    cost: 0,
    nameAr: 'الطيار النفاث',
    nameEn: 'Jet Pilot',
    taglineAr: 'زي طيران نفاث بمحركات دفع خلفية للمناورة الهوائية',
    taglineEn: 'Jet fighter flight suit with dual thruster booster pack',
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.85)',
    previewIcon: '✈️',
    previewBg: 'linear-gradient(135deg, #0891b2, #164e63)'
  },
  veteran: {
    id: 'veteran',
    category: 'free',
    cost: 0,
    nameAr: 'المحارب المخضرم',
    nameEn: 'Combat Veteran',
    taglineAr: 'درع قتالي مجرب في مئات المعارك مع شارات النصر',
    taglineEn: 'Battle-hardened veteran exosuit with service medals',
    color: '#e2e8f0',
    glow: 'rgba(226, 232, 240, 0.85)',
    previewIcon: '🏅',
    previewBg: 'linear-gradient(135deg, #64748b, #334155)'
  },

  // ================= 2. CATEGORY: مميز (SPECIAL - 10 SKINS - COST 200-400) =================
  juggernaut: {
    id: 'juggernaut',
    category: 'special',
    cost: 200,
    nameAr: 'المدرع الثقيل (Juggernaut)',
    nameEn: 'Heavy Juggernaut Mech',
    taglineAr: 'هيكل فولاذي هيدروليكي فائق التحمل ونيران ثقيلة',
    taglineEn: 'Hydraulic Titan Exosuit with Heavy Miniguns',
    color: '#ffe600',
    glow: 'rgba(255, 230, 0, 0.85)',
    previewIcon: '🦾',
    previewBg: 'linear-gradient(135deg, #d97706, #1e293b)'
  },
  stealth: {
    id: 'stealth',
    category: 'special',
    cost: 220,
    nameAr: 'شبح الظلال (Shadow Shinobi)',
    nameEn: 'Ghost Spec-Ops Shinobi',
    taglineAr: 'بدلة نانوية متسللة مع ليزر أحمر وشفرات حادة',
    taglineEn: 'Stealth Infiltrator with High-Frequency Blades',
    color: '#ff3366',
    glow: 'rgba(255, 51, 102, 0.85)',
    previewIcon: '🥷',
    previewBg: 'linear-gradient(135deg, #dc2626, #09090b)'
  },
  android: {
    id: 'android',
    category: 'special',
    cost: 250,
    nameAr: 'الأندرويد المطور (Apex Android)',
    nameEn: 'Apex Cyber Android',
    taglineAr: 'جسد آلي اصطناعي فائق السرعة بدوائر فوتونية',
    taglineEn: 'Synthetic Android with Hyper-Speed Circuits',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.85)',
    previewIcon: '🤖',
    previewBg: 'linear-gradient(135deg, #9333ea, #1e1b4b)'
  },
  crimson: {
    id: 'crimson',
    category: 'special',
    cost: 280,
    nameAr: 'الدرع القرمزي (Crimson Iron Mech)',
    nameEn: 'Crimson Iron Titan',
    taglineAr: 'مفاعل طاقة مركزي وصفائح تيتانيوم ذهبية',
    taglineEn: 'Arc-Reactor Heavy Armor Plating',
    color: '#ff4444',
    glow: 'rgba(255, 68, 68, 0.85)',
    previewIcon: '🛡️',
    previewBg: 'linear-gradient(135deg, #b91c1c, #450a0a)'
  },
  cosmic: {
    id: 'cosmic',
    category: 'special',
    cost: 300,
    nameAr: 'مقاتل الفضاء (Cosmic Vanguard)',
    nameEn: 'Cosmic Marine Vanguard',
    taglineAr: 'درع طاقة بلازمي أخضر وخوذة فضاء متطورة',
    taglineEn: 'Deep-Space Marine with Bio-Plasma Shields',
    color: '#00ff88',
    glow: 'rgba(0, 255, 136, 0.85)',
    previewIcon: '🌌',
    previewBg: 'linear-gradient(135deg, #059669, #022c22)'
  },
  cyberpunk: {
    id: 'cyberpunk',
    category: 'special',
    cost: 320,
    nameAr: 'نيون السايبربنك (Neon Cyberpunk)',
    nameEn: 'Neon Cyberpunk Rebel',
    taglineAr: 'سترة نيون مضيئة ومؤثرات هولوغرافية ليلية خارقة',
    taglineEn: 'Glowing neon jacket with dynamic holographic HUD',
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.85)',
    previewIcon: '🕶️',
    previewBg: 'linear-gradient(135deg, #db2777, #500724)'
  },
  glitch: {
    id: 'glitch',
    category: 'special',
    cost: 350,
    nameAr: 'الفارس المبرمج (Glitch Knight)',
    nameEn: 'Glitch Cyber Knight',
    taglineAr: 'درع رقمي متذبذب وشفرات بيانات إلكترونية مشفرة',
    taglineEn: 'Quantum glitch armor flickering with encrypted data',
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.85)',
    previewIcon: '👾',
    previewBg: 'linear-gradient(135deg, #0891b2, #083344)'
  },
  phantom: {
    id: 'phantom',
    category: 'special',
    cost: 360,
    nameAr: 'الشبح الكهرومغناطيسي (EMP Phantom)',
    nameEn: 'EMP Spectrum Phantom',
    taglineAr: 'طاقة كهرومغناطيسية زرقاء تومض حول الهيكل المتخفي',
    taglineEn: 'Electromagnetic spectral cloak disrupting enemy radar',
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.85)',
    previewIcon: '👻',
    previewBg: 'linear-gradient(135deg, #4f46e5, #1e1b4b)'
  },
  valkyrie: {
    id: 'valkyrie',
    category: 'special',
    cost: 380,
    nameAr: 'المقاتلة الفالكري (Cyber Valkyrie)',
    nameEn: 'Cyber Valkyrie Ace',
    taglineAr: 'أجنحة طاقة بلازمية ذهبية وخوذة محاربة أسطورية',
    taglineEn: 'Golden plasma wing thrusters and winged combat helm',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.85)',
    previewIcon: '🦅',
    previewBg: 'linear-gradient(135deg, #d97706, #451a03)'
  },
  venom: {
    id: 'venom',
    category: 'special',
    cost: 400,
    nameAr: 'المتوحش السام (Acid Venom Mech)',
    nameEn: 'Acid Venom Mech',
    taglineAr: 'هيكل تيتانيوم مشبع بالسموم والأحماض الخضراء المتوهجة',
    taglineEn: 'Bio-chemical toxic titan emitting corrosive acid vapors',
    color: '#84cc16',
    glow: 'rgba(132, 204, 22, 0.85)',
    previewIcon: '☣️',
    previewBg: 'linear-gradient(135deg, #65a30d, #14532d)'
  },

  // ================= 3. CATEGORY: فائقة (MYTHIC / ULTRA - 10 SKINS WITH SUPERPOWERS) =================
  dragon: {
    id: 'dragon',
    category: 'ultra',
    cost: 500,
    nameAr: 'تنين السايبر الخارق (Dragon Titan)',
    nameEn: 'Cyber Dragon Titan',
    taglineAr: 'هيكل دراغون ناري مدعم بنواة منصهرة أسطورية',
    taglineEn: 'Ancient Cybernetic Dragon Exosuit with Molten Core',
    powerNameAr: 'زئير التنين الحارق وكرات اللهب',
    powerNameEn: 'Inferno Dragon Breath & Homing Fireballs',
    powerDescAr: 'هالة نار تحرق الأعداء القريبين باستمرار، وتطلق كرات لهب موجهة كل 1.5 ثانية!',
    powerDescEn: 'Continuous fiery aura burning nearby robots and launches homing dragon fireballs every 1.5s!',
    color: '#ff4500',
    glow: 'rgba(255, 69, 0, 0.95)',
    previewIcon: '🐉',
    previewBg: 'linear-gradient(135deg, #ea580c, #7c2d12)'
  },
  storm_titan: {
    id: 'storm_titan',
    category: 'ultra',
    cost: 550,
    nameAr: 'سيد الصواعق الكهرومغناطيسية (Storm Titan Electro)',
    nameEn: 'Storm Titan Electro',
    taglineAr: 'درع طاقة مشحون بتيار مليون فولت كهرومغناطيسي عاصف',
    taglineEn: 'Million-Volt Electro-Static Armor of Thunder',
    powerNameAr: 'عاصفة الصواعق المتسلسلة',
    powerNameEn: 'Chain Lightning Tempest',
    powerDescAr: 'تضرب صواعق كهربائية زرقاء 3 إلى 5 روبوتات تلقائياً كل ثانية تصعقهم، مع +25% سرعة حركة!',
    powerDescEn: 'Chain lightning automatically strikes 3-5 robots every second, granting +25% move speed!',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.95)',
    previewIcon: '⚡',
    previewBg: 'linear-gradient(135deg, #0284c7, #1e1b4b)'
  },
  void: {
    id: 'void',
    category: 'ultra',
    cost: 600,
    nameAr: 'سيد الفراغ الأسود (Void Overlord)',
    nameEn: 'Void Overlord',
    taglineAr: 'كيان غامض يتحكم في جاذبية الفراغ والثقوب السوداء',
    taglineEn: 'Dark Matter Entity manipulating gravitational singularities',
    powerNameAr: 'ثقوب الفراغ الجاذبة والاختفاء',
    powerNameEn: 'Singularity Black Hole & Phase Shift',
    powerDescAr: 'يُنشئ ثقباً أسود صغيراً كل 3 ثوانٍ يسحق الروبوتات، والاندفاع يمنح مناعة واختفاء لمدة إضافية!',
    powerDescEn: 'Summons mini black holes pulling & crushing robots; dash grants extended invulnerability!',
    color: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.95)',
    previewIcon: '🕳️',
    previewBg: 'linear-gradient(135deg, #7c3aed, #2e1065)'
  },
  shadow_master: {
    id: 'shadow_master',
    category: 'ultra',
    cost: 650,
    nameAr: 'شبح الظلال الأسطوري (Shadow Grandmaster)',
    nameEn: 'Shadow Grandmaster Shinobi',
    taglineAr: 'سيد فنون النينجا السيبرانية مع شفرات الظل القاتلة',
    taglineEn: 'Master of cyber shadow arts with high-frequency phantom blades',
    powerNameAr: 'النسخ الشبحية المتفجرة والطعنة الخاطفة',
    powerNameEn: 'Exploding Shadow Clones & Swift Dash',
    powerDescAr: 'تقليل انتظار الاندفاع 60%، وعند الاندفاع يترك نسخة شبحية تجذب نيران الأعداء وتنفجر بـ 120 ضرر AoE!',
    powerDescEn: '60% faster dash cooldown; leaves explosive decoy clones upon dashing dealing 120 AoE!',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.95)',
    previewIcon: '👤',
    previewBg: 'linear-gradient(135deg, #e11d48, #4c0519)'
  },
  starlight_guard: {
    id: 'starlight_guard',
    category: 'ultra',
    cost: 700,
    nameAr: 'حارس النور النجمي (Starlight Vanguard)',
    nameEn: 'Starlight Vanguard',
    taglineAr: 'مقاتل كوني مدرع بالنور النجمي والدرع الطاقي المتجدد',
    taglineEn: 'Starlight armored vanguard with self-repairing star shields',
    powerNameAr: 'الدرع النجمي المتطور والشفاء المستمر',
    powerNameEn: 'Starlight Aegis & Shield Restoration',
    powerDescAr: 'تجديد تلقائي مستمر للصحة والدرع (+12 HP/ث)، ومضاعفة سعة الدرع، وموجة نور نجمية عند كسر الدرع!',
    powerDescEn: 'Continuous HP & shield regeneration (+12 HP/s), double max shield, and starlight shockwave!',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.95)',
    previewIcon: '🌟',
    previewBg: 'linear-gradient(135deg, #d97706, #78350f)'
  },
  behemoth: {
    id: 'behemoth',
    category: 'ultra',
    cost: 750,
    nameAr: 'المدمر الفولاذي العملاق (Omega Behemoth)',
    nameEn: 'Omega Behemoth Titan',
    taglineAr: 'أقوى هيكل فولاذي مدرع مزود بمدافع وصواريخ ذاتية التوجيه',
    taglineEn: 'Heaviest fortified ironclad mech with automated artillery',
    powerNameAr: 'درع التيتانيوم ومدفعية الصواريخ التلقائية',
    powerNameEn: 'Titanium Ironclad & Auto-Missiles',
    powerDescAr: 'تقليل كافة الأضرار المتلقاة بنسبة 50%، وإطلاق صواريخ كتفية تتبعية تلقائية كل ثانيتين!',
    powerDescEn: 'Permanently reduces all incoming damage by 50% & fires automated shoulder rockets every 2s!',
    color: '#eab308',
    glow: 'rgba(234, 179, 8, 0.95)',
    previewIcon: '🦾',
    previewBg: 'linear-gradient(135deg, #ca8a04, #422006)'
  },
  time_emperor: {
    id: 'time_emperor',
    category: 'ultra',
    cost: 800,
    nameAr: 'إمبراطور الزمن الكوانتي (Quantum Time Emperor)',
    nameEn: 'Quantum Time Emperor',
    taglineAr: 'متحكم في انحناء نسيج الزمكان والسرعات الكوانتية',
    taglineEn: 'Master of spacetime warping and quantum velocity',
    powerNameAr: 'حقل تبطئ الزمن الكوانتي',
    powerNameEn: 'Quantum Time Dilation',
    powerDescAr: 'يبطئ حركة جميع الروبوتات ومقذوفاتهم بنسبة 40% دائمًا، مع زيادة سرعة إطلاق النار +35%!',
    powerDescEn: 'Slows all enemies and enemy bullets by 40% globally, with +35% faster weapon fire rate!',
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.95)',
    previewIcon: '⏳',
    previewBg: 'linear-gradient(135deg, #0891b2, #164e63)'
  },
  frostking: {
    id: 'frostking',
    category: 'ultra',
    cost: 850,
    nameAr: 'ملك الصقيع المطلق (Glacial Frost King)',
    nameEn: 'Glacial Frost King',
    taglineAr: 'سيد عواصف الثلج المطلقة بدرع جليدي بلوري متجمد',
    taglineEn: 'Lord of absolute zero blizzards with crystalline ice armor',
    powerNameAr: 'عاصفة التجميد الساحقة والتحطيم الجليدي',
    powerNameEn: 'Blizzard Freeze & Ice Shatter',
    powerDescAr: 'حقل جليدي يجمد الروبوتات القريبة فوراً، وأي روبوت متجمد يُقتل ينفجر لشظايا جليدية مدمرة!',
    powerDescEn: 'Freezing aura immobilizes nearby robots; killed frozen enemies shatter into deadly ice shards!',
    color: '#67e8f9',
    glow: 'rgba(103, 232, 249, 0.95)',
    previewIcon: '❄️',
    previewBg: 'linear-gradient(135deg, #06b6d4, #083344)'
  },
  berserker: {
    id: 'berserker',
    category: 'ultra',
    cost: 900,
    nameAr: 'السياف البلازمي الأسطوري (Plasma Berserker)',
    nameEn: 'Plasma Blade Berserker',
    taglineAr: 'محارب عنيف محاط بشفرات طاقة بلازمية حادة دوارة',
    taglineEn: 'Fierce gladiator surrounded by high-frequency orbital plasma blades',
    powerNameAr: 'شفرات البلازما الدوارة وحالة الغضب',
    powerNameEn: 'Orbital Plasma Blades & Berserk 2x',
    powerDescAr: '3 شفرات طاقة بلازمية تدور حول اللاعب تقطع الأعداء (55 ضرر)، ومضاعفة الضرر 2x عند صحة < 50%!',
    powerDescEn: '3 spinning orbital plasma blades slice nearby enemies (55 dmg) + double weapon damage below 50% HP!',
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.95)',
    previewIcon: '⚔️',
    previewBg: 'linear-gradient(135deg, #db2777, #831843)'
  },
  supernova: {
    id: 'supernova',
    category: 'ultra',
    cost: 1000,
    nameAr: 'النوفا الشمسية العظمى (Cosmic Supernova Prime)',
    nameEn: 'Cosmic Supernova Prime',
    taglineAr: 'كيان شمسي بطاقة اندماج نووي خارقة ومضاعف خردة أسطوري',
    taglineEn: 'Cosmic Solar Entity with Nuclear Fusion and 2x Scrap Multiplier',
    powerNameAr: 'الانفجار الشمسي النووي ومضاعفة الخردة 2x',
    powerNameEn: 'Solar Supernova & 2x Scrap Multiplier',
    powerDescAr: 'مضاعفة جميع خردة السايبر المكتسبة 2x، وانفجار شمسي نووي عند قتل أي عدو، وشعاع ليزر شمسي!',
    powerDescEn: 'Doubles all scrap earned 2x, causes nuclear solar chain explosions on kills, and orbital solar beam!',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.95)',
    previewIcon: '☀️',
    previewBg: 'linear-gradient(135deg, #ea580c, #431407)'
  },
  nagi_seishiro: {
    id: 'nagi_seishiro',
    category: 'ultra',
    cost: 10000,
    nameAr: 'ناغي سيشيرو (Trap Master #7)',
    nameEn: 'Seishiro Nagi (Trap Prodigy #7)',
    taglineAr: 'العبقري النائم بهالة الصواعق وسيطرة الفراغ المطلقة',
    taglineEn: 'The Sloth Prodigy with electric cyan lightning aura and black hole control',
    powerNameAr: 'تسديدة الفراغ الكهربائي الخارق (Black Hole Volley)',
    powerNameEn: 'Lightning Black Hole Volley',
    powerDescAr: 'يطلق كرة طاقة كهربائية تسحب كافة الروبوتات القريبة وتصعقها بنوفا تفجيرية، مع شحن مقياس الإيغو 2x أسرع!',
    powerDescEn: 'Discharges an electric vortex pulling nearby robots and shocks them with lightning nova; charges Ego meter 2x faster!',
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.95)',
    previewIcon: '⚽',
    avatarImg: 'images/nagi_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #0284c7, #082f49)'
  },
  isagi_yoichi: {
    id: 'isagi_yoichi',
    category: 'ultra',
    cost: 11000,
    nameAr: 'إيساغي يويتشي (Spatial Striker #11)',
    nameEn: 'Isagi Yoichi (Ego Striker #11)',
    taglineAr: 'المهاجم الأناني برؤية الميتا فيجن، مع +30% قوة أسلحة في الـ 3D وتوقع مسارات الأعداء في الـ 2D',
    taglineEn: 'Spatial Genius with Meta-Vision, plus +30% weapon power in 3D and spawn radar in 2D',
    powerNameAr: 'رؤية الميتا فيجن والضربة المباشرة (+30% ضرر سلاح في الـ 3D)',
    powerNameEn: 'Meta Vision & Direct Spatial Shot (+30% 3D Weapon Power)',
    powerDescAr: 'في الـ 3D: تزيد قوة وضربات جميع الأسلحة بنسبة +30%! وفي الـ 2D: يكشف رادارياً أماكن ظهور الروبوتات بدقة قبل وصولهم، مع ضربات مباشرة حرجة 100%!',
    powerDescEn: 'In 3D mode: Increases all weapon power & damage by +30%! In 2D mode: Predicts robot spawns via Meta-Vision radar with 100% crit direct shots!',
    color: '#00ff88',
    glow: 'rgba(0, 255, 136, 0.95)',
    previewIcon: '🧩',
    avatarImg: 'images/isagi_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #059669, #022c22)'
  },
  isagi_puzzle: {
    id: 'isagi_puzzle',
    category: 'ultra',
    cost: 11000,
    nameAr: 'إيساغي - إيقاظ الأحجية الناري #15',
    nameEn: 'Isagi Yoichi - Ego Awakening #15',
    taglineAr: 'هالة الأحجية المشتعلة مع +30% قوة أسلحة في الـ 3D ورادار الميتا فيجن في الـ 2D',
    taglineEn: 'Blazing blue puzzle flames with +30% weapon power in 3D and Tactical Meta-Vision in 2D',
    powerNameAr: 'عاصفة الأحجية ورادار الميتا فيجن (+30% ضرر سلاح في الـ 3D)',
    powerNameEn: 'Meta Vision & Blazing Puzzle Nova (+30% 3D Weapon Power)',
    powerDescAr: 'في الـ 3D: تزيد قوة وضربات جميع الأسلحة بنسبة +30%! وفي الـ 2D: رادار ميتا فيجن كامل يربطك بخطوط تكتيكية بأماكن الأعداء مع عاصفة شظايا نارية وشحن إيغو 2x!',
    powerDescEn: 'In 3D mode: Increases all weapon power & damage by +30%! In 2D mode: Tactical vector lines to upcoming spawn locations plus blazing puzzle nova and 2x Overdrive charge!',
    color: '#00d4ff',
    glow: 'rgba(0, 212, 255, 0.98)',
    previewIcon: '🔥',
    avatarImg: 'images/isagi_puzzle_ego.png',
    previewBg: 'linear-gradient(135deg, #1d4ed8, #0f172a)'
  },
  bachira_monster: {
    id: 'bachira_monster',
    category: 'ultra',
    cost: 9000,
    nameAr: 'باتشيرا ميغورو - إيقاظ الوحش الراقص #8',
    nameEn: 'Meguru Bachira - Monster Awakening #8',
    taglineAr: 'المراوغ المجنون باندفاع حر لا نهائي ومخالب الوحش القاتلة',
    taglineEn: 'The Genius Monster Dribbler with infinite zero-cooldown dash and razor claws',
    powerNameAr: 'مراوغة الوحش الحرة ومخالب الذهب (Infinite Dash & Monster Claws)',
    powerNameEn: 'Infinite Dash & Monster Claws',
    powerDescAr: 'اندفاع حر وفوري في أي وقت بدون أي وقت استراحة (0s Cooldown) مع إطلاق مخالب ذهبية قاطعة وشحن إيغو مضاعف 2x!',
    powerDescEn: 'Unlimited instant dash with ZERO cooldown anytime, slicing golden claw shockwaves, and 2x Overdrive charge!',
    color: '#eab308',
    glow: 'rgba(234, 179, 8, 0.98)',
    previewIcon: '⚡',
    avatarImg: 'images/bachira_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #ca8a04, #1e1b4b)'
  },
  rin_itoshi: {
    id: 'rin_itoshi',
    category: 'ultra',
    cost: 11500,
    nameAr: 'إيتوشي رين - محرك الدمى والإبادة #10',
    nameEn: 'Itoshi Rin - Ego Marionette #10',
    taglineAr: 'المهاجم رقم #1 بهالة التنين المائي وأسهم التصويب الدقيقة الفتاكة',
    taglineEn: 'Top Striker #1 with Water Dragon aura, curved trajectory & puppet master control',
    powerNameAr: 'تسديدة الإبادة المنحنية وتنين الماء (Tri-Shot Curve & Dragon Nova)',
    powerNameEn: 'Tri-Shot Curve & Dragon Nova',
    powerDescAr: 'يطلق 3 قذائف منحنية تخترق وتطارد الأعداء وتنفجر بموجات مائية تصعق الروبوتات وتحدث 100% ضربات حرجة، مع شحن إيغو 2x!',
    powerDescEn: 'Fires 3 piercing homing curved curve-shots that explode into dragon water novae with 100% crit and 2x Overdrive charge!',
    color: '#00e5a3',
    glow: 'rgba(0, 229, 163, 0.98)',
    previewIcon: '🎯',
    avatarImg: 'images/rin_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #0f766e, #042f2e)'
  },
  barou_king: {
    id: 'barou_king',
    category: 'ultra',
    cost: 9500,
    nameAr: 'بارو شويتشي - الملك الشرير #13',
    nameEn: 'Barou Shouei - The King #13',
    taglineAr: 'الملك المتغطرس بهالة الأسد الأحمر وقوة التسديدات الساحقة',
    taglineEn: 'The Rogue King with crimson lion aura and unstoppable chop-dribble power',
    powerNameAr: 'قذيفة الملك النارية والتحطيم الساحق (King Chop & Crimson Lion Beam)',
    powerNameEn: 'King Chop & Crimson Lion Beam',
    powerDescAr: 'تسديدات مدمرة بنسبة +50% ضرر دائم، مع موجات تحطيم متفجرة عند كل اندفاع تسحق كافة الروبوتات حوله!',
    powerDescEn: '+50% permanent weapon damage, and explosive ground shockwaves on every dash crushing nearby robots!',
    color: '#ff1744',
    glow: 'rgba(255, 23, 68, 0.98)',
    previewIcon: '👑',
    avatarImg: 'images/barou_avatar.png',
    previewBg: 'linear-gradient(135deg, #b91c1c, #450a0a)'
  },
  chigiri_panther: {
    id: 'chigiri_panther',
    category: 'ultra',
    cost: 9000,
    nameAr: 'تشيغيري هيوما - الفهد القرمزي السريع #4',
    nameEn: 'Chigiri Hyoma - Red Panther #4',
    taglineAr: 'أسرع مهاجم في بلولوك بسرعة خارقة وموجات هوائية قاطعة',
    taglineEn: 'The Red Panther speedster with supersonic dash velocity and sonic wind blades',
    powerNameAr: 'سرعة الفهد الخارقة وموجات الرياح (Mach Speed & Wind Blades)',
    powerNameEn: 'Mach Speed & Wind Blades',
    powerDescAr: 'سرعة حركة فائقة +60%، واندفاع يطلق شفرات رياح قاطعة تمزق الروبوتات وتمنح مناعة تفادي مطلقة!',
    powerDescEn: '+60% movement speed, and dashing releases slicing wind sonic blades piercing through all robots!',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.98)',
    previewIcon: '🐆',
    avatarImg: 'images/chigiri_avatar.png',
    previewBg: 'linear-gradient(135deg, #be123c, #4c0519)'
  },
  shidou_dragon: {
    id: 'shidou_dragon',
    category: 'ultra',
    cost: 12000,
    nameAr: 'شيدو ريوسي - تنين منطقة الجزاء الخارق',
    nameEn: 'Shidou Ryusei - Apex Dragon #111',
    taglineAr: 'اندفاع ناري باستراحة أقل بنسبة 50% ومنطقة جزاء تحرق وتصعق الأعداء وقذائف التنين المتفجرة',
    taglineEn: '50% reduced dash cooldown, blazing penalty area zone, and explosive dragon fireballs',
    powerNameAr: 'اندفاع التنين السريع 50% ومنطقة الجزاء (50% Rapid Dash & Dragon Volley)',
    powerNameEn: '50% Rapid Dash & Dragon Penalty Area',
    powerDescAr: 'وقت استراحة الاندفاع أقل بنسبة 50%، مع منطقة جزاء نارية بقطر 260px تحرق الروبوتات وتمنح +35% ضرر وقذائف تنين متفجرة!',
    powerDescEn: '50% reduced dash cooldown, burning 260px Dragon Penalty Area dealing +35% damage, and explosive homing dragon fireballs!',
    color: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.98)',
    previewIcon: '🐉',
    avatarImg: 'images/shidou_avatar.png',
    previewBg: 'linear-gradient(135deg, #a21caf, #4a044e)'
  },
  sae_itoshi: {
    id: 'sae_itoshi',
    category: 'ultra',
    cost: 12500,
    nameAr: 'إيتوشي ساي - المعجزة العالمية #10',
    nameEn: 'Itoshi Sae - New Generation World 11',
    taglineAr: 'رؤية موسعة للشاشة بالكامل لكشف الأرينا ومجال حسابات يبطئ الأعداء بنسبة 32% مع ليزر 100% كريتيكال',
    taglineEn: 'Expanded wide arena camera view, tactical slowdown field (-32% speed), and 100% crit piercing laser',
    powerNameAr: 'رؤية موسعة للأرينا وليزر الحسابات (Expanded Wide Vision & 100% Crit Laser)',
    powerNameEn: 'Expanded Arena Vision & Tactical Laser',
    powerDescAr: 'رؤية موسعة بشاشة أكبر تتيح كشف الأرينا والأعداء عن بعد، ومجال حسابات يبطئ الأعداء 32%، وليزر خارق 100% كريكال!',
    powerDescEn: 'Expanded ultra-wide camera view across arena, tactical slowdown field (-32% enemy speed), and 100% crit piercing laser beams!',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.98)',
    previewIcon: '🎯',
    avatarImg: 'images/sae_avatar.png',
    previewBg: 'linear-gradient(135deg, #b91c1c, #450a0a)'
  },
  kaiser_michael: {
    id: 'kaiser_michael',
    category: 'ultra',
    cost: 13500,
    nameAr: 'مايكل كايزر - إمبراطور باستارد ميونخ #10',
    nameEn: 'Michael Kaiser - Kaiser Impact #10',
    taglineAr: 'إمبراطور باستارد ميونخ بتسديدة كايزر إمباكت الأسرع من الصوت وورود زرقاء فتاكة',
    taglineEn: 'The Bastard Munchen Emperor with supersonic Kaiser Impact and deadly blue roses',
    powerNameAr: 'ضربة كايزر إمباكت وبصريات الإمبراطور (Kaiser Impact & Supersonic Beam)',
    powerNameEn: 'Kaiser Impact & Supersonic Laser',
    powerDescAr: 'يطلق ليزر كايزر إمباكت الخارق الأسرع من الصوت يخترق كافة الروبوتات مع انفجار وردة زرقاء ساحقة، مع +30% سرعة رصاص و +15% ضرر دائم!',
    powerDescEn: 'Fires the supersonic Kaiser Impact piercing rail beam triggering a devastating Blue Rose explosion, plus +30% bullet velocity and +15% damage!',
    color: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.98)',
    previewIcon: '🌹',
    avatarImg: 'images/kaiser_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #1d4ed8, #0f172a)'
  },
  reo_mikage: {
    id: 'reo_mikage',
    category: 'ultra',
    cost: 11500,
    nameAr: 'ميكاجي ريو - حرباء الإيغو والنسخ الخارق #9',
    nameEn: 'Reo Mikage - Chameleon 99% Mastery #9',
    taglineAr: 'حرباء الإيغو بنسخ 99% من المقذوفات الخارقة ودرع طاقي بنفسجي متجدد',
    taglineEn: 'The Chameleon prodigy with 99% tri-ability projectile copy and regenerating kinetic shield',
    powerNameAr: 'محاكاة الحرباء 99% والدرع البنفسجي (Chameleon Tri-Copy & Shield)',
    powerNameEn: 'Chameleon 99% Tri-Copy & Kinetic Shield',
    powerDescAr: 'ينسخ تلقائياً 3 قدرات خارقة متزامنة (صاعقة كهربائية + سهم تجميدي + قذيفة متفجرة) مع درع حرباء طاقي (+35 Shield) يعيد شحن نفسه باستمرار!',
    powerDescEn: 'Automatically executes 3 simultaneous copied abilities (Tesla shock + Cryo freeze + Explosive blast) with regenerating +35 Chameleon Shield!',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.98)',
    previewIcon: '🦎',
    avatarImg: 'images/reo_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #7e22ce, #1e1b4b)'
  },
  kunigami_wildcard: {
    id: 'kunigami_wildcard',
    category: 'ultra',
    cost: 12000,
    nameAr: 'رينسوكي كونيغامي - البطل الساقط والوايلد كارد #50',
    nameEn: 'Rensuke Kunigami - Wildcard Cyborg Hero #50',
    taglineAr: 'البطل الساقط بهيكل عضلي جبار وقذيفة المفصل الزلزالية المدمرة',
    taglineEn: 'The Fallen Wildcard Hero with supreme cyborg muscles, seismic knuckle cannon, and heavy armor',
    powerNameAr: 'مدفع المفصل الزلزالي الساحق (Wildcard Knuckle Destroyer)',
    powerNameEn: 'Wildcard Knuckle Destroyer',
    powerDescAr: 'يطلق قذيفة مفصلية نارية هائلة تنفجر بموجة زلزالية 200px تسحق دروع الروبوتات وتدفعهم للخلف، مع زيادة الصحة والدرع القصوى +40 HP و +25 Shield!',
    powerDescEn: 'Fires a titanic knuckle cannon exploding in a 200px seismic shockwave tearing robot armor apart, with permanent +40 Max HP and +25 Max Shield!',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.98)',
    previewIcon: '💥',
    avatarImg: 'images/kunigami_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #c2410c, #431407)'
  },
  aiku_oliver: {
    id: 'aiku_oliver',
    category: 'ultra',
    cost: 11800,
    nameAr: 'أوليفر آيكو - المدافع الحديدي وعين الثعبان #2',
    nameEn: 'Oliver Aiku - Snake Defender #2',
    taglineAr: 'قائد الدفاع الحديدي بأعين الثعبان وحقل ردع المقذوفات والأنياب السامة',
    taglineEn: 'The Iron Wall Captain with heterochromia Snake Eye, 35% damage reduction zone, and homing venom fangs',
    powerNameAr: 'مجال الحصن الحديدي والأنياب الزمردية (Total Snake Zone & Venom Fangs)',
    powerNameEn: 'Total Snake Zone & Venom Fangs',
    powerDescAr: 'ينشئ مجال دفاع حديدي حوله يقلل ضرر مقذوفات الأعداء 35% ويمنح +40 درع، ويطلق 3 أنياب ثعبانية زمردية سامة وموجهة تصيب الأعداء وتبطئهم 30%!',
    powerDescEn: 'Forms an Iron Fortress zone reducing incoming projectile damage by 35% with +40 Shield, and unleashes 3 homing emerald venom fangs slowing enemies by 30%!',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.98)',
    previewIcon: '🐍',
    avatarImg: 'images/aiku_avatar.jpg',
    previewBg: 'linear-gradient(135deg, #047857, #022c22)'
  }
};

class ShadowClone {
  constructor(x, y, angle, skinColor) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.skinColor = skinColor;
    this.life = 120; // ~2 seconds
    this.radius = 22;
    this.dead = false;
  }

  update(gameEngine) {
    this.life--;
    if (this.life <= 0) {
      this.explode(gameEngine);
    }
  }

  explode(gameEngine) {
    if (this.dead) return;
    this.dead = true;
    particleSystem.createExplosion(this.x, this.y, '#f43f5e', 50, 8);
    particleSystem.triggerScreenShake(8, 220);
    if (window.audio) audio.playExplosion(1.4);

    if (gameEngine && gameEngine.enemies) {
      for (const enemy of gameEngine.enemies) {
        if (enemy.dead) continue;
        const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
        if (dist < 95) {
          const dmg = Math.round(120 * (1 - dist / 110));
          particleSystem.createDamageNumber(enemy.x, enemy.y, dmg, true);
          if (enemy.takeDamage(dmg, null)) {
            gameEngine.handleKill(enemy);
          }
        }
      }
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.globalAlpha = Math.min(0.85, this.life / 60);

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💣 CLONE', 0, 4);

    ctx.restore();
  }
}

class Player {
  constructor(canvasW, canvasH) {
    this.canvasW = canvasW;
    this.canvasH = canvasH;
    this.radius = 20;

    // Core Stats
    this.maxHp = 100;
    this.hp = 100;
    this.maxShield = 50;
    this.shield = 50;
    this.baseSpeed = 3.2;
    this.speed = 3.2;
    this.score = 0;
    this.scrap = 0;

    // Active Skin (Default is Commando)
    let savedSkin = null;
    try {
      if (typeof localStorage !== 'undefined') {
        savedSkin = localStorage.getItem('cyber_vanguard_skin');
      }
    } catch (e) {}
    this.skinId = (savedSkin && PLAYER_SKINS[savedSkin]) ? savedSkin : 'commando';
    this.skin = PLAYER_SKINS[this.skinId] || PLAYER_SKINS.commando;

    // Upgrades
    this.upgrades = {
      health: 0,
      shield: 0,
      speed: 0,
      damage: 0,
      firerate: 0
    };

    // Position, Velocity & Aiming
    this.x = canvasW / 2;
    this.y = canvasH / 2;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.aimPos = { x: canvasW / 2 + 100, y: canvasH / 2 };

    // Shield Regeneration
    this.lastDamageTime = 0;
    this.shieldRegenDelay = 2800; // ms

    // 3D Jump Physics Engine (Exclusive to 3D mode)
    this.jumpHeight = 0; // vertical height offset in 3D units
    this.verticalVelocity = 0;
    this.isGrounded = true;
    this.jumpForce = 18.0; // Powerful high jump (~5.8 units apex)
    this.gravity = 28.0; // Kinetic gravity
    this.landingImpact = 0; // Landing impact absorption factor (0 to 1)

    // Dash Mechanic
    this.isDashing = false;
    this.dashCooldown = 1700; // ms
    this.lastDashTime = -99999; // ready immediately on start
    this.dashDuration = 220; // ms
    this.isInvincible = false;

    // Tactical Stance System: stand (default), crouch (C), prone (Z)
    this.stance = 'stand'; // 'stand' | 'crouch' | 'prone'
    this.stanceOffset = 0; // vertical camera / 3D height offset: 0 for stand, -1.1 for crouch, -2.2 for prone

    // Tactical Recoil & Stride
    this.recoilOffset = 0;
    this.stepPhase = 0;
    this.isMoving = false;

    // Buffs
    this.buffs = {
      damage: 0,
      speed: 0,
      shield: 0
    };

    // Superpower & Ego State Managers
    this.superpowerTimer = 0;
    this.orbitalBladesAngle = 0;
    this.shadowClones = [];
    this.voidHoleTimer = 0;
    this.behemothRocketTimer = 0;
    this.stormZapTimer = 0;
    this.dragonFireTimer = 0;
    this.supernovaBeamTimer = 0;
    this.nagiVolleyTimer = 0;
    this.isagiDirectShotTimer = 0;

    // Ego Overdrive System
    this.egoMeter = 0; // 0 to 100
    this.isOverdrive = false;
    this.overdriveTimer = 0;

    // Support Drone Companion
    this.droneAngle = 0;
    this.droneZapTimer = 0;

    // Apply persistent upgrades & initial skin stats
    this.applyPersistentUpgrades();
  }

  /* --- Accurate Weapon Barrel & Scope Origin System --- */
  getGunMuzzlePosition(weaponId = null) {
    const wepId = weaponId || (window.game && window.game.weaponManager ? window.game.weaponManager.getCurrentWeapon().id : 'blaster');
    // Forward distance along barrel from character center
    let forwardDist = 28;
    if (wepId === 'king_sniper') forwardDist = 52; // Supreme long sovereign royal sniper barrel
    else if (wepId === 'railgun') forwardDist = 44; // Long sniper barrel
    else if (wepId === 'rocket' || wepId === 'nuke') forwardDist = 34; // Heavy missile launcher
    else if (wepId === 'shotgun') forwardDist = 28;
    else if (wepId === 'flame' || wepId === 'cryo') forwardDist = 30;
    else if (wepId === 'minigun') forwardDist = 32;

    const lateralRight = 8.5; // Offset to right hand holding weapon
    const recoil = this.recoilOffset || 0;
    const actualForward = Math.max(12, forwardDist - recoil);

    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);

    return {
      x: this.x + cosA * actualForward - sinA * lateralRight,
      y: this.y + sinA * actualForward + cosA * lateralRight
    };
  }

  getGunScopePosition(weaponId = null) {
    const wepId = weaponId || (window.game && window.game.weaponManager ? window.game.weaponManager.getCurrentWeapon().id : 'blaster');
    let forwardDist = 18;
    if (wepId === 'king_sniper') forwardDist = 26; // Elevated royal optical scope housing
    else if (wepId === 'railgun') forwardDist = 22; // Optical scope housing
    else if (wepId === 'rocket' || wepId === 'nuke') forwardDist = 16;

    const lateralRight = 8.5; // Matches right-side weapon mount
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);

    return {
      x: this.x + cosA * forwardDist - sinA * lateralRight,
      y: this.y + sinA * forwardDist + cosA * lateralRight
    };
  }

  chargeEgo(amount) {
    // Ego is only active in 2D mode - completely disabled in 3D
    if (window.game && window.game.is3DMode) return;
    if (this.isOverdrive) return;
    const mult = (this.skinId === 'nagi_seishiro' || this.skinId === 'isagi_yoichi' || this.skinId === 'isagi_puzzle' || this.skinId === 'bachira_monster' || this.skinId === 'rin_itoshi' || this.skinId === 'barou_king' || this.skinId === 'chigiri_panther' || this.skinId === 'shidou_dragon' || this.skinId === 'sae_itoshi' || this.skinId === 'kaiser_michael' || this.skinId === 'reo_mikage' || this.skinId === 'kunigami_wildcard' || this.skinId === 'aiku_oliver') ? 2.0 : 1.0;
    this.egoMeter = Math.min(100, this.egoMeter + amount * mult);
    if (window.ui) window.ui.updateEgoHUD(this.egoMeter, this.isOverdrive);
  }

  activateEgoOverdrive() {
    // Ego is only active in 2D mode - completely disabled in 3D
    if (window.game && window.game.is3DMode) return false;
    if (this.dead || this.isOverdrive) return false;
    if (this.egoMeter < 100) return false;

    this.isOverdrive = true;
    this.overdriveTimer = 10000; // 10s of overdrive power
    this.egoMeter = 0;
    this.hp = Math.min(this.maxHp, this.hp + 30);
    this.shield = this.maxShield;

    if (window.audio) audio.playEgoAwaken();
    particleSystem.triggerScreenShake(16, 450);
    particleSystem.createExplosion(this.x, this.y, '#00f0ff', 65, 10);
    particleSystem.createFloatingText(this.x, this.y - 45, '⚡ EGO OVERDRIVE AWAKENED! ⚡', '#00ff88', 22);

    if (window.ui) {
      window.ui.triggerEgoScreenFlash(true);
      window.ui.updateEgoHUD(0, true);
    }
    return true;
  }

  applyPersistentUpgrades() {
    let bonusHp = 0;
    let bonusShield = 0;
    let bonusSpeed = 0;

    if (typeof saveManager !== 'undefined' && saveManager.data.persistentUpgrades) {
      const upgs = saveManager.data.persistentUpgrades;
      this.upgrades = Object.assign({ hp: 0, shield: 0, speed: 0, damage: 0, firerate: 0 }, upgs);
      bonusHp = (upgs.hp || 0) * 25;
      bonusShield = (upgs.shield || 0) * 20;
      bonusSpeed = (upgs.speed || 0) * 0.35;
    }

    // Special & Ultra Skin stat perks
    if (this.skinId === 'starlight_guard') {
      bonusShield += 100; // Starlight Vanguard double shield!
    } else if (this.skinId === 'behemoth' || this.skinId === 'juggernaut') {
      bonusHp += 50; // Heavy armored titans extra health
    } else if (this.skinId === 'kunigami_wildcard') {
      bonusHp += 40; // Wildcard muscular cyborg frame (+40 Max HP)
      bonusShield += 25; // (+25 Max Shield)
    } else if (this.skinId === 'aiku_oliver') {
      bonusShield += 40; // Total Iron Fortress shield (+40 Shield)
    } else if (this.skinId === 'reo_mikage') {
      bonusShield += 35; // Chameleon kinetic barrier (+35 Shield)
    }

    this.maxHp = 100 + bonusHp;
    this.maxShield = 50 + bonusShield;
    this.speed = this.baseSpeed + bonusSpeed;
    this.hp = this.maxHp;
    this.shield = this.maxShield;
  }

  setSkin(skinId) {
    // Prohibit changing skins during active gameplay
    if (window.game && (window.game.state === 'PLAYING' || window.game.state === 'PAUSED')) {
      console.warn("Skin switching is locked during active gameplay!");
      return;
    }
    if (PLAYER_SKINS[skinId]) {
      this.skinId = skinId;
      this.skin = PLAYER_SKINS[skinId];
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('cyber_vanguard_skin', skinId);
        }
      } catch (e) {}
      if (typeof saveManager !== 'undefined') {
        saveManager.selectSkin(skinId);
      }
      this.applyPersistentUpgrades();
    }
  }

  reset(canvasW, canvasH) {
    this.canvasW = canvasW;
    this.canvasH = canvasH;
    this.x = canvasW / 2;
    this.y = canvasH / 2;
    this.vx = 0;
    this.vy = 0;
    this.applyPersistentUpgrades();
    this.hp = this.maxHp;
    this.shield = this.maxShield;
    this.dead = false;
    this.isDashing = false;
    this.isInvincible = false;
    this.recoilOffset = 0;
    this.targetAngle = undefined;
    this.buffs = { damage: 0, speed: 0, shield: 0 };
    this.shadowClones = [];
    this.superpowerTimer = 0;
    this.jumpHeight = 0;
    this.verticalVelocity = 0;
    this.isGrounded = true;
    this.landingImpact = 0;
    this.hitFlash = 0;
    this.bankAngle = 0;
    this.stance = 'stand';
    this.stanceOffset = 0;
    this.targetStanceOffset = 0;
    this._visualStanceScaleX = 1;
    this._visualStanceScaleY = 1;
  }

  jump() {
    // Jump physics is strictly exclusive to 3D mode as requested by user
    if (!window.game || !window.game.is3DMode) return false;
    if (!this.isGrounded || this.dead) return false;

    // If player is prone, pressing jump only recovers them to standing without leaping into the air
    if (this.stance === 'prone') {
      this.setStance('stand');
      if (window.ui && typeof window.ui.updateStanceHUD === 'function') {
        window.ui.updateStanceHUD(this.stance);
      }
      return false; // Stood up cleanly, did not jump into the air
    }

    // Jumping from crouch recovers stance to standing and jumps
    if (this.stance !== 'stand') {
      this.setStance('stand');
      if (window.ui && typeof window.ui.updateStanceHUD === 'function') {
        window.ui.updateStanceHUD(this.stance);
      }
    }

    this.verticalVelocity = this.jumpForce || 18.0;
    this.isGrounded = false;

    if (window.particleSystem) {
      window.particleSystem.createFootstepDust(this.x, this.y, this.angle);
      window.particleSystem.createSparks(this.x, this.y, '#00f0ff', 6);
    }
    if (window.audio && typeof audio.playJump === 'function') {
      audio.playJump();
    } else if (window.audio && typeof audio.playDash === 'function') {
      audio.playDash();
    }
    if (window.ui && typeof window.ui.updateDashStatus === 'function') {
      window.ui.updateDashStatus();
    }
    return true;
  }

  // Tactical Stance Management (C for Crouch, Z for Prone)
  toggleCrouch() {
    if (this.dead) return this.stance;
    if (this.stance === 'crouch') {
      this.setStance('stand');
    } else {
      this.setStance('crouch');
    }
    return this.stance;
  }

  toggleProne() {
    if (this.dead) return this.stance;
    if (this.stance === 'prone') {
      this.setStance('stand');
    } else {
      this.setStance('prone');
    }
    return this.stance;
  }

  setStance(newStance) {
    if (this.dead) return;
    if (newStance !== 'stand' && newStance !== 'crouch' && newStance !== 'prone') return;
    this.stance = newStance;
    if (newStance === 'stand') {
      this.stanceOffset = 0;
      this.targetStanceOffset = 0;
    } else if (newStance === 'crouch') {
      this.stanceOffset = -1.1; // lower camera and character height
      this.targetStanceOffset = -1.1;
    } else if (newStance === 'prone') {
      this.stanceOffset = -2.2; // ground-level prone height
      this.targetStanceOffset = -2.2;
    }

    if (window.audio && typeof audio.playClick === 'function') {
      audio.playClick();
    }
    if (typeof particleSystem !== 'undefined') {
      const isAr = (window.ui && window.ui.lang === 'ar');
      const label = newStance === 'crouch'
        ? (isAr ? '🛡️ وضعية الجلوس (Crouch) [C]' : '🛡️ Crouch Stance [C]')
        : (newStance === 'prone'
          ? (isAr ? '🎯 وضعية الانبطاح (Prone) [Z]' : '🎯 Prone Stance [Z]')
          : (isAr ? '🚶 وضعية الوقوف (Standing)' : '🚶 Standing'));
      const color = newStance === 'stand' ? '#ffffff' : (newStance === 'crouch' ? '#00f0ff' : '#ffe600');
      particleSystem.createFloatingText(this.x, this.y - 30, label, color, 16);
    }
    if (window.ui && typeof window.ui.updateStanceHUD === 'function') {
      window.ui.updateStanceHUD();
    }
  }

  triggerRecoil(recoilConfig = 4.5, isScoped = false) {
    let kick = 4.5;
    let pushback = 2.5;
    let screenShake = 4.5;
    let shakeDuration = 120;
    let pitchClimb = 0.025;
    let yawJitter = 0.012;
    let recovery = 0.76;

    if (typeof recoilConfig === 'object' && recoilConfig !== null) {
      kick = Number(recoilConfig.kick) || 5.0;
      pushback = Number(recoilConfig.pushback) || 2.5;
      screenShake = Number(recoilConfig.screenShake) || 4.5;
      shakeDuration = Number(recoilConfig.shakeDuration) || 120;
      pitchClimb = Number(recoilConfig.pitchClimb) || 0.025;
      yawJitter = Number(recoilConfig.yawJitter) || 0.012;
      recovery = Number(recoilConfig.recovery) || 0.76;
    } else if (typeof recoilConfig === 'number') {
      kick = recoilConfig;
      pushback = recoilConfig * 0.52;
      screenShake = recoilConfig * 0.65;
      shakeDuration = 120;
      pitchClimb = recoilConfig * 0.0028;
      yawJitter = recoilConfig * 0.0016;
    }

    // Tactical Stance Recoil Absorption:
    // Standing: 100% recoil | Crouch: 35% absorption (0.65x) | Prone: 65% absorption (0.35x)
    const stanceMult = this.stance === 'prone' ? 0.35 : (this.stance === 'crouch' ? 0.65 : 1.0);
    const scopeMult = isScoped ? 0.60 : 1.25;

    this.recoilOffset = kick * scopeMult;
    this.recoilRecoveryRate = recovery;

    // Physical pushback against firing direction (raised clamp to 36 for extreme sniper recoil)
    // Safely respects water/bridge barriers and arena edges so firing never teleports player out of bounds
    const recoilDist = Math.min(36, pushback * (isScoped ? 0.6 : 1.15) * stanceMult);
    const nextX = Math.max(this.radius, Math.min(this.canvasW - this.radius, this.x - Math.cos(this.angle) * recoilDist));
    const nextY = Math.max(this.radius, Math.min(this.canvasH - this.radius, this.y - Math.sin(this.angle) * recoilDist));
    const gameRef = window.game;
    const isBarrierMap = gameRef && (gameRef.mapThemeId === 'emerald_river_bridges' || gameRef.mapThemeId === 'nature_grass');
    const isRecoilBlocked = isBarrierMap && typeof gameRef.isMovementBlockedByBridgeOrWater === 'function'
      ? gameRef.isMovementBlockedByBridgeOrWater(this.x, this.y, nextX, nextY, this.radius)
      : false;
    if (!isRecoilBlocked) {
      this.x = nextX;
      this.y = nextY;
    }

    // Direct kinetic velocity knockback impulse into player inertia
    const velKnock = recoilDist * 0.45;
    this.vx -= Math.cos(this.angle) * velKnock;
    this.vy -= Math.sin(this.angle) * velKnock;

    // Weapon-specific screen shake / muzzle kick (raised clamp to 38 for colossal impact)
    if (window.particleSystem) {
      particleSystem.triggerScreenShake(Math.min(38, screenShake * (isScoped ? 0.6 : 1.0) * stanceMult), shakeDuration);
    }

    // 3D camera recoil climb (tilts pitch up with weapon-specific vertical & horizontal tremor)
    if (window.game && window.game.is3DMode && window.game.engine3d) {
      const pitchRecoil = pitchClimb * (isScoped ? 0.4 : 1.0) * stanceMult;
      const yawRecoil = (Math.random() - 0.5) * 2 * yawJitter * (isScoped ? 0.3 : 1.0) * stanceMult;
      if (typeof window.game.engine3d.targetPitch === 'number') {
        window.game.engine3d.targetPitch = Math.max(-1.48, Math.min(1.48, window.game.engine3d.targetPitch + pitchRecoil));
      }
      if (typeof this.targetAngle === 'number') {
        this.targetAngle += yawRecoil;
      }
    }
  }

  takeDamage(amount) {
    if (this.dead || this.isInvincible || this.isInvincibleMode || this.isGodMode || this.buffs.shield > performance.now()) return;

    // Reset Flow State killstreak on hit
    if (window.game) {
      window.game.killStreak = 0;
      window.game.flowActive = false;
    }

    // One-Hit KO Mutator
    if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.oneHitKO) {
      amount = 9999;
    }

    // Behemoth Titanium Armor: 50% damage reduction
    if (this.skinId === 'behemoth') {
      amount *= 0.5;
    }

    this.lastDamageTime = performance.now();
    this.hitFlash = 5;
    particleSystem.triggerScreenShake(7, 200);

    const prevShield = this.shield;

    // Shield absorption
    if (this.shield > 0) {
      if (this.shield >= amount) {
        this.shield -= amount;
        particleSystem.createSparks(this.x, this.y, '#00f0ff', 6);
        if (window.audio) audio.playPlayerHit();
      } else {
        const overflow = amount - this.shield;
        this.shield = 0;
        this.hp -= overflow;
        particleSystem.createSparks(this.x, this.y, '#ff3366', 8);
        if (window.audio) {
          audio.playShieldBreak();
          audio.playPlayerHit();
        }
      }
    } else {
      this.hp -= amount;
      particleSystem.createSparks(this.x, this.y, '#ff3366', 8);
      if (window.audio) audio.playPlayerHit();
    }

    // Starlight Vanguard: Starlight Shockwave on Shield Break!
    if (this.skinId === 'starlight_guard' && prevShield > 0 && this.shield <= 0) {
      particleSystem.createExplosion(this.x, this.y, '#fbbf24', 60, 9);
      particleSystem.triggerScreenShake(12, 300);
      particleSystem.createFloatingText(this.x, this.y, '✨ STARLIGHT AEGIS BLAST! ✨', '#fbbf24', 20);
      if (window.audio) audio.playExplosion(1.6);
      if (window.game && window.game.enemies) {
        for (const e of window.game.enemies) {
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < 130) {
            particleSystem.createDamageNumber(e.x, e.y, 80, true);
            if (e.takeDamage(80, null)) window.game.handleKill(e);
          }
        }
      }
    }

    if (window.audio) audio.playRobotHit();

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      particleSystem.createExplosion(this.x, this.y, this.skin.color, 50, 7);
      if (window.audio) audio.playExplosion(1.5);
      if (window.ui && typeof window.ui.releaseMousePointer === 'function') {
        window.ui.releaseMousePointer();
      } else {
        try {
          if (document.exitPointerLock) document.exitPointerLock();
          else if (document.webkitExitPointerLock) document.webkitExitPointerLock();
          else if (document.mozExitPointerLock) document.mozExitPointerLock();
        } catch (e) {}
      }
    }

    if (window.ui) window.ui.updateVitality();
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    particleSystem.createFloatingText(this.x, this.y, `+${amount} HP`, '#00ff88', 16);
    if (window.ui) window.ui.updateVitality();
  }

  rechargeShield(amount) {
    this.shield = Math.min(this.maxShield, this.shield + amount);
    particleSystem.createFloatingText(this.x, this.y, `+${amount} SHIELD`, '#00f0ff', 16);
    if (window.ui) window.ui.updateVitality();
  }

  dash() {
    // Dash (الاندفاع) is strictly removed and disabled in 3D mode - only available in 2D
    if (window.game && window.game.is3DMode) return false;

    const now = performance.now();
    // Shidou Dragon has 50% reduced dash cooldown
    let effectiveCooldown = this.dashCooldown;
    if (this.skinId === 'bachira_monster') {
      effectiveCooldown = 0; // ZERO COOLDOWN FOR BACHIRA!
    } else if (this.skinId === 'shadow_master') {
      effectiveCooldown = 680;
    } else if (this.skinId === 'shidou_dragon') {
      effectiveCooldown = Math.round(this.dashCooldown * 0.5); // exactly 50% less cooldown!
    }

    if (effectiveCooldown > 0 && now - this.lastDashTime < effectiveCooldown) return false;
    if (this.dead) return false;

    this.lastDashTime = now;
    this.isDashing = true;
    this.isInvincible = true;
    if (window.audio) audio.playDash();

    // Spawn Shadow Clone Decoy for Shadow Grandmaster
    if (this.skinId === 'shadow_master') {
      this.shadowClones.push(new ShadowClone(this.x, this.y, this.angle, this.skin.color));
    }

    // Bachira creates golden phantom dancing after-images
    if (this.skinId === 'bachira_monster') {
      particleSystem.createExplosion(this.x, this.y, '#eab308', 25, 6);
      particleSystem.createFloatingText(this.x, this.y - 25, '⚡ PHANTOM DRIBBLE! ⚡', '#eab308', 16);
    }

    // Dash vector
    const moveLen = Math.hypot(this.vx, this.vy);
    const dashAngle = moveLen > 0.1 ? Math.atan2(this.vy, this.vx) : this.angle;
    const speedMult = (this.skinId === 'bachira_monster' || this.skinId === 'chigiri_panther' || this.skinId === 'shidou_dragon' || this.skinId === 'kaiser_michael') ? 5.2 : ((this.skinId === 'storm_titan' || this.skinId === 'shadow_master' || this.skinId === 'rin_itoshi' || this.skinId === 'sae_itoshi' || this.skinId === 'kunigami_wildcard' || this.skinId === 'aiku_oliver' || this.skinId === 'reo_mikage') ? 4.6 : 3.6);
    this.vx = Math.cos(dashAngle) * (this.speed * speedMult);
    this.vy = Math.sin(dashAngle) * (this.speed * speedMult);

    // Barou King Chop Shockwave on Dash
    if (this.skinId === 'barou_king') {
      particleSystem.createExplosion(this.x, this.y, '#ff1744', 35, 8);
      particleSystem.triggerScreenShake(7, 180);
      particleSystem.createFloatingText(this.x, this.y - 25, '👑 KING CHOP! 💥', '#ff1744', 16);
      if (window.audio) audio.playExplosion(1.2);
    }

    // Chigiri Mach Speed Wind Blades on Dash
    if (this.skinId === 'chigiri_panther') {
      particleSystem.createExplosion(this.x, this.y, '#f43f5e', 25, 6);
      particleSystem.createFloatingText(this.x, this.y - 25, '🐆 RED PANTHER MACH! 💨', '#f43f5e', 16);
    }

    // Shidou Ryusei Apex Dragon Flame Sprint
    if (this.skinId === 'shidou_dragon') {
      particleSystem.createExplosion(this.x, this.y, '#d946ef', 38, 8);
      particleSystem.triggerScreenShake(8, 200);
      particleSystem.createFloatingText(this.x, this.y - 25, '🔥 DRAGON DRIVE DASH! 😈', '#d946ef', 16);
      if (window.audio) audio.playExplosion(1.1);
      // Incinerate nearby enemy robots in dragon shockwave
      if (window.game && window.game.enemies) {
        window.game.enemies.forEach(e => {
          if (!e.dead && Math.hypot(e.x - this.x, e.y - this.y) < 120) {
            particleSystem.createDamageNumber(e.x, e.y, 75, true);
            if (e.takeDamage(75, null)) window.game.handleKill(e);
          }
        });
      }
    }

    // Itoshi Sae Tactical Trajectory Glide
    if (this.skinId === 'sae_itoshi') {
      particleSystem.createExplosion(this.x, this.y, '#ef4444', 28, 6);
      particleSystem.createFloatingText(this.x, this.y - 25, '📐 CALCULATED TRAJECTORY! 🎯', '#ef4444', 16);
      if (window.audio) audio.playLaser();
    }

    // Michael Kaiser Blue Rose Flash Dash
    if (this.skinId === 'kaiser_michael') {
      particleSystem.createExplosion(this.x, this.y, '#3b82f6', 36, 8);
      particleSystem.triggerScreenShake(6, 170);
      particleSystem.createFloatingText(this.x, this.y - 25, '🌹 BLUE ROSE FLASH! ⚡', '#3b82f6', 16);
      if (window.audio) audio.playLaserShoot();
    }

    // Reo Mikage Chameleon Camouflage Dash
    if (this.skinId === 'reo_mikage') {
      particleSystem.createExplosion(this.x, this.y, '#a855f7', 28, 6);
      particleSystem.createFloatingText(this.x, this.y - 25, '🦎 CHAMELEON SHIFT! 🔮', '#a855f7', 16);
      this.shield = Math.min(this.maxShield, this.shield + 10);
    }

    // Kunigami Wildcard Brute Force Tackle
    if (this.skinId === 'kunigami_wildcard') {
      particleSystem.createExplosion(this.x, this.y, '#f97316', 42, 9);
      particleSystem.triggerScreenShake(9, 220);
      particleSystem.createFloatingText(this.x, this.y - 25, '💥 WILDCARD TACKLE! 💥', '#f97316', 16);
      if (window.audio) audio.playExplosion(1.3);
      if (window.game && window.game.enemies) {
        window.game.enemies.forEach(e => {
          if (!e.dead && Math.hypot(e.x - this.x, e.y - this.y) < 130) {
            particleSystem.createDamageNumber(e.x, e.y, 90, true);
            if (e.takeDamage(90, null)) window.game.handleKill(e);
          }
        });
      }
    }

    // Oliver Aiku Snake Coil Spring Dash
    if (this.skinId === 'aiku_oliver') {
      particleSystem.createExplosion(this.x, this.y, '#10b981', 30, 6);
      particleSystem.createFloatingText(this.x, this.y - 25, '🐍 TOTAL DEFENSE COIL! 🛡️', '#10b981', 16);
      if (window.audio) audio.playLaser();
    }

    // Trail sparks & after-images
    for (let i = 0; i < 14; i++) {
      particleSystem.createSparks(this.x, this.y, this.skin.color, 3);
    }

    // Void Overlord has extended invincibility duration (450ms instead of 220ms)
    const duration = (this.skinId === 'void') ? 450 : this.dashDuration;

    setTimeout(() => {
      this.isDashing = false;
      this.isInvincible = false;
    }, duration);

    if (window.ui) window.ui.updateDashStatus();
    return true;
  }

  update(moveInput, aimPos, deltaTime, gameEngine) {
    if (this.dead) return;

    const dtScale = Math.max(0.25, Math.min(2.5, (deltaTime || 16.6667) / 16.6667));

    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dtScale);

    // Recoil recovery with custom weapon rate (frame-rate independent)
    if (this.recoilOffset > 0) {
      const recRate = (typeof this.recoilRecoveryRate === 'number') ? this.recoilRecoveryRate : 0.76;
      this.recoilOffset *= Math.pow(recRate, dtScale);
      if (this.recoilOffset < 0.2) this.recoilOffset = 0;
    }

    const now = performance.now();

    // Active Buffs & Storm Titan +25% passive speed & Flow State Momentum +18%
    const isSpeedBuffed = this.buffs.speed > now;
    let currentSpeed = isSpeedBuffed ? this.speed * 1.35 : this.speed;
    if (this.skinId === 'storm_titan') {
      currentSpeed *= 1.25;
    }
    // Tactical Stance Speed Modifier: crouch slows to 65%, prone crawls to 35%
    if (this.stance === 'crouch') {
      currentSpeed *= 0.65;
    } else if (this.stance === 'prone') {
      currentSpeed *= 0.35;
    }

    // Ego Overdrive Speed & VFX (Only active in 2D mode)
    if (this.isOverdrive) {
      if (window.game && window.game.is3DMode) {
        this.isOverdrive = false;
        this.overdriveTimer = 0;
        this.egoMeter = 0;
        if (window.ui) {
          window.ui.triggerEgoScreenFlash(false);
          window.ui.updateEgoHUD(0, false);
        }
      } else {
        this.overdriveTimer -= deltaTime;
        currentSpeed *= 1.45;
        if (Math.random() < 0.45) {
          particleSystem.createSparks(this.x, this.y, '#00ff88', 2);
        }
        if (this.overdriveTimer <= 0) {
          this.isOverdrive = false;
          this.overdriveTimer = 0;
          if (window.ui) {
            window.ui.triggerEgoScreenFlash(false);
            window.ui.updateEgoHUD(this.egoMeter, false);
          }
        }
      }
    }

    // Movement physics & smooth inertia
    const inputLen = Math.hypot(moveInput.x, moveInput.y);
    this.isMoving = inputLen > 0.1;

    // Environmental Interaction: Emerald River & Bridges
    let onWater = false;
    let onBridge = false;
    if (gameEngine && (gameEngine.mapThemeId === 'emerald_river_bridges' || gameEngine.mapThemeId === 'nature_grass')) {
      if (typeof gameEngine.isPositionOnBridge === 'function' && gameEngine.isPositionOnBridge(this.x, this.y)) {
        onBridge = true;
      } else if (typeof gameEngine.isPositionInRiver === 'function' && gameEngine.isPositionInRiver(this.x, this.y)) {
        onWater = true;
      }
    }

    if (onWater && !onBridge) {
      currentSpeed *= 0.78; // Natural water wading resistance
      if (this.isMoving && Math.random() < 0.32 && window.particleSystem) {
        window.particleSystem.createWaterRipple(this.x, this.y);
      }
    }

    if (!this.isDashing) {
      if (this.isMoving) {
        const targetVx = (moveInput.x / inputLen) * currentSpeed;
        const targetVy = (moveInput.y / inputLen) * currentSpeed;
        // Tactical acceleration curve by stance (frame-rate independent)
        const baseAccel = (this.stance === 'prone') ? 0.18 : ((this.stance === 'crouch') ? 0.24 : 0.30);
        const accelRate = 1 - Math.pow(1 - baseAccel, dtScale);
        this.vx += (targetVx - this.vx) * accelRate;
        this.vy += (targetVy - this.vy) * accelRate;

        // Animate legs walking cycle (only when grounded)
        if (this.isGrounded) {
          this.stepPhase += inputLen * 0.25 * dtScale;
        }

        // Tactical body banking lean angle
        const moveAng = Math.atan2(this.vy, this.vx);
        let angDiff = moveAng - this.angle;
        while (angDiff > Math.PI) angDiff -= Math.PI * 2;
        while (angDiff < -Math.PI) angDiff += Math.PI * 2;
        const targetBank = Math.sin(angDiff) * 0.15;
        this.bankAngle = (this.bankAngle || 0) + (targetBank - (this.bankAngle || 0)) * (1 - Math.pow(0.8, dtScale));

        // Footstep dust & thruster spark (only on solid ground)
        if (!onWater && this.isGrounded && Math.random() < 0.28) {
          particleSystem.createFootstepDust(this.x, this.y, Math.atan2(this.vy, this.vx));
        }
      } else {
        // Natural tactical deceleration friction according to stance (frame-rate independent)
        const baseFriction = (this.stance === 'prone') ? 0.72 : ((this.stance === 'crouch') ? 0.80 : 0.86);
        const friction = Math.pow(baseFriction, dtScale);
        this.vx *= friction;
        this.vy *= friction;
        if (this.bankAngle) this.bankAngle *= Math.pow(0.8, dtScale);
        if (Math.abs(this.vx) < 0.05) this.vx = 0;
        if (Math.abs(this.vy) < 0.05) this.vy = 0;
      }
    }

    // Low Health Adrenaline Rush Pulse (HP < 28%)
    if (this.hp <= this.maxHp * 0.28 && !this.dead) {
      if (!this._lastHeartbeat || now - this._lastHeartbeat > 900) {
        this._lastHeartbeat = now;
        if (window.particleSystem) {
          particleSystem.triggerScreenShake(1.8, 80);
        }
      }
    }

    const prevX = this.x;
    const prevY = this.y;

    let targetX = this.x + this.vx * dtScale;
    let targetY = this.y + this.vy * dtScale;

    // Invisible Water Barrier & Solid Bridge Physics:
    // Strictly prevents player from passing under/through the bridge; player can ONLY cross ON TOP OF IT (فقط فوقه).
    if (gameEngine && (gameEngine.mapThemeId === 'emerald_river_bridges' || gameEngine.mapThemeId === 'nature_grass')) {
      const isBlocked = (tx, ty) => {
        if (typeof gameEngine.isMovementBlockedByBridgeOrWater === 'function') {
          return gameEngine.isMovementBlockedByBridgeOrWater(prevX, prevY, tx, ty, this.radius);
        }
        if (typeof gameEngine.isWaterBarrierBlocked === 'function') {
          return gameEngine.isWaterBarrierBlocked(tx, ty, this.radius);
        }
        if (typeof gameEngine.isPositionInRiver === 'function') {
          const inRiver = gameEngine.isPositionInRiver(tx, ty);
          if (!inRiver) return false;
          const onBridge = (typeof gameEngine.isPositionOnBridge === 'function') && gameEngine.isPositionOnBridge(tx, ty, 6);
          return inRiver && !onBridge;
        }
        return false;
      };

      if (isBlocked(targetX, targetY)) {
        // Attempt horizontal sliding on X alone
        if (!isBlocked(targetX, prevY)) {
          targetY = prevY;
          this.vy = 0;
        }
        // Attempt vertical sliding on Y alone
        else if (!isBlocked(prevX, targetY)) {
          targetX = prevX;
          this.vx = 0;
        }
        // Fully blocked against barrier
        else {
          targetX = prevX;
          targetY = prevY;
          this.vx = 0;
          this.vy = 0;
        }

        // Visual cyber forcefield spark feedback on collision with the invisible barrier
        if (window.particleSystem && Math.random() < 0.25) {
          window.particleSystem.createSparks(targetX, targetY, '#00e5ff', 3);
        }
      }
    }

    this.x = targetX;
    this.y = targetY;

    // Arena boundary containment
    this.x = Math.max(this.radius, Math.min(this.canvasW - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(this.canvasH - this.radius, this.y));

    // 3D Vertical Jump Physics Integration (Gravitational acceleration, ground contact & landing impact)
    if (!this.isGrounded) {
      const dtSec = Math.min(0.05, (deltaTime || 16.6) / 1000);
      this.verticalVelocity -= this.gravity * dtSec;
      this.jumpHeight += this.verticalVelocity * dtSec;
      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.verticalVelocity = 0;
        this.isGrounded = true;
        this.landingImpact = 1.0; // Trigger kinetic landing impact absorption
        if (window.particleSystem) {
          window.particleSystem.createFootstepDust(this.x, this.y, this.angle);
          window.particleSystem.createSparks(this.x, this.y, '#00f0ff', 7);
        }
        if (window.ui && typeof window.ui.updateDashStatus === 'function') {
          window.ui.updateDashStatus();
        }
      }
    } else if (this.landingImpact > 0) {
      const dtSec = Math.min(0.05, (deltaTime || 16.6) / 1000);
      this.landingImpact = Math.max(0, this.landingImpact - dtSec * 6.5);
    }

    // Aiming towards mouse / touch position or smooth perspective target angle
    if (typeof this.targetAngle === 'number') {
      let diff = this.targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * 0.45;
      this.aimPos = {
        x: this.x + Math.cos(this.angle) * 300,
        y: this.y + Math.sin(this.angle) * 300
      };
    } else if (aimPos) {
      this.aimPos = aimPos;
      this.angle = Math.atan2(aimPos.y - this.y, aimPos.x - this.x);
    }

    // Shield Regeneration
    if (now - this.lastDamageTime >= this.shieldRegenDelay && this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + (deltaTime * 0.018));
      if (window.ui) window.ui.updateVitality();
    }

    // Update Shadow Clones
    if (this.shadowClones.length > 0) {
      for (let i = this.shadowClones.length - 1; i >= 0; i--) {
        const sc = this.shadowClones[i];
        sc.update(gameEngine);
        if (sc.dead) this.shadowClones.splice(i, 1);
      }
    }

    // ==========================================
    // EXECUTE ALL MYTHIC ULTRA SUPERPOWERS & DRONE
    // ==========================================
    if (gameEngine && gameEngine.state === 'PLAYING') {
      this.updateSuperpowers(deltaTime, gameEngine);
    }
  }

  updateSuperpowers(deltaTime, gameEngine) {
    const enemies = gameEngine.enemies || [];
    this.superpowerTimer += deltaTime;

    // 1. DRAGON TITAN: Burning Fire Aura + Homing Fireballs
    if (this.skinId === 'dragon') {
      // Fire Aura: burns nearby enemies in 80px radius
      for (const e of enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < 85) {
          const burnDmg = (deltaTime * 0.045);
          if (e.takeDamage(burnDmg, null)) gameEngine.handleKill(e);
          if (Math.random() < 0.2) {
            particleSystem.createSparks(e.x, e.y, '#ff4500', 1);
          }
        }
      }
      // Homing Dragon Fireball every 1500ms
      this.dragonFireTimer += deltaTime;
      if (this.dragonFireTimer >= 1500 && enemies.length > 0) {
        this.dragonFireTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const ang = Math.atan2(target.y - this.y, target.x - this.x);
          const fProj = new Projectile(this.x, this.y, Math.cos(ang) * 12, Math.sin(ang) * 12, {
            id: 'dragon_fireball',
            nameAr: 'لهب التنين',
            nameEn: 'Dragon Fireball',
            color: '#ff4500',
            glow: 'rgba(255, 69, 0, 0.95)',
            damage: 65,
            speed: 12,
            type: 'rocket',
            radius: 60
          }, false, 65, this);
          fProj.isHoming = true;
          fProj.homingTarget = target;
          gameEngine.playerProjectiles.push(fProj);
          particleSystem.createFloatingText(this.x, this.y - 20, '🔥 DRAGON BREATH!', '#ff4500', 14);
          if (window.audio) audio.playShootRailgun();
        }
      }
    }

    // 2. STORM TITAN ELECTRO: Chain Lightning Tempest (Strikes 3-5 robots every 1000ms)
    if (this.skinId === 'storm_titan') {
      this.stormZapTimer += deltaTime;
      if (this.stormZapTimer >= 1000 && enemies.length > 0) {
        this.stormZapTimer = 0;
        const targets = this.findNearbyEnemies(enemies, 320, 5);
        if (targets.length > 0) {
          targets.forEach(t => {
            particleSystem.createSparks(t.x, t.y, '#38bdf8', 8);
            particleSystem.createDamageNumber(t.x, t.y, 45, true);
            if (t.takeDamage(45, null)) gameEngine.handleKill(t);
          });
          particleSystem.triggerScreenShake(4, 120);
          if (window.audio) audio.playLaserShoot();
        }
      }
    }

    // 3. VOID OVERLORD: Singularity Black Hole (Pulls & crushes every 3000ms)
    if (this.skinId === 'void') {
      this.voidHoleTimer += deltaTime;
      if (this.voidHoleTimer >= 3000 && enemies.length > 0) {
        this.voidHoleTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const vProj = new Projectile(target.x, target.y, 0, 0, {
            id: 'void_black_hole',
            nameAr: 'ثقب الفراغ',
            nameEn: 'Singularity Hole',
            color: '#8b5cf6',
            glow: 'rgba(139, 92, 246, 0.95)',
            damage: 75,
            speed: 0,
            type: 'vortex',
            radius: 120
          }, false, 75, this);
          vProj.life = 160;
          gameEngine.playerProjectiles.push(vProj);
          particleSystem.createFloatingText(target.x, target.y, '🕳️ VOID SINGULARITY!', '#8b5cf6', 15);
          if (window.audio) audio.playVortexPull();
        }
      }
    }

    // 4. STARLIGHT VANGUARD: Starlight Regeneration (+12 HP/s & +12 Shield/s)
    if (this.skinId === 'starlight_guard') {
      const regenAmount = (12 * (deltaTime / 1000));
      if (this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + regenAmount);
      }
      if (this.shield < this.maxShield) {
        this.shield = Math.min(this.maxShield, this.shield + regenAmount);
      }
      if (Math.random() < 0.08) {
        particleSystem.createSparks(this.x + (Math.random() * 40 - 20), this.y + (Math.random() * 40 - 20), '#fbbf24', 1);
      }
      if (window.ui) window.ui.updateVitality();
    }

    // 5. OMEGA BEHEMOTH: Automated Shoulder Missiles every 2000ms
    if (this.skinId === 'behemoth') {
      this.behemothRocketTimer += deltaTime;
      if (this.behemothRocketTimer >= 2000 && enemies.length > 0) {
        this.behemothRocketTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          [-0.3, 0.3].forEach(offset => {
            const ang = Math.atan2(target.y - this.y, target.x - this.x) + offset;
            const rProj = new Projectile(this.x, this.y, Math.cos(ang) * 13, Math.sin(ang) * 13, {
              id: 'behemoth_missile',
              nameAr: 'صاروخ العملاق',
              nameEn: 'Behemoth Missile',
              color: '#eab308',
              glow: 'rgba(234, 179, 8, 0.95)',
              damage: 70,
              speed: 13,
              type: 'rocket',
              radius: 65
            }, false, 70, this);
            rProj.isHoming = true;
            rProj.homingTarget = target;
            gameEngine.playerProjectiles.push(rProj);
          });
          if (window.audio) audio.playShootRocket();
        }
      }
    }

    // 6. QUANTUM TIME EMPEROR: Time Dilation Aura (Slows enemies 40% globally)
    if (this.skinId === 'time_emperor') {
      if (Math.random() < 0.15) {
        particleSystem.createSparks(this.x + (Math.random() * 50 - 25), this.y + (Math.random() * 50 - 25), '#06b6d4', 1);
      }
    }

    // 7. GLACIAL FROST KING: Absolute Zero Chill Aura (Freezes nearby enemies)
    if (this.skinId === 'frostking') {
      for (const e of enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < 110) {
          e.isFrozen = true;
          e.frozenTimer = 1800; // ms
          if (Math.random() < 0.1) {
            particleSystem.createSparks(e.x, e.y, '#67e8f9', 2);
          }
        }
      }
    }

    // 8. PLASMA BLADE BERSERKER: 3 Rotating Orbital Blades (55 dmg/hit)
    if (this.skinId === 'berserker') {
      this.orbitalBladesAngle += 0.08;
      const bladeDist = 48;
      for (let i = 0; i < 3; i++) {
        const bAngle = this.orbitalBladesAngle + (i * Math.PI * 2 / 3);
        const bx = this.x + Math.cos(bAngle) * bladeDist;
        const by = this.y + Math.sin(bAngle) * bladeDist;

        for (const e of enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - bx, e.y - by);
          if (d < 24 + e.radius) {
            particleSystem.createSparks(bx, by, '#ec4899', 4);
            particleSystem.createDamageNumber(e.x, e.y, 55, true);
            if (e.takeDamage(55, null)) gameEngine.handleKill(e);
          }
        }
      }
    }

    // 9. SUPERNOVA SOLAR PRIME: Solar Ray Beam & 2x Scrap
    if (this.skinId === 'supernova') {
      this.supernovaBeamTimer += deltaTime;
      if (this.supernovaBeamTimer >= 2500 && enemies.length > 0) {
        this.supernovaBeamTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const ang = Math.atan2(target.y - this.y, target.x - this.x);
          const sBeam = new Projectile(this.x, this.y, Math.cos(ang) * 28, Math.sin(ang) * 28, {
            id: 'supernova_beam',
            nameAr: 'الشعاع الشمسي',
            nameEn: 'Supernova Solar Beam',
            color: '#f97316',
            glow: 'rgba(249, 115, 22, 0.95)',
            damage: 130,
            speed: 28,
            type: 'rail'
          }, false, 130, this);
          gameEngine.playerProjectiles.push(sBeam);
          particleSystem.createFloatingText(this.x, this.y - 25, '☀️ SOLAR RAY!', '#f97316', 15);
          if (window.audio) audio.playShootRailgun();
        }
      }
    }

    // 10. ORBITING SUPPORT DRONE (Ego Companion Bot)
    this.droneAngle += (deltaTime * 0.0035);
    this.droneZapTimer += deltaTime;
    const droneX = this.x + Math.cos(this.droneAngle) * 44;
    const droneY = this.y + Math.sin(this.droneAngle) * 44;

    // Vacuum pickups within 190px towards player
    if (gameEngine.pickups) {
      for (const p of gameEngine.pickups) {
        const pd = Math.hypot(p.x - this.x, p.y - this.y);
        if (pd < 190 && pd > 8) {
          p.x += ((this.x - p.x) / pd) * 4.8;
          p.y += ((this.y - p.y) / pd) * 4.8;
        }
      }
    }

    // Drone auto-zaps nearest enemy every 1100ms
    if (this.droneZapTimer >= 1100 && enemies.length > 0) {
      this.droneZapTimer = 0;
      const target = this.findNearestEnemy(enemies);
      if (target && Math.hypot(target.x - droneX, target.y - droneY) < 260) {
        particleSystem.createLightningArc(droneX, droneY, target.x, target.y, '#00f0ff');
        particleSystem.createDamageNumber(target.x, target.y, 32, false);
        if (target.takeDamage(32, null)) gameEngine.handleKill(target);
      }
    }

    // 11. NAGI SEISHIRO: Electric Black Hole Volley Trap
    if (this.skinId === 'nagi_seishiro') {
      this.nagiVolleyTimer += deltaTime;
      if (this.nagiVolleyTimer >= 3500 && enemies.length > 0) {
        this.nagiVolleyTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const ang = Math.atan2(target.y - this.y, target.x - this.x);
          const vProj = new Projectile(this.x, this.y, Math.cos(ang) * 13, Math.sin(ang) * 13, {
            id: 'nagi_volley',
            nameAr: 'تسديدة الفراغ الكهربائي',
            nameEn: 'Black Hole Volley',
            color: '#00f0ff',
            glow: 'rgba(0, 240, 255, 0.95)',
            damage: 105,
            speed: 13,
            radius: 85,
            type: 'ego_cannon'
          }, false, 105, this);
          gameEngine.playerProjectiles.push(vProj);
          particleSystem.createFloatingText(this.x, this.y - 25, '⚡ BLACK HOLE TRAP!', '#00f0ff', 16);
          if (window.audio) audio.playShootRailgun();
        }
      }
    }

    // 12. ISAGI YOICHI: Direct Spatial Shot (Piercing 100% Crit Beam)
    if (this.skinId === 'isagi_yoichi') {
      this.isagiDirectShotTimer += deltaTime;
      if (this.isagiDirectShotTimer >= 3000 && enemies.length > 0) {
        this.isagiDirectShotTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const ang = Math.atan2(target.y - this.y, target.x - this.x);
          const dirBeam = new Projectile(this.x, this.y, Math.cos(ang) * 28, Math.sin(ang) * 28, {
            id: 'isagi_direct',
            nameAr: 'الضربة المباشرة',
            nameEn: 'Direct Spatial Shot',
            color: '#00ff88',
            glow: 'rgba(0, 255, 136, 0.95)',
            damage: 140,
            speed: 28,
            type: 'rail'
          }, false, 140, this);
          gameEngine.playerProjectiles.push(dirBeam);
          particleSystem.createFloatingText(this.x, this.y - 25, '🧩 DIRECT SHOT!', '#00ff88', 16);
          if (window.audio) audio.playShootRailgun();
        }
      }
    }

    // 14. Isagi Ego Awakening #15 (Spatial Puzzle Nova)
    if (this.skinId === 'isagi_puzzle') {
      this.isagiPuzzleTimer = (this.isagiPuzzleTimer || 0) + deltaTime;
      if (this.isagiPuzzleTimer >= 2800 && enemies.length > 0) {
        this.isagiPuzzleTimer = 0;
        const targets = this.findNearbyEnemies(enemies, 380, 5);
        for (const t of targets) {
          const ang = Math.atan2(t.y - this.y, t.x - this.x);
          const pzProj = new Projectile(this.x, this.y, Math.cos(ang) * 14, Math.sin(ang) * 14, {
            id: 'puzzle_shard',
            nameAr: 'شظية الأحجية الزرقاء',
            nameEn: 'Ego Puzzle Shard',
            color: '#00f0ff',
            glow: 'rgba(0, 240, 255, 0.95)',
            damage: 95,
            type: 'rail'
          }, false, 95);
          gameEngine.playerProjectiles.push(pzProj);
        }
        particleSystem.createExplosion(this.x, this.y, '#00f0ff', 45, 8);
        particleSystem.createFloatingText(this.x, this.y - 30, '🧩 PUZZLE NOVA #15! 🔥', '#00f0ff', 18);
        if (window.audio) audio.playEgoCannon();
      }
    }

    // 15. Meguru Bachira (Monster Claws & Phantom Dribble)
    if (this.skinId === 'bachira_monster') {
      this.bachiraClawTimer = (this.bachiraClawTimer || 0) + deltaTime;
      if (this.bachiraClawTimer >= 2400 && enemies.length > 0) {
        this.bachiraClawTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const baseAng = Math.atan2(target.y - this.y, target.x - this.x);
          [-0.25, 0, 0.25].forEach(offset => {
            const clawAng = baseAng + offset;
            const claw = new Projectile(this.x, this.y, Math.cos(clawAng) * 18, Math.sin(clawAng) * 18, {
              id: 'monster_claw',
              nameAr: 'مخلب الوحش الذهبي',
              nameEn: 'Golden Monster Claw',
              color: '#eab308',
              glow: 'rgba(234, 179, 8, 0.98)',
              damage: 110,
              type: 'rail'
            }, false, 110);
            gameEngine.playerProjectiles.push(claw);
          });
          particleSystem.createExplosion(this.x, this.y, '#eab308', 35, 7);
          particleSystem.createFloatingText(this.x, this.y - 30, '😈 MONSTER CLAWS! ⚡', '#eab308', 18);
          if (window.audio) audio.playTeslaArc();
        }
      }
    }

    // 16. Itoshi Rin (Water Dragon Curved Tri-Shot)
    if (this.skinId === 'rin_itoshi') {
      this.rinDragonTimer = (this.rinDragonTimer || 0) + deltaTime;
      if (this.rinDragonTimer >= 2500 && enemies.length > 0) {
        this.rinDragonTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const baseAng = Math.atan2(target.y - this.y, target.x - this.x);
          [-0.3, 0, 0.3].forEach(offset => {
            const rAng = baseAng + offset;
            const rProj = new Projectile(this.x, this.y, Math.cos(rAng) * 16, Math.sin(rAng) * 16, {
              id: 'rin_dragon',
              nameAr: 'تنين الإبادة المائي',
              nameEn: 'Water Dragon Blast',
              color: '#00e5a3',
              glow: 'rgba(0, 229, 163, 0.98)',
              damage: 120,
              type: 'plasma'
            }, false, 120);
            gameEngine.playerProjectiles.push(rProj);
          });
          particleSystem.createExplosion(this.x, this.y, '#00e5a3', 40, 8);
          particleSystem.createFloatingText(this.x, this.y - 30, '🎯 DRAGON SHOT #10! 🌊', '#00e5a3', 18);
          if (window.audio) audio.playPlasma();
        }
      }
    }

    // 17. Barou King (Crimson Lion Beam)
    if (this.skinId === 'barou_king') {
      this.barouLionTimer = (this.barouLionTimer || 0) + deltaTime;
      if (this.barouLionTimer >= 2800 && enemies.length > 0) {
        this.barouLionTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const bAng = Math.atan2(target.y - this.y, target.x - this.x);
          const bProj = new Projectile(this.x, this.y, Math.cos(bAng) * 19, Math.sin(bAng) * 19, {
            id: 'king_lion',
            nameAr: 'قذيفة الأسد القرمزي',
            nameEn: 'Crimson Lion Cannon',
            color: '#ff1744',
            glow: 'rgba(255, 23, 68, 0.98)',
            damage: 140,
            type: 'rail'
          }, false, 140);
          gameEngine.playerProjectiles.push(bProj);
          particleSystem.createExplosion(this.x, this.y, '#ff1744', 45, 9);
          particleSystem.createFloatingText(this.x, this.y - 30, '👑 KING OF THE PITCH! 🔥', '#ff1744', 18);
          if (window.audio) audio.playHeavyShot();
        }
      }
    }

    // 18. Chigiri Panther (Mach Sonic Wind Blade)
    if (this.skinId === 'chigiri_panther') {
      this.chigiriWindTimer = (this.chigiriWindTimer || 0) + deltaTime;
      if (this.chigiriWindTimer >= 2200 && enemies.length > 0) {
        this.chigiriWindTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const wAng = Math.atan2(target.y - this.y, target.x - this.x);
          [-0.2, 0.2].forEach(offset => {
            const wind = new Projectile(this.x, this.y, Math.cos(wAng + offset) * 22, Math.sin(wAng + offset) * 22, {
              id: 'panther_wind',
              nameAr: 'شفرة الفهد القاطعة',
              nameEn: 'Panther Sonic Blade',
              color: '#f43f5e',
              glow: 'rgba(244, 63, 94, 0.98)',
              damage: 100,
              type: 'laser'
            }, false, 100);
            gameEngine.playerProjectiles.push(wind);
          });
          particleSystem.createExplosion(this.x, this.y, '#f43f5e', 30, 6);
          particleSystem.createFloatingText(this.x, this.y - 30, '🐆 RED PANTHER BLADE! 💨', '#f43f5e', 18);
          if (window.audio) audio.playLaser();
        }
      }
    }

    // 19. Shidou Ryusei (Dragon Drive: Blazing Aerial Volley)
    if (this.skinId === 'shidou_dragon') {
      this.shidouDragonTimer = (this.shidouDragonTimer || 0) + deltaTime;
      if (this.shidouDragonTimer >= 2400 && enemies.length > 0) {
        this.shidouDragonTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const sAng = Math.atan2(target.y - this.y, target.x - this.x);
          [-0.22, 0.22].forEach(offset => {
            const dProj = new Projectile(this.x, this.y, Math.cos(sAng + offset) * 17, Math.sin(sAng + offset) * 17, {
              id: 'dragon_drive',
              nameAr: 'قذيفة التنين الناري',
              nameEn: 'Dragon Drive Fire Volley',
              color: '#d946ef',
              glow: 'rgba(217, 70, 239, 0.98)',
              damage: 150,
              type: 'plasma'
            }, false, 150);
            gameEngine.playerProjectiles.push(dProj);
          });
          particleSystem.createExplosion(this.x, this.y, '#d946ef', 45, 9);
          particleSystem.triggerScreenShake(7, 180);
          particleSystem.createFloatingText(this.x, this.y - 32, '🐉 DRAGON DRIVE: BLAZING VOLLEY! 🔥', '#d946ef', 18);
          if (window.audio) audio.playExplosion(1.2);
        }
      }
    }

    // 20. Itoshi Sae (Calculated Piercing Laser & Tactical Trajectory)
    if (this.skinId === 'sae_itoshi') {
      this.saeLaserTimer = (this.saeLaserTimer || 0) + deltaTime;
      if (this.saeLaserTimer >= 2100 && enemies.length > 0) {
        this.saeLaserTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const saeAng = Math.atan2(target.y - this.y, target.x - this.x);
          const saeLaser = new Projectile(this.x, this.y, Math.cos(saeAng) * 26, Math.sin(saeAng) * 26, {
            id: 'sae_calculated_laser',
            nameAr: 'ليزر الحسابات التكتيكية الخارق',
            nameEn: 'Calculated Piercing Laser',
            color: '#ef4444',
            glow: 'rgba(239, 68, 68, 0.98)',
            damage: 160,
            type: 'rail'
          }, false, 160);
          gameEngine.playerProjectiles.push(saeLaser);
          particleSystem.createExplosion(this.x, this.y, '#ef4444', 35, 7);
          particleSystem.createFloatingText(this.x, this.y - 32, '📐 [CALCULATED 100% CRIT] 🎯', '#ef4444', 18);
          if (window.audio) audio.playLaser();
        }
      }
    }

    // Shidou Ryusei: Blazing Penalty Area Zone Pulse
    if (this.skinId === 'shidou_dragon' && enemies.length > 0) {
      this.shidouZoneTimer = (this.shidouZoneTimer || 0) + deltaTime;
      if (this.shidouZoneTimer >= 650) {
        this.shidouZoneTimer = 0;
        enemies.forEach(e => {
          if (!e.dead && Math.hypot(e.x - this.x, e.y - this.y) < 260) {
            particleSystem.createDamageNumber(e.x, e.y, 30, true);
            particleSystem.createSparks(e.x, e.y, '#ff007f', 3);
            if (e.takeDamage(30, null)) gameEngine.handleKill(e);
          }
        });
      }
    }

    // Itoshi Sae: Tactical Calculation Slowdown Field (إبطاء حركة الأعداء بنسبة 32% داخل نطاق 320px)
    if (this.skinId === 'sae_itoshi' && enemies.length > 0) {
      enemies.forEach(e => {
        if (!e.dead) {
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < 320) {
            if (!e._origSpeed) e._origSpeed = e.speed;
            e.speed = e._origSpeed * 0.68; // 32% slower
            if (Math.random() < 0.08) {
              particleSystem.createSparks(e.x, e.y, '#ef4444', 1);
            }
          } else if (e._origSpeed) {
            e.speed = e._origSpeed;
          }
        }
      });
    }

    // 21. Michael Kaiser (Kaiser Impact & Supersonic Blue Rose Laser)
    if (this.skinId === 'kaiser_michael') {
      this.kaiserImpactTimer = (this.kaiserImpactTimer || 0) + deltaTime;
      if (this.kaiserImpactTimer >= 2400 && enemies.length > 0) {
        this.kaiserImpactTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const kAng = Math.atan2(target.y - this.y, target.x - this.x);
          const kLaser = new Projectile(this.x, this.y, Math.cos(kAng) * 32, Math.sin(kAng) * 32, {
            id: 'kaiser_impact_beam',
            nameAr: 'ضربة كايزر إمباكت الخارقة',
            nameEn: 'Supersonic Kaiser Impact',
            color: '#3b82f6',
            glow: 'rgba(59, 130, 246, 0.98)',
            damage: 175,
            type: 'rail'
          }, false, 175, this);
          gameEngine.playerProjectiles.push(kLaser);
          particleSystem.createExplosion(this.x, this.y, '#3b82f6', 42, 9);
          particleSystem.createExplosion(this.x + Math.cos(kAng) * 35, this.y + Math.sin(kAng) * 35, '#f43f5e', 24, 6);
          particleSystem.triggerScreenShake(8, 200);
          particleSystem.createFloatingText(this.x, this.y - 32, '🌹 KAISER IMPACT! [SUPERSONIC] ⚡', '#3b82f6', 18);
          if (window.audio) audio.playRailgun();
        }
      }
    }

    // 22. Reo Mikage (Chameleon 99% Tri-Copy & Kinetic Shield Regeneration)
    if (this.skinId === 'reo_mikage') {
      // Periodic Shield Auto-Regeneration (+4 Shield every 1.4s)
      this.reoShieldTimer = (this.reoShieldTimer || 0) + deltaTime;
      if (this.reoShieldTimer >= 1400) {
        this.reoShieldTimer = 0;
        if (this.shield < this.maxShield) {
          this.shield = Math.min(this.maxShield, this.shield + 4);
          if (Math.random() < 0.4) particleSystem.createSparks(this.x, this.y, '#a855f7', 2);
        }
      }

      this.reoCopyTimer = (this.reoCopyTimer || 0) + deltaTime;
      if (this.reoCopyTimer >= 2600 && enemies.length > 0) {
        this.reoCopyTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const baseAng = Math.atan2(target.y - this.y, target.x - this.x);
          // 1. Tesla Orb
          gameEngine.playerProjectiles.push(new Projectile(this.x, this.y, Math.cos(baseAng - 0.22) * 18, Math.sin(baseAng - 0.22) * 18, {
            id: 'reo_tesla_copy',
            nameAr: 'صاعقة الحرباء المنسوخة',
            nameEn: 'Chameleon Copied Tesla',
            color: '#00f0ff',
            glow: 'rgba(0, 240, 255, 0.98)',
            damage: 115,
            type: 'tesla'
          }, false, 115, this));
          // 2. Cryo Ray Bolt
          gameEngine.playerProjectiles.push(new Projectile(this.x, this.y, Math.cos(baseAng) * 20, Math.sin(baseAng) * 20, {
            id: 'reo_cryo_copy',
            nameAr: 'تجميد الحرباء المنسوخ',
            nameEn: 'Chameleon Copied Cryo',
            color: '#c084fc',
            glow: 'rgba(192, 132, 252, 0.98)',
            damage: 105,
            type: 'cryo'
          }, false, 105, this));
          // 3. Explosive Plasma Missile
          gameEngine.playerProjectiles.push(new Projectile(this.x, this.y, Math.cos(baseAng + 0.22) * 17, Math.sin(baseAng + 0.22) * 17, {
            id: 'reo_plasma_copy',
            nameAr: 'بلازما الحرباء المنسوخة',
            nameEn: 'Chameleon Copied Plasma',
            color: '#a855f7',
            glow: 'rgba(168, 85, 247, 0.98)',
            damage: 125,
            type: 'plasma'
          }, false, 125, this));

          particleSystem.createExplosion(this.x, this.y, '#a855f7', 38, 8);
          particleSystem.createFloatingText(this.x, this.y - 32, '🦎 99% CHAMELEON TRI-COPY! 🔮', '#a855f7', 18);
          if (window.audio) audio.playTeslaArc();
        }
      }
    }

    // 23. Rensuke Kunigami (Wildcard Mid-Range Knuckle Destroyer)
    if (this.skinId === 'kunigami_wildcard') {
      this.kunigamiKnuckleTimer = (this.kunigamiKnuckleTimer || 0) + deltaTime;
      if (this.kunigamiKnuckleTimer >= 2800 && enemies.length > 0) {
        this.kunigamiKnuckleTimer = 0;
        const target = this.findNearestEnemy(enemies);
        if (target) {
          const kAng = Math.atan2(target.y - this.y, target.x - this.x);
          const kProj = new Projectile(this.x, this.y, Math.cos(kAng) * 18, Math.sin(kAng) * 18, {
            id: 'wildcard_knuckle_shot',
            nameAr: 'تسديدة المفصل الزلزالية الخارقة',
            nameEn: 'Wildcard Knuckle Destroyer',
            color: '#f97316',
            glow: 'rgba(249, 115, 22, 0.98)',
            damage: 170,
            radius: 80,
            type: 'rocket'
          }, false, 170, this);
          gameEngine.playerProjectiles.push(kProj);

          // Seismic shockwave pulse knocking back and shredding armor of nearby enemies
          enemies.forEach(e => {
            if (!e.dead) {
              const dist = Math.hypot(e.x - this.x, e.y - this.y);
              if (dist < 200) {
                const pushAng = Math.atan2(e.y - this.y, e.x - this.x);
                e.x += Math.cos(pushAng) * 25;
                e.y += Math.sin(pushAng) * 25;
                particleSystem.createDamageNumber(e.x, e.y, 50, true);
                if (e.takeDamage(50, null)) gameEngine.handleKill(e);
              }
            }
          });

          particleSystem.createExplosion(this.x, this.y, '#f97316', 50, 10);
          particleSystem.triggerScreenShake(9, 240);
          particleSystem.createFloatingText(this.x, this.y - 35, '💥 KNUCKLE DESTROYER! [SEISMIC] 🔥', '#f97316', 19);
          if (window.audio) audio.playNukeLaunch();
        }
      }
    }

    // 24. Oliver Aiku (Total Snake Zone & Emerald Venom Fangs)
    if (this.skinId === 'aiku_oliver') {
      this.aikuFangTimer = (this.aikuFangTimer || 0) + deltaTime;
      if (this.aikuFangTimer >= 2500 && enemies.length > 0) {
        this.aikuFangTimer = 0;
        const targets = this.findNearbyEnemies(enemies, 380, 3);
        const shootTargets = targets.length > 0 ? targets : [this.findNearestEnemy(enemies)].filter(Boolean);
        shootTargets.forEach(tgt => {
          const fAng = Math.atan2(tgt.y - this.y, tgt.x - this.x);
          const fang = new Projectile(this.x, this.y, Math.cos(fAng) * 19, Math.sin(fAng) * 19, {
            id: 'emerald_snake_fang',
            nameAr: 'ناب الثعبان الزمردي السام',
            nameEn: 'Emerald Snake Venom Fang',
            color: '#10b981',
            glow: 'rgba(16, 185, 129, 0.98)',
            damage: 130,
            type: 'homing'
          }, false, 130, this);
          gameEngine.playerProjectiles.push(fang);
        });

        particleSystem.createExplosion(this.x, this.y, '#10b981', 35, 7);
        particleSystem.createFloatingText(this.x, this.y - 32, '🐍 EMERALD SNAKE FANGS! 🌿', '#10b981', 18);
        if (window.audio) audio.playLaser();
      }

      // Iron Fortress Territory slow & deflection field (220px)
      if (enemies.length > 0) {
        enemies.forEach(e => {
          if (!e.dead) {
            const d = Math.hypot(e.x - this.x, e.y - this.y);
            if (d < 220) {
              if (!e._aikuOrigSpeed) e._aikuOrigSpeed = e.speed;
              e.speed = e._aikuOrigSpeed * 0.78; // 22% slow
            } else if (e._aikuOrigSpeed) {
              e.speed = e._aikuOrigSpeed;
              delete e._aikuOrigSpeed;
            }
          }
        });
      }
    }
  }

  findNearestEnemy(enemies) {
    let nearest = null;
    let minDist = Infinity;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d < minDist) {
        minDist = d;
        nearest = e;
      }
    }
    return nearest;
  }

  findNearbyEnemies(enemies, maxDist, maxCount) {
    const list = [];
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d <= maxDist) {
        list.push({ enemy: e, dist: d });
      }
    }
    list.sort((a, b) => a.dist - b.dist);
    return list.slice(0, maxCount).map(item => item.enemy);
  }

  draw(ctx) {
    if (this.dead) return;

    // Draw active Shadow Clones
    this.shadowClones.forEach(sc => sc.draw(ctx));

    // 1. Realistic Floor Soft Shadow
    this.drawFloorShadow(ctx);

    // 2. Tactical Laser Aim Guide
    this.drawTacticalLaser(ctx);

    // 3. Superpower Visual Auras & Effects (Behind player)
    this.drawSuperpowerAura(ctx);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Invincible Dash Halo / Void Phase Shift
    if (this.isInvincible) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.fillStyle = (this.skinId === 'void') ? 'rgba(139, 92, 246, 0.4)' : 'rgba(0, 240, 255, 0.25)';
      ctx.strokeStyle = this.skin.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fill();
    }

    // Shield Bubble (if shield > 0)
    if (this.shield > 0 || this.buffs.shield > performance.now()) {
      const shieldRatio = this.shield / this.maxShield;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = (this.skinId === 'starlight_guard') ? `rgba(251, 191, 36, ${0.4 + shieldRatio * 0.6})` : `rgba(0, 240, 255, ${0.3 + shieldRatio * 0.5})`;
      ctx.lineWidth = (this.skinId === 'starlight_guard') ? 3 : 2;
      ctx.shadowColor = (this.skinId === 'starlight_guard') ? '#fbbf24' : '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.stroke();
    }

    // Rotate player chassis & weapon towards aim angle
    ctx.rotate(this.angle);

    // Smooth Stance Visual Transform in 2D (avoids sudden snapping or distorted flash blobs)
    const targetScaleX = this.stance === 'prone' ? 1.14 : (this.stance === 'crouch' ? 0.88 : 1.0);
    const targetScaleY = this.stance === 'prone' ? 0.78 : (this.stance === 'crouch' ? 0.88 : 1.0);
    if (typeof this._visualStanceScaleX !== 'number') this._visualStanceScaleX = targetScaleX;
    if (typeof this._visualStanceScaleY !== 'number') this._visualStanceScaleY = targetScaleY;
    this._visualStanceScaleX += (targetScaleX - this._visualStanceScaleX) * 0.22;
    this._visualStanceScaleY += (targetScaleY - this._visualStanceScaleY) * 0.22;
    ctx.scale(this._visualStanceScaleX, this._visualStanceScaleY);

    // Render Character Legs & Boots
    this.drawLegs(ctx);

    // Render Specific Tactical & Mythic Skin Visuals
    this.drawSkinChassis(ctx);

    // Non-destructive Hit Flash Overlay (keeps realistic character visible on impact)
    if (this.hitFlash > 0) {
      const flashAlpha = Math.min(0.55, this.hitFlash * 0.11);
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.strokeStyle = `rgba(255, 68, 102, ${Math.min(0.9, flashAlpha * 1.6)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // 4. Foreground Superpower Visuals (e.g. Orbital Blades)
    this.drawSuperpowerForeground(ctx);
  }

  /* --- Ground Shadow --- */
  drawFloorShadow(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y + 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius * 1.2, this.radius * 0.75, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();
    ctx.restore();
  }

  /* --- Tactical Laser Aim Guide (Originates directly from the weapon's mounted scope) --- */
  drawTacticalLaser(ctx) {
    if (!this.aimPos) return;
    if (typeof saveManager !== 'undefined' && saveManager.data.gameplaySettings && saveManager.data.gameplaySettings.laserSight === false) {
      return;
    }

    ctx.save();
    // Scope origin located directly on the weapon rail
    const scopePos = this.getGunScopePosition();
    const scopeX = scopePos.x;
    const scopeY = scopePos.y;

    ctx.beginPath();
    ctx.moveTo(scopeX, scopeY);
    ctx.lineTo(this.aimPos.x, this.aimPos.y);
    ctx.strokeStyle = this.skin.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.35;
    ctx.shadowColor = this.skin.color;
    ctx.shadowBlur = 4;
    ctx.stroke();

    // Small glowing scope lens indicator at the optical origin
    ctx.beginPath();
    ctx.arc(scopeX, scopeY, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.skin.color;
    ctx.shadowColor = this.skin.color;
    ctx.shadowBlur = 6;
    ctx.fill();

    // Itoshi Sae: Long-Range Extended Trajectory Laser Sight with Tactical Angles
    if (this.skinId === 'sae_itoshi') {
      const farDist = 800;
      const farX = scopeX + Math.cos(this.angle) * farDist;
      const farY = scopeY + Math.sin(this.angle) * farDist;
      ctx.beginPath();
      ctx.moveTo(scopeX, scopeY);
      ctx.lineTo(farX, farY);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.65;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      const deg = ((this.angle * 180 / Math.PI) % 360).toFixed(1);
      ctx.fillText(`📐 ${deg}° [CRIT 100%]`, this.aimPos.x + 12, this.aimPos.y - 10);
    }

    ctx.beginPath();
    ctx.arc(this.aimPos.x, this.aimPos.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = this.skin.color;
    ctx.globalAlpha = 0.85;
    ctx.shadowBlur = 8;
    ctx.fill();

    ctx.restore();
  }

  /* --- Animated Walking Legs & Realistic Combat Boots --- */
  drawLegs(ctx) {
    const r = this.radius;
    const targetStride = !this.isGrounded ? 4.5 : (this.isMoving ? Math.sin(this.stepPhase) * 6.5 : 0);
    if (typeof this._smoothStride !== 'number') this._smoothStride = targetStride;
    this._smoothStride += (targetStride - this._smoothStride) * 0.35;
    const stride = this._smoothStride;

    // Left Armored Combat Boot
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.65 + stride, -r * 0.72, 11, 6.5, 2.5);
    } else {
      ctx.rect(-r * 0.65 + stride, -r * 0.72, 11, 6.5);
    }
    ctx.fill();
    ctx.stroke();

    // Tread & Toe Cap Accent
    ctx.fillStyle = this.skin.color;
    ctx.fillRect(-r * 0.65 + stride + 7, -r * 0.72 + 1, 3, 4.5);
    ctx.restore();

    // Right Armored Combat Boot
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.65 - stride, r * 0.38, 11, 6.5, 2.5);
    } else {
      ctx.rect(-r * 0.65 - stride, r * 0.38, 11, 6.5);
    }
    ctx.fill();
    ctx.stroke();

    // Tread & Toe Cap Accent
    ctx.fillStyle = this.skin.color;
    ctx.fillRect(-r * 0.65 - stride + 7, r * 0.38 + 1, 3, 4.5);
    ctx.restore();
  }

  /* --- Superpower Aura (Background) --- */
  drawSuperpowerAura(ctx) {
    const now = performance.now();
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.skinId === 'dragon') {
      // Fiery Dragon Aura
      const pulse = Math.sin(now * 0.008) * 6;
      ctx.beginPath();
      ctx.arc(0, 0, 42 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 69, 0, 0.15)';
      ctx.strokeStyle = 'rgba(255, 100, 0, 0.6)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff4500';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'storm_titan') {
      // Storm Lightning Halo
      const pulse = Math.sin(now * 0.01) * 4;
      ctx.beginPath();
      ctx.arc(0, 0, 36 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'void') {
      // Dark Matter Singularity Ring
      const pulse = Math.sin(now * 0.006) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.18)';
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#8b5cf6';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'starlight_guard') {
      // Starlight Radiant Halo
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.15)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'frostking') {
      // Glacial Ice Ring
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.12)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#67e8f9';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'supernova') {
      // Solar Corona Flare
      const pulse = Math.sin(now * 0.007) * 8;
      ctx.beginPath();
      ctx.arc(0, 0, 45 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.18)';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 20;
      ctx.stroke();
      ctx.fill();
    } else if (this.skinId === 'nagi_seishiro') {
      // Nagi Electric Cyan Lightning Halo & Soccer Energy Ring
      const pulse = Math.sin(now * 0.012) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, 40 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.16)';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.fill();

      // Electric spark arcs
      if (Math.random() < 0.6) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        const ang = Math.random() * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 25, Math.sin(ang) * 25);
        ctx.lineTo(Math.cos(ang) * 48, Math.sin(ang) * 48);
        ctx.stroke();
      }
    } else if (this.skinId === 'isagi_yoichi') {
      // Isagi Holographic Puzzle Piece Halo & Spatial Grid
      const pulse = Math.sin(now * 0.009) * 4;
      ctx.beginPath();
      ctx.arc(0, 0, 42 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 136, 0.14)';
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.fill();

      // Floating puzzle fragments
      for (let i = 0; i < 4; i++) {
        const pAng = (now * 0.003) + (i * Math.PI / 2);
        const px = Math.cos(pAng) * 46;
        const py = Math.sin(pAng) * 46;
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(px - 3, py - 3, 6, 6);
      }
    } else if (this.skinId === 'isagi_puzzle') {
      // Isagi #15 Blue Puzzle Flame Aura & Glowing Eyes
      const pulse = Math.sin(now * 0.012) * 6;
      ctx.beginPath();
      ctx.arc(0, 0, 44 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 212, 255, 0.18)';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.fill();

      // Blazing cyan flames and floating puzzle bits
      for (let i = 0; i < 6; i++) {
        const pAng = (now * 0.004) + (i * Math.PI / 3);
        const px = Math.cos(pAng) * (48 + Math.sin(now * 0.01 + i) * 8);
        const py = Math.sin(pAng) * (48 + Math.sin(now * 0.01 + i) * 8);
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.fillRect(px - 3.5, py - 3.5, 7, 7);
      }

      // #15 Jersey emblem
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#15', 0, 3);
    } else if (this.skinId === 'bachira_monster') {
      // Meguru Bachira Monster Aura with Yellow Under-Hair, Wild Smile & Spiral Golden Eyes
      const pulse = Math.sin(now * 0.015) * 6;
      ctx.beginPath();
      ctx.arc(0, 0, 43 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.16)';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.fill();

      // Slashing Golden Monster Claws / Energy Arcs around character
      for (let i = 0; i < 3; i++) {
        const cAng = (now * 0.005) + (i * Math.PI * 2 / 3);
        const cx1 = Math.cos(cAng) * 32;
        const cy1 = Math.sin(cAng) * 32;
        const cx2 = Math.cos(cAng + 0.4) * 48;
        const cy2 = Math.sin(cAng + 0.4) * 48;
        ctx.strokeStyle = i % 2 === 0 ? '#eab308' : '#a855f7';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#eab308';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(cx1, cy1);
        ctx.quadraticCurveTo(Math.cos(cAng + 0.2) * 55, Math.sin(cAng + 0.2) * 55, cx2, cy2);
        ctx.stroke();
      }

      // #8 Jersey emblem
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#8', 0, 3);
    } else if (this.skinId === 'rin_itoshi') {
      // Rin Teal Water Dragon Aura & #10 Jersey
      const pulse = Math.sin(now * 0.012) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, 42 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 229, 163, 0.16)';
      ctx.strokeStyle = '#00e5a3';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00e5a3';
      ctx.shadowBlur = 20;
      ctx.stroke();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#10', 0, 3);
    } else if (this.skinId === 'barou_king') {
      // Barou King Crimson Beast Aura & #13 Jersey
      const pulse = Math.sin(now * 0.015) * 6;
      ctx.beginPath();
      ctx.arc(0, 0, 44 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 23, 68, 0.18)';
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ff1744';
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#13', 0, 3);
    } else if (this.skinId === 'chigiri_panther') {
      // Chigiri Red Panther Speed Aura & #4 Jersey
      const pulse = Math.sin(now * 0.016) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, 42 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 20;
      ctx.stroke();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#4', 0, 3);
    } else if (this.skinId === 'shidou_dragon') {
      // Shidou Ryusei: Apex Dragon Aura with Blazing Flames & Slit Eyes
      const pulse = Math.sin(now * 0.018) * 7;
      ctx.beginPath();
      ctx.arc(0, 0, 45 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(217, 70, 239, 0.22)';
      ctx.strokeStyle = '#d946ef';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#d946ef';
      ctx.shadowBlur = 25;
      ctx.stroke();
      ctx.fill();

      // Blazing Dragon Crest Flames rising from head
      [-1, 1].forEach(side => {
        const hTime = now * 0.008;
        const hOffset = Math.sin(hTime + side) * 3;
        ctx.beginPath();
        ctx.moveTo(side * 8, -12);
        ctx.bezierCurveTo(side * 14, -24 + hOffset, side * 22, -34 + hOffset * 1.5, side * 18 + hOffset, -44);
        ctx.strokeStyle = '#9333ea'; // Deep vibrant violet
        ctx.lineWidth = 3.6;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 20;
        ctx.stroke();

        // Inner electric violet core of the horn flame
        ctx.beginPath();
        ctx.moveTo(side * 8, -12);
        ctx.bezierCurveTo(side * 12, -22 + hOffset, side * 18, -30 + hOffset, side * 16, -40);
        ctx.strokeStyle = '#e9d5ff'; // Bright neon violet/white electric core
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });

      // Swirling Dragon Fire Arcs
      for (let i = 0; i < 3; i++) {
        const dAng = (now * 0.006) + (i * Math.PI * 2 / 3);
        const dx = Math.cos(dAng) * (34 + pulse * 0.5);
        const dy = Math.sin(dAng) * (34 + pulse * 0.5);
        ctx.beginPath();
        ctx.arc(dx, dy, 5 + Math.sin(now * 0.01 + i) * 2, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#d946ef' : '#a855f7';
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 12;
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#111', 0, 3);

      // Dragon Penalty Area Territory Circle (260px Radius Boundary)
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([14, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(217, 70, 239, 0.03)';
      ctx.fill();

      // Dragon Area Boundary Runes & Directional Spikes
      for (let r = 0; r < 6; r++) {
        const rAng = (now * 0.002) + (r * Math.PI * 2 / 6);
        ctx.beginPath();
        ctx.arc(Math.cos(rAng) * 260, Math.sin(rAng) * 260, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff007f';
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 10;
        ctx.fill();
      }
      ctx.restore();
    } else if (this.skinId === 'sae_itoshi') {
      // Itoshi Sae: Tactical Calculation Concentric Rings & Holographic Trajectory HUD
      const pulse = Math.sin(now * 0.012) * 4;
      const rot = now * 0.002;

      // Tactical Slowdown Field Outer Perimeter (320px Radius)
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 320, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([18, 12]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.02)';
      ctx.fill();

      // Slowdown Coordinate nodes
      for (let s = 0; s < 4; s++) {
        const sAng = -rot + (s * Math.PI / 2);
        ctx.beginPath();
        ctx.arc(Math.cos(sAng) * 320, Math.sin(sAng) * 320, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#eab308';
        ctx.fill();
      }
      ctx.restore();
      
      // Outer Geometric Calibration Ring
      ctx.beginPath();
      ctx.arc(0, 0, 44 + pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 20;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner Golden Data Circle
      ctx.beginPath();
      ctx.arc(0, 0, 30 + pulse * 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Tactical Angle Coordinate Crosshairs
      [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(ang => {
        const cAng = ang + rot;
        const tx1 = Math.cos(cAng) * 36;
        const ty1 = Math.sin(cAng) * 36;
        const tx2 = Math.cos(cAng) * 48;
        const ty2 = Math.sin(cAng) * 48;
        ctx.beginPath();
        ctx.moveTo(tx1, ty1);
        ctx.lineTo(tx2, ty2);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Forward Laser Trajectory Sight Guide
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(80, 0);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#10', 0, 3);
    } else if (this.skinId === 'kaiser_michael') {
      // Michael Kaiser: Royal Blue Rose Aura & Imperial Thorns
      const pulse = Math.sin(now * 0.014) * 6;
      const rot = now * 0.003;
      ctx.beginPath();
      ctx.arc(0, 0, 44 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59, 130, 246, 0.18)';
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.fill();

      // Swirling Blue Rose Petals
      for (let p = 0; p < 5; p++) {
        const pAng = rot + (p * Math.PI * 2 / 5);
        const px = Math.cos(pAng) * 48;
        const py = Math.sin(pAng) * 48;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = (p % 2 === 0) ? '#60a5fa' : '#f43f5e';
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 12;
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#10', 0, 3);
    } else if (this.skinId === 'reo_mikage') {
      // Reo Mikage: Chameleon Violet Kinetic Shield & Hexagonal Energy Nodes
      const pulse = Math.sin(now * 0.012) * 5;
      const rot = now * 0.002;
      ctx.beginPath();
      ctx.arc(0, 0, 43 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.fill();

      // Hexagonal Chameleon Scales Nodes
      for (let h = 0; h < 6; h++) {
        const hAng = rot + (h * Math.PI * 2 / 6);
        const hx = Math.cos(hAng) * 47;
        const hy = Math.sin(hAng) * 47;
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(hx - 3, hy - 3, 6, 6);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#9', 0, 3);
    } else if (this.skinId === 'kunigami_wildcard') {
      // Rensuke Kunigami: Wildcard Flaming Muscle Aura & Seismic Shards
      const pulse = Math.sin(now * 0.018) * 7;
      ctx.beginPath();
      ctx.arc(0, 0, 45 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.2)';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 25;
      ctx.stroke();
      ctx.fill();

      // Violent orange spark bursts
      for (let s = 0; s < 4; s++) {
        const sAng = (now * 0.005) + (s * Math.PI / 2);
        const sx = Math.cos(sAng) * (48 + Math.sin(now * 0.01 + s) * 6);
        const sy = Math.sin(sAng) * (48 + Math.sin(now * 0.01 + s) * 6);
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ea580c';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 14;
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#50', 0, 3);
    } else if (this.skinId === 'aiku_oliver') {
      // Oliver Aiku: Emerald Snake Coil Aura & Iron Fortress Territory
      const pulse = Math.sin(now * 0.013) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, 43 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.fill();

      // Coiling Emerald Snake Arc
      const sAng = now * 0.003;
      ctx.beginPath();
      ctx.arc(0, 0, 49, sAng, sAng + Math.PI);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Total Fortress Defense Perimeter (220px Radius)
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 220, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.02)';
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('#2', 0, 3);
    }

    // EGO OVERDRIVE Radiant Energy Flare
    if (this.isOverdrive) {
      const oPulse = Math.sin(now * 0.02) * 10;
      ctx.beginPath();
      ctx.arc(0, 0, 52 + oPulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 136, 0.22)';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 28;
      ctx.stroke();
      ctx.fill();
    }

    ctx.restore();
  }

  /* --- Superpower Foreground VFX (Orbital Blades & Support Drone) --- */
  drawSuperpowerForeground(ctx) {
    const now = performance.now();

    // 1. Berserker Orbital Plasma Blades
    if (this.skinId === 'berserker') {
      ctx.save();
      ctx.translate(this.x, this.y);
      const bladeDist = 48;
      for (let i = 0; i < 3; i++) {
        const bAngle = this.orbitalBladesAngle + (i * Math.PI * 2 / 3);
        const bx = Math.cos(bAngle) * bladeDist;
        const by = Math.sin(bAngle) * bladeDist;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(bAngle + Math.PI / 2);

        // Draw Scythe Blade
        ctx.fillStyle = '#ec4899';
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(8, 10);
        ctx.lineTo(-8, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();
    }

    // 2. ORBITING SUPPORT COMPANION DRONE
    ctx.save();
    const droneX = this.x + Math.cos(this.droneAngle) * 44;
    const droneY = this.y + Math.sin(this.droneAngle) * 44;
    ctx.translate(droneX, droneY);
    ctx.rotate(now * 0.008);

    // Drone Outer Shield
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.stroke();

    // 3 Mini Thruster Rotors
    ctx.fillStyle = '#00ff88';
    for (let i = 0; i < 3; i++) {
      const rotAng = (now * 0.02) + (i * Math.PI * 2 / 3);
      ctx.fillRect(Math.cos(rotAng) * 8 - 1.5, Math.sin(rotAng) * 8 - 1.5, 3, 3);
    }

    // Drone Core
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;
    ctx.fill();

    ctx.restore();
  }

  /* --- Draw Skin Chassis --- */
  drawSkinChassis(ctx) {
    const r = this.radius;
    const recoil = this.recoilOffset;
    const color = this.skin.color;
    const isUltra = this.skin.category === 'ultra';

    // Special Blue Lock Tactical Spec-Ops Chassis (Nagi & Isagi)
    if (this.skinId === 'nagi_seishiro' || this.skinId === 'isagi_yoichi') {
      const isNagi = this.skinId === 'nagi_seishiro';

      // 1. Torso (Nagi Charcoal-Gray Shirt + Sage Vest OR Isagi Dark Navy Camo + Charcoal Vest)
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = isNagi ? '#343940' : '#1b2940';
      ctx.fill();
      ctx.strokeStyle = isNagi ? '#cbd5e1' : '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = isNagi ? '#e2e8f0' : '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Ballistic Plate Carrier Vest
      ctx.shadowBlur = 0;
      ctx.fillStyle = isNagi ? '#50564e' : '#1e2229';
      ctx.fillRect(-r * 0.55, -r * 0.48, r * 0.85, r * 0.96);
      ctx.strokeStyle = isNagi ? '#1f2328' : '#334155';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.55, -r * 0.48, r * 0.85, r * 0.96);

      // 3. Tactical Weapon & Fingerless Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, isNagi ? '#e2e8f0' : '#38bdf8');

      ctx.fillStyle = isNagi ? '#1f2328' : '#111419';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // 4. Anime Head & Hair (Messy Fluffy White for Nagi, Dark Navy for Isagi)
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = isNagi ? '#f1f5f9' : '#121928';
      ctx.fill();
      ctx.strokeStyle = isNagi ? '#94a3b8' : '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // 5. Glowing Anime Eyes (Silver-Gray for Nagi, Indigo-Blue for Isagi)
      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = isNagi ? '#cbd5e1' : '#4f6ef7';
      ctx.shadowColor = isNagi ? '#e2e8f0' : '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Dragon Chassis (Ryusei Shidou)
    if (this.skinId === 'shidou_dragon') {
      // 1. Sleeveless Black Compression Shirt + Olive Plate Carrier + Muscular Tanned Arms
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#14161b';
      ctx.fill();
      ctx.strokeStyle = '#d946ef';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#d946ef';
      ctx.shadowBlur = 15;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#51573f';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#3b402e';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Dual Pistols + Tanned Muscular Arms & Magenta-Strapped Fingerless Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#f472b6');
      ctx.fillStyle = '#1a1d23';
      ctx.fillRect(gunX - 2, -r * 0.58, 10, 3.5);

      ctx.fillStyle = '#d99b72';
      ctx.beginPath();
      ctx.arc(gunX + 2, -5, 3, 0, Math.PI * 2);
      ctx.arc(gunX + 9, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#c026d3';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(gunX + 2, -5, 3.3, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Swept-Up Blonde Spiky Hair with Neon Rose-Pink Tips + Framing Bangs
      ctx.fillStyle = '#fde047';
      [-0.45, -0.22, 0, 0.22, 0.45].forEach((offY, idx) => {
        const hLen = (idx === 2) ? 17 : 13;
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, offY * r * 0.72);
        ctx.lineTo(-r * 0.35 - hLen, offY * r * 0.88);
        ctx.lineTo(-r * 0.15, (offY + 0.15) * r * 0.72);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(-r * 0.35 - hLen + 3, offY * r * 0.88, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
      });

      // Head Crown
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Framing Blonde Bangs with Neon Pink Tips
      [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.moveTo(r * 0.15, side * 3);
        ctx.quadraticCurveTo(r * 0.32, side * 6, r * 0.42, side * 8.5);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(r * 0.42, side * 8.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
      });

      // Fierce Golden-Yellow Dragon Eyes
      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 16;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Spec-Ops Chassis (Meguru Bachira)
    if (this.skinId === 'bachira_monster') {
      // 1. Dark Olive Shirt + Yellow Right Armband + Coyote-Tan Plate Carrier Vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#3a3728';
      ctx.fill();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7b684a';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#4f4837';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Yellow Armband Accent
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-r * 0.15, r * 0.52, 6, 3);

      // Dual Compact SMGs + Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#eab308');
      ctx.fillStyle = '#15171c';
      ctx.fillRect(gunX - 2, -r * 0.58, 12, 4);

      ctx.fillStyle = '#4f4837';
      ctx.beginPath();
      ctx.arc(gunX + 4, -5, 3, 0, Math.PI * 2);
      ctx.arc(gunX + 10, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Jet-Black Messy Hair + Golden Underside Tips + Bright Golden Eyes
      ctx.beginPath();
      ctx.arc(-2, -r * 0.48, 3.2, 0, Math.PI * 2);
      ctx.arc(-2, r * 0.48, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#eab308';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#16181c';
      ctx.fill();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 15;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Spec-Ops Chassis (Rin Itoshi)
    if (this.skinId === 'rin_itoshi') {
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#203338';
      ctx.fill();
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#14b8a6';
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#1e2e33';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#263b42';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#14b8a6');

      ctx.fillStyle = '#121619';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Full Over-Ear Tactical Headset + Dark-Teal Hair + Swept Bangs
      ctx.fillStyle = '#263b42';
      ctx.fillRect(-3, -r * 0.65, 6, r * 1.3);

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#183739';
      ctx.fill();
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#14b8a6';
      ctx.shadowColor = '#2dd4bf';
      ctx.shadowBlur = 15;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Juggernaut Chassis (King Shoei Barou)
    if (this.skinId === 'barou_king') {
      // Broad heavy charcoal shoulder pauldrons & olive-charcoal armored vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.90, r * 0.80, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#26292e';
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 15;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#3b4038';
      ctx.fillRect(-r * 0.58, -r * 0.52, r * 0.88, r * 1.04);
      ctx.strokeStyle = '#2e3238';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-r * 0.58, -r * 0.52, r * 0.88, r * 1.04);

      const gunX = r * 0.24 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#dc2626');

      ctx.fillStyle = '#1b1e23';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Swept-up tall jet-black spiky hair + fierce crimson King eyes
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#121417';
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 16;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Panther Chassis (Hyoma Chigiri)
    if (this.skinId === 'chigiri_panther') {
      // Matte Black & Deep Burgundy-Crimson Shoulders + Compact Black Chest Rig
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1c22';
      ctx.fill();
      ctx.strokeStyle = '#7c1c32';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#14161b';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#7c1c32';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#f43f5e');

      // Crimson-accented fingerless gloves
      ctx.fillStyle = '#7c1c32';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Flowing Crimson-Rose Rear Ponytail + Full Over-Ear Headset + Rose Eyes
      ctx.fillStyle = '#c9304d';
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, -3);
      ctx.lineTo(-r * 1.15, 0);
      ctx.lineTo(-r * 0.35, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#22262e';
      ctx.fillRect(-3, -r * 0.64, 6, r * 1.28);

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
      ctx.fillStyle = '#c9304d';
      ctx.fill();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 15;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Prodigy Chassis (Itoshi Sae)
    if (this.skinId === 'sae_itoshi') {
      // 1. Off-White & Burgundy-Maroon Spec-Ops Jacket + Burgundy Plate Carrier Vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8e5e1';
      ctx.fill();
      ctx.strokeStyle = '#5e2531';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#4e202a';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#3b1720';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Weapon + Full Burgundy Tactical Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#dc2626');

      ctx.fillStyle = '#4e202a';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Olive-Charcoal Over-Ear Comms Headset
      ctx.fillStyle = '#33362f';
      ctx.fillRect(-3, -r * 0.64, 6, r * 1.28);

      // Burgundy-Mahogany Spiky Hair + Calm Icy Sky-Blue Eyes
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#82373d';
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 14;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Emperor Chassis (Michael Kaiser)
    if (this.skinId === 'kaiser_michael') {
      // 1. Matte Navy-Black Jacket + Royal Gold Piping & Navy Plate Carrier Vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#171a23';
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 15;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#22293b';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Gold Brass Chest Mags Accent
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(r * 0.12, -r * 0.30, 3, r * 0.60);

      // Weapon & Full Black Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#38bdf8');

      ctx.fillStyle = '#1b1e26';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Rear Cobalt-Blue Rat-Tail Ribbons & Headset
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, -3);
      ctx.lineTo(-r * 1.10, -2);
      ctx.lineTo(-r * 0.35, 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1b1e26';
      ctx.fillRect(-3, -r * 0.64, 6, r * 1.28);

      // Blonde Crown + Blue Side Tips + Cyan Emperor Eyes
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      [-1, 1].forEach(side => {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(-r * 0.25, side * 7, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#2563eb';
      ctx.shadowBlur = 15;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Chameleon Chassis (Reo Mikage)
    if (this.skinId === 'reo_mikage') {
      // 1. Dark Charcoal-Violet Spec-Ops Shirt + Deep Plum Plate Carrier Vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#262335';
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 15;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#302944';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#201c2d';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Weapon + Matte Black Tactical Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#a855f7');

      ctx.fillStyle = '#13151a';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Tied Violet High Ponytail Hair + Knot
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#6d3b96';
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#13151a';
      ctx.beginPath();
      ctx.arc(-r * 0.45, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Violet Eyes
      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#7e22ce';
      ctx.shadowBlur = 14;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Wildcard Chassis (Rensuke Kunigami)
    if (this.skinId === 'kunigami_wildcard') {
      // 1. Short-Sleeve Charcoal Shirt + Olive-Slate Plate Carrier Vest & Muscular Arms
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.86, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e2128';
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#3f433d';
      ctx.fillRect(-r * 0.56, -r * 0.50, r * 0.84, r * 1.00);
      ctx.strokeStyle = '#2a2d29';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-r * 0.56, -r * 0.50, r * 0.84, r * 1.00);

      // Weapon + Matte Black Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#f97316');

      ctx.fillStyle = '#13151a';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.6, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Wild Spiky Burnt-Orange Hair (no headset)
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
      ctx.fillStyle = '#ea6a24';
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Fierce Amber Eyes
      ctx.beginPath();
      ctx.ellipse(r * 0.28, 0, 4.5, 5.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#d97706';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 16;
      ctx.fill();
      return;
    }

    // Special Blue Lock Tactical Viper Chassis (Oliver Aiku)
    if (this.skinId === 'aiku_oliver') {
      // 1. Dark Navy-Charcoal Tactical Shirt + Matte Charcoal Plate Carrier Vest
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.82, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1d2534';
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 15;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#23262d';
      ctx.fillRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);
      ctx.strokeStyle = '#191b20';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-r * 0.54, -r * 0.48, r * 0.82, r * 0.96);

      // Weapon + Full Black Gloves
      const gunX = r * 0.2 - recoil;
      this.drawEquippedWeapon2D(ctx, gunX, recoil, '#10b981');

      ctx.fillStyle = '#121418';
      ctx.beginPath();
      ctx.arc(gunX + 4, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(gunX + 11, 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Blonde Nape Tips + Jet-Black Tousled Hair + Headset
      [-1, 1].forEach(side => {
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(-r * 0.22, side * 6.5, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#181a1f';
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Heterochromia Snake Eyes (Emerald Green & Violet)
      ctx.beginPath();
      ctx.arc(r * 0.26, -3.2, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e';
      ctx.shadowColor = '#16a34a';
      ctx.shadowBlur = 12;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(r * 0.26, 3.2, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#7e22ce';
      ctx.shadowBlur = 12;
      ctx.fill();
      return;
    }

    // ================= HYPER-REALISTIC TACTICAL ROBOT CHASSIS (2D) =================
    // Realistic Human Spec-Ops Operator (لاعب بشري واقعي)
    // 1. Back Jetpack / Kinetic Jump Thruster Unit
    // Compact Spec-Ops Assault Pack / Hydration Rig with Micro Jump Ports
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.72, -r * 0.45, r * 0.45, r * 0.9, 3);
    } else {
      ctx.rect(-r * 0.72, -r * 0.45, r * 0.45, r * 0.9);
    }
    ctx.fill();
    ctx.stroke();

    // Dual Micro-Thruster Exhaust Nozzles
    [-1, 1].forEach(side => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-r * 0.85, side * (r * 0.28) - 3, 4.5, 6);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillRect(-r * 0.95, side * (r * 0.28) - 2, 3, 4);
    });
    ctx.restore();

    // 2. Muscular Human Shoulders & Torso in Spec-Ops Combat Shirt & Ballistic Plate Carrier
    ctx.save();
    // Tactical Combat Shirt Body
    ctx.beginPath();
    ctx.ellipse(-r * 0.1, 0, r * 0.88, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b'; // Tactical Spec-Ops fabric
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = isUltra ? 2.4 : 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = isUltra ? 12 : 6;
    ctx.stroke();

    // Ballistic Plate Carrier Vest (Ceramic Strike Plate)
    ctx.fillStyle = '#0b0f19';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.45, -r * 0.48, r * 0.65, r * 0.96, 4);
    } else {
      ctx.rect(-r * 0.45, -r * 0.48, r * 0.65, r * 0.96);
    }
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tactical Harness Webbing Straps (Front & Shoulders)
    // MOLLE Webbing Channels & Triple 5.56 Rifle Magazine Pouches
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
    ctx.lineWidth = 2.4;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.55);
    ctx.lineTo(r * 0.1, -r * 0.25);
    ctx.moveTo(-r * 0.45, r * 0.55);
    ctx.lineTo(r * 0.1, r * 0.25);
    ctx.stroke();

    // Front Triple Ammo Mag Pouches
    [-0.32, 0, 0.32].forEach(my => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(r * 0.02, my * (r * 0.55) - 3.5, 7, 7);
      ctx.fillStyle = color;
      ctx.fillRect(r * 0.02 + 5, my * (r * 0.55) - 2, 2.5, 4);
    });

    // 3. Layered Sculpted Shoulder Pauldrons
    // Rolled Tactical Combat Shirt Sleeves over Deltoids
    [-1, 1].forEach(side => {
      const py = side * (r * 0.70);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-r * 0.48, py - 4.5, 10, 9, 2.5);
      } else {
        ctx.rect(-r * 0.48, py - 4.5, 10, 9);
      }
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
    ctx.restore();

    // 4. Distinct Weapon Model with Custom Archetypes & Recoil
    const gunX = r * 0.2 - recoil;
    this.drawEquippedWeapon2D(ctx, gunX, recoil, color);

    // 5. Bare Muscular Human Forearms in Natural Skin Tone & Tactical Shooting Gloves
    ctx.save();
    // Left Forearm in warm human skin tone leading to weapon fore-grip
    ctx.fillStyle = '#dca07e'; // Natural human skin tone
    ctx.beginPath();
    ctx.ellipse(gunX - 2, -r * 0.42, 6.5, 3.8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Left Wristband / Tactical Watch
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gunX + 1.5, -r * 0.42 - 2, 3.5, 4.5);

    // Right Forearm in warm human skin tone leading to trigger grip
    ctx.fillStyle = '#dca07e';
    ctx.beginPath();
    ctx.ellipse(gunX + 4, r * 0.40, 7.0, 4.0, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Tactical Combat Shooting Gloves Gripping Weapon
    ctx.fillStyle = '#18202f';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    // Left Hand gripping forearm
    ctx.beginPath();
    ctx.arc(gunX + 5, -5.5, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right Hand on weapon trigger grip
    ctx.beginPath();
    ctx.arc(gunX + 12, 4.5, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. High-Tech Ballistic Tactical Helmet
    // Realistic Human Head (Top-Down): Human Skin Ears, Textured Hair, Tactical Comms Headset & Eyewear
    ctx.save();
    // Human Ears in warm skin tone on sides of head
    ctx.fillStyle = '#dca07e';
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.ellipse(-r * 0.05, side * (r * 0.52), 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Realistic Human Head & Textured Haircut
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
    ctx.fillStyle = '#231a14'; // Deep dark natural textured hair
    ctx.fill();
    ctx.strokeStyle = '#18120e';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Hair Textured Strands & Fade
    ctx.fillStyle = '#32251d';
    for (let i = 0; i < 5; i++) {
      const hAng = (i - 2) * 0.35;
      ctx.beginPath();
      ctx.ellipse(Math.cos(hAng) * (r * 0.22), Math.sin(hAng) * (r * 0.22), 5, 2.5, hAng, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tactical Communications Headset (Dual Over-Ear Cups, Headband & Boom Mic)
    [-1, 1].forEach(side => {
      // Padded Ear-Cup
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-r * 0.08, side * (r * 0.50), 4.5, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Headband Strap across hair crown
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, -r * 0.48);
    ctx.lineTo(-r * 0.08, r * 0.48);
    ctx.stroke();

    // Articulated Boom Microphone curving towards mouth
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, -r * 0.48);
    ctx.bezierCurveTo(r * 0.12, -r * 0.45, r * 0.24, -r * 0.30, r * 0.32, -r * 0.10);
    ctx.stroke();

    // Glowing Mic Tip
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(r * 0.33, -r * 0.08, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tactical Ballistic Protective Eyewear / Sunglasses across front brow
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(r * 0.26, 0, 4.0, 6.5, 0, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  drawEquippedWeapon2D(ctx, gunX, recoil, skinAccentColor) {
    const curWep = (window.game && window.game.weaponManager && typeof window.game.weaponManager.getCurrentWeapon === 'function')
      ? window.game.weaponManager.getCurrentWeapon()
      : { id: 'shotgun', color: '#ffe600', type: 'scatter' };
    const wepId = curWep.id || 'shotgun';
    const wepColor = curWep.color || skinAccentColor || '#ffe600';

    ctx.save();
    // 0. THE SOVEREIGN KING SNIPER (king_sniper) - Tactical Black & Chrome Anti-Materiel Heavy Sniper (from Photo)
    if (wepId === 'king_sniper') {
      // --- 1. SKELETONIZED TACTICAL THUMBHOLE STOCK ---
      // Outer stock frame in deep tactical matte black
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(gunX - 12, -4);
      ctx.lineTo(gunX, -4);
      ctx.lineTo(gunX, 3.5);
      ctx.lineTo(gunX - 4, 4.5);
      ctx.lineTo(gunX - 12, 1);
      ctx.closePath();
      ctx.fill();

      // Hollow thumbhole cutout (inner skeleton gap)
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX - 7, -1, 4, 3);

      // Silver ergonomic cheek riser pad on top of stock
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(gunX - 9, -5.5, 8, 2);

      // Silver vertical recoil buttplate at the rear
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gunX - 13.5, -4.5, 2.2, 7.5);

      // --- 2. MAIN TACTICAL RECEIVER & CHASSIS ---
      ctx.fillStyle = '#111827';
      ctx.fillRect(gunX, -4, 18, 7.5);

      // Silver Diamond-Grille Panel on side of receiver (from photo)
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gunX + 3, -1.5, 8, 3.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gunX + 4, -0.8, 6, 2);

      // Horizontal cooling vent slots (upper receiver)
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(gunX + 2, -3.2, 5, 1);
      ctx.fillRect(gunX + 8, -3.2, 5, 1);

      // Silver circular medallion / bolt pin accent near front handguard
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(gunX + 15, 0.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Tactical Box Magazine protruding downward
      ctx.fillStyle = '#090d16';
      ctx.fillRect(gunX + 4, 3.5, 6.5, 6);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(gunX + 5, 5, 4.5, 1);
      ctx.fillRect(gunX + 5, 7, 4.5, 1);

      // --- 3. ELEVATED TACTICAL SNIPER SCOPE WITH SUNSHADE ---
      // Elevated riser mounts
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(gunX + 2, -6, 2.5, 2.5);
      ctx.fillRect(gunX + 13, -6, 2.5, 2.5);

      // Main Scope Tube
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 1, -9.5, 17, 3.8);

      // Center Adjustment Turrets (Windage & Elevation)
      ctx.fillStyle = '#334155';
      ctx.fillRect(gunX + 8.5, -11, 2.5, 2);

      // Front Extended Sunshade / Objective Bell (flaring out in front)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 17, -10.2, 4.5, 5.2);
      ctx.fillStyle = '#38bdf8'; // Optical glass lens reflection
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.fillRect(gunX + 21, -9.8, 1.2, 4.4);
      ctx.shadowBlur = 0;

      // Rear Eyepiece Bell
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX - 1.5, -9.8, 3, 4.4);

      // --- 4. DUAL-TIER BARREL SYSTEM & HEAVY MUZZLE BRAKE ---
      // Upper Main Barrel: Long polished stainless steel / chrome
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gunX + 18, -2.2, 28, 3.8);

      // Lower secondary black gas cylinder / guide rod
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 18, 1.6, 14, 2.2);

      // Black connector clamp/collar joining the dual barrels midway
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX + 31, -3, 3, 7.5);

      // Massive Multi-Port Heavy Muzzle Brake at the tip
      ctx.fillStyle = '#090d16';
      ctx.fillRect(gunX + 46, -4.5, 7.5, 8.4);
      // 3 vertical vent ports in the muzzle brake (prominent in photo)
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gunX + 47.5, -3.5, 1.2, 6.4);
      ctx.fillRect(gunX + 49.5, -3.5, 1.2, 6.4);
      ctx.fillRect(gunX + 51.5, -3.5, 1.2, 6.4);

      // --- 5. TACTICAL A-FRAME V-BIPOD DEPLOYED ---
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      // Left leg
      ctx.moveTo(gunX + 16, 3.5);
      ctx.lineTo(gunX + 12, 14);
      // Right leg
      ctx.moveTo(gunX + 16, 3.5);
      ctx.lineTo(gunX + 20, 14);
      ctx.stroke();

      // Bipod flat foot pads
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 10, 13.5, 4, 1.8);
      ctx.fillRect(gunX + 18, 13.5, 4, 1.8);
    }
    // 1. SNIPER RIFLE (railgun) - Distinctive long sniper chassis, elevated optical scope, muzzle brake, bipod & stock
    else if (wepId === 'railgun') {
      // Rear adjustable sniper stock
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX - 8, -2.5, 8, 5);
      // Main receiver & bolt housing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX, -3, 14, 6);
      // High-caliber box magazine
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 3, 2, 5, 4);
      // Extra long fluted sniper barrel extending far forward
      ctx.fillStyle = '#334155';
      ctx.fillRect(gunX + 14, -1.8, 22, 3.6);
      // Glowing linear accelerator rail along the barrel
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 8;
      ctx.fillRect(gunX + 16, -1, 18, 2);
      ctx.shadowBlur = 0;
      // Precision multi-baffle muzzle brake at the tip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 36, -3.5, 5, 7);
      ctx.fillStyle = wepColor;
      ctx.fillRect(gunX + 41, -1.5, 2, 3);
      // Mounted elevated optical sniper scope on top
      ctx.fillStyle = '#020617';
      ctx.fillRect(gunX + 2, -7.5, 14, 3.8); // Scope tube
      // Scope rings
      ctx.fillStyle = '#64748b';
      ctx.fillRect(gunX + 4, -8, 2, 5);
      ctx.fillRect(gunX + 12, -8, 2, 5);
      // Objective lens (front) and eyepiece (back) glowing elements
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 6;
      ctx.fillRect(gunX + 15, -7.5, 1.5, 3.8);
      ctx.fillRect(gunX + 1.5, -7.5, 1.5, 3.8);
      ctx.shadowBlur = 0;
      // Folded bipod under the forward barrel
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gunX + 28, 0); ctx.lineTo(gunX + 34, -4);
      ctx.moveTo(gunX + 28, 0); ctx.lineTo(gunX + 34, 4);
      ctx.stroke();
    }
    // 2. SHOTGUN (shotgun) - Heavy twin barrels, wide bore, pump forend
    else if (wepId === 'shotgun') {
      // Heavy wide receiver
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX, -4.5, 12, 9);
      // Twin parallel heavy barrels
      ctx.fillStyle = '#334155';
      ctx.fillRect(gunX + 12, -4, 12, 3.5);
      ctx.fillRect(gunX + 12, 0.5, 12, 3.5);
      // Twin glowing muzzles
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 6;
      ctx.fillRect(gunX + 24, -4, 2, 3.5);
      ctx.fillRect(gunX + 24, 0.5, 2, 3.5);
      ctx.shadowBlur = 0;
      // Ribbed pump-action forend grip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 4, -5.5, 8, 11);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gunX + 6, -5.5, 1.5, 11);
      ctx.fillRect(gunX + 9, -5.5, 1.5, 11);
    }
    // 3. ROCKET & HOMING LAUNCHER (rocket, homing) - Big cylindrical tube, visible warhead cone
    else if (wepId === 'rocket' || wepId === 'homing') {
      // Rear exhaust cone
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(gunX - 4, -4); ctx.lineTo(gunX, -5.5); ctx.lineTo(gunX, 5.5); ctx.lineTo(gunX - 4, 4);
      ctx.closePath(); ctx.fill();
      // Main wide launcher tube
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX, -5.5, 20, 11);
      // Tube band rings
      ctx.fillStyle = '#334155';
      ctx.fillRect(gunX + 6, -6, 2, 12);
      ctx.fillRect(gunX + 15, -6, 2, 12);
      // Targeting module on top
      ctx.fillStyle = wepColor;
      ctx.fillRect(gunX + 8, -8, 6, 2.5);
      // Visible conical rocket warhead tip
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(gunX + 20, -4.5);
      ctx.lineTo(gunX + 27, 0);
      ctx.lineTo(gunX + 20, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // 4. FLAMETHROWER (flame) - Flared nozzle, underslung fuel tank, pilot flame
    else if (wepId === 'flame') {
      // Receiver
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX, -3, 14, 6);
      // Underslung round fuel canister
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(gunX + 6, 6, 4, 0, Math.PI * 2);
      ctx.fill();
      // Flared cone flame nozzle
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(gunX + 14, -2);
      ctx.lineTo(gunX + 22, -5);
      ctx.lineTo(gunX + 22, 5);
      ctx.lineTo(gunX + 14, 2);
      ctx.closePath();
      ctx.fill();
      // Pilot flame igniter
      ctx.fillStyle = '#ff5500';
      ctx.shadowColor = '#ff5500';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(gunX + 23, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // 5. TESLA ARC GUN (tesla) - Twin forked lightning prongs, plasma arc core
    else if (wepId === 'tesla') {
      // Insulated stock
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX, -3.5, 14, 7);
      // Induction coil rings
      ctx.fillStyle = '#d97706';
      ctx.fillRect(gunX + 4, -4.5, 2, 9);
      ctx.fillRect(gunX + 9, -4.5, 2, 9);
      // Central glowing plasma arc orb
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(gunX + 15, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // Twin forward electrode tuning forks
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(gunX + 13, -3.5); ctx.lineTo(gunX + 22, -5.5);
      ctx.moveTo(gunX + 13, 3.5); ctx.lineTo(gunX + 22, 5.5);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // 6. QUANTUM SINGULARITY VORTEX (vortex) - Gravitational emitter ring, dark core, stabilizer fins
    else if (wepId === 'vortex') {
      // Sleek chassis
      ctx.fillStyle = '#180828';
      ctx.fillRect(gunX, -3.5, 14, 7);
      // Stabilizer wings
      ctx.fillStyle = '#701a75';
      ctx.beginPath();
      ctx.moveTo(gunX + 6, -3.5); ctx.lineTo(gunX + 12, -7); ctx.lineTo(gunX + 14, -3.5);
      ctx.moveTo(gunX + 6, 3.5); ctx.lineTo(gunX + 12, 7); ctx.lineTo(gunX + 14, 3.5);
      ctx.fill();
      // Concentric gravitational emitter ring
      ctx.strokeStyle = wepColor;
      ctx.lineWidth = 2;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(gunX + 18, 0, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      // Event horizon black hole core
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(gunX + 18, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = wepColor;
      ctx.beginPath();
      ctx.arc(gunX + 18, 0, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // 7. TACTICAL NUKE (nuke) - Blast shield, heavy cannon barrel, hazard stripes
    else if (wepId === 'nuke') {
      // Heavy blast shield
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gunX + 2, -7, 4, 14);
      // Heavy cannon tube
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX + 6, -5, 16, 10);
      // Radiation hazard stripes
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(gunX + 9, -5, 3, 10);
      ctx.fillRect(gunX + 15, -5, 3, 10);
      // Warning glow ring
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 8;
      ctx.fillRect(gunX + 22, -4, 2.5, 8);
      ctx.shadowBlur = 0;
    }
    // 8. EGO VOLLEY CANNON (ego_cannon) - Triple barrel cluster
    else if (wepId === 'ego_cannon') {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(gunX, -4, 12, 8);
      // Three distinct forward barrels
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 6;
      ctx.fillRect(gunX + 12, -4, 10, 2);
      ctx.fillRect(gunX + 12, -1, 11, 2);
      ctx.fillRect(gunX + 12, 2, 10, 2);
      ctx.shadowBlur = 0;
    }
    // 9. CYBER HACK DART (hack_dart) - Pneumatic rail with sharp needle tip
    else if (wepId === 'hack_dart') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gunX, -2.5, 16, 5);
      // Slender needle dart protruding
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 8;
      ctx.fillRect(gunX + 16, -1, 14, 2);
      ctx.beginPath();
      ctx.moveTo(gunX + 30, -1.5); ctx.lineTo(gunX + 34, 0); ctx.lineTo(gunX + 30, 1.5);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // 10. DEFAULT / BLASTER (blaster) - Compact tactical energy pistol
    else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(gunX, -3, 16, 6);
      ctx.fillStyle = wepColor;
      ctx.shadowColor = wepColor;
      ctx.shadowBlur = 6;
      ctx.fillRect(gunX + 16, -2, 7, 4);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}

// Global Exports
if (typeof window !== 'undefined') {
  window.PLAYER_SKINS = PLAYER_SKINS;
  window.Player = Player;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PLAYER_SKINS,
    Player
  };
}

