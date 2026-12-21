/**
 * Cyber Vanguard - Enemy Robots & Multi-Tier Boss Engine
 * 9 Regular Robot Classes + 4 Epic Boss Archetypes with Difficulty Scaling
 * Features: Laser snipers, spider mechs, shielded vanguards, mortar artillery, EMP shockwaves, enrage phases
 */

const ENEMY_TYPES = {
  SCOUT: {
    type: 'scout',
    nameAr: 'درون الاستطلاع النفاث',
    nameEn: 'Jet Scout Drone',
    maxHp: 70,
    speed: 2.2,
    radius: 13,
    color: '#ff007f', // Hot Pink / Magenta (High contrast!)
    glow: 'rgba(255, 0, 127, 0.95)',
    damage: 20,
    score: 30,
    scrapDrop: 1
  },
  ASSAULT: {
    type: 'assault',
    nameAr: 'الجندي الآلي المقاتل',
    nameEn: 'Assault Android',
    maxHp: 140,
    speed: 1.5,
    radius: 16,
    color: '#ff3300', // Blazing Scarlet / Crimson Red
    glow: 'rgba(255, 51, 0, 0.95)',
    damage: 26,
    score: 60,
    scrapDrop: 2,
    fireInterval: 1200
  },
  KAMIKAZE: {
    type: 'kamikaze',
    nameAr: 'الروبوت الانتحاري النفاث',
    nameEn: 'Kamikaze Exploder',
    maxHp: 85,
    speed: 2.6,
    radius: 14,
    color: '#ff0033', // Intense Blood Red Flash
    glow: 'rgba(255, 0, 51, 0.98)',
    damage: 65,
    score: 70,
    scrapDrop: 2
  },
  SPIDER: {
    type: 'spider',
    nameAr: 'الروبوت العنكبوتي السريع',
    nameEn: 'Arachnid Scuttler',
    maxHp: 125,
    speed: 2.1,
    radius: 15,
    color: '#ccff00', // Toxic Acid Lime / Electric Neon Green
    glow: 'rgba(204, 255, 0, 0.95)',
    damage: 24,
    score: 75,
    scrapDrop: 2,
    fireInterval: 1400
  },
  SNIPER: {
    type: 'sniper',
    nameAr: 'قناص السايبر بعيد المدى',
    nameEn: 'Cyber Railgun Sniper Bot',
    maxHp: 150,
    speed: 1.1,
    radius: 16,
    color: '#ff0055', // Laser Ruby Red
    glow: 'rgba(255, 0, 85, 0.98)',
    damage: 120, // Balanced sniper railgun shot
    score: 160,
    scrapDrop: 5,
    fireInterval: 2400
  },
  ROCKET: {
    type: 'rocket',
    nameAr: 'روبوت الصواريخ الفتاكة',
    nameEn: 'Heavy Rocket Launcher Bot',
    maxHp: 220,
    speed: 1.3,
    radius: 19,
    color: '#ff4500', // Blazing Rocket Flame Orange
    glow: 'rgba(255, 69, 0, 0.95)',
    damage: 85, // Balanced rocket explosive damage
    score: 140,
    scrapDrop: 4,
    fireInterval: 1900
  },
  SHIELD: {
    type: 'shield',
    nameAr: 'المدرع بحاجز طاقي',
    nameEn: 'Shielded Vanguard Bot',
    maxHp: 240,
    speed: 1.2,
    radius: 18,
    color: '#ff9900', // Solar Amber / Gold
    glow: 'rgba(255, 153, 0, 0.95)',
    damage: 30,
    score: 110,
    scrapDrop: 4,
    fireInterval: 1500
  },
  MORTAR: {
    type: 'mortar',
    nameAr: 'روبوت الهاون الآلي',
    nameEn: 'Artillery Mortar Mech',
    maxHp: 260,
    speed: 1.0,
    radius: 20,
    color: '#ff5500', // Lava Magma Orange
    glow: 'rgba(255, 85, 0, 0.95)',
    damage: 50,
    score: 130,
    scrapDrop: 4,
    fireInterval: 2600
  },
  TITAN: {
    type: 'titan',
    nameAr: 'المدرع الفولاذي الثقيل',
    nameEn: 'Heavy Titan Mech',
    maxHp: 420,
    speed: 0.9,
    radius: 25,
    color: '#e024c3', // Neon Fuchsia / Royal Purple
    glow: 'rgba(224, 36, 195, 0.95)',
    damage: 45,
    score: 150,
    scrapDrop: 6,
    fireInterval: 1600
  },
  MIRROR_SHIELD: {
    type: 'mirror_shield',
    nameAr: 'روبوت الدرع العاكس',
    nameEn: 'Chrono Mirror Shield Bot',
    maxHp: 280,
    speed: 1.3,
    radius: 19,
    color: '#00ffff', // Chrome Cyan / Mirror Crystal Silver
    glow: 'rgba(0, 255, 255, 0.95)',
    damage: 38,
    score: 140,
    scrapDrop: 5,
    fireInterval: 1500
  },
  NANO: {
    type: 'nano',
    nameAr: 'سرب النانو درون السريع',
    nameEn: 'Nano Swarm Drone',
    maxHp: 35,
    speed: 2.7,
    radius: 9,
    color: '#ffe600', // High-Voltage Canary Yellow
    glow: 'rgba(255, 230, 0, 0.95)',
    damage: 10,
    score: 20,
    scrapDrop: 1
  },
  SHOTGUN: {
    type: 'shotgun',
    nameAr: 'جندي الشوتجن التكتيكي',
    nameEn: 'Shotgun Vanguard Soldier',
    maxHp: 180,
    speed: 1.55,
    radius: 17,
    color: '#f97316', // Fiery Combat Orange
    glow: 'rgba(249, 115, 22, 0.95)',
    damage: 26, // 8 pellets x 26 damage
    score: 95,
    scrapDrop: 3,
    fireInterval: 1700
  },
  KING_SNIPER: {
    type: 'king_sniper',
    nameAr: 'قناص الملوك النخبة',
    nameEn: 'Sovereign King Marksman',
    maxHp: 210,
    speed: 1.05,
    radius: 17,
    color: '#eab308', // Royal Gold
    glow: 'rgba(234, 179, 8, 0.98)',
    damage: 220, // Devastating king sniper shot
    score: 220,
    scrapDrop: 6,
    fireInterval: 3600
  },
  TESLA: {
    type: 'tesla',
    nameAr: 'جندي عاصفة التسلا',
    nameEn: 'Tesla Storm Trooper',
    maxHp: 165,
    speed: 1.5,
    radius: 16,
    color: '#06b6d4', // Cyan Lightning
    glow: 'rgba(6, 182, 212, 0.95)',
    damage: 32,
    score: 110,
    scrapDrop: 3,
    fireInterval: 1350
  },
  HOMING: {
    type: 'homing',
    nameAr: 'جندي الصواريخ الموجهة',
    nameEn: 'Homing Missile Seeker',
    maxHp: 195,
    speed: 1.35,
    radius: 18,
    color: '#f43f5e', // Crimson Rose Swarm
    glow: 'rgba(244, 63, 94, 0.95)',
    damage: 36,
    score: 130,
    scrapDrop: 4,
    fireInterval: 2200
  },
  VORTEX: {
    type: 'vortex',
    nameAr: 'جندي فورتكس الجاذبية',
    nameEn: 'Vortex Singularity Mech',
    maxHp: 250,
    speed: 1.1,
    radius: 19,
    color: '#a855f7', // Quantum Violet
    glow: 'rgba(168, 85, 247, 0.95)',
    damage: 52,
    score: 150,
    scrapDrop: 5,
    fireInterval: 2800
  },
  ENDO_CLAW: {
    type: 'endo_claw',
    nameAr: 'ساحق المخالب الحديدي',
    nameEn: 'Endo-Reaper Claw',
    maxHp: 215,
    speed: 1.95,
    radius: 17,
    color: '#ff1f1f', // Blazing Crimson Terminator Eye Red
    glow: 'rgba(255, 31, 31, 0.96)',
    damage: 34,
    score: 125,
    scrapDrop: 4,
    fireInterval: 780, // Melee hand/claw swipe cooldown (hands only!)
    meleeOnly: true
  }
};

// Epic Boss Archetypes with Balanced Movement Speed & Difficulty Scaling
const BOSS_ARCHETYPES = {
  goliath: {
    type: 'boss_goliath',
    nameAr: 'العملاق الفولاذي أوميغا',
    nameEn: 'Goliath Titan Omega',
    maxHp: 9500,
    speed: 0.85,
    radius: 42,
    color: '#ffd700', // Solar Gold
    glow: 'rgba(255, 215, 0, 0.98)',
    damage: 160,
    score: 1200,
    scrapDrop: 45,
    fireInterval: 600
  },
  hydra: {
    type: 'boss_hydra',
    nameAr: 'الهيدرا السايبرية المدمرة',
    nameEn: 'Cyber Hydra Dreadnought',
    maxHp: 14500,
    speed: 0.90,
    radius: 46,
    color: '#00ff55', // Toxic Radioactive Green
    glow: 'rgba(0, 255, 85, 0.98)',
    damage: 200,
    score: 2000,
    scrapDrop: 65,
    fireInterval: 500
  },
  apex: {
    type: 'boss_apex',
    nameAr: 'آمر الدمار الشامل إيبكس',
    nameEn: 'Apex Mecha Destroyer',
    maxHp: 20500,
    speed: 0.95,
    radius: 48,
    color: '#ff0055', // Flaming Crimson Ruby
    glow: 'rgba(255, 0, 85, 0.98)',
    damage: 250,
    score: 3000,
    scrapDrop: 90,
    fireInterval: 440
  },
  overlord: {
    type: 'boss_overlord',
    nameAr: 'حاكم السايبر الأعلى',
    nameEn: 'Chrono Overlord Prime',
    maxHp: 28000,
    speed: 1.05,
    radius: 50,
    color: '#a855f7', // Imperial Neon Violet
    glow: 'rgba(168, 85, 247, 0.98)',
    damage: 300,
    score: 4500,
    scrapDrop: 120,
    fireInterval: 380
  }
};

class Enemy {
  static nextId = 0;

  constructor(x, y, config, difficultyMultiplier = 1.0, isBoss = false, diffKey = 'medium') {
    this.id = 'e_' + (++Enemy.nextId);
    this.x = x;
    this.y = y;
    this.config = config;
    this.isBoss = isBoss;
    this.type = config.type;
    this.diffKey = diffKey;
    this.diffMultiplier = difficultyMultiplier;

    // Aerial Flight Drone classification: Only flying robots can cross over water!
    this.isFlying = (this.type === 'scout' || this.type === 'nano' || this.type === 'kamikaze');
    this.meleeOnly = !!(config && config.meleeOnly);
    this.meleeSwingTimer = 0;
    this.meleeComboSide = 1;

    // HP & Scaling
    this.maxHp = Math.round(config.maxHp * difficultyMultiplier);
    this.hp = this.maxHp;

    // Movement speed calibrated logically according to chosen difficulty level
    let diffSpeedMult = 1.0;
    if (typeof DIFFICULTY_CONFIG !== 'undefined' && DIFFICULTY_CONFIG[diffKey] && typeof DIFFICULTY_CONFIG[diffKey].speedMultiplier === 'number') {
      diffSpeedMult = DIFFICULTY_CONFIG[diffKey].speedMultiplier;
    } else {
      diffSpeedMult = Math.min(1.35, Math.max(0.8, Math.sqrt(difficultyMultiplier)));
    }
    this.speed = config.speed * diffSpeedMult;
    this.radius = config.radius;
    this.color = config.color;
    this.glow = config.glow;
    this.damage = Math.round(config.damage * difficultyMultiplier);
    this.score = config.score;
    this.scrapDrop = config.scrapDrop;

    // Timers & AI states
    this.lastShotTime = performance.now() + Math.random() * 800;
    this.angle = 0;
    this.angularVelocity = 0;
    this.bankAngle = 0;
    this.targetAngle = 0;
    this.dead = false;
    this.hitFlash = 0;
    this.animPhase = Math.random() * 10;

    // Dramatic Video-Style Underground Emergence Timeline (5 phases: Crack -> Hand Punch -> Head+Exhaust -> Pushup -> Stand)
    this.emergeDuration = isBoss ? 2450 : (this.isFlying ? 1500 : 2050);
    this.emergeTimer = this.emergeDuration;
    this.isEmerging = true;
    this.emergeProgress = 0;
    this.emergeMoundAlpha = 1.0;
    this._emergeParticleTick = 0;
    this._emergeBurstFlags = { hand: false, head: false };

    // Sniper lock-on targeting
    this.isSniperAiming = false;
    this.sniperAimStart = 0;
    this.sniperTargetAngle = 0;

    // Kamikaze charge timer
    this.isDetonating = false;
    this.detonateTimer = 0;

    // Boss special attack timer & Enrage mode
    this.bossPatternTimer = 0;
    this.isEnraged = false;
    this.lastShockwaveTime = performance.now();
    this.lastMinionSummon = performance.now();
    this.lastArtilleryTime = performance.now();

    // Cyber Hacking Reprogramming State
    this.isHacked = false;
    this.hackedTimer = 0;
    this.hackedMaxTime = 0;
    this.hackedTarget = null;
  }

  hack(durationMs = 8000) {
    this.isHacked = true;
    this.hackedTimer = durationMs;
    this.hackedMaxTime = durationMs;
    if (window.audio && typeof audio.playHackSuccess === 'function') {
      audio.playHackSuccess();
    }
    particleSystem.createExplosion(this.x, this.y, '#00ff88', 35, 6);
    particleSystem.createFloatingText(this.x, this.y - 35, this.isBoss ? '⚡ BOSS OVERRIDDEN! 🤖' : '🤖 REPROGRAMMED ALLY! ⚡', '#00ff88', 18);
  }

  detonateEMP(allEnemies) {
    particleSystem.createExplosion(this.x, this.y, '#00ff88', 55, 9);
    particleSystem.createShockwave(this.x, this.y, 160, 6, 0, '#00ff88');
    particleSystem.createFloatingText(this.x, this.y - 30, '💥 EMP CORE DETONATION! 💥', '#00ff88', 22);
    if (window.audio) audio.playExplosion(1.4);

    const empRadius = 160;
    const empDmg = this.isBoss ? 600 : 250;

    for (const e of (allEnemies || [])) {
      if (e !== this && !e.dead && !e.isHacked) {
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < empRadius) {
          const dmg = Math.round(empDmg * (1 - d / empRadius));
          particleSystem.createDamageNumber(e.x, e.y, dmg, true);
          particleSystem.createLightningArc(this.x, this.y, e.x, e.y, '#00ff88');
          if (e.takeDamage(dmg, 'explosion', 'rocket')) {
            if (window.game) window.game.handleKill(e);
          }
        }
      }
    }

    if (!this.isBoss) {
      this.hp = 0;
      this.dead = true;
      if (window.game) window.game.handleKill(this);
    } else {
      this.hp = Math.max(0, this.hp - 400);
    }
  }

  takeDamage(amount, hitAngle = null, projType = null) {
    // One-Hit KO Mutator for regular robots
    if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.oneHitKO && !this.isBoss) {
      amount = 9999;
    }

    // Mirror Shield Bot Reflection Mechanics:
    if (this.type === 'mirror_shield' && !this.isHacked) {
      const isExplosive = (projType === 'rocket' || projType === 'nuke' || projType === 'vortex' || projType === 'ego_cannon' || hitAngle === 'explosion');
      if (!isExplosive) {
        // REFLECT back towards player!
        if (window.game && window.game.player) {
          const p = window.game.player;
          const refAng = Math.atan2(p.y - this.y, p.x - this.x);
          const rSpd = 14;
          const refVx = Math.cos(refAng) * rSpd;
          const refVy = Math.sin(refAng) * rSpd;
          window.game.enemyProjectiles.push(new Projectile(this.x, this.y, refVx, refVy, {
            damage: Math.max(15, Math.round(amount * 0.7)),
            color: '#00ffff',
            glow: 'rgba(0, 255, 255, 0.95)',
            type: 'bullet'
          }, true));
        }
        particleSystem.createSparks(this.x, this.y, '#00ffff', 8);
        particleSystem.createFloatingText(this.x, this.y - 25, '🛡️ REFLECTED! USE ROCKETS! 💥', '#00ffff', 14);
        if (window.audio && typeof audio.playShieldReflect === 'function') audio.playShieldReflect();
        return false; // Immune to non-explosive direct shots!
      } else {
        // Explosive impact shatters the reflective crystal barrier!
        particleSystem.createExplosion(this.x, this.y, '#00ffff', 35, 7);
        particleSystem.createFloatingText(this.x, this.y - 30, '💥 SHIELD SHATTERED!', '#ffe600', 16);
      }
    }

    // Shield Vanguard frontal deflection check (Front 120-degree arc)
    if (this.type === 'shield' && hitAngle !== null) {
      // Calculate angle difference between hit direction and shield front
      const angleDiff = Math.abs(Math.atan2(Math.sin(hitAngle - (this.angle + Math.PI)), Math.cos(hitAngle - (this.angle + Math.PI))));
      if (angleDiff < 1.05) { // ~60 deg each side
        // Deflected!
        particleSystem.createSparks(this.x + Math.cos(this.angle) * this.radius, this.y + Math.sin(this.angle) * this.radius, '#38bdf8', 6);
        if (window.audio) audio.playShieldDeflect();
        return false;
      }
    }

    this.hp -= amount;
    this.hitFlash = 4;
    particleSystem.createSparks(this.x, this.y, this.color, 4);
    if (window.audio) audio.playRobotHit();

    // Check Boss Enrage Mode
    if (this.isBoss && !this.isEnraged) {
      const enrageThreshold = this.diffKey === 'insane' ? 0.7 : (this.diffKey === 'impossible' ? 0.6 : 0.45);
      if (this.hp / this.maxHp <= enrageThreshold) {
        this.isEnraged = true;
        this.speed *= 1.25;
        particleSystem.createFloatingText(this.x, this.y - 40, '⚡ ENRAGED! ⚡', '#ff0055', 22);
        particleSystem.triggerScreenShake(12, 350);
        if (window.audio) audio.playBossEnrage();
      }
    }

    if (this.hp <= 0 && !this.dead) {
      this.hp = 0;
      this.dead = true;
      return true; // Died
    }
    return false;
  }

  update(player, enemyProjectiles, allEnemies, canvasW, canvasH) {
    if (this.dead) return;

    if (this.hitFlash > 0) this.hitFlash--;
    if (this.meleeSwingTimer > 0) this.meleeSwingTimer = Math.max(0, this.meleeSwingTimer - 16.67);
    this.animPhase += 0.1;

    // Fade residual grave crack mound smoothly once emerged
    if (!this.isEmerging && this.emergeMoundAlpha > 0) {
      this.emergeMoundAlpha = Math.max(0, this.emergeMoundAlpha - 0.02);
    }

    // Dramatic Video-Style Underground Emergence Sequence
    if (this.isEmerging) {
      const emergeStep = (player && player.skinId === 'time_emperor') ? 10 : 16.67;
      this.emergeTimer = Math.max(0, this.emergeTimer - emergeStep);
      this.emergeProgress = Math.max(0, Math.min(1, 1 - (this.emergeTimer / Math.max(1, this.emergeDuration))));

      // Slowly turn head/body toward player as it claws out of the grave
      if (player) {
        const aimAng = Math.atan2(player.y - this.y, player.x - this.x);
        let diff = aimAng - this.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.angle += Math.max(-0.08, Math.min(0.08, diff * 0.25));
      }

      this._emergeParticleTick = (this._emergeParticleTick || 0) + 1;
      if (typeof particleSystem !== 'undefined') {
        if (!this._emergeBurstFlags) this._emergeBurstFlags = { hand: false, head: false };
        if (this.emergeProgress >= 0.14 && !this._emergeBurstFlags.hand && typeof particleSystem.createEmergeBurst === 'function') {
          this._emergeBurstFlags.hand = true;
          particleSystem.createEmergeBurst(this.x, this.y, '#ff5500', false);
        }
        if (this.emergeProgress >= 0.50 && !this._emergeBurstFlags.head && typeof particleSystem.createEmergeStepDebris === 'function') {
          this._emergeBurstFlags.head = true;
          particleSystem.createEmergeStepDebris(this.x, this.y, 0.75, '#ffaa22');
        }
        if (this._emergeParticleTick % 3 === 0 && typeof particleSystem.createEmergeStepDebris === 'function') {
          particleSystem.createEmergeStepDebris(this.x, this.y, this.emergeProgress, this.color);
        }
      }

      // Delay first shot / melee swing cleanly until standing above ground
      this.lastShotTime = performance.now() + 350;

      if (this.emergeTimer <= 0) {
        this.isEmerging = false;
        this.emergeProgress = 1.0;
        if (typeof particleSystem !== 'undefined' && typeof particleSystem.createEmergeBurst === 'function') {
          particleSystem.createEmergeBurst(this.x, this.y, this.color, this.isBoss);
        }
      }
      return;
    }

    // Continuous subtle exhaust smoke & shoulder sparks for Endo-Reaper Claw robot
    if (this.type === 'endo_claw' && typeof particleSystem !== 'undefined') {
      this._endoFxTick = (this._endoFxTick || 0) + 1;
      if (this._endoFxTick % 14 === 0 && particleSystem.smokePuffs && particleSystem.smokePuffs.length < particleSystem.MAX_SMOKE && typeof SmokePuff !== 'undefined') {
        const perpX = -Math.sin(this.angle);
        const perpY = Math.cos(this.angle);
        [-1, 1].forEach(side => {
          const sx = this.x + perpX * side * (this.radius * 0.55) - Math.cos(this.angle) * 5;
          const sy = this.y + perpY * side * (this.radius * 0.55) - Math.sin(this.angle) * 5;
          const sm = new SmokePuff(sx, sy, -Math.PI / 2 + (Math.random() - 0.5) * 0.6, 1.1, 4.5 + Math.random() * 2.5);
          sm.color = 'rgba(205, 214, 224, ';
          particleSystem.smokePuffs.push(sm);
        });
      }
      if (this._endoFxTick % 22 === 0 && typeof particleSystem.createSparks === 'function') {
        particleSystem.createSparks(this.x, this.y, '#ffaa22', 2);
      }
    }

    const prevX = this.x;
    const prevY = this.y;

    // Superpower Speed Modifiers: Quantum Time Dilation (40% Slow) & Frost King Freeze
    let speedMult = 1.0;
    if (player && player.skinId === 'time_emperor') {
      speedMult *= 0.6;
    }
    if (this.isFrozen) {
      speedMult *= 0.3;
      if (!this.frozenTimer) this.frozenTimer = 1800;
      this.frozenTimer -= 16;
      if (this.frozenTimer <= 0) this.isFrozen = false;
    }
    const moveSpeed = this.speed * speedMult;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const distToPlayer = Math.hypot(dx, dy);

    // Compute desired facing angle toward target (player or bridge ramp)
    let desiredAngle = Math.atan2(dy, dx);

    // Ground Robot River Bridge Navigation:
    // Ground robots cannot step into or walk over water; only flying robots can cross over water!
    // When separated from the player by the river or crossing the bridge, ground robots path towards and cross via the central bridge.
    let moveAngle = desiredAngle;
    let isCrossingRiver = false;
    if (!this.isFlying && window.game && (window.game.mapThemeId === 'emerald_river_bridges' || window.game.mapThemeId === 'nature_grass')) {
      const g = window.game;
      const bridges = (typeof g.getBridgesList === 'function') ? g.getBridgesList() : null;
      if (bridges && bridges.length > 0) {
        const b = bridges[0];
        const riverX = (typeof g.getRiverCenterX === 'function') ? g.getRiverCenterX(this.y) : (canvasW * 0.5);
        const pRiverX = (typeof g.getRiverCenterX === 'function') ? g.getRiverCenterX(player.y) : (canvasW * 0.5);
        const onBridge = (this.x >= b.x - 15 && this.x <= b.x + b.w + 15 && this.y >= b.y && this.y <= b.y + b.h);
        const enemyWest = this.x < b.x;
        const enemyEast = this.x > b.x + b.w;
        const playerWest = player.x < riverX;
        const playerEast = player.x > riverX;

        // Spread traffic slightly along bridge width (center is b.centerY)
        const laneOffset = this.isBoss ? 0 : (((this.id ? parseInt(this.id.replace(/\D/g, '')) || 0 : 0) % 5 - 2) * 16);

        if (enemyWest && playerEast) {
          isCrossingRiver = true;
          // Guide robot smoothly onto the West bridge ramp
          moveAngle = Math.atan2((b.centerY + laneOffset) - this.y, (b.x + 30) - this.x);
        } else if (enemyEast && playerWest) {
          isCrossingRiver = true;
          // Guide robot smoothly onto the East bridge ramp
          moveAngle = Math.atan2((b.centerY + laneOffset) - this.y, (b.x + b.w - 30) - this.x);
        } else if (onBridge) {
          // On bridge deck: advance across the bridge over the water to the destination bank
          if (playerEast && this.x < b.x + b.w + 20) {
            isCrossingRiver = true;
            moveAngle = Math.atan2(b.centerY - this.y, (b.x + b.w + 50) - this.x);
          } else if (playerWest && this.x > b.x - 20) {
            isCrossingRiver = true;
            moveAngle = Math.atan2(b.centerY - this.y, (b.x - 50) - this.x);
          } else if (!playerWest && !playerEast) {
            // Player is on the bridge too! Advance directly at player
            isCrossingRiver = true;
            moveAngle = Math.atan2(player.y - this.y, player.x - this.x);
          }
        }

        if (isCrossingRiver) {
          desiredAngle = moveAngle;
        }
      }
    }

    // =========================================================================
    // REALISTIC TURNING INERTIA & AERODYNAMIC FLIGHT BANKING (فيزياء الدوران والانعطاف)
    // =========================================================================
    if (!this.isSniperAiming) {
      let angleDiff = desiredAngle - this.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      // Realistic Angular Turn Rate Limits (Slew Limits):
      // Airplanes (scout, nano, kamikaze) have smooth aerodynamic turning inertia with flight curves
      // Ground soldiers have tactical crisp pivoting
      const maxTurn = this.isFlying ? (this.type === 'kamikaze' ? 0.082 : (this.type === 'nano' ? 0.095 : 0.062)) : 0.16;
      const turnStep = Math.max(-maxTurn, Math.min(maxTurn, angleDiff * (this.isFlying ? 0.38 : 0.72)));
      this.angle += turnStep;
      this.angularVelocity = turnStep;

      // Aerodynamic Flight Banking for Supersonic Airplanes:
      // When banking into turns, jet rolls proportionally into the turn (-0.75 to +0.75 rad)
      if (this.isFlying) {
        const targetBank = Math.max(-0.75, Math.min(0.75, this.angularVelocity * 14.5));
        this.bankAngle += (targetBank - this.bankAngle) * 0.18;
      } else {
        this.bankAngle = 0;
      }
    }

    // Repulsion from other enemies (avoid stacking)
    let repX = 0;
    let repY = 0;
    for (const other of allEnemies) {
      if (other !== this && !other.dead) {
        const odx = this.x - other.x;
        const ody = this.y - other.y;
        const odist = Math.hypot(odx, ody);
        const minDist = this.radius + other.radius + 3;
        if (odist < minDist && odist > 0) {
          const force = (minDist - odist) / minDist;
          repX += (odx / odist) * force * 1.6;
          repY += (ody / odist) * force * 1.6;
        }
      }
    }

    const now = performance.now();
    const effectiveFireInterval = (this.config.fireInterval || 1500) * (this.isEnraged ? 0.65 : 1.0);

    // ==========================================
    // 1. SCOUT & NANO DRONES (Direct Chase)
    // ==========================================
    if (this.type === 'scout' || this.type === 'nano') {
      this.x += (Math.cos(this.angle) * moveSpeed) + repX;
      this.y += (Math.sin(this.angle) * moveSpeed) + repY;
    }

    // ==========================================
    // 1b. ENDO-REAPER CLAW (Hands-Only Melee Brawler — NO Weapons/Projectiles!)
    // ==========================================
    else if (this.type === 'endo_claw') {
      const chaseAngle = isCrossingRiver ? moveAngle : this.angle;
      const meleeReach = this.radius + 36;
      const lungeMult = (!isCrossingRiver && distToPlayer < 140) ? 1.26 : 1.05;
      if (distToPlayer > meleeReach * 0.65 || isCrossingRiver) {
        this.x += (Math.cos(chaseAngle) * moveSpeed * lungeMult) + repX;
        this.y += (Math.sin(chaseAngle) * moveSpeed * lungeMult) + repY;
      } else {
        this.x += repX * 0.4;
        this.y += repY * 0.4;
      }

      if (!isCrossingRiver && distToPlayer <= meleeReach + 12 && now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        this.meleeSwingTimer = 340;
        this.meleeComboSide *= -1;
        // Lunge slightly into the claw strike
        this.x += Math.cos(this.angle) * 8;
        this.y += Math.sin(this.angle) * 8;
        player.takeDamage(this.damage);
        if (typeof particleSystem !== 'undefined') {
          const hitX = player.x - Math.cos(this.angle) * 6;
          const hitY = player.y - Math.sin(this.angle) * 6;
          if (typeof particleSystem.createSparks === 'function') {
            particleSystem.createSparks(hitX, hitY, '#ff3322', 10);
          }
          if (typeof particleSystem.createFloatingText === 'function') {
            particleSystem.createFloatingText(hitX, hitY - 14, '🩸 CLAW!', '#ff3333', 14);
          }
        }
        if (window.audio && typeof audio.playRobotHit === 'function') {
          audio.playRobotHit();
        }
      }
    }

    // ==========================================
    // 2. KAMIKAZE EXPLODER
    // ==========================================
    else if (this.type === 'kamikaze') {
      if (distToPlayer < 85 && !this.isDetonating) {
        this.isDetonating = true;
        this.detonateTimer = now + 850;
      }

      if (this.isDetonating) {
        this.speed = Math.max(7.25, this.config.speed * 1.3);
        if (now > this.detonateTimer) {
          this.dead = true;
          particleSystem.createExplosion(this.x, this.y, '#ff3366', 38, 8);
          if (window.audio) audio.playExplosion(1.4);
          if (distToPlayer < 95) {
            player.takeDamage(this.damage);
          }
          return;
        }
      }

      this.x += (Math.cos(this.angle) * this.speed) + repX;
      this.y += (Math.sin(this.angle) * this.speed) + repY;
    }

    // ==========================================
    // 3. ASSAULT ANDROID (Tactical Kite & Laser)
    // ==========================================
    else if (this.type === 'assault') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 210) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      } else if (distToPlayer < 140) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else {
        // Strafe
        this.x += (Math.cos(this.angle + Math.PI / 2) * this.speed * 0.85) + repX;
        this.y += (Math.sin(this.angle + Math.PI / 2) * this.speed * 0.85) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const pSpeed = 6.8;
        const vx = Math.cos(this.angle) * pSpeed;
        const vy = Math.sin(this.angle) * pSpeed;
        enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
          damage: this.damage,
          color: '#00f0ff',
          glow: 'rgba(0, 240, 255, 0.8)',
          type: 'bullet'
        }, true));
        if (window.audio) audio.playBlaster();
      }
    }

    // ==========================================
    // 4. SPIDER MECHA (Rapid Scuttle & Triple Darts)
    // ==========================================
    else if (this.type === 'spider') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 160) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      } else {
        this.x += (Math.cos(this.angle + Math.PI / 2) * this.speed) + repX;
        this.y += (Math.sin(this.angle + Math.PI / 2) * this.speed) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        [-0.22, 0, 0.22].forEach(offset => {
          const vx = Math.cos(this.angle + offset) * 6.2;
          const vy = Math.sin(this.angle + offset) * 6.2;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: Math.round(this.damage * 0.7),
            color: '#38bdf8',
            glow: 'rgba(56, 189, 248, 0.8)',
            type: 'bullet'
          }, true));
        });
        if (window.audio) audio.playBlaster();
      }
    }

    // ==========================================
    // 5. CYBER SNIPER BOT (Cross-Map Railgun & 55 Speed Penetrating Shot)
    // ==========================================
    else if (this.type === 'sniper') {
      // Keep extreme sniper distance across the battlefield
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer < 500) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else if (distToPlayer > 1800) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      }

      if (!this.isSniperAiming && now - this.lastShotTime >= effectiveFireInterval) {
        this.isSniperAiming = true;
        this.sniperAimStart = now;
        this.sniperTargetAngle = this.angle;
      }

      if (this.isSniperAiming) {
        // Track player during initial aim charge, lock angle in final 200ms
        const elapsed = now - this.sniperAimStart;
        if (elapsed < 800) {
          this.sniperTargetAngle = Math.atan2(player.y - this.y, player.x - this.x);
        }
        this.angle = this.sniperTargetAngle;

        // Shoot after 1.0s charge
        if (elapsed >= 1000) {
          this.isSniperAiming = false;
          this.lastShotTime = now;
          // Ultra-fast projectile speed 55 traverses 6400px in < 2 seconds!
          const sniperSpeed = 55;
          const vx = Math.cos(this.sniperTargetAngle) * sniperSpeed;
          const vy = Math.sin(this.sniperTargetAngle) * sniperSpeed;
          const proj = new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage, // 175 massive damage!
            color: '#ff0055',
            glow: 'rgba(255, 0, 85, 0.98)',
            type: 'rail',
            speed: sniperSpeed
          }, true, this.damage);
          proj.life = 140; // pierces across the entire map
          enemyProjectiles.push(proj);
          if (window.audio) audio.playRailgun();
          if (typeof particleSystem !== 'undefined') {
            particleSystem.createMuzzleFlash(this.x, this.y, this.sniperTargetAngle, '#ff0055');
          }
        }
      }
    }

    // ==========================================
    // 5b. HEAVY ROCKET LAUNCHER BOT (High-Yield Missiles)
    // ==========================================
    else if (this.type === 'rocket') {
      // Keep medium-long engagement distance
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer < 320) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else if (distToPlayer > 650) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      }

      this.angle = Math.atan2(player.y - this.y, player.x - this.x);

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const targetAng = this.angle;
        const rocketSpeed = 13.5;
        // High-powered explosive rocket missile!
        const vx = Math.cos(targetAng) * rocketSpeed;
        const vy = Math.sin(targetAng) * rocketSpeed;
        const rProj = new Projectile(this.x, this.y, vx, vy, {
          damage: this.damage, // 95 heavy explosive damage!
          color: '#ff4500',
          glow: 'rgba(255, 69, 0, 0.95)',
          type: 'rocket',
          speed: rocketSpeed
        }, true, this.damage);
        enemyProjectiles.push(rProj);
        if (window.audio && typeof audio.playRocketLaunch === 'function') {
          audio.playRocketLaunch();
        } else if (window.audio) {
          audio.playShotgun();
        }
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createMuzzleFlash(this.x, this.y, targetAng, '#ff4500');
        }
      }
    }

    // ==========================================
    // 6b. CHRONO MIRROR SHIELD BOT (Reflects Bullets)
    // ==========================================
    else if (this.type === 'mirror_shield') {
      const msAngle = isCrossingRiver ? moveAngle : this.angle;
      this.x += (Math.cos(msAngle) * moveSpeed) + repX;
      this.y += (Math.sin(msAngle) * moveSpeed) + repY;

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const vx = Math.cos(this.angle) * 7.5;
        const vy = Math.sin(this.angle) * 7.5;
        enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
          damage: this.damage,
          color: '#00ffff',
          glow: 'rgba(0, 255, 255, 0.95)',
          type: 'bullet'
        }, true));
        if (window.audio) audio.playBlaster();
      }
    }

    // ==========================================
    // 6. SHIELDED VANGUARD BOT
    // ==========================================
    else if (this.type === 'shield') {
      const sAngle = isCrossingRiver ? moveAngle : this.angle;
      this.x += (Math.cos(sAngle) * this.speed) + repX;
      this.y += (Math.sin(sAngle) * this.speed) + repY;

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const vx = Math.cos(this.angle) * 6;
        const vy = Math.sin(this.angle) * 6;
        enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
          damage: this.damage,
          color: '#3b82f6',
          glow: 'rgba(59, 130, 246, 0.8)',
          type: 'bullet'
        }, true));
        if (window.audio) audio.playBlaster();
      }
    }

    // ==========================================
    // 7. ARTILLERY MORTAR BOT
    // ==========================================
    else if (this.type === 'mortar') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 280) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const targetX = player.x + (player.vx * 15);
        const targetY = player.y + (player.vy * 15);

        // Ground warning circle that detonates with area damage
        particleSystem.createMortarWarning(targetX, targetY, 55, 1350, (cx, cy, r) => {
          particleSystem.createExplosion(cx, cy, '#f97316', 32, 7);
          if (window.audio) audio.playExplosion(1.3);
          const pDist = Math.hypot(player.x - cx, player.y - cy);
          if (pDist < r + player.radius) {
            player.takeDamage(this.damage);
          }
        });
        if (window.audio) audio.playRocketLaunch();
      }
    }

    // ==========================================
    // 8. HEAVY TITAN MECH
    // ==========================================
    else if (this.type === 'titan') {
      const tAngle = isCrossingRiver ? moveAngle : this.angle;
      this.x += (Math.cos(tAngle) * this.speed) + repX;
      this.y += (Math.sin(tAngle) * this.speed) + repY;

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const pSpeed = 5.8;
        [-0.18, 0.18].forEach(offset => {
          const vx = Math.cos(this.angle + offset) * pSpeed;
          const vy = Math.sin(this.angle + offset) * pSpeed;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage,
            color: '#9d4edd',
            glow: 'rgba(157, 78, 221, 0.8)',
            type: 'bullet'
          }, true));
        });
        if (window.audio) audio.playShotgun();
      }
    }

    // ==========================================
    // 8b. SHOTGUN VANGUARD SOLDIER (8-Pellet Spread Burst)
    // ==========================================
    else if (this.type === 'shotgun') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 230) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      } else if (distToPlayer < 120) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else {
        // Tactical flanking strafe
        this.x += (Math.cos(this.angle + Math.PI / 2) * this.speed * 0.9) + repX;
        this.y += (Math.sin(this.angle + Math.PI / 2) * this.speed * 0.9) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const spreadAngles = [-0.26, -0.18, -0.10, -0.03, 0.03, 0.10, 0.18, 0.26];
        const pelletSpeed = 14.5;
        spreadAngles.forEach(offset => {
          const vx = Math.cos(this.angle + offset) * pelletSpeed;
          const vy = Math.sin(this.angle + offset) * pelletSpeed;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage,
            color: '#f97316',
            glow: 'rgba(249, 115, 22, 0.95)',
            type: 'bullet',
            speed: pelletSpeed
          }, true));
        });
        if (window.audio && typeof audio.playShotgun === 'function') audio.playShotgun();
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createMuzzleFlash(this.x, this.y, this.angle, '#f97316');
        }
      }
    }

    // ==========================================
    // 8c. SOVEREIGN KING MARKSMAN (Devastating King Sniper)
    // ==========================================
    else if (this.type === 'king_sniper') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer < 550) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else if (distToPlayer > 1900) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      }

      if (!this.isSniperAiming && now - this.lastShotTime >= effectiveFireInterval) {
        this.isSniperAiming = true;
        this.sniperAimStart = now;
        this.sniperTargetAngle = this.angle;
      }

      if (this.isSniperAiming) {
        const elapsed = now - this.sniperAimStart;
        if (elapsed < 900) {
          this.sniperTargetAngle = Math.atan2(player.y - this.y, player.x - this.x);
        }
        this.angle = this.sniperTargetAngle;

        if (elapsed >= 1200) {
          this.isSniperAiming = false;
          this.lastShotTime = now;
          const kSpeed = 65;
          const vx = Math.cos(this.sniperTargetAngle) * kSpeed;
          const vy = Math.sin(this.sniperTargetAngle) * kSpeed;
          const proj = new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage,
            color: '#eab308',
            glow: 'rgba(234, 179, 8, 0.98)',
            type: 'rail',
            speed: kSpeed
          }, true, this.damage);
          proj.life = 180;
          enemyProjectiles.push(proj);
          if (window.audio && typeof audio.playKingSniper === 'function') {
            audio.playKingSniper();
          } else if (window.audio) {
            audio.playRailgun();
          }
          if (typeof particleSystem !== 'undefined') {
            particleSystem.createMuzzleFlash(this.x, this.y, this.sniperTargetAngle, '#eab308');
            particleSystem.createExplosion(this.x, this.y, '#f59e0b', 16, 4);
          }
        }
      }
    }

    // ==========================================
    // 8d. TESLA STORM TROOPER (Chain Lightning Arcs)
    // ==========================================
    else if (this.type === 'tesla') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 260) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      } else if (distToPlayer < 150) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else {
        this.x += (Math.cos(this.angle + Math.PI / 2) * this.speed) + repX;
        this.y += (Math.sin(this.angle + Math.PI / 2) * this.speed) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        [-0.16, 0, 0.16].forEach(offset => {
          const vx = Math.cos(this.angle + offset) * 9.2;
          const vy = Math.sin(this.angle + offset) * 9.2;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage,
            color: '#06b6d4',
            glow: 'rgba(6, 182, 212, 0.95)',
            type: 'bullet',
            speed: 9.2
          }, true));
        });
        if (window.audio && typeof audio.playTeslaArc === 'function') {
          audio.playTeslaArc();
        } else if (window.audio) {
          audio.playBlaster();
        }
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createLightningArc(this.x, this.y, player.x, player.y, '#00f0ff');
        }
      }
    }

    // ==========================================
    // 8e. HOMING MISSILE SEEKER (Seeking Swarm)
    // ==========================================
    else if (this.type === 'homing') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer < 300) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      } else if (distToPlayer > 600) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        [-0.24, 0, 0.24].forEach(offset => {
          const hSpeed = 8.5;
          const vx = Math.cos(this.angle + offset) * hSpeed;
          const vy = Math.sin(this.angle + offset) * hSpeed;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: this.damage,
            color: '#f43f5e',
            glow: 'rgba(244, 63, 94, 0.95)',
            type: 'homing',
            speed: hSpeed
          }, true));
        });
        if (window.audio && typeof audio.playHomingLaunch === 'function') {
          audio.playHomingLaunch();
        } else if (window.audio) {
          audio.playRocketLaunch();
        }
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createMuzzleFlash(this.x, this.y, this.angle, '#f43f5e');
        }
      }
    }

    // ==========================================
    // 8f. VORTEX SINGULARITY MECH (Gravity Wells)
    // ==========================================
    else if (this.type === 'vortex') {
      if (isCrossingRiver) {
        this.x += (Math.cos(moveAngle) * this.speed) + repX;
        this.y += (Math.sin(moveAngle) * this.speed) + repY;
      } else if (distToPlayer > 320) {
        this.x += (Math.cos(this.angle) * this.speed) + repX;
        this.y += (Math.sin(this.angle) * this.speed) + repY;
      } else if (distToPlayer < 180) {
        this.x -= (Math.cos(this.angle) * this.speed) - repX;
        this.y -= (Math.sin(this.angle) * this.speed) - repY;
      }

      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        const vSpeed = 6.2;
        const vx = Math.cos(this.angle) * vSpeed;
        const vy = Math.sin(this.angle) * vSpeed;
        enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
          damage: this.damage,
          color: '#a855f7',
          glow: 'rgba(168, 85, 247, 0.95)',
          type: 'vortex',
          radius: 80,
          speed: vSpeed
        }, true));
        if (window.audio && typeof audio.playVortexLaunch === 'function') {
          audio.playVortexLaunch();
        } else if (window.audio) {
          audio.playRocketLaunch();
        }
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createShockwave(this.x, this.y, '#a855f7', 45);
        }
      }
    }

    // ==========================================
    // 9. BOSSES (Wave 3, 6, 9, 12+)
    // ==========================================
    else if (this.isBoss) {
      const bAngleMove = isCrossingRiver ? moveAngle : this.angle;
      this.x += (Math.cos(bAngleMove) * this.speed) + repX;
      this.y += (Math.sin(bAngleMove) * this.speed) + repY;

      // Boss Shockwave pulse every 6 seconds (or 4s when enraged)
      const shockwaveInterval = this.isEnraged ? 3800 : 5800;
      if (now - this.lastShockwaveTime >= shockwaveInterval) {
        this.lastShockwaveTime = now;
        particleSystem.createShockwave(this.x, this.y, 220, 4.5, Math.round(this.damage * 0.8), this.color);
        if (window.audio) audio.playExplosion(1.2);
      }

      // Boss Main Attack Patterns
      if (now - this.lastShotTime >= effectiveFireInterval) {
        this.lastShotTime = now;
        this.bossPatternTimer++;

        const bulletCount = (this.diffKey === 'insane' ? 16 : (this.diffKey === 'impossible' ? 12 : 8));

        if (this.bossPatternTimer % 4 === 0) {
          // Circular Bullet Hell Ring
          for (let i = 0; i < bulletCount; i++) {
            const bAngle = (Math.PI * 2 / bulletCount) * i + (this.bossPatternTimer * 0.25);
            const vx = Math.cos(bAngle) * 5.2;
            const vy = Math.sin(bAngle) * 5.2;
            enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
              damage: this.damage,
              color: this.color,
              glow: this.glow,
              type: 'bullet'
            }, true));
          }
          if (window.audio) audio.playRailgun();
        } else if (this.bossPatternTimer % 2 === 0) {
          // Multi-aimed missile spread
          const offsets = this.isEnraged ? [-0.35, -0.18, 0, 0.18, 0.35] : [-0.22, 0, 0.22];
          offsets.forEach(offset => {
            const vx = Math.cos(this.angle + offset) * 6.2;
            const vy = Math.sin(this.angle + offset) * 6.2;
            enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
              damage: this.damage,
              color: '#ff3366',
              glow: 'rgba(255, 51, 102, 0.85)',
              type: 'bullet'
            }, true));
          });
          if (window.audio) audio.playBlaster();
        } else {
          // Focused beam burst
          const vx = Math.cos(this.angle) * 7.5;
          const vy = Math.sin(this.angle) * 7.5;
          enemyProjectiles.push(new Projectile(this.x, this.y, vx, vy, {
            damage: Math.round(this.damage * 1.3),
            color: '#ffe600',
            glow: 'rgba(255, 230, 0, 0.9)',
            type: 'rail'
          }, true));
          if (window.audio) audio.playRailgun();
        }
      }
    }

    // STRICT RIVER WATER BARRIER FOR GROUND ROBOTS:
    // Non-flying robots CANNOT walk into or across river water; only flying robots can pass over water!
    if (!this.isFlying && window.game && (window.game.mapThemeId === 'emerald_river_bridges' || window.game.mapThemeId === 'nature_grass')) {
      const g = window.game;
      const isBlocked = (tx, ty) => {
        if (typeof g.isMovementBlockedByBridgeOrWater === 'function') {
          return g.isMovementBlockedByBridgeOrWater(prevX, prevY, tx, ty, this.radius);
        }
        if (typeof g.isWaterBarrierBlocked === 'function') {
          return g.isWaterBarrierBlocked(tx, ty, this.radius);
        }
        return false;
      };

      if (isBlocked(this.x, this.y)) {
        // Attempt horizontal sliding on X alone
        if (!isBlocked(this.x, prevY)) {
          this.y = prevY;
        }
        // Attempt vertical sliding on Y alone
        else if (!isBlocked(prevX, this.y)) {
          this.x = prevX;
        }
        // Fully blocked against barrier
        else {
          this.x = prevX;
          this.y = prevY;
        }

        const bridges = (typeof g.getBridgesList === 'function') ? g.getBridgesList() : null;
        const b = bridges && bridges[0];
        const onBridgeDeck = b && (this.x >= b.x - 20 && this.x <= b.x + b.w + 20 && this.y >= b.y && this.y <= b.y + b.h);

        if (onBridgeDeck) {
          // Keep safely contained on bridge road deck
          this.y = Math.max(b.y + 16, Math.min(b.y + b.h - 16, this.y));
        } else if (typeof g.isPositionInRiver === 'function' && g.isPositionInRiver(this.x, this.y) && (!g.isPositionOnBridge || !g.isPositionOnBridge(this.x, this.y, 6))) {
          // Failsafe: Only if actually trapped in river water outside bridge, push out to nearest riverbank
          const rcX = (typeof g.getRiverCenterX === 'function') ? g.getRiverCenterX(this.y) : (canvasW * 0.5);
          const halfW = (typeof g.getRiverWidth === 'function' ? g.getRiverWidth() : 400) / 2;
          if (this.x < rcX) {
            this.x = Math.max(80, rcX - halfW - this.radius - 12);
          } else {
            this.x = Math.min(canvasW - 80, rcX + halfW + this.radius + 12);
          }
        }
      }
    }

    // Keep within arena bounds
    this.x = Math.max(this.radius, Math.min(canvasW - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(canvasH - this.radius, this.y));
  }

  draw(ctx, mapThemeId) {
    if (this.dead) return;

    const r = this.radius;
    const emerging = !!this.isEmerging;
    const emP = emerging ? Math.max(0, Math.min(1, this.emergeProgress || 0)) : 1.0;
    const moundAlpha = emerging ? 1.0 : Math.max(0, this.emergeMoundAlpha || 0);

    // 0. Cracked Earth Grave Mound & Glowing Underground Fissures (2D Emergence)
    if (moundAlpha > 0.02) {
      ctx.save();
      ctx.translate(this.x, this.y + (this.isBoss ? 14 : 6));
      ctx.globalAlpha = moundAlpha;
      const crackR = r * (1.25 + Math.sin(emP * Math.PI * 0.5) * 0.45);

      // Dark overturned earth pit
      const pitGrad = ctx.createRadialGradient(0, 0, crackR * 0.15, 0, 0, crackR * 1.15);
      pitGrad.addColorStop(0, '#0c0807');
      pitGrad.addColorStop(0.6, '#2b2019');
      pitGrad.addColorStop(1, 'rgba(20, 14, 10, 0)');
      ctx.fillStyle = pitGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, crackR * 1.15, crackR * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing magma fissures cracking open underneath (exact video fissure look)
      ctx.strokeStyle = '#ff4500';
      ctx.lineWidth = emerging ? 2.8 : 1.4;
      ctx.shadowColor = '#ff7700';
      ctx.shadowBlur = emerging ? 14 : 4;
      ctx.beginPath();
      for (let c = 0; c < 6; c++) {
        const ang = (c / 6) * Math.PI * 2 + 0.3;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * crackR * 0.96, Math.sin(ang) * crackR * 0.54);
      }
      ctx.stroke();

      // Inner bright molten core crack
      if (emerging) {
        ctx.strokeStyle = '#ffbb33';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-crackR * 0.38, -2);
        ctx.lineTo(0, 3);
        ctx.lineTo(crackR * 0.42, -1);
        ctx.stroke();
      }

      // Uplifted soil clods around rim
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#423228';
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.5;
        const cx = Math.cos(ang) * crackR * 0.78;
        const cy = Math.sin(ang) * crackR * 0.42;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 1. Floor Shadow (Elevated offset for aerial flying drones)
    ctx.save();
    const shadowOffsetY = this.isFlying ? 14 : 3;
    const shadowScale = (this.isFlying ? 0.85 : 1.0) * (0.4 + emP * 0.6);
    ctx.translate(this.x, this.y + shadowOffsetY);
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius * 1.1 * shadowScale, this.radius * 0.7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.isFlying ? 'rgba(0, 0, 0, 0.28)' : 'rgba(0, 0, 0, 0.4)';
    ctx.filter = 'blur(2px)';
    ctx.fill();
    ctx.restore();

    // 2. Sniper Aim Line across entire battlefield (Railgun & King Sniper)
    if (!emerging && (this.type === 'sniper' || this.type === 'king_sniper') && this.isSniperAiming) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + Math.cos(this.sniperTargetAngle) * 7500, this.y + Math.sin(this.sniperTargetAngle) * 7500);
      const isKing = (this.type === 'king_sniper');
      const chargeDuration = isKing ? 1200 : 1000;
      const chargeRatio = Math.min(1.0, (performance.now() - this.sniperAimStart) / chargeDuration);
      const beamColor = isKing ? (chargeRatio > 0.8 ? '#ffffff' : '#eab308') : (chargeRatio > 0.8 ? '#ffffff' : '#ff0044');
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = (isKing ? 2.5 : 1.8) + chargeRatio * 3.5;
      ctx.shadowColor = isKing ? '#f59e0b' : '#ff0055';
      ctx.shadowBlur = isKing ? 18 : 14;
      ctx.setLineDash(isKing ? [16, 8] : [12, 6]);
      ctx.globalAlpha = 0.55 + chargeRatio * 0.45;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Robot Body & Geometry (Video 5-Phase Grave-Rise: Hand First -> Head+Exhaust -> Stand)
    if (emerging && emP >= 0.08 && emP < 0.58) {
      // Phase 2 (Video 00:02 - 00:04): Single clawed mechanical arm punches straight UP out of the smoking crack first!
      const handReach = Math.sin(Math.min(1, (emP - 0.08) / 0.34) * Math.PI * 0.5);
      const handFade = emP > 0.45 ? Math.max(0, 1 - (emP - 0.45) / 0.13) : 1.0;
      const tremor = Math.sin(emP * Math.PI * 18) * 1.8;
      ctx.save();
      ctx.translate(this.x + tremor, this.y + (this.isBoss ? 8 : 3));
      ctx.globalAlpha = handFade;
      const armH = r * (1.55 * handReach);
      // Exposed steel forearm piston punching up
      ctx.fillStyle = '#3f4752';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-3.5, -armH, 7, armH);
      ctx.strokeRect(-3.5, -armH, 7, armH);
      // 4 articulated steel claws reaching skyward
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      for (let f = -1.5; f <= 1.5; f += 1) {
        ctx.beginPath();
        ctx.moveTo(f * 2.4, -armH);
        ctx.lineTo(f * 3.6, -armH - r * 0.42);
        ctx.stroke();
      }
      // Welding/short-circuit spark flare at forearm joint
      ctx.beginPath();
      ctx.arc(2.5, -armH * 0.45, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffbb33';
      ctx.shadowColor = '#ff5500';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (emerging) {
      // Clip cleanly at horizontal soil tear-line so torso rises literally out of the earth after hand punches up
      ctx.beginPath();
      ctx.rect(this.x - r * 3.2, this.y - r * 3.6, r * 6.4, r * 4.3);
      ctx.clip();
      const lurchJitter = Math.sin(emP * Math.PI * 14) * (1 - emP) * 3.2;
      const bodyPhase = Math.max(0, Math.min(1, (emP - 0.18) / 0.82));
      const easeRise = 1 - Math.pow(1 - bodyPhase, 2.1);
      const buryDepthY = (1 - easeRise) * (r * 2.45);
      ctx.translate(this.x + lurchJitter, this.y + buryDepthY);
      const riseScale = 0.72 + easeRise * 0.28;
      ctx.scale(riseScale, riseScale);
    } else {
      ctx.translate(this.x, this.y);
    }
    ctx.rotate(this.angle);

    // Hit Flash or Detonation Glow
    if (this.hitFlash > 0 || (this.isDetonating && Math.sin(performance.now() * 0.04) > 0)) {
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;
    } else if (this.isBoss) {
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.glow;
      ctx.shadowBlur = 18;
    } else {
      ctx.fillStyle = this.color;
    }

    // Determine active map theme
    const activeTheme = mapThemeId || (typeof window !== 'undefined' && window.game ? window.game.mapThemeId : 'nature_grass');

    if (this.type === 'endo_claw') {
      // Always render exact Terminator Endoskeleton Claw look from the video across all maps
      this.drawEndoClaw(ctx, r);
    } else if (activeTheme === 'nature_grass') {
      this.drawNatureAnimal(ctx, r);
    } else if (activeTheme === 'ruined_city') {
      this.drawRuinedWarzoneBot(ctx, r);
    } else {
      // Standard High-Tech Sci-Fi Cyber Robots & Human Soldiers
      switch (this.type) {
        case 'scout':
          this.drawScout(ctx, r);
          break;
        case 'nano':
          this.drawNano(ctx, r);
          break;
        case 'kamikaze':
          this.drawKamikaze(ctx, r);
          break;
        case 'assault':
          this.drawAssault(ctx, r);
          break;
        case 'spider':
          this.drawSpider(ctx, r);
          break;
        case 'sniper':
          this.drawSniper(ctx, r);
          break;
        case 'shotgun':
          this.drawShotgun(ctx, r);
          break;
        case 'king_sniper':
          this.drawKingSniper(ctx, r);
          break;
        case 'tesla':
          this.drawTesla(ctx, r);
          break;
        case 'homing':
          this.drawHoming(ctx, r);
          break;
        case 'vortex':
          this.drawVortex(ctx, r);
          break;
        case 'rocket':
          this.drawRocket(ctx, r);
          break;
        case 'shield':
          this.drawShieldBot(ctx, r);
          break;
        case 'mirror_shield':
          this.drawMirrorShieldBot(ctx, r);
          break;
        case 'mortar':
          this.drawMortar(ctx, r);
          break;
        case 'titan':
          this.drawTitan(ctx, r);
          break;
        case 'boss_goliath':
        case 'boss_hydra':
        case 'boss_apex':
        case 'boss_overlord':
        case 'boss':
        default:
          this.drawBoss(ctx, r);
          break;
      }
    }

    ctx.restore();

    // Hacked Matrix Ally Overhead Badge & Countdown
    if (this.isHacked) {
      const remSec = (Math.max(0, this.hackedTimer) / 1000).toFixed(1);
      ctx.save();
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#00ff88';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 8;
      ctx.fillText(`🤖 ALLY (${remSec}s)`, this.x, this.y - this.radius - 14);
      ctx.restore();
    }

    // 4. Overhead Health Bar for Heavy, Mortar, Shield, Assault, Rocket, Endo-Claw, and Sniper
    if (this.type === 'titan' || this.type === 'shield' || this.type === 'mirror_shield' || this.type === 'mortar' || this.type === 'assault' || this.type === 'rocket' || this.type === 'sniper' || this.type === 'endo_claw') {
      const hpRatio = Math.max(0, this.hp / this.maxHp);
      const barW = this.radius * 2;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(this.x - barW / 2, this.y - this.radius - 8, barW, 3.5);
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x - barW / 2, this.y - this.radius - 8, barW * hpRatio, 3.5);
    }
  }

  /* =========================================================================
     1. REALISTIC SUPERSONIC FIGHTER AIRCRAFT (الروبوت الطيار - طائرة حربية نفاثة)
     ========================================================================= */
  drawRealisticFighterJet(ctx, r, isNano = false, isKamikaze = false) {
    const scale = isNano ? 0.75 : (isKamikaze ? 1.05 : 1.15);
    const bodyColor = isKamikaze ? '#991b1b' : '#1e293b';
    const wingColor = isKamikaze ? '#b91c1c' : '#334155';
    const thrustColor = isKamikaze ? '#ff0033' : '#ff007f';

    const bank = (typeof this.bankAngle === 'number') ? this.bankAngle : 0;

    ctx.save();
    // Aerodynamic flight banking perspective scaling: banking compresses the cross-axis view
    ctx.scale(scale, scale * (1.0 - Math.abs(bank) * 0.25));
    // Lateral G-force flight slip
    ctx.translate(0, -bank * r * 0.22);

    // 1. Animated Twin Supersonic Afterburner Jet Flames (-X direction) with banking curvature
    const flameLen = 8 + Math.sin(this.animPhase * 8) * 4;
    const flameCurve = -bank * 6.5;
    [-r * 0.35, r * 0.35].forEach(ty => {
      // Outer afterburner fire with aerodynamic deflection
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, ty - 3.5);
      ctx.quadraticCurveTo(-r * 0.85 - flameLen * 0.5, ty + flameCurve * 0.5, -r * 0.85 - flameLen, ty + flameCurve);
      ctx.lineTo(-r * 0.85, ty + 3.5);
      ctx.closePath();
      ctx.fillStyle = thrustColor;
      ctx.shadowColor = thrustColor;
      ctx.shadowBlur = 12;
      ctx.fill();

      // Inner white-hot core
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, ty - 1.8);
      ctx.quadraticCurveTo(-r * 0.85 - flameLen * 0.3, ty + flameCurve * 0.3, -r * 0.85 - flameLen * 0.6, ty + flameCurve * 0.6);
      ctx.lineTo(-r * 0.85, ty + 1.8);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // 2. Swept-Back Main Delta Wings with Wingtips
    ctx.beginPath();
    ctx.moveTo(r * 0.5, -2);
    ctx.lineTo(-r * 0.25, -r * 1.45); // Left wingtip
    ctx.lineTo(-r * 0.75, -r * 1.35);
    ctx.lineTo(-r * 0.55, -r * 0.5);
    ctx.lineTo(-r * 0.55, r * 0.5);
    ctx.lineTo(-r * 0.75, r * 1.35);
    ctx.lineTo(-r * 0.25, r * 1.45); // Right wingtip
    ctx.lineTo(r * 0.5, 2);
    ctx.closePath();
    ctx.fillStyle = wingColor;
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Wingtip Formation Nav Lights (Red left, Green right)
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 1.45, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-r * 0.25, r * 1.45, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#22c55e';
    ctx.fill();

    // Underwing Micro Missiles
    [-r * 0.85, r * 0.85].forEach(wy => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-r * 0.4, wy - 1.2, r * 0.6, 2.4);
      ctx.fillStyle = thrustColor;
      ctx.fillRect(r * 0.2, wy - 1.2, 3, 2.4);
    });

    // 3. Twin Canted Vertical Stabilizers / Horizontal Elevators at Rear
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.7);
    ctx.lineTo(-r * 1.05, -r * 0.85);
    ctx.lineTo(-r * 0.95, -r * 0.4);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.7);
    ctx.lineTo(-r * 1.05, r * 0.85);
    ctx.lineTo(-r * 0.95, r * 0.4);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    // 4. Aerodynamic Streamlined Fuselage & Needle Nose Cone
    ctx.beginPath();
    ctx.moveTo(r * 1.45, 0); // Sharp nose tip
    ctx.lineTo(r * 0.6, -r * 0.38);
    ctx.lineTo(-r * 0.85, -r * 0.45);
    ctx.lineTo(-r * 0.85, r * 0.45);
    ctx.lineTo(r * 0.6, r * 0.38);
    ctx.closePath();
    ctx.fillStyle = bodyColor;
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Pitot sensor probe line
    ctx.beginPath();
    ctx.moveTo(r * 1.45, 0);
    ctx.lineTo(r * 1.85, 0);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 5. Cockpit Canopy Glass with Glint
    ctx.beginPath();
    ctx.ellipse(r * 0.35, 0, r * 0.48, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0284c7';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Cockpit Glint
    ctx.beginPath();
    ctx.ellipse(r * 0.45, -r * 0.07, r * 0.22, r * 0.08, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fill();

    ctx.restore();
  }

  /* --- 1. Scout Fighter Jet (طائرة استطلاع حربية نفاثة) --- */
  drawScout(ctx, r) {
    this.drawRealisticFighterJet(ctx, r, false, false);
  }

  /* --- 2. Nano Swarm Fighter Jet --- */
  drawNano(ctx, r) {
    this.drawRealisticFighterJet(ctx, r, true, false);
  }

  /* --- 3. Kamikaze Interceptor Jet --- */
  drawKamikaze(ctx, r) {
    this.drawRealisticFighterJet(ctx, r, false, true);
  }

  /* =========================================================================
     2. REALISTIC TACTICAL HUMAN SOLDIERS (الروبوتات الأرضية - جنود وبشر واقعيون)
     ========================================================================= */
  drawRealisticHumanSoldier(ctx, r, weaponType = 'assault') {
    ctx.save();

    const scale = (weaponType === 'titan') ? 1.35 : ((weaponType === 'mortar' || weaponType === 'rocket') ? 1.12 : 1.0);
    ctx.scale(scale, scale);

    const uniformColor = '#1e293b'; // Midnight tactical uniform
    const vestColor = '#0f172a'; // Ballistic plate carrier vest
    const fleshColor = '#d4a373'; // Human skin
    const gloveColor = '#1f2937';
    const gunColor = '#111827';
    const helmetColor = (weaponType === 'sniper') ? '#111827' : ((weaponType === 'rocket') ? '#3f1609' : '#1e293b');

    // 1. Tactical Walking Combat Boots (Animated Stride)
    const isMoving = this.speed > 0.1;
    const walkOffset = isMoving ? Math.sin(this.animPhase * 3.5) * (r * 0.28) : 0;

    // Left & Right Combat Boots
    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.45 - walkOffset, -r * 0.52, r * 0.42, r * 0.24, 2);
      ctx.roundRect(-r * 0.45 + walkOffset, r * 0.28, r * 0.42, r * 0.24, 2);
    } else {
      ctx.rect(-r * 0.45 - walkOffset, -r * 0.52, r * 0.42, r * 0.24);
      ctx.rect(-r * 0.45 + walkOffset, r * 0.28, r * 0.42, r * 0.24);
    }
    ctx.fill();

    // 2. Broad Human Shoulders & Uniform Base
    ctx.beginPath();
    ctx.ellipse(-r * 0.08, 0, r * 0.65, r * 0.75, 0, 0, Math.PI * 2);
    ctx.fillStyle = uniformColor;
    ctx.fill();

    // 3. Ballistic Plate Carrier Tactical Vest
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-r * 0.4, -r * 0.58, r * 0.7, r * 1.16, 4);
    } else {
      ctx.rect(-r * 0.4, -r * 0.58, r * 0.7, r * 1.16);
    }
    ctx.fillStyle = vestColor;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tactical Class Patch / Beacon
    ctx.beginPath();
    ctx.arc(-r * 0.12, 0, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    // 4. Two Articulated Arms Holding Weapon Forward
    // Left Arm reaching forward
    ctx.fillStyle = uniformColor;
    ctx.beginPath();
    ctx.ellipse(r * 0.2, -r * 0.42, r * 0.32, r * 0.16, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Left Glove holding handguard
    ctx.fillStyle = gloveColor;
    ctx.beginPath();
    ctx.arc(r * 0.5, -r * 0.22, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Right Arm reaching to trigger
    ctx.fillStyle = uniformColor;
    ctx.beginPath();
    ctx.ellipse(r * 0.15, r * 0.42, r * 0.32, r * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Right Glove gripping trigger
    ctx.fillStyle = gloveColor;
    ctx.beginPath();
    ctx.arc(r * 0.38, r * 0.18, 2.8, 0, Math.PI * 2);
    ctx.fill();

    if (weaponType === 'shotgun') {
      // Tactical Combat Double-Barrel Shotgun with pump and shell ejector
      ctx.fillStyle = '#0f172a';
      // Twin Heavy Barrels
      ctx.fillRect(r * 0.2, -3.5, r * 1.15, 7);
      // Muzzle ports
      ctx.fillStyle = '#f97316';
      ctx.fillRect(r * 1.25, -3.0, 3.5, 6);
      // Pump-action grip
      ctx.fillStyle = '#78350f'; // Tactical polymer pump
      ctx.fillRect(r * 0.5, -4.5, 7, 9);
      // Red Cartridges on receiver
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(r * 0.3, -5.5, 2.5, 2);
      ctx.fillRect(r * 0.38, -5.5, 2.5, 2);
    } else if (weaponType === 'king_sniper') {
      // Sovereign King Sniper: Royal Gold Chassis, Extended Fluted Rail, High-Mag King Scope
      ctx.fillStyle = '#1e1b4b'; // Royal Midnight Chassis
      ctx.fillRect(r * 0.15, -3.0, r * 2.1, 6);
      // Gold plating on barrel & receiver
      ctx.fillStyle = '#eab308';
      ctx.fillRect(r * 0.4, -2.0, r * 1.75, 4);
      // Dual Optic King Scope with crystal lens
      ctx.fillStyle = '#78350f';
      ctx.fillRect(r * 0.4, -6.5, 12, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(r * 0.75, -6.0, 3, 3);
      // King Muzzle Brake
      ctx.fillStyle = '#eab308';
      ctx.fillRect(r * 2.15, -4.0, 5, 8);
      // Targeting laser if aiming
      if (this.isSniperAiming) {
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(r * 2.2, 0);
        ctx.lineTo(r * 14.0, 0);
        ctx.stroke();
      }
    } else if (weaponType === 'tesla') {
      // Tesla Arc Rifle: High-voltage emitter, cyan energy coils, capacitor pack
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(r * 0.2, -3.0, r * 1.2, 6);
      // Glowing Cyan Tesla Coils along the barrel
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.0;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      for (let c = 0; c < 3; c++) {
        ctx.strokeRect(r * (0.4 + c * 0.25), -4.5, 3.5, 9);
      }
      ctx.shadowBlur = 0;
      // Transformer Backpack on soldier back
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-r * 0.55, -r * 0.45, r * 0.5, r * 0.9);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(-r * 0.45, -2, 4, 4);
    } else if (weaponType === 'homing') {
      // Shoulder Multi-Cell Homing Swarm Pod
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(r * 0.1, -r * 0.7, r * 1.15, r * 0.85);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(r * 0.1, -r * 0.7, r * 1.15, r * 0.85);
      // 4 Glowing Seeking Missile Cells
      for (let mx = 0; mx < 2; mx++) {
        for (let my = 0; my < 2; my++) {
          ctx.beginPath();
          ctx.arc(r * 1.18, -r * 0.55 + my * 6, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#f43f5e';
          ctx.fill();
        }
      }
    } else if (weaponType === 'vortex') {
      // Gravitational Vortex Singularity Cannon
      ctx.fillStyle = '#2e1065';
      ctx.fillRect(r * 0.2, -4.5, r * 1.25, 9);
      // Rotating containment ring
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.strokeRect(r * 0.5, -6.5, 6, 13);
      // Singularity core sphere
      ctx.beginPath();
      ctx.arc(r * 1.35, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (weaponType === 'sniper') {
      // Long sniper rifle with scope and muzzle brake
      ctx.fillStyle = gunColor;
      ctx.fillRect(r * 0.2, -2.5, r * 1.6, 5);
      // Elevated Scope
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(r * 0.35, -5, 8, 3);
      // Muzzle Brake
      ctx.fillStyle = '#64748b';
      ctx.fillRect(r * 1.7, -3.5, 4, 7);
      // Laser guide line
      if (this.isSniperAiming) {
        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r * 1.8, 0);
        ctx.lineTo(r * 12.0, 0);
        ctx.stroke();
      }
    } else if (weaponType === 'rocket') {
      // Shoulder-Mounted Quad-Cell Rocket Launcher
      ctx.fillStyle = '#292524';
      ctx.fillRect(r * 0.1, -r * 0.65, r * 1.3, r * 0.7);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 1;
      ctx.strokeRect(r * 0.1, -r * 0.65, r * 1.3, r * 0.7);
      // Warhead tips
      for (let t = -1; t <= 1; t += 2) {
        ctx.beginPath();
        ctx.arc(r * 1.45, -r * 0.65 + (t + 1) * 3.5 + 2, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#ff4500';
        ctx.fill();
      }
    } else if (weaponType === 'shield' || weaponType === 'mirror_shield') {
      // Curved Ballistic Riot Shield in Front
      const isMirror = (weaponType === 'mirror_shield');
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 0.95, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.strokeStyle = isMirror ? '#ffffff' : '#ffd700';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = isMirror ? '#00ffff' : '#ffd700';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Shield Visor Window
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 0.95, -0.2, 0.2);
      ctx.strokeStyle = isMirror ? '#00ffff' : '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Pistol in right hand
      ctx.fillStyle = gunColor;
      ctx.fillRect(r * 0.35, r * 0.15, 8, 3.5);
    } else if (weaponType === 'mortar') {
      // Mortar back tube and rifle
      ctx.fillStyle = '#292524';
      ctx.fillRect(-r * 0.6, -4, r * 0.7, 8);
      ctx.fillStyle = gunColor;
      ctx.fillRect(r * 0.2, -2, r * 0.9, 4);
    } else if (weaponType === 'titan') {
      // Heavy Exoskeleton Dual Cannons
      ctx.fillStyle = gunColor;
      ctx.fillRect(r * 0.2, -r * 0.55, r * 1.2, 5);
      ctx.fillRect(r * 0.2, r * 0.55 - 5, r * 1.2, 5);
    } else {
      // Standard Assault Tactical Carbine (M4/AK)
      ctx.fillStyle = gunColor;
      ctx.fillRect(r * 0.2, -2, r * 0.9, 4);
      // Curved Magazine
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(r * 0.4, -6, 3, 5);
      // Flash Hider
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(r * 1.05, -1.5, 3, 3);
    }

    // 6. Human Head & Tactical Combat Helmet
    // Neck
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = fleshColor;
    ctx.fill();

    // Helmet Dome
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = helmetColor;
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // NVG / Tactical Helmet Crest
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(r * 0.15, -2.5, 4.5, 5);

    // Tactical Eye Visor / Combat Goggles
    ctx.beginPath();
    ctx.ellipse(r * 0.28, 0, r * 0.15, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  /* --- 4. Assault Soldier (جندي مشاة تكتيكي) --- */
  drawAssault(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'assault');
  }

  /* --- 5. Spider Mecha with 6 Moving Legs --- */
  drawSpider(ctx, r) {
    // 6 Articulated Legs
    ctx.strokeStyle = '#ccff00';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      const legWiggle = Math.sin(this.animPhase + i) * 3;
      // Top Leg
      ctx.beginPath();
      ctx.moveTo(i * 5, -r * 0.5);
      ctx.lineTo(i * 8 + legWiggle, -r * 1.3);
      ctx.stroke();
      // Bottom Leg
      ctx.beginPath();
      ctx.moveTo(i * 5, r * 0.5);
      ctx.lineTo(i * 8 - legWiggle, r * 1.3);
      ctx.stroke();
    }

    // Spider Carapace
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.9, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Multi-Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.5, -4, 2, 0, Math.PI * 2);
    ctx.arc(r * 0.5, 4, 2, 0, Math.PI * 2);
    ctx.arc(r * 0.7, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  /* --- 6. Cyber Sniper Soldier (قناص تكتيكي واقعي) --- */
  drawSniper(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'sniper');
  }

  /* --- 6.1 Shotgun Vanguard Soldier (جندي الشوتجن التكتيكي) --- */
  drawShotgun(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'shotgun');
  }

  /* --- 6.2 Sovereign King Sniper (قناص الملوك النخبة) --- */
  drawKingSniper(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'king_sniper');
  }

  /* --- 6.3 Tesla Storm Trooper (جندي عاصفة التسلا) --- */
  drawTesla(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'tesla');
  }

  /* --- 6.4 Homing Missile Seeker (جندي الصواريخ الموجهة) --- */
  drawHoming(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'homing');
  }

  /* --- 6.5 Vortex Singularity Mech (جندي فورتكس الجاذبية) --- */
  drawVortex(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'vortex');
  }

  /* --- 6.5 Heavy Rocket Launcher Soldier (جندي الصواريخ التكتيكي) --- */
  drawRocket(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'rocket');
  }

  /* --- 7. Shielded Vanguard Soldier (جندي الدرع التكتيكي) --- */
  drawShieldBot(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'shield');
  }

  /* --- 8. Artillery Mortar Soldier (جندي الهاون التكتيكي) --- */
  drawMortar(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'mortar');
  }

  /* --- 9. Chrono Mirror Shield Soldier (جندي الدرع العاكس) --- */
  drawMirrorShieldBot(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'mirror_shield');
  }

  /* --- 10. Heavy Titan Soldier (المدرع البشري الثقيل) --- */
  drawTitan(ctx, r) {
    this.drawRealisticHumanSoldier(ctx, r, 'titan');
  }

  /* --- 11. Endo-Reaper Claw (روبوت الهيكل الفولاذي بمخالب اليد فقط - مطابق للفيديو) --- */
  drawEndoClaw(ctx, r) {
    ctx.save();
    const walkSwing = Math.sin(this.animPhase * 3.8) * 0.25;
    const isSlashing = (this.meleeSwingTimer > 0);
    const slashRatio = isSlashing ? Math.sin((this.meleeSwingTimer / 340) * Math.PI) : 0;

    // 1. Twin Angled Steel Shoulder Exhaust Smokestacks (-X behind shoulders)
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.translate(-r * 0.48, side * r * 0.62);
      ctx.rotate(side * -0.42);
      ctx.fillStyle = '#272c33';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-r * 0.45, -3.2, r * 0.55, 6.4);
      ctx.strokeRect(-r * 0.45, -3.2, r * 0.55, 6.4);
      // Soft animated exhaust smoke plume from stack mouth
      const puffPulse = (Math.sin(this.animPhase * 2.5 + side) + 1) * 0.5;
      ctx.beginPath();
      ctx.arc(-r * 0.55 - puffPulse * 4, 0, 4 + puffPulse * 3.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.38)';
      ctx.fill();
      ctx.restore();
    });

    // 2. Skeletal Gunmetal Shoulders & Hydraulic Ribcage Torso
    ctx.fillStyle = '#1f242b';
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, 0, r * 0.58, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ribbed metallic sternum plates
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1.4;
    for (let rib = -1; rib <= 1; rib++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, rib * r * 0.22);
      ctx.lineTo(r * 0.22, rib * r * 0.28);
      ctx.stroke();
    }

    // Shoulder short-circuit spark flickers
    if (Math.sin(performance.now() * 0.035) > 0.35) {
      ctx.beginPath();
      ctx.arc(r * 0.05, -r * 0.65, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffbb33';
      ctx.shadowColor = '#ff5500';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 3. Exposed Mechanical Piston Arms & Giant 5-Finger Steel Claw Hands (Hands-Only!)
    [-1, 1].forEach(side => {
      const activeSlash = (isSlashing && side === this.meleeComboSide) ? slashRatio * (r * 0.65) : 0;
      const armExtend = r * 0.62 + activeSlash + (side * walkSwing * 4);
      const armY = side * (r * 0.72 - activeSlash * 0.25);

      // Upper/forearm mechanical strut
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, side * r * 0.68);
      ctx.lineTo(armExtend, armY);
      ctx.stroke();

      // Inner chrome piston rod
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r * 0.08, side * r * 0.62);
      ctx.lineTo(armExtend, armY);
      ctx.stroke();

      // Mechanical palm block
      ctx.fillStyle = '#272c33';
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(armExtend, armY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4 splayed metallic claw fingers + thumb
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.8;
      for (let f = -2; f <= 2; f++) {
        const fAng = (f * 0.24) + (side * -0.1);
        ctx.beginPath();
        ctx.moveTo(armExtend, armY);
        ctx.lineTo(armExtend + Math.cos(fAng) * (r * 0.44), armY + Math.sin(fAng) * (r * 0.44));
        ctx.stroke();
      }
    });

    // Active crimson claw slash arc FX on strike
    if (isSlashing) {
      ctx.save();
      ctx.strokeStyle = '#ff2222';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 14;
      ctx.globalAlpha = Math.max(0.2, slashRatio);
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 1.15, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Battle-Scarred Terminator Skeletal Skull Head
    ctx.beginPath();
    ctx.arc(r * 0.14, 0, r * 0.46, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Dark skull eye-socket shadow band
    ctx.fillStyle = '#090d14';
    ctx.fillRect(r * 0.16, -r * 0.34, r * 0.34, r * 0.68);

    // Metallic jaw/teeth grill front
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(r * 0.42, -r * 0.18, 3.2, r * 0.36);

    // Right Eye: Blazing Crimson Laser-Red Core + Glow Flare (matching video!)
    ctx.beginPath();
    ctx.arc(r * 0.36, r * 0.16, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = '#ff1a1a';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 14;
    ctx.fill();

    // Left Eye: Dim/damaged flickering red socket
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(r * 0.36, -r * 0.16, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = Math.sin(performance.now() * 0.02) > 0 ? '#991b1b' : '#3f0d0d';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  /* --- 10. Epic Multi-Tier Boss --- */
  drawBoss(ctx, r) {
    // Massive Mecha Fortress
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = this.isEnraged ? '#ff0055' : this.color;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Rotating Internal Power Core
    ctx.save();
    ctx.rotate(this.animPhase);
    ctx.beginPath();
    ctx.rect(-r * 0.4, -r * 0.4, r * 0.8, r * 0.8);
    ctx.fillStyle = '#0a0f1d';
    ctx.fill();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Frontal Heavy Cannons & Missile Pods
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(r * 0.5, -10, 18, 20);
    ctx.fillStyle = this.color;
    ctx.fillRect(r * 0.5 + 18, -8, 4, 16);

    // Enrage Fire Aura
    if (this.isEnraged) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 0, 85, 0.6)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
    }
  }

  /* =========================================================================
     THEME 1: NATURE GRASS MAP - CYBER BEASTS & ANIMALS (الوحوش والحيوانات الآلية)
     - Scout/Nano: Cyber Bunny / Mechanical Rabbit Drone (أرانب آلية سريعة)
     - Kamikaze: Quilled Bio-Porcupine / Hedgehog (قنفذ شوكي متفجر)
     - Assault: Cyber Wolf / Mechanical Predator (ذئب بري مفترس)
     - Spider: Forest Carapace Beetle / Mantis (خنفساء الغابة المدرعة)
     - Sniper: Woodland Raptor / Falcon Scout (صقر الغابة القناص)
     - Shield / Mirror: Ancient Armored Tortoise (سلحفاة الغابة الصامدة)
     - Mortar / Titan: Forest Mecha Behemoth / Gorilla (غوريلا آلية عملاقة)
     - Bosses: Ancient Horned Cyber Stag / Forest Guardian (وعل الغابة الأسطوري)
     ========================================================================= */
  drawNatureAnimal(ctx, r) {
    switch (this.type) {
      case 'scout':
      case 'nano': {
        // ================= CYBER BUNNY / RABBIT DRONE (أرنب آلي) =================
        const isNano = (this.type === 'nano');
        const s = isNano ? 0.75 : 1.0;

        // Bunny Egg Torso
        ctx.beginPath();
        ctx.ellipse(-r * 0.2 * s, 0, r * 0.9 * s, r * 0.65 * s, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.color || '#00ff88';
        ctx.fill();
        ctx.strokeStyle = '#2d5a27';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Fluffy Cyber Tail
        ctx.beginPath();
        ctx.arc(-r * 1.05 * s, 0, r * 0.3 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Round Head
        ctx.beginPath();
        ctx.arc(r * 0.55 * s, 0, r * 0.55 * s, 0, Math.PI * 2);
        ctx.fillStyle = this.color || '#00ff88';
        ctx.fill();
        ctx.stroke();

        // Two Long Bunny Ears (Pointing backwards-upwards with inner pink/glow tint)
        [-1, 1].forEach(side => {
          ctx.save();
          ctx.translate(r * 0.4 * s, side * r * 0.28 * s);
          ctx.rotate(-0.45 * side);

          // Outer Ear
          ctx.beginPath();
          ctx.ellipse(-r * 0.75 * s, side * r * 0.25 * s, r * 0.8 * s, r * 0.26 * s, side * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = '#1e3a17';
          ctx.fill();
          ctx.stroke();

          // Inner Ear Glow
          ctx.beginPath();
          ctx.ellipse(-r * 0.75 * s, side * r * 0.25 * s, r * 0.55 * s, r * 0.14 * s, side * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = '#ff66aa';
          ctx.shadowColor = '#ff66aa';
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.restore();
        });

        // Glowing Optic Red Eyes
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.arc(r * 0.8 * s, side * r * 0.22 * s, r * 0.16 * s, 0, Math.PI * 2);
          ctx.fillStyle = '#ff0055';
          ctx.shadowColor = '#ff0055';
          ctx.shadowBlur = 8;
          ctx.fill();
        });

        // Whisker Sensor Wire Array
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1;
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.moveTo(r * 0.95 * s, side * r * 0.12 * s);
          ctx.lineTo(r * 1.35 * s, side * r * 0.35 * s);
          ctx.moveTo(r * 0.95 * s, side * r * 0.15 * s);
          ctx.lineTo(r * 1.35 * s, side * r * 0.05 * s);
          ctx.stroke();
        });
        break;
      }

      case 'assault': {
        // ================= CYBER WOLF / PREDATOR (ذئب آلي مقاتل) =================
        // Muscular Quadruped Body
        ctx.beginPath();
        ctx.ellipse(-r * 0.15, 0, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.color || '#38ef7d';
        ctx.fill();
        ctx.strokeStyle = '#1b3815';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 4 Paws / Claws
        [[-r * 0.7, -r * 0.55], [-r * 0.7, r * 0.55], [r * 0.35, -r * 0.6], [r * 0.35, r * 0.6]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, r * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = '#1e3a17';
          ctx.fill();
        });

        // Angular Wolf Snout Head
        ctx.beginPath();
        ctx.moveTo(r * 0.3, -r * 0.45);
        ctx.lineTo(r * 1.25, 0);
        ctx.lineTo(r * 0.3, r * 0.45);
        ctx.closePath();
        ctx.fillStyle = '#22521c';
        ctx.fill();
        ctx.stroke();

        // Pointed Wolf Ears
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.moveTo(r * 0.2, side * r * 0.35);
          ctx.lineTo(-r * 0.15, side * r * 0.65);
          ctx.lineTo(r * 0.4, side * r * 0.45);
          ctx.closePath();
          ctx.fillStyle = '#11290f';
          ctx.fill();
        });

        // Predator Visor Line
        ctx.beginPath();
        ctx.moveTo(r * 0.55, -r * 0.2);
        ctx.lineTo(r * 0.85, 0);
        ctx.lineTo(r * 0.55, r * 0.2);
        ctx.strokeStyle = '#ffe600';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 8;
        ctx.stroke();

        // Wolf Tail
        ctx.beginPath();
        ctx.moveTo(-r * 1.0, 0);
        ctx.lineTo(-r * 1.5, -r * 0.25);
        ctx.strokeStyle = '#1e3a17';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        break;
      }

      case 'kamikaze': {
        // ================= QUILLED BIO-HEDGEHOG / PORCUPINE (قنفذ شوكي متفجر) =================
        // Spherical Body with glowing volatile core
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Radial Quills / Spikes pointing outward
        const quillCount = 14;
        const pulse = (Math.sin(performance.now() * 0.015) + 1) * 3;
        ctx.strokeStyle = '#ff2200';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < quillCount; i++) {
          const ang = (Math.PI * 2 / quillCount) * i;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (r * 0.7), Math.sin(ang) * (r * 0.7));
          ctx.lineTo(Math.cos(ang) * (r * 1.15 + pulse), Math.sin(ang) * (r * 1.15 + pulse));
          ctx.stroke();
        }

        // Glowing Detonator Snout
        ctx.beginPath();
        ctx.arc(r * 0.75, 0, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#ff0033';
        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 10;
        ctx.fill();
        break;
      }

      case 'spider': {
        // ================= FOREST CARAPACE BEETLE / MANTIS (خنفساء الغابة المدرعة) =================
        // Shell Carapace
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.85, r * 0.65, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#15803d';
        ctx.fill();
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Carapace Split Line
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, 0);
        ctx.lineTo(r * 0.6, 0);
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 6 Jointed Insect Legs
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 2.5;
        for (let i = -1; i <= 1; i++) {
          [-1, 1].forEach(side => {
            ctx.beginPath();
            ctx.moveTo(i * r * 0.35, side * r * 0.55);
            ctx.lineTo(i * r * 0.45 + side * 4, side * r * 1.05);
            ctx.lineTo(i * r * 0.55 + side * 8, side * r * 1.35);
            ctx.stroke();
          });
        }

        // Frontal Mandibles
        ctx.fillStyle = '#14532d';
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.moveTo(r * 0.75, side * r * 0.2);
          ctx.lineTo(r * 1.25, side * r * 0.35);
          ctx.lineTo(r * 1.05, 0);
          ctx.closePath();
          ctx.fill();
        });
        break;
      }

      case 'sniper': {
        // ================= WOODLAND RAPTOR / FALCON (صقر الغابة القناص) =================
        // Aerodynamic Avian Fuselage
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.95, r * 0.4, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#047857';
        ctx.fill();
        ctx.strokeStyle = '#064e3b';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Extended Sniper Wing Gliders
        ctx.fillStyle = '#065f46';
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.moveTo(0, side * r * 0.35);
          ctx.lineTo(-r * 0.7, side * r * 1.35);
          ctx.lineTo(r * 0.25, side * r * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Sharp Curved Talon Beak / Rail Barrel
        ctx.beginPath();
        ctx.moveTo(r * 0.8, -r * 0.15);
        ctx.lineTo(r * 1.45, 0);
        ctx.lineTo(r * 0.8, r * 0.15);
        ctx.closePath();
        ctx.fillStyle = '#f59e0b';
        ctx.fill();

        // Laser Scope Eye
        ctx.beginPath();
        ctx.arc(r * 0.65, 0, r * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
        ctx.fill();
        break;
      }

      case 'rocket': {
        // ================= FOREST WAR-RHINO / BOAR (كركدن الغابة المصفح قاذف الصواريخ) =================
        // Massive Armored Quadruped Body
        ctx.beginPath();
        ctx.ellipse(-r * 0.1, 0, r * 0.9, r * 0.65, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Frontal Horn Head
        ctx.beginPath();
        ctx.moveTo(r * 0.4, -r * 0.4);
        ctx.lineTo(r * 1.35, 0);
        ctx.lineTo(r * 0.4, r * 0.4);
        ctx.closePath();
        ctx.fillStyle = '#92400e';
        ctx.fill();
        ctx.stroke();

        // Hardened Golden Horn
        ctx.beginPath();
        ctx.moveTo(r * 0.9, 0);
        ctx.lineTo(r * 1.5, 0);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Dual Flank-Mounted Rocket Pods
        [-1, 1].forEach(side => {
          ctx.fillStyle = '#b45309';
          ctx.fillRect(-r * 0.4, side * r * 0.6 - 4, r * 0.8, 8);
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-r * 0.4, side * r * 0.6 - 4, r * 0.8, 8);
          // Rocket Tips
          ctx.beginPath();
          ctx.arc(r * 0.4 + 2, side * r * 0.6, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ff4500';
          ctx.fill();
        });
        break;
      }

      case 'shield':
      case 'mirror_shield': {
        // ================= ANCIENT ARMORED TORTOISE (سلحفاة الغابة الصامدة) =================
        // Heavy Hexagonal Turtle Shell
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 / 6) * i;
          const px = Math.cos(a) * r * 0.9;
          const py = Math.sin(a) * r * 0.8;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#064e3b';
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Inner Shell Plates
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#022c22';
        ctx.fill();
        ctx.stroke();

        // Frontal Energy Barrier / Reflector Arc
        ctx.beginPath();
        ctx.arc(r * 0.5, 0, r * 0.9, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.strokeStyle = (this.type === 'mirror_shield') ? '#00ffff' : '#38ef7d';
        ctx.lineWidth = 4.5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 12;
        ctx.stroke();
        break;
      }

      case 'mortar':
      case 'titan': {
        // ================= FOREST MECHA GORILLA / TITAN (غوريلا الغابة العملاقة) =================
        // Massive Broad Shoulders
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.95, r * 0.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1e3a17';
        ctx.fill();
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Dual Enormous Forearm Fists
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.arc(r * 0.45, side * r * 0.85, r * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = '#14532d';
          ctx.fill();
          ctx.stroke();
        });

        // Heavy Back Timber Mortar Cannon
        ctx.fillStyle = '#3f2712';
        ctx.fillRect(-r * 0.85, -r * 0.25, r * 0.8, r * 0.5);
        ctx.strokeStyle = '#221508';
        ctx.lineWidth = 2;
        ctx.strokeRect(-r * 0.85, -r * 0.25, r * 0.8, r * 0.5);
        break;
      }

      default: {
        // ================= ANCIENT HORNED STAG BOSS (وعل الغابة الأسطوري) =================
        // Colossal Prime Body
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = '#14532d';
        ctx.fill();
        ctx.strokeStyle = this.color || '#38ef7d';
        ctx.lineWidth = 4;
        ctx.shadowColor = this.color || '#38ef7d';
        ctx.shadowBlur = 14;
        ctx.stroke();

        // Massive Majestic Antlers (Branching 2D antlers)
        [-1, 1].forEach(side => {
          ctx.strokeStyle = '#ffe600';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffe600';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(r * 0.4, side * r * 0.3);
          ctx.lineTo(r * 0.8, side * r * 0.95);
          ctx.lineTo(r * 1.15, side * r * 1.35);
          ctx.moveTo(r * 0.8, side * r * 0.95);
          ctx.lineTo(r * 1.35, side * r * 0.85);
          ctx.moveTo(r * 0.6, side * r * 0.65);
          ctx.lineTo(r * 1.05, side * r * 0.45);
          ctx.stroke();
        });

        // Glowing Emerald Heart Core
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#00ff88';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 18;
        ctx.fill();
        break;
      }
    }
  }

  /* =========================================================================
     THEME 2: RUINED CITY WASTELAND - BATTLE-DAMAGED WAR MECHS (روبوتات حرب مدمرة)
     - Scout/Nano: Damaged Drone with Severed Rotor & Dangling Rebar (طائرة استطلاع متضررة ومائلة)
     - Kamikaze: Blown-up Warhead with Exposed Sparking Wires (رأس حربي نصف منفجر)
     - Assault: Battered Android with Welded Rebar Blade & Scrap Armor (روبوت مقاتل مدرع بقطع الخردة)
     - Spider: 5-Legged Rust Arachnid dragging scrap steel (عنكبوت آلي مكسور الأطراف)
     - Sniper: Scorch-Marked Barricade Rail with Cracked Optic (قناص حربي مدمر المنظار)
     - Shield: Riveted Heavy Hazard Barrier made of salvaged street plates (درع حواجز مرصوف)
     - Titan: Smoke-Belching Ruined Siege Mech with Exposed Engine (ميكا حصار ينفث الدخان)
     - Bosses: War-Torn Devastator Goliath with Scorch Marks and Hazard Stripes (عملاق الحرب المدمر)
     ========================================================================= */
  drawRuinedWarzoneBot(ctx, r) {
    // 1. Warzone Charred Chassis Base
    switch (this.type) {
      case 'scout':
      case 'nano': {
        // Tilted damaged flight chassis
        ctx.save();
        ctx.rotate(0.18);

        // Dented Body Chassis
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.75, -r * 0.65);
        ctx.lineTo(-r * 0.35, 0);
        ctx.lineTo(-r * 0.75, r * 0.65);
        ctx.closePath();
        ctx.fillStyle = '#2b2d31';
        ctx.fill();
        ctx.strokeStyle = '#5c5f66';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 3 Surviving Rotors, 1 Severed with Dangling Wire
        [[-r * 0.6, -r * 0.7], [r * 0.6, -r * 0.7], [r * 0.6, r * 0.7]].forEach(([rx, ry]) => {
          ctx.beginPath();
          ctx.arc(rx, ry, r * 0.28, 0, Math.PI * 2);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        });

        // Dangling Severed Rebar Wire on 4th corner
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, r * 0.5);
        ctx.quadraticCurveTo(-r * 0.8, r * 0.9, -r * 0.6, r * 1.3);
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Cracked Optical Lens
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#ff2200';
        ctx.shadowColor = '#ff2200';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'assault': {
        // Battered Android Torso with Welded Scrap Plate
        ctx.fillStyle = '#374151';
        ctx.fillRect(-r * 0.55, -r * 0.6, r * 1.1, r * 1.2);
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2;
        ctx.strokeRect(-r * 0.55, -r * 0.6, r * 1.1, r * 1.2);

        // Welded Scrap Armor Patch with Yellow Hazard Caution Stripes
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-r * 0.4, -r * 0.4, r * 0.75, r * 0.5);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.35 + i * 5, -r * 0.4);
          ctx.lineTo(-r * 0.2 + i * 5, -r * 0.4 + r * 0.5);
          ctx.stroke();
        }

        // Intact Right Gun Barrel
        ctx.fillStyle = '#6b7280';
        ctx.fillRect(r * 0.5, r * 0.2, r * 0.7, 5);

        // Severed Left Arm: Jagged Welded Rebar Blade
        ctx.beginPath();
        ctx.moveTo(r * 0.3, -r * 0.5);
        ctx.lineTo(r * 1.1, -r * 0.85);
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Cracked Visor Line
        ctx.beginPath();
        ctx.moveTo(r * 0.2, -r * 0.3);
        ctx.lineTo(r * 0.6, -r * 0.1);
        ctx.lineTo(r * 0.5, r * 0.25);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
        ctx.stroke();
        break;
      }

      case 'kamikaze': {
        // Charred Scorched Bomb Sphere with Exposed Wires
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = '#1c1917';
        ctx.fill();
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Scorch Crater
        ctx.beginPath();
        ctx.arc(-r * 0.2, -r * 0.2, r * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#44403c';
        ctx.fill();

        // Flashing Warning Siren
        const warnFlash = (Math.sin(performance.now() * 0.03) > 0);
        ctx.beginPath();
        ctx.arc(r * 0.55, 0, r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = warnFlash ? '#ef4444' : '#7f1d1d';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = warnFlash ? 14 : 2;
        ctx.fill();
        break;
      }

      case 'spider': {
        // Scrap Battle Arachnid with 5 Surviving Legs
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = '#3f3f46';
        ctx.fill();
        ctx.strokeStyle = '#71717a';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 5 surviving bent legs
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI * 0.8 + (Math.PI * 1.6 / 4) * i;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
          ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1);
          ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.3);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // Severed 6th leg stump with rust rebar
        ctx.beginPath();
        ctx.moveTo(Math.cos(Math.PI * 0.8) * r * 0.5, Math.sin(Math.PI * 0.8) * r * 0.5);
        ctx.lineTo(Math.cos(Math.PI * 0.8) * r * 0.9, Math.sin(Math.PI * 0.8) * r * 0.9);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }

      case 'sniper': {
        // ================= RUINED WARZONE SCRAP SNIPER (قناص حربي مدمر) =================
        // Asymmetrical Battle-Scarred Chassis
        ctx.beginPath();
        ctx.moveTo(r * 0.9, 0);
        ctx.lineTo(-r * 0.8, -r * 0.6);
        ctx.lineTo(-r * 0.4, 0);
        ctx.lineTo(-r * 0.9, r * 0.5);
        ctx.closePath();
        ctx.fillStyle = '#1c1917';
        ctx.fill();
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Elongated Scavenged Heavy Pipe Railgun (Ultra Long)
        ctx.fillStyle = '#292524';
        ctx.fillRect(r * 0.1, -2, 28, 4);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1;
        ctx.strokeRect(r * 0.1, -2, 28, 4);

        // Welded Reinforcement Collar & Heat Shroud
        ctx.fillStyle = '#78350f';
        ctx.fillRect(r * 0.6, -3.5, 6, 7);

        // Crude Scavenged Monocle Scope
        ctx.fillStyle = '#451a03';
        ctx.fillRect(r * 0.15, -6, 9, 3);
        ctx.beginPath();
        ctx.arc(r * 0.15 + 9, -4.5, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.isSniperAiming ? '#ffffff' : '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = this.isSniperAiming ? 15 : 6;
        ctx.fill();

        // Bent Tripod Rebar Support Leg
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, r * 0.4);
        ctx.lineTo(-r * 0.7, r * 0.95);
        ctx.strokeStyle = '#57534e';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        break;
      }

      case 'rocket': {
        // ================= RUINED WARZONE MISSILE TANKETTE (ميكا قاذف الصواريخ الحربي) =================
        // Heavy Salvaged Steel Tread Chassis
        ctx.fillStyle = '#292524';
        ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);

        // Caterpillar Treads on Edges
        [-1, 1].forEach(side => {
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(-r * 0.8, side * r * 0.6 - 3, r * 1.6, 6);
          ctx.strokeStyle = '#44403c';
          ctx.lineWidth = 1;
          ctx.strokeRect(-r * 0.8, side * r * 0.6 - 3, r * 1.6, 6);
        });

        // Twin Large Welded Missile Launch Tubes
        [-1, 1].forEach(side => {
          const ty = side * (r * 0.35);
          ctx.fillStyle = '#451a03';
          ctx.fillRect(-r * 0.4, ty - 4, r * 1.1, 8);
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-r * 0.4, ty - 4, r * 1.1, 8);

          // Rusted Rocket Warhead Tip
          ctx.beginPath();
          ctx.arc(r * 0.7 + 2, ty, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ff4500';
          ctx.shadowColor = '#ff4500';
          ctx.shadowBlur = 6;
          ctx.fill();
        });

        // Caution Stripes on Hull
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-r * 0.3, -2, r * 0.6, 4);
        break;
      }

      case 'shield':
      case 'mirror_shield': {
        // Salvaged Reinforced Blast Shield with Hazard Markings
        ctx.fillStyle = '#27272a';
        ctx.fillRect(-r * 0.4, -r * 0.6, r * 0.8, r * 1.2);
        ctx.strokeStyle = '#52525b';
        ctx.lineWidth = 2;
        ctx.strokeRect(-r * 0.4, -r * 0.6, r * 0.8, r * 1.2);

        // Frontal Heavy Scavenged Steel Slab
        ctx.beginPath();
        ctx.arc(r * 0.4, 0, r * 0.95, -Math.PI * 0.38, Math.PI * 0.38);
        ctx.strokeStyle = (this.type === 'mirror_shield') ? '#00e5ff' : '#f59e0b';
        ctx.lineWidth = 5.5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 10;
        ctx.stroke();

        // Rivets along the shield edge
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.16;
          ctx.beginPath();
          ctx.arc(r * 0.4 + Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }
        break;
      }

      case 'mortar':
      case 'titan': {
        // Smoke-Belching Ruined Siege Mech
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 / 8) * i;
          const px = Math.cos(a) * r * 0.95;
          const py = Math.sin(a) * r * 0.95;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#18181b';
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Scorched Twin Cannons (One mangled)
        ctx.fillStyle = '#52525b';
        ctx.fillRect(r * 0.3, -r * 0.6, r * 0.9, 6);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(r * 0.3, r * 0.45, r * 0.5, 6); // Shorter, blown off muzzle

        // Smoke puff graphic
        ctx.beginPath();
        ctx.arc(-r * 0.5, -r * 0.3, r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(100, 100, 100, 0.4)';
        ctx.fill();
        break;
      }

      default: {
        // ================= WARZONE DEVASTATOR GOLIATH (عملاق الحرب المدمر) =================
        // Massive Heavy Fortress with Battle Scars
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = '#09090b';
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14;
        ctx.stroke();

        // Charred Armor Breaches & Hazard Stripes
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#7f1d1d';
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Welded Heavy Cannons
        ctx.fillStyle = '#27272a';
        ctx.fillRect(r * 0.5, -12, 22, 24);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(r * 0.5, -12, 22, 24);

        // Emergency Flashing Hazard Core
        const glowPhase = (Math.sin(performance.now() * 0.02) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = glowPhase > 0.5 ? '#ff2200' : '#7f1d1d';
        ctx.shadowColor = '#ff2200';
        ctx.shadowBlur = 16;
        ctx.fill();
        break;
      }
    }
  }
}

// Global & CommonJS Exports
if (typeof window !== 'undefined') {
  window.ENEMY_TYPES = ENEMY_TYPES;
  window.BOSS_ARCHETYPES = BOSS_ARCHETYPES;
  window.Enemy = Enemy;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ENEMY_TYPES,
    BOSS_ARCHETYPES,
    Enemy
  };
}
