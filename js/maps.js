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
    nameEn: 'Nature Sanctuary (Alpine Peaks, Waterfalls & Suspension Bridge)',
    tagAr: 'جبال ثلجية، شلالات، جسر معلق ومخيم',
    tagEn: 'Alpine Peaks, Waterfalls, Bridge & Camp',
    descAr: 'مجسم جزيرة محمية الطبيعة الساحرة: جبال مغطاة بالثلوج وسحب عائمة، برج مراقبة حجري، آثار قديمة، شلالات متدفقة وبحيرة بأرصفة خشبية، جسر حبال معلق، ومخيم دافئ وسط الصنوبر والأشجار الذهبية.',
    descEn: 'Living 3D Nature Sanctuary island diorama with snow-capped peaks, drifting clouds, stone watchtower, ancient ruins, cascading waterfalls, rope suspension bridge, lakeside wooden docks, and glowing campfire.',
    featuresAr: ['جبال ثلجية وبرج مراقبة وآثار قديمة', 'شلالات متدفقة وجسر حبال معلق وبحيرة', 'مخيم دافئ وأشجار صنوبر وخريفية (مناسب لكل الأجهزة)'],
    featuresEn: ['Snow Mountains, Watchtower & Stone Ruins', 'Cascading Waterfalls, Rope Bridge & Docks', 'Campfire, Pines & Autumn Trees (All Devices)'],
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
    tagEn: 'Neon Ruins, Plasma Canals & Skyscrapers',
    descAr: 'مجسم المدينة المدمرة بإضاءات النيون الساحرة: قمم وأبراج محطمة متوهجة بالنيون، برج مراقبة مضيء، آثار وجسور معلقة مضاءة بالليزر، شلالات وبحيرة بلازما زرقاء، ومخيم نيون وسط الأنقاض.',
    descEn: 'Neon-lit Ruined Cyber City island diorama: shattered monolith peaks, neon watchtower spire, glowing ruins, plasma canal waterfalls, neon suspension bridge, burn barrels & cyberpunk lights.',
    featuresAr: ['جبال وناطحات محطمة بإضاءات نيون', 'شلالات وبحيرة وجسر معلق متوهج بالنيون', 'مخيم وبراميل نار وأدخنة (متوافق مع كل الأجهزة)'],
    featuresEn: ['Neon Shattered Peaks & Skyscrapers', 'Plasma Waterfalls, Lagoons & Neon Bridge', 'Burn Barrels, Ruins & Cyber Neon Lights'],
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
    nameAr: 'المحطة الفضائية المدارية',
    nameEn: 'Orbital Space Station',
    tagAr: 'منصة تيتانيوم بالفضاء العميق',
    tagEn: 'Deep Space Titanium Platform',
    descAr: 'منصة تيتانيوم وفولاذ معلقة في مدار الفضاء الكوني العميق بهالة بلازمية بنفسجية مشعة.',
    descEn: 'Deep-space orbital titanium flight deck suspended in the cosmic void with purple plasma.',
    featuresAr: ['أبراج تيتانيوم مدارية', 'إشعاع بلازما بنفسجي', 'فضاء كوني عميق'],
    featuresEn: ['Orbital Titanium Pylons', 'Purple Plasma Radiance', 'Deep Cosmic Void'],
    icon: 'fa-satellite',
    color: '#a855f7',
    accentColor: '#a855f7',
    secondaryColor: '#c084fc',
    bg2D: '#070617',
    gridColor2D: 'rgba(168, 85, 247, 0.12)',
    borderColor2D: 'rgba(168, 85, 247, 0.85)',
    borderColor: '#a855f7',
    fogColor3D: 0x050414,
    fogColor: 0x050414,
    fogDensity: 0.004,
    ambientLightColor: 0x251c44,
    ambientColor: 0x251c44,
    ambientIntensity: 1.8,
    dirLightColor: 0xd8b4fe,
    dirLightIntensity: 2.0,
    rimLightColor: 0xa855f7,
    floorColor3D: 0x6b5b95,
    floorColor: 0x6b5b95,
    emissive3D: 0x140a28,
    floorEmissive: 0x140a28,
    metalness: 0.6,
    roughness: 0.4,
    texture: 'images/mashle_3d_floor.jpg'
  },
  volcanic_foundry: {
    id: 'volcanic_foundry',
    nameAr: 'المصنع البركاني والحمم الحارقة',
    nameEn: 'Volcanic Magma Foundry',
    tagAr: 'بازلت وحمم منصهرة متفجرة',
    tagEn: 'Basalt & Molten Magma',
    descAr: 'أرضية بركانية بازلتية داكنة مع شقوق حمم منصهرة وإضاءة بركانية نارية حارقة.',
    descEn: 'Dark basalt volcanic bedrock laced with glowing molten lava cracks and fiery embers.',
    featuresAr: ['أبراج حمم بركانية', 'شقوق منصهرة ملتهبة', 'جمر ناري متوهج'],
    featuresEn: ['Volcanic Magma Spikes', 'Glowing Molten Fissures', 'Blazing Embers'],
    icon: 'fa-fire-flame-curved',
    color: '#ff2244',
    accentColor: '#ff2244',
    secondaryColor: '#ff6600',
    bg2D: '#140607',
    gridColor2D: 'rgba(255, 34, 68, 0.14)',
    borderColor2D: 'rgba(255, 34, 68, 0.85)',
    borderColor: '#ff2244',
    fogColor3D: 0x180406,
    fogColor: 0x180406,
    fogDensity: 0.0045,
    ambientLightColor: 0x441416,
    ambientColor: 0x441416,
    ambientIntensity: 2.0,
    dirLightColor: 0xff7766,
    dirLightIntensity: 2.2,
    rimLightColor: 0xff0033,
    floorColor3D: 0x4a1818,
    floorColor: 0x4a1818,
    emissive3D: 0x300507,
    floorEmissive: 0x300507,
    metalness: 0.25,
    roughness: 0.8,
    texture: 'images/mashle_3d_floor.jpg'
  }
};

function _sancSmooth(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Shared 3D Heightmap for Nature Sanctuary ('nature_grass').
 * Produces rolling hills, Watchtower & Ruins terraces, gorge, lagoon basin,
 * and sculpted jagged Alpine mountains along the northern ridge.
 */
function getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH) {
  const hw = Math.max(1, halfW || 320);
  const hh = Math.max(1, halfH || 180);
  const nx = Math.max(-1, Math.min(1, x3D / hw));
  const nz = Math.max(-1, Math.min(1, z3D / hh));

  // 1. Gentle rolling walkable hills across the entire sanctuary
  const hills = (Math.sin(nx * 3.1) * Math.cos(nz * 2.6) + Math.sin((nx + nz) * 4.2) * 0.45) * 2.0 + 2.2;

  // 2. High Watchtower hill plateau (upper-left) with wide walkable slope
  const dWT = Math.hypot(nx + 0.58, nz + 0.52);
  const watchtowerHill = (1 - _sancSmooth(0.11, 0.34, dWT)) * 10.2;

  // 3. Elevated Ancient Ruins hill terrace (upper-right) with walkable slope
  const dRU = Math.hypot(nx - 0.36, nz + 0.48);
  const ruinsHill = (1 - _sancSmooth(0.10, 0.32, dRU)) * 7.4;

  // 4. Central gorge valley under the suspension bridge + lower-right lagoon basin
  const dGorge = Math.hypot(nx * 1.4, nz * 1.1);
  const gorgeDip = (1 - _sancSmooth(0.06, 0.22, dGorge)) * 3.8;

  const dLagoon = Math.hypot(nx - 0.44, nz - 0.58);
  const lagoonDip = (1 - _sancSmooth(0.12, 0.24, dLagoon)) * 2.8;

  // 5. Realistic jagged Northern Alpine Mountain Range (nz < -0.55)
  const northMask = _sancSmooth(-0.54, -0.97, nz);
  let mountainElev = 0;
  if (northMask > 0.001) {
    const r1 = 1 - Math.abs(Math.sin(nx * 6.2 + Math.cos(nz * 7.4) * 0.78));
    const r2 = 1 - Math.abs(Math.sin(nx * 13.5 - Math.sin(nz * 11.2) * 0.85));
    const r3 = 1 - Math.abs(Math.cos((nx + nz) * 20.5));
    const ridgeNoise = r1 * 0.60 + r2 * 0.28 + r3 * 0.12;

    const pCenter = Math.exp(-((nx * nx) / 0.085 + Math.pow(nz + 0.90, 2) / 0.045));
    const pWest = Math.exp(-(Math.pow(nx + 0.50, 2) / 0.075 + Math.pow(nz + 0.88, 2) / 0.045));
    const pEast = Math.exp(-(Math.pow(nx - 0.46, 2) / 0.075 + Math.pow(nz + 0.89, 2) / 0.045));

    const massif = 24 + pCenter * 52 + pWest * 36 + pEast * 34;
    mountainElev = northMask * massif * (0.42 + ridgeNoise * 0.78);
  }

  // Slight western & eastern foothill cliffs framing the sanctuary rim
  const rimSlope = (_sancSmooth(0.84, 1.0, Math.abs(nx)) * _sancSmooth(-0.1, -0.85, nz)) * 18.0;

  return Math.max(-1.6, hills + watchtowerHill + ruinsHill - gorgeDip - lagoonDip + mountainElev + rimSlope);
}

/**
 * Combined walkable ground + suspension bridge height in 3D units for Nature Sanctuary.
 */
function getSanctuaryWalkableHeight3D(x3D, z3D, halfW, halfH) {
  const terrainY = getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH);
  // Central Suspension Bridge spanning across the center gorge (|x3D| <= 20, |z3D| <= 4.6)
  const absX = Math.abs(x3D);
  const absZ = Math.abs(z3D);
  if (absX <= 20.0 && absZ <= 4.6) {
    const t = Math.max(0, Math.min(1, (x3D + 17.0) / 34.0));
    const deckSag = -Math.sin(t * Math.PI) * 0.7;
    const rawBridgeY = 4.6 + deckSag;
    const rampBlend = absX > 16.0 ? (1 - _sancSmooth(16.0, 20.0, absX)) : 1.0;
    const blendedBridgeY = terrainY + (rawBridgeY - terrainY) * rampBlend;
    return Math.max(terrainY, blendedBridgeY);
  }
  return terrainY;
}

/**
 * Smooth sliding collision against steep Alpine mountain walls and solid Watchtower base.
 */
function resolveSanctuaryCollision2D(x, y, radius, arenaWidth, arenaHeight, worldScale = 0.1) {
  const aw = arenaWidth || 6400;
  const ah = arenaHeight || 3600;
  const halfW = (aw * worldScale) / 2;
  const halfH = (ah * worldScale) / 2;
  const pad = (radius || 20) * worldScale;

  let x3D = (x * worldScale) - halfW;
  let z3D = (y * worldScale) - halfH;

  // 1. Solid Mountain Steep Wall Limit (heights above 13.8 are impassable steep cliffs)
  const maxClimbHeight = 13.8;
  for (let iter = 0; iter < 5; iter++) {
    const h = getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH);
    if (h <= maxClimbHeight) break;
    const eps = 1.6;
    const gx = getSanctuaryTerrainHeight3D(x3D + eps, z3D, halfW, halfH) - getSanctuaryTerrainHeight3D(x3D - eps, z3D, halfW, halfH);
    const gz = getSanctuaryTerrainHeight3D(x3D, z3D + eps, halfW, halfH) - getSanctuaryTerrainHeight3D(x3D, z3D - eps, halfW, halfH);
    const gLen = Math.hypot(gx, gz);
    const step = Math.min(4.5, Math.max(0.8, (h - maxClimbHeight) * 0.45));
    if (gLen > 0.001) {
      x3D -= (gx / gLen) * step;
      z3D -= (gz / gLen) * step;
    } else {
      z3D += step;
    }
  }

  // Clamp outside far northern mountain massif safety line
  const safeNorthZ = -halfH * 0.56 + pad * 0.35;
  if (z3D < safeNorthZ && getSanctuaryTerrainHeight3D(x3D, z3D, halfW, halfH) > maxClimbHeight) {
    z3D = safeNorthZ;
  }

  // 2. Solid Watchtower masonry cylinder base
  const wtX = -halfW * 0.58;
  const wtZ = -halfH * 0.52;
  const wtMinDist = 5.4 + pad * 0.4;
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
    getSanctuaryTerrainHeight3D,
    getSanctuaryWalkableHeight3D,
    resolveSanctuaryCollision2D
  };
}
