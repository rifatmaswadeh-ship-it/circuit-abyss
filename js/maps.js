/**
 * Cyber Vanguard - Map Environments & Arena Sizes System
 * Defines 5 rich combat environments and 4 selectable arena sizes
 */

const MAP_SIZES = {
  small: {
    id: 'small',
    nameAr: 'صغير (Small)',
    nameEn: 'Small (1080p)',
    width: 1920,
    height: 1080,
    descAr: 'حلبة مدمجة سريعة واشتباكات متلاحقة قريبة المدى CQC',
    descEn: 'Compact arena for intense close-quarters combat',
    badge: '1920 x 1080',
    icon: 'fa-compress'
  },
  normal: {
    id: 'normal',
    nameAr: 'عادي (Normal)',
    nameEn: 'Normal (1440p)',
    width: 3200,
    height: 1800,
    descAr: 'المساحة الكلاسيكية المتوازنة للقتال والمناورة بحرية',
    descEn: 'Standard balanced arena size with great maneuvering room',
    badge: '3200 x 1800',
    icon: 'fa-square'
  },
  large: {
    id: 'large',
    nameAr: 'كبير (Large)',
    nameEn: 'Large (Tactical)',
    width: 4800,
    height: 2700,
    descAr: 'ميدان تكتيكي واسع يسمح بالالتفاف والمراوغة واستدراج الأسراب',
    descEn: 'Large tactical battleground for flanking and long-range engagement',
    badge: '4800 x 2700',
    icon: 'fa-expand'
  },
  giant: {
    id: 'giant',
    nameAr: 'عملاق 500% (Giant)',
    nameEn: 'Giant (500% Arena)',
    width: 6400,
    height: 3600,
    descAr: 'الساحة الشاسعة بنسبة 500% لأقصى مدى ورصد ممتد بالسكوبات',
    descEn: 'Massive 500% expanded battlefield ideal for ultra-long range sniper scopes',
    badge: '6400 x 3600',
    icon: 'fa-maximize'
  }
};

const MAP_THEMES = {
  emerald_river_bridges: {
    id: 'emerald_river_bridges',
    nameAr: 'أنهار وجسور الزمرد الطبيعية',
    nameEn: 'Emerald River & Wooden Bridges',
    tagAr: 'أنهار جارية وجسور خشبية وعشب حي',
    tagEn: 'Living River, Wooden Bridges & Grass',
    descAr: 'خريطة طبيعية ساحرة وفائقة الواقعية، أنهار مائية جارية ذات تموجات عذبة وانعكاسات حية، تعلوها جسور خشبية وحجرية متقنة للعبور، مع عشب زمردي متمايل وأشجار وارفة وصخور نهرية ملساء.',
    descEn: 'Hyper-realistic natural landscape with flowing rivers, rippling crystal water, arched wooden bridges with warm lanterns, lush wind-swayed emerald grass and riverside trees.',
    featuresAr: ['أنهار مائية جارية بتموجات حية', 'جسور خشبية وحجرية متقنة فوق المياه', 'عشب زمردي واقعي وأشجار وارفة'],
    featuresEn: ['Flowing River with Live Water Ripples', 'Wooden & Stone Bridges Over Water', 'Vibrant Living Grass & Dense Trees'],
    icon: 'fa-water',
    color: '#00d2ff',
    accentColor: '#00e5ff',
    secondaryColor: '#2ecc71',
    bg2D: '#082016',
    gridColor2D: 'rgba(0, 229, 255, 0.12)',
    borderColor2D: 'rgba(46, 204, 113, 0.9)',
    borderColor: '#2ecc71',
    waterColor2D: '#0c4a6e',
    bridgeColor2D: '#78350f',
    fogColor3D: 0x09261a,
    fogColor: 0x09261a,
    fogDensity: 0.0032,
    ambientLightColor: 0x22553b,
    ambientColor: 0x22553b,
    ambientIntensity: 2.3,
    dirLightColor: 0xfffae6,
    dirLightIntensity: 2.5,
    rimLightColor: 0x38ef7d,
    floorColor3D: 0x2e7d32,
    floorColor: 0x2e7d32,
    emissive3D: 0x0b2614,
    floorEmissive: 0x0b2614,
    metalness: 0.06,
    roughness: 0.88,
    texture: 'procedural_river_grass'
  },
  cyber_matrix: {
    id: 'cyber_matrix',
    nameAr: 'مصفوفة السايبر الكلاسيكية',
    nameEn: 'Neon Cyber Matrix',
    tagAr: 'سايبر نيون أصلي',
    tagEn: 'Original Cyber Neon',
    descAr: 'حلبة السايبر التكتيكية الأصلية، أرضية أوبسيديان فخمة وشبكة ليزر نيون زرقاء وذهبية.',
    descEn: 'Original high-tech anime cyber matrix with neon gridlines and obsidian ground.',
    featuresAr: ['أبراج طاقة نيون', 'أرضية أوبسيديان ليزرية', 'شبكة دفاع سايبر تكتيكية'],
    featuresEn: ['Neon Energy Towers', 'Laser Obsidian Floor', 'Tactical Cyber Grid'],
    icon: 'fa-cubes',
    color: '#00f0ff',
    accentColor: '#00f0ff',
    secondaryColor: '#ffe600',
    bg2D: '#060913',
    gridColor2D: 'rgba(0, 240, 255, 0.08)',
    borderColor2D: 'rgba(212, 175, 55, 0.85)',
    borderColor: '#d4af37',
    fogColor3D: 0x040612,
    fogColor: 0x040612,
    fogDensity: 0.004,
    ambientLightColor: 0x223355,
    ambientColor: 0x223355,
    ambientIntensity: 1.8,
    dirLightColor: 0xffffff,
    dirLightIntensity: 2.0,
    rimLightColor: 0x00f0ff,
    floorColor3D: 0xffffff,
    floorColor: 0xffffff,
    emissive3D: 0x111624,
    floorEmissive: 0x111624,
    metalness: 0.15,
    roughness: 0.65,
    texture: 'images/mashle_3d_floor.jpg'
  },
  nature_grass: {
    id: 'nature_grass',
    nameAr: 'محمية الطبيعة (جزيرة الجبال والشلالات)',
    nameEn: 'Nature Sanctuary (Alpine Peaks, Waterfalls & Valley)',
    tagAr: 'جبال ثلجية، شلالات ومخيم الطبيعة',
    tagEn: 'Alpine Peaks, Waterfalls & Camp',
    descAr: 'مجسم جزيرة محمية الطبيعة الساحرة: جبال مغطاة بالثلوج ومنحدرات قابلة للتسلق وسحب عائمة، برج مراقبة حجري، آثار قديمة، شلالات متدفقة وبحيرة بأرصفة خشبية، ومخيم دافئ وسط الصنوبر والأشجار الذهبية.',
    descEn: 'Living 3D Nature Sanctuary island diorama with climbable snow-capped mountains, drifting clouds, stone watchtower, ancient ruins, cascading waterfalls, lakeside wooden docks, and glowing campfire.',
    featuresAr: ['جبال ومنحدرات ثلجية قابلة للتسلق', 'شلالات متدفقة وبحيرة وأرصفة خشبية', 'مخيم دافئ وأشجار صنوبر وخريفية (مناسب لكل الأجهزة)'],
    featuresEn: ['Climbable Snow Mountains & Watchtower', 'Cascading Waterfalls, Lagoon & Docks', 'Campfire, Pines & Autumn Trees (All Devices)'],
    icon: 'fa-mountain-sun',
    color: '#00ff88',
    accentColor: '#00ff88',
    secondaryColor: '#38ef7d',
    bg2D: '#102618',
    gridColor2D: 'rgba(134, 239, 172, 0.14)',
    borderColor2D: 'rgba(74, 222, 128, 0.92)',
    borderColor: '#4ade80',
    fogColor3D: 0x132b24,
    fogColor: 0x132b24,
    fogDensity: 0.0024,
    ambientLightColor: 0x4b7056,
    ambientColor: 0x4b7056,
    ambientIntensity: 2.35,
    dirLightColor: 0xfff5d6,
    dirLightIntensity: 2.55,
    rimLightColor: 0x86efac,
    floorColor3D: 0xebf7ec,
    floorColor: 0xebf7ec,
    emissive3D: 0x0b1f14,
    floorEmissive: 0x0b1f14,
    metalness: 0.05,
    roughness: 0.9,
    texture: 'procedural_grass'
  },
  ruined_city: {
    id: 'ruined_city',
    nameAr: 'المدينة المدمرة (مجسم النيون السايبر)',
    nameEn: 'Neon Ruined Cyber City Diorama',
    tagAr: 'مجسم المدينة المدمرة بإضاءات النيون',
    tagEn: 'Neon Ruins, Peaks & Cyber Towers',
    descAr: 'مجسم المدينة المدمرة بإضاءات النيون الساحرة: قمم وأبراج محطمة متوهجة بالنيون، برج مراقبة مضيء، آثار وشلالات وبحيرة بلازما زرقاء، ومخيم نيون وسط الأنقاض مع منحدرات قابلة للتسلق.',
    descEn: 'Neon-lit Ruined Cyber City island diorama: climbable shattered monolith peaks, neon watchtower spire, glowing ruins, plasma canal waterfalls, burn barrels & cyberpunk lights.',
    featuresAr: ['جبال وناطحات محطمة بإضاءات نيون', 'شلالات وبحيرة وأبراج مراقبة متوهجة', 'مخيم وبراميل نار وأدخنة (متوافق مع كل الأجهزة)'],
    featuresEn: ['Neon Shattered Peaks & Skyscrapers', 'Plasma Waterfalls, Lagoons & Ruins', 'Burn Barrels & Cyber Neon Lights'],
    icon: 'fa-city',
    color: '#00f0ff',
    accentColor: '#ff007f',
    secondaryColor: '#00f0ff',
    bg2D: '#0b0a16',
    gridColor2D: 'rgba(0, 240, 255, 0.14)',
    borderColor2D: 'rgba(255, 0, 127, 0.9)',
    borderColor: '#ff007f',
    fogColor3D: 0x0d0b1e,
    fogColor: 0x0d0b1e,
    fogDensity: 0.0026,
    ambientLightColor: 0x261f47,
    ambientColor: 0x261f47,
    ambientIntensity: 2.2,
    dirLightColor: 0xa5f3fc,
    dirLightIntensity: 2.3,
    rimLightColor: 0xff007f,
    floorColor3D: 0xe2e8f0,
    floorColor: 0xe2e8f0,
    emissive3D: 0x100824,
    floorEmissive: 0x100824,
    metalness: 0.35,
    roughness: 0.78,
    texture: 'procedural_asphalt'
  },
  orbital_station: {
    id: 'orbital_station',
    nameAr: 'المحطة الفضائية المدارية (مفاعل البلازما)',
    nameEn: 'Orbital Space Station (Plasma Reactor Spire Hub)',
    tagAr: 'أبراج مفاعل البلازما، كوكب حلقي وسفن فضاء',
    tagEn: 'Plasma Towers, Ringed Planet & Shuttles',
    descAr: 'مجسم المحطة الفضائية المدارية طبق الأصل: 3 أبراج مفاعل بلازما بنفسجية عملاقة بأشعة طاقة، دوامة بلازما مركزية دوارة، جسور فولاذية، ألواح شمسية، مولد أمامي، كويكبات وسفن فضاء في الفضاء العميق.',
    descEn: 'Faithful 3D Orbital Space Station diorama: 3 towering purple plasma reactor spires with energy beams, central spinning vortex singularity, sky-walkways, solar arrays, ringed gas giant, asteroids & patrolling shuttles.',
    featuresAr: ['3 أبراج بلازما عملاقة ودوامة مركزية', 'أشعة طاقة وجسور علوية وألواح شمسية', 'كوكب بحلقات، كويكبات وسفن فضائية (كل الأجهزة)'],
    featuresEn: ['3 Plasma Reactor Spires & Vortex Core', 'Energy Beams, Sky-Walkways & Solar Arrays', 'Ringed Planet, Asteroids & Space Shuttles'],
    icon: 'fa-satellite',
    color: '#a855f7',
    accentColor: '#a855f7',
    secondaryColor: '#c084fc',
    bg2D: '#060416',
    gridColor2D: 'rgba(168, 85, 247, 0.16)',
    borderColor2D: 'rgba(192, 132, 252, 0.92)',
    borderColor: '#a855f7',
    fogColor3D: 0x050314,
    fogColor: 0x050314,
    fogDensity: 0.0018,
    ambientLightColor: 0x2d225a,
    ambientColor: 0x2d225a,
    ambientIntensity: 2.3,
    dirLightColor: 0xe9d5ff,
    dirLightIntensity: 2.3,
    rimLightColor: 0xc084fc,
    floorColor3D: 0xd8d2f2,
    floorColor: 0xd8d2f2,
    emissive3D: 0x160c30,
    floorEmissive: 0x160c30,
    metalness: 0.55,
    roughness: 0.42,
    texture: 'procedural_orbital'
  },
  volcanic_foundry: {
    id: 'volcanic_foundry',
    nameAr: 'المصنع البركاني (جبال البراكين والحمم)',
    nameEn: 'Volcanic Magma Island (Erupting Volcanoes & Lava Rivers)',
    tagAr: 'براكين ثائرة، حمم منصهرة، أعمدة بازلت وجسر صخري',
    tagEn: 'Erupting Volcanoes, Lava Lakes, Basalt & Stone Arch',
    descAr: 'مجسم المصنع البركاني طبق الأصل: 3 براكين ثائرة بفوهات حمم مشتعلة وسحب دخان وشرار متطاير، شلالات وبحيرات لافا منصهرة، أعمدة بازلت سداسية، وجسر صخري مقوّس فوق بحيرة الحمم مع تضاريس ومنحدرات وعرة.',
    descEn: 'Faithful 3D Volcanic island diorama: 3 erupting rugged basalt volcanoes with open glowing magma craters, smoke plumes & sparks, lava waterfalls, hexagonal basalt columns, natural arched rock bridge over magma lake & rugged slopes.',
    featuresAr: ['3 براكين ثائرة بفوهات لافا ودخان متصاعد', 'شلالات وبحيرات حمم وأعمدة بازلت سداسية', 'جسر صخري مقوّس ومنحدرات وتصادم صلب (كل الأجهزة)'],
    featuresEn: ['3 Erupting Volcanoes with Open Magma Craters', 'Lava Waterfalls, Lakes & Hex Basalt Columns', 'Arched Basalt Bridge, Slopes & Solid Collision'],
    icon: 'fa-fire-flame-curved',
    color: '#ff4500',
    accentColor: '#ff5500',
    secondaryColor: '#facc15',
    bg2D: '#120808',
    gridColor2D: 'rgba(255, 85, 0, 0.16)',
    borderColor2D: 'rgba(255, 85, 0, 0.92)',
    borderColor: '#ff5500',
    fogColor3D: 0x160a09,
    fogColor: 0x160a09,
    fogDensity: 0.0020,
    ambientLightColor: 0x4a241b,
    ambientColor: 0x4a241b,
    ambientIntensity: 2.25,
    dirLightColor: 0xffb38a,
    dirLightIntensity: 2.35,
    rimLightColor: 0xff4500,
    floorColor3D: 0xffffff,
    floorColor: 0xffffff,
    emissive3D: 0x260805,
    floorEmissive: 0x260805,
    metalness: 0.22,
    roughness: 0.85,
    texture: 'procedural_volcanic'
  }
};

function _sancSmooth(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Deterministic seeded PRNG (Mulberry32) for organized-random mountain & slope distributions
function _createMapRng(seed) {
  let s = (seed >>> 0) || 1337;
  return function() {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let _currentTerrainSeed = 20261219;
let _sanctuaryLayoutCache = null;
let _volcanicLayoutCache = null;

function getTerrainSeed() {
  return _currentTerrainSeed;
}

function setTerrainSeed(seed) {
  const next = (typeof seed === 'number' && Number.isFinite(seed)) ? (seed >>> 0) : 20261219;
  if (next !== _currentTerrainSeed) {
    _currentTerrainSeed = next;
    _sanctuaryLayoutCache = null;
    _volcanicLayoutCache = null;
  }
  return _currentTerrainSeed;
}

function reseedMapTerrain(customSeed) {
  const next = (typeof customSeed === 'number' && Number.isFinite(customSeed))
    ? (customSeed >>> 0)
    : (((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 987654);
  return setTerrainSeed(next);
}

/**
 * Generates a stratified, non-overlapping grid of well-spaced climbable Mountains and
 * rolling Hill Slopes across the entire arena (randomized per seed, yet neatly ordered
 * with wide navigable valleys and passes so players can freely climb and pass between all peaks).
 */
function _buildStratifiedTerrainLayout(seed, options) {
  const rng = _createMapRng(seed);
  const cols = options.cols || 4;
  const rows = options.rows || 3;
  const exclusions = options.exclusions || [];
  const sectors = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Normalized sector center inside [-0.78, 0.78] x [-0.74, 0.74]
      const cx = -0.66 + (c / Math.max(1, cols - 1)) * 1.32;
      const cz = -0.62 + (r / Math.max(1, rows - 1)) * 1.24;
      sectors.push({ c, r, cx, cz });
    }
  }

  // Fisher-Yates shuffle on sectors for varied placement while preserving sector spacing
  for (let i = sectors.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = sectors[i];
    sectors[i] = sectors[j];
    sectors[j] = tmp;
  }

  const mountains = [];
  const hills = [];
  const targetMountains = options.mountainCount || 6;
  const targetHills = options.hillCount || 6;
  const minMountainDist = options.minMountainDist || 0.38;

  const isExcluded = (nx, nz, extraPad = 0) => {
    for (let i = 0; i < exclusions.length; i++) {
      const ex = exclusions[i];
      if (Math.hypot(nx - ex.nx, nz - ex.nz) < (ex.r + extraPad)) return true;
    }
    return false;
  };

  for (let i = 0; i < sectors.length; i++) {
    const sec = sectors[i];
    const jx = (rng() - 0.5) * 0.16;
    const jz = (rng() - 0.5) * 0.14;
    const nx = Math.max(-0.84, Math.min(0.84, sec.cx + jx));
    const nz = Math.max(-0.80, Math.min(0.80, sec.cz + jz));

    if (isExcluded(nx, nz, 0.04)) continue;

    // Enforce minimum valley distance between mountains so wide passes stay open
    let tooCloseMtn = false;
    for (let m = 0; m < mountains.length; m++) {
      if (Math.hypot(nx - mountains[m].nx, nz - mountains[m].nz) < minMountainDist) {
        tooCloseMtn = true;
        break;
      }
    }

    if (mountains.length < targetMountains && !tooCloseMtn) {
      mountains.push({
        nx,
        nz,
        radSq: 0.024 + rng() * 0.014,
        peakH: (options.minPeakH || 24) + rng() * (options.peakRange || 12),
        craterR: (options.craterBase || 0.042) + rng() * 0.015,
        angle: rng() * Math.PI * 2,
        aspect: 0.72 + rng() * 0.56,
        smokeSize: 6.5 + rng() * 4.5
      });
    } else if (hills.length < targetHills) {
      hills.push({
        nx,
        nz,
        radSq: 0.028 + rng() * 0.018,
        hillH: (options.minHillH || 5.5) + rng() * (options.hillRange || 6.5)
      });
    }
  }

  return { seed, mountains, hills };
}

function getSanctuaryMountainLayout() {
  if (!_sanctuaryLayoutCache || _sanctuaryLayoutCache.seed !== _currentTerrainSeed) {
    _sanctuaryLayoutCache = _buildStratifiedTerrainLayout(_currentTerrainSeed ^ 0x51a7b3, {
      cols: 4,
      rows: 3,
      mountainCount: 6,
      hillCount: 6,
      minMountainDist: 0.36,
      minPeakH: 23,
      peakRange: 13,
      minHillH: 5.5,
      hillRange: 6.5,
      exclusions: [
        { nx: 0, nz: 0, r: 0.25 },        // Central spawn courtyard & suspension bridge
        { nx: -0.58, nz: -0.52, r: 0.16 }, // Watchtower terrace
        { nx: 0.36, nz: -0.48, r: 0.16 },  // Ancient ruins terrace
        { nx: 0.44, nz: 0.58, r: 0.22 }    // Lagoon basin
      ]
    });
  }
  return _sanctuaryLayoutCache;
}

function getVolcanicMountainLayout() {
  if (!_volcanicLayoutCache || _volcanicLayoutCache.seed !== _currentTerrainSeed) {
    _volcanicLayoutCache = _buildStratifiedTerrainLayout(_currentTerrainSeed ^ 0x9e3779b9, {
      cols: 4,
      rows: 3,
      mountainCount: 5,
      hillCount: 6,
      minMountainDist: 0.38,
      minPeakH: 26,
      peakRange: 14,
      craterBase: 0.045,
      minHillH: 4.5,
      hillRange: 6.0,
      exclusions: [
        { nx: 0, nz: 0, r: 0.24 },         // Central spawn plaza
        { nx: 0.34, nz: 0.42, r: 0.22 },   // East magma lake & basalt arch bridge
        { nx: -0.52, nz: 0.34, r: 0.18 }   // West magma cove
      ]
    });
  }
  return _volcanicLayoutCache;
}

/**
 * Shared 3D Heightmap for Nature Sanctuary ('nature_grass') and Ruined City ('ruined_city').
 * Distributes organized-random climbable Alpine/warzone mountains & rolling sloped hills across
 * the whole arena with open navigable valleys, Watchtower & Ruins terraces, gorge, and lagoon.
 */
function getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH) {
  const hw = Math.max(1, halfW || 320);
  const hh = Math.max(1, halfH || 180);
  const nx = Math.max(-1, Math.min(1, x3D / hw));
  const nz = Math.max(-1, Math.min(1, z3D / hh));

  // 1. Gentle rolling walkable hills & natural terrain undulations
  const hills = (Math.sin(nx * 2.8) * Math.cos(nz * 2.4) + Math.sin((nx + nz) * 3.8) * 0.4) * 1.6 + 1.8;

  // 2. Watchtower hill terrace (upper-left) & Ruins terrace (upper-right) with smooth climbable ramps
  const dWT = Math.hypot(nx + 0.58, nz + 0.52);
  const watchtowerHill = (1 - _sancSmooth(0.11, 0.32, dWT)) * 8.4;

  const dRU = Math.hypot(nx - 0.36, nz + 0.48);
  const ruinsHill = (1 - _sancSmooth(0.10, 0.30, dRU)) * 6.8;

  // 3. Central gorge under the suspension bridge + lower-right lagoon basin
  const dGorge = Math.hypot(nx * 1.4, nz * 1.1);
  const gorgeDip = (1 - _sancSmooth(0.06, 0.21, dGorge)) * 3.4;

  const dLagoon = Math.hypot(nx - 0.44, nz - 0.58);
  const lagoonDip = (1 - _sancSmooth(0.12, 0.24, dLagoon)) * 2.8;

  // 4. Stratified Climbable Mountains & Sloped Hills Distributed Across All Quadrants
  const layout = getSanctuaryMountainLayout();
  let mountainElev = 0;

  // Multi-octave rocky ridge modulation (smooth enough to climb effortlessly in 3D!)
  const r1 = 1 - Math.abs(Math.sin(nx * 7.2 + Math.cos(nz * 6.4) * 0.65));
  const r2 = 1 - Math.abs(Math.cos(nx * 12.5 - nz * 10.2));
  const ridgeMod = 0.72 + (r1 * 0.62 + r2 * 0.38) * 0.34;

  for (let i = 0; i < layout.mountains.length; i++) {
    const m = layout.mountains[i];
    const dx = nx - m.nx;
    const dz = nz - m.nz;
    const cosA = Math.cos(m.angle);
    const sinA = Math.sin(m.angle);
    const rx = dx * cosA - dz * sinA;
    const rz = (dx * sinA + dz * cosA) * m.aspect;
    const dSq = rx * rx + rz * rz;
    // Gradual foothill shoulder + climbable alpine peak
    const peak = Math.exp(-dSq / m.radSq) * m.peakH * ridgeMod;
    mountainElev = Math.max(mountainElev, peak);
  }

  let slopeHills = 0;
  for (let i = 0; i < layout.hills.length; i++) {
    const h = layout.hills[i];
    const dSq = Math.pow(nx - h.nx, 2) + Math.pow(nz - h.nz, 2);
    slopeHills += Math.exp(-dSq / h.radSq) * h.hillH;
  }

  return Math.max(-1.4, hills + watchtowerHill + ruinsHill - gorgeDip - lagoonDip + mountainElev + slopeHills * 0.75);
}

/**
 * Walkable terrain elevation in 3D units for Nature Sanctuary & Ruined City (no dry-land bridge).
 */
function getSanctuaryWalkableHeight3D(x3D, z3D, halfW, halfH) {
  return getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH);
}

/**
 * Free Mountain Climbing & Open Passage Collision for Sanctuary / Ruined City:
 * NO invisible walls on mountain slopes or northern ridges! Players and ground bots can
 * climb up any slope or mountain peak freely and pass cleanly between trees, pillars, and ruins.
 * Only pushes gently around the exact solid masonry wall of the Watchtower tower itself.
 */
function resolveSanctuaryCollision2D(x, y, radius, arenaWidth, arenaHeight, worldScale = 0.1) {
  const aw = arenaWidth || 6400;
  const ah = arenaHeight || 3600;
  const halfW = (aw * worldScale) / 2;
  const halfH = (ah * worldScale) / 2;
  const pad = (radius || 20) * worldScale;

  let x3D = (x * worldScale) - halfW;
  let z3D = (y * worldScale) - halfH;

  // Tight physical Watchtower stone masonry core only (r = 4.3 matches exact tower wall)
  const wtX = -halfW * 0.58;
  const wtZ = -halfH * 0.52;
  const wtMinDist = 4.3 + pad * 0.2;
  const dxW = x3D - wtX;
  const dzW = z3D - wtZ;
  const dW = Math.hypot(dxW, dzW);
  if (dW < wtMinDist && dW > 0.001) {
    x3D = wtX + (dxW / dW) * wtMinDist;
    z3D = wtZ + (dzW / dW) * wtMinDist;
  }

  const outX = Math.max(radius || 20, Math.min(aw - (radius || 20), (x3D + halfW) / worldScale));
  const outY = Math.max(radius || 20, Math.min(ah - (radius || 20), (z3D + halfH) / worldScale));
  return { x: outX, y: outY };
}

/**
 * Shared 3D Heightmap for Orbital Space Station ('orbital_station').
 * Produces multi-tiered titanium deck plateaus, sloped ramps up to reactor terraces,
 * a raised central plasma vortex dais, and front generator block terrace.
 */
function getOrbitalTerrainHeight3D(x3D, z3D, halfW, halfH) {
  const hw = Math.max(1, halfW || 320);
  const hh = Math.max(1, halfH || 180);
  const nx = Math.max(-1, Math.min(1, x3D / hw));
  const nz = Math.max(-1, Math.min(1, z3D / hh));

  // Subtle architectural deck camber
  const deckBase = (1 - _sancSmooth(0.75, 1.0, Math.max(Math.abs(nx), Math.abs(nz)))) * 0.6;

  // 1. Central Stepped Plasma Vortex Dais
  const dCenter = Math.hypot(nx, nz);
  const centerDais = (1 - _sancSmooth(0.08, 0.24, dCenter)) * 2.5;

  // 2. Three Reactor Spire Elevated Deck Terraces with Walkable Slopes
  const dRear = Math.hypot(nx, nz + 0.46);
  const rearTerrace = (1 - _sancSmooth(0.11, 0.27, dRear)) * 4.8;

  const dLeft = Math.hypot(nx + 0.38, nz - 0.06);
  const leftTerrace = (1 - _sancSmooth(0.11, 0.27, dLeft)) * 4.2;

  const dRight = Math.hypot(nx - 0.40, nz - 0.08);
  const rightTerrace = (1 - _sancSmooth(0.11, 0.27, dRight)) * 4.2;

  // 3. Front Armored Generator Vault Platform
  const dFront = Math.hypot(nx, nz - 0.58);
  const frontTerrace = (1 - _sancSmooth(0.10, 0.24, dFront)) * 2.2;

  return Math.max(0, deckBase + centerDais + rearTerrace + leftTerrace + rightTerrace + frontTerrace);
}

/**
 * Tight physical-edge collision against solid Reactor Spire steel shafts & Generator Vault,
 * with open passageways between every tower, pylon, and walkway.
 */
function resolveOrbitalCollision2D(x, y, radius, arenaWidth, arenaHeight, worldScale = 0.1) {
  const aw = arenaWidth || 6400;
  const ah = arenaHeight || 3600;
  const halfW = (aw * worldScale) / 2;
  const halfH = (ah * worldScale) / 2;
  const pad = (radius || 20) * worldScale;

  let x3D = (x * worldScale) - halfW;
  let z3D = (y * worldScale) - halfH;

  // Tight physical tower shafts only (no wide invisible buffer blocking pathways)
  const circleCores = [
    { cx: 0, cz: -halfH * 0.46, r: 6.5 + pad * 0.25 },
    { cx: -halfW * 0.38, cz: halfH * 0.06, r: 6.5 + pad * 0.25 },
    { cx: halfW * 0.40, cz: halfH * 0.08, r: 6.5 + pad * 0.25 },
    { cx: 0, cz: 0, r: 3.8 + pad * 0.2 },
    { cx: -halfW * 0.72, cz: halfH * 0.05, r: 2.0 + pad * 0.15 },
    { cx: halfW * 0.72, cz: halfH * 0.05, r: 2.0 + pad * 0.15 }
  ];
  for (let i = 0; i < circleCores.length; i++) {
    const c = circleCores[i];
    const dx = x3D - c.cx;
    const dz = z3D - c.cz;
    const dist = Math.hypot(dx, dz);
    if (dist < c.r) {
      const ang = dist > 0.001 ? Math.atan2(dz, dx) : 0;
      x3D = c.cx + Math.cos(ang) * c.r;
      z3D = c.cz + Math.sin(ang) * c.r;
    }
  }

  // Front Armored Generator Vault Box exact outer steel wall
  const gxMin = -15.5 - pad * 0.2;
  const gxMax = 15.5 + pad * 0.2;
  const gzCenter = halfH * 0.58;
  const gzMin = gzCenter - 7.8 - pad * 0.2;
  const gzMax = gzCenter + 7.8 + pad * 0.2;
  if (x3D > gxMin && x3D < gxMax && z3D > gzMin && z3D < gzMax) {
    const penL = Math.abs(x3D - gxMin);
    const penR = Math.abs(gxMax - x3D);
    const penT = Math.abs(z3D - gzMin);
    const penB = Math.abs(gzMax - z3D);
    const minP = Math.min(penL, penR, penT, penB);
    if (minP === penL) x3D = gxMin;
    else if (minP === penR) x3D = gxMax;
    else if (minP === penT) z3D = gzMin;
    else z3D = gzMax;
  }

  const outX = Math.max(radius || 20, Math.min(aw - (radius || 20), (x3D + halfW) / worldScale));
  const outY = Math.max(radius || 20, Math.min(ah - (radius || 20), (z3D + halfH) / worldScale));
  return { x: outX, y: outY };
}

/**
 * Shared 3D Heightmap for Volcanic Magma Foundry ('volcanic_foundry').
 * Uses stratified organized-random volcano peaks & rugged basalt hills spread neatly across
 * the whole island, leaving wide navigable obsidian valleys, sunken magma lakes, and climbable slopes.
 */
function getVolcanicTerrainHeight3D(x3D, z3D, halfW, halfH) {
  const hw = Math.max(1, halfW || 320);
  const hh = Math.max(1, halfH || 180);
  const nx = Math.max(-1, Math.min(1, x3D / hw));
  const nz = Math.max(-1, Math.min(1, z3D / hh));

  // 1. Rugged walkable basalt plates & natural slopes
  const basePlate = 2.0 + (Math.sin(nx * 3.6 + nz * 1.4) * Math.cos(nz * 3.2) + Math.sin(nx * 7.5 - nz * 6.5) * 0.3) * 1.4;

  // 2. Stratified Climbable Volcano Massifs & Basalt Foothills Across All Quadrants
  const layout = getVolcanicMountainLayout();
  const ridge = 0.78 + (1 - Math.abs(Math.sin(nx * 9.5 + nz * 7.5))) * 0.22 + (1 - Math.abs(Math.cos(nx * 14.0 - nz * 12.0))) * 0.12;

  let vMax = 0;
  for (let i = 0; i < layout.mountains.length; i++) {
    const m = layout.mountains[i];
    const dx = nx - m.nx;
    const dz = nz - m.nz;
    const d = Math.hypot(dx, dz);
    const body = Math.exp(-(d * d) / m.radSq) * m.peakH * ridge;
    const crater = (1 - _sancSmooth(m.craterR * 0.35, m.craterR, d)) * (m.peakH * 0.32);
    vMax = Math.max(vMax, Math.max(0, body - crater));
  }

  let hills = 0;
  for (let i = 0; i < layout.hills.length; i++) {
    const h = layout.hills[i];
    const dSq = Math.pow(nx - h.nx, 2) + Math.pow(nz - h.nz, 2);
    hills += Math.exp(-dSq / h.radSq) * h.hillH;
  }

  // 3. Sunken Glowing Magma Lakes & Lava Channel Basins (safe distance from 0,0 spawn!)
  const centerPoolDip = (1 - _sancSmooth(0.055, 0.14, Math.hypot(nx + 0.18, nz + 0.16))) * 3.4;
  const eastLakeDip = (1 - _sancSmooth(0.11, 0.23, Math.hypot(nx - 0.34, nz - 0.42))) * 4.0;
  const westCoveDip = (1 - _sancSmooth(0.08, 0.18, Math.hypot(nx + 0.52, nz - 0.34))) * 3.4;

  return Math.max(-1.6, basePlate + vMax + hills * 0.65 - centerPoolDip - eastLakeDip - westCoveDip);
}

/**
 * Shared Volcanic Lava Pools, Calderas & Lava River Geometry (in 3D scene units)
 */
function getVolcanicLavaZones(arenaWidth, arenaHeight, worldScale = 0.1) {
  const aw = arenaWidth || 6400;
  const ah = arenaHeight || 3600;
  const halfW = (aw * worldScale) / 2;
  const halfH = (ah * worldScale) / 2;

  const pools = [
    { x: -halfW * 0.18, z: -halfH * 0.16, r: halfW * 0.11, kind: 'lava_pool' },
    { x: halfW * 0.34, z: halfH * 0.42, r: halfW * 0.185, kind: 'lava_pool' },
    { x: -halfW * 0.52, z: halfH * 0.34, r: halfW * 0.125, kind: 'lava_pool' }
  ];

  const layout = getVolcanicMountainLayout();
  const calderas = (layout && layout.mountains)
    ? layout.mountains.map(m => ({
        x: m.nx * halfW,
        z: m.nz * halfH,
        r: Math.max(5.5, m.craterR * Math.min(halfW, halfH) * 0.78),
        kind: 'lava_crater'
      }))
    : [];

  const riverPoints = [];
  const riverSteps = 18;
  for (let i = 0; i <= riverSteps; i++) {
    const t = i / riverSteps;
    const rx = (-0.24 + Math.sin(t * Math.PI * 2.0) * 0.08 + Math.sin(t * Math.PI) * 0.14 + t * 0.58) * halfW;
    const rz = (-0.38 + t * 0.80) * halfH;
    riverPoints.push({ x: rx, z: rz, r: 5.2 });
  }

  return { halfW, halfH, pools, calderas, riverPoints };
}

/**
 * Returns lava hazard info when (x, y) stands directly on boiling volcanic lava
 * (returns null if jumping high over it or standing safely on the basalt arch bridge).
 */
function isPointOnVolcanicLava(x, y, arenaWidth, arenaHeight, worldScale = 0.1, jumpY = 0) {
  if (jumpY > 1.8) return null;
  const { halfW, halfH, pools, calderas, riverPoints } = getVolcanicLavaZones(arenaWidth, arenaHeight, worldScale);
  const x3D = (x * worldScale) - halfW;
  const z3D = (y * worldScale) - halfH;

  // Safe stone deck check: Natural Curved Basalt Stone Arch Bridge spanning the east magma lake
  const archCX = halfW * 0.32;
  const archCZ = halfH * 0.36;
  if (Math.abs(x3D - archCX) <= 22.0 && Math.abs(z3D - archCZ) <= 5.5) {
    return null;
  }

  for (let i = 0; i < pools.length; i++) {
    const p = pools[i];
    if (Math.hypot(x3D - p.x, z3D - p.z) <= p.r * 0.94) {
      return { onLava: true, kind: p.kind, damage: 12 };
    }
  }

  for (let i = 0; i < calderas.length; i++) {
    const c = calderas[i];
    if (Math.hypot(x3D - c.x, z3D - c.z) <= c.r * 0.9) {
      return { onLava: true, kind: c.kind, damage: 15 };
    }
  }

  for (let i = 0; i < riverPoints.length - 1; i++) {
    const a = riverPoints[i];
    const b = riverPoints[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz || 1;
    const proj = Math.max(0, Math.min(1, ((x3D - a.x) * abx + (z3D - a.z) * abz) / lenSq));
    const cx = a.x + abx * proj;
    const cz = a.z + abz * proj;
    if (Math.hypot(x3D - cx, z3D - cz) <= a.r) {
      return { onLava: true, kind: 'lava_river', damage: 10 };
    }
  }

  return null;
}

/**
 * Combined walkable ground + arched basalt rock bridge height in 3D units for Volcanic Foundry.
 */
function getVolcanicWalkableHeight3D(x3D, z3D, halfW, halfH) {
  const terrainY = getVolcanicTerrainHeight3D(x3D, z3D, halfW, halfH);
  // Natural Curved Basalt Stone Arch Bridge spanning over the lower-right magma lake
  const archCX = (halfW || 320) * 0.32;
  const archCZ = (halfH || 180) * 0.36;
  const dx = x3D - archCX;
  const dz = z3D - archCZ;
  const absX = Math.abs(dx);
  const absZ = Math.abs(dz);
  if (absX <= 22.0 && absZ <= 5.5) {
    const t = Math.max(0, Math.min(1, (dx + 22.0) / 44.0));
    const archY = 1.6 + Math.sin(t * Math.PI) * 3.6;
    return Math.max(terrainY, archY);
  }
  return terrainY;
}

/**
 * Free Volcano Slope Climbing & Open Valley Collision for Volcanic Foundry:
 * Players can freely climb up volcanic slopes to the rim and walk between every volcano,
 * boulder, and basalt column. Only steers cleanly out of the tiny boiling magma core
 * directly inside the caldera pit so players aren't trapped in boiling lava.
 */
function resolveVolcanicCollision2D(x, y, radius, arenaWidth, arenaHeight, worldScale = 0.1) {
  const aw = arenaWidth || 6400;
  const ah = arenaHeight || 3600;
  const halfW = (aw * worldScale) / 2;
  const halfH = (ah * worldScale) / 2;
  const pad = (radius || 20) * worldScale;

  let x3D = (x * worldScale) - halfW;
  let z3D = (y * worldScale) - halfH;

  // Keep players right outside only the inner boiling lava pool at the caldera bottom
  const layout = getVolcanicMountainLayout();
  for (let i = 0; i < layout.mountains.length; i++) {
    const m = layout.mountains[i];
    const cx = m.nx * halfW;
    const cz = m.nz * halfH;
    const pitR = Math.max(4.5, m.craterR * Math.min(halfW, halfH) * 0.65) + pad * 0.25;
    const dx = x3D - cx;
    const dz = z3D - cz;
    const dist = Math.hypot(dx, dz);
    if (dist < pitR) {
      const ang = dist > 0.001 ? Math.atan2(dz, dx) : Math.PI / 2;
      x3D = cx + Math.cos(ang) * pitR;
      z3D = cz + Math.sin(ang) * pitR;
    }
  }

  const outX = Math.max(radius || 20, Math.min(aw - (radius || 20), (x3D + halfW) / worldScale));
  const outY = Math.max(radius || 20, Math.min(ah - (radius || 20), (z3D + halfH) / worldScale));
  return { x: outX, y: outY };
}

function getMapThemeConfig(themeId) {
  return MAP_THEMES[themeId] || MAP_THEMES.cyber_matrix;
}

function getMapSizeConfig(sizeId) {
  return MAP_SIZES[sizeId] || MAP_SIZES.giant;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MAP_THEMES,
    MAP_SIZES,
    getMapThemeConfig,
    getMapSizeConfig,
    getTerrainSeed,
    setTerrainSeed,
    reseedMapTerrain,
    getSanctuaryMountainLayout,
    getVolcanicMountainLayout,
    getSanctuaryTerrainHeight3D,
    getSanctuaryWalkableHeight3D,
    resolveSanctuaryCollision2D,
    getOrbitalTerrainHeight3D,
    resolveOrbitalCollision2D,
    getVolcanicTerrainHeight3D,
    getVolcanicWalkableHeight3D,
    resolveVolcanicCollision2D,
    getVolcanicLavaZones,
    isPointOnVolcanicLava
  };
}
