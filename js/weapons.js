/**
 * Cyber Vanguard - Weapons Arsenal & Advanced Projectiles Engine
 * 14 Weapon Classes:
 *  - 5 Core Base Weapons (FREE & Unlocked by default): Blaster, Shotgun, Railgun, Rocket, Flamethrower
 *  - 9 Advanced & Mythic Weapons: Minigun, Tesla Arc, Homing Missiles, Cryo Ray, Singularity Vortex, Plasma Glaive Disc, Tactical Nuke, Ego Cannon, Cyber Hack Dart
 * Features: 100% Infinite Ammo, Scrap Purchase System, Recoil Physics, Boomerang Disc, Chain Lightning, Smart Tracking, Gravitational Vortex, EMP Hacking Reprogramming
 */

const WEAPONS = [
  // ================= 2 CORE BASE WEAPONS (FREE & UNLOCKED) =================
  {
    id: 'shotgun',
    nameAr: 'شوتجان النيون الثقيل',
    nameEn: 'Heavy Neon Scattergun',
    descAr: '8 قذائف بلازما متشتتة فائقة القوة تسحق الروبوتات بارتداد انشطاري هائل ودفع كاسح.',
    descEn: 'Fires a devastating 8-pellet high-velocity plasma burst with massive kinetic recoil.',
    icon: 'fa-burst',
    color: '#ffe600',
    glow: 'rgba(255, 230, 0, 0.85)',
    damage: 38,
    pellets: 8,
    fireRate: 2000, // 2.0s exact rest time as requested!
    speed: 19,
    spread: 0.20,
    cost: 0,
    isBase: true,
    type: 'scatter',
    recoil: {
      kick: 24.0,
      pushback: 18.0,
      screenShake: 20.0,
      shakeDuration: 260,
      pitchClimb: 0.120,
      yawJitter: 0.038,
      recovery: 0.52,
      bloomPerShot: 0.090,
      hipSpread: 0.18,
      knockbackPower: 28.0,
      labelAr: 'ارتداد انشطاري هائل وجبار',
      descAr: 'دفع ارتدادي عنيف للخلف مع عصف انشطاري ساحق ومضخة 2.0 ثانية'
    }
  },
  {
    id: 'railgun',
    nameAr: 'بندقية الليزر الخارقة',
    nameEn: 'Laser Railgun Sniper',
    descAr: 'بندقية قنص ليزرية خارقة بضرر 185 فتاك تخترق الروبوتات بخط مستقيم مع ارتداد قناص كهرومغناطيسي عالي وراحة 2.8 ثانية.',
    descEn: 'Piercing high-energy sniper rail dealing 185 damage with heavy recoil and 2.8s rest time.',
    icon: 'fa-bolt-lightning',
    color: '#0088ff',
    glow: 'rgba(0, 136, 255, 0.95)',
    damage: 185,
    fireRate: 2800, // 2.8s rest time as requested!
    speed: 34,
    spread: 0.0,
    cost: 0,
    isBase: true,
    type: 'rail',
    recoil: {
      kick: 26.0,
      pushback: 19.5,
      screenShake: 22.0,
      shakeDuration: 290,
      pitchClimb: 0.140,
      yawJitter: 0.025,
      recovery: 0.48,
      bloomPerShot: 0.060,
      hipSpread: 0.10,
      knockbackPower: 28.0,
      labelAr: 'ارتداد قناص كهرومغناطيسي عالي',
      descAr: 'دفع ارتدادي عنيف للخلف مع دقة قنص خارقة ودورة شحن 2.8 ثانية'
    }
  },

  // ================= 7 ADVANCED & MYTHIC WEAPONS (SCRAP PURCHASE) =================
  {
    id: 'tesla',
    nameAr: 'مدفع تسلا الكهرومغناطيسي',
    nameEn: 'Tesla Arc Cannon',
    descAr: 'صواعق كهربائية فتاكة تقفز وتصعق حتى 4 روبوتات متقاربة بضرر عالي.',
    descEn: 'High-voltage electric discharge chaining between up to 4 nearby robots.',
    icon: 'fa-bolt',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.95)',
    damage: 68,
    fireRate: 450, // 0.45s rest time
    speed: 18,
    spread: 0.02,
    cost: 150,
    isBase: false,
    type: 'tesla',
    recoil: {
      kick: 5.0,
      pushback: 2.2,
      screenShake: 4.0,
      shakeDuration: 110,
      pitchClimb: 0.015,
      yawJitter: 0.026,
      recovery: 0.80,
      bloomPerShot: 0.020,
      hipSpread: 0.08,
      knockbackPower: 3.5,
      labelAr: 'ارتداد كهروترددي متذبذب',
      descAr: 'تيار صاعق سريع مع وقت راحة 0.45 ثانية'
    }
  },
  {
    id: 'homing',
    nameAr: 'سرب الصواريخ الذكية الموجهة',
    nameEn: 'Smart Homing Swarm',
    descAr: '4 صواريخ ذكية تلتف وتطارد الروبوتات تلقائياً بدقة خوارزمية عالية.',
    descEn: 'Fires 4 smart micro-missiles actively tracking nearest hostile robots.',
    icon: 'fa-satellite-dish',
    color: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.95)',
    damage: 38,
    pellets: 4,
    fireRate: 1100, // 1.1s rest time
    speed: 9.5,
    spread: 0.32,
    cost: 190,
    isBase: false,
    type: 'homing',
    recoil: {
      kick: 4.2,
      pushback: 1.8,
      screenShake: 3.2,
      shakeDuration: 90,
      pitchClimb: 0.014,
      yawJitter: 0.005,
      recovery: 0.85,
      bloomPerShot: 0.015,
      hipSpread: 0.06,
      knockbackPower: 5.0,
      labelAr: 'ارتداد مدعوم جيروسكوبياً',
      descAr: 'إطلاق ناعم ومستقر مع راحة 1.1 ثانية'
    }
  },
  {
    id: 'ego_cannon',
    nameAr: 'مدفع الفراغ الكهربائي (Ego Volley)',
    nameEn: 'Ego Black Hole Volley',
    descAr: 'يطلق كرة طاقة كروية تسحب الروبوتات وتصعقها بنوفا كهربائية خارقة.',
    descEn: 'Discharges a spinning electric energy orb pulling enemies into a high-voltage lightning nova.',
    icon: 'fa-futbol',
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.95)',
    damage: 185,
    radius: 110,
    fireRate: 2500, // 2.5s rest time
    speed: 13.0,
    spread: 0.0,
    cost: 350,
    isBase: false,
    type: 'ego_cannon',
    recoil: {
      kick: 10.5,
      pushback: 5.5,
      screenShake: 8.5,
      shakeDuration: 170,
      pitchClimb: 0.042,
      yawJitter: 0.020,
      recovery: 0.72,
      bloomPerShot: 0.040,
      hipSpread: 0.10,
      knockbackPower: 10.0,
      labelAr: 'ارتداد الفراغ الحركي (Ego)',
      descAr: 'صدمة حركية دوامية مع راحة 2.5 ثانية'
    }
  },
  {
    id: 'rocket',
    nameAr: 'قاذف الصواريخ التكتيكية',
    nameEn: 'Tactical Rocket Launcher',
    descAr: 'صواريخ متفجرة ثقيلة تُحدث دماراً جماعياً واسعاً في دائرة الانفجار.',
    descEn: 'Heavy explosive rocket dealing massive tactical area of effect damage.',
    icon: 'fa-rocket',
    color: '#ff3366',
    glow: 'rgba(255, 51, 102, 0.95)',
    damage: 125,
    radius: 85,
    fireRate: 3100, // 3.1s rest time
    speed: 11,
    spread: 0.02,
    cost: 100,
    isBase: false,
    type: 'rocket',
    recoil: {
      kick: 12.5,
      pushback: 7.5,
      screenShake: 11.5,
      shakeDuration: 230,
      pitchClimb: 0.062,
      yawJitter: 0.022,
      recovery: 0.62,
      bloomPerShot: 0.060,
      hipSpread: 0.12,
      knockbackPower: 16.0,
      labelAr: 'ارتداد دفع صاروخي',
      descAr: 'عصف نفاث عميق وتلقيم 3.1 ثانية'
    }
  },
  {
    id: 'vortex',
    nameAr: 'قاذف الثقب الأسود الكوانتي',
    nameEn: 'Quantum Singularity Vortex',
    descAr: 'يطلق دوامات جاذبية كوانتية ساحقة بضرر 175 تسحب الروبوتات وتفتك بها.',
    descEn: 'Launches crushing gravitational singularities pulling and destroying robots.',
    icon: 'fa-atom',
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.95)',
    damage: 175,
    radius: 85,
    fireRate: 3800, // 3.8s rest time
    speed: 10.0,
    spread: 0.02,
    cost: 240,
    isBase: false,
    type: 'vortex',
    recoil: {
      kick: 14.5,
      pushback: 8.2,
      screenShake: 13.5,
      shakeDuration: 290,
      pitchClimb: 0.072,
      yawJitter: 0.035,
      recovery: 0.55,
      bloomPerShot: 0.080,
      hipSpread: 0.14,
      knockbackPower: 18.0,
      labelAr: 'ارتداد تموج الجاذبية الكوانتية',
      descAr: 'هزّة جاذبية ساحقة للخلف مع راحة 3.8 ثانية'
    }
  },
  {
    id: 'nuke',
    nameAr: 'قاذف القنبلة الذرية التكتيكية',
    nameEn: 'Mini Tactical Nuke Cannon',
    descAr: 'يطلق قذيفة نووية ذات وميض ساطع وانفجار يفتك بكامل الأسراب بمحيط ضخم.',
    descEn: 'Fires a tactical nuclear warhead with a devastating catastrophic blast radius.',
    icon: 'fa-radiation',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.95)',
    damage: 230,
    radius: 125,
    fireRate: 4600, // 4.6s rest time
    speed: 8.5,
    spread: 0.0,
    cost: 290,
    isBase: false,
    type: 'nuke',
    recoil: {
      kick: 18.0,
      pushback: 11.5,
      screenShake: 17.0,
      shakeDuration: 350,
      pitchClimb: 0.100,
      yawJitter: 0.040,
      recovery: 0.50,
      bloomPerShot: 0.120,
      hipSpread: 0.18,
      knockbackPower: 25.0,
      labelAr: 'ارتداد نووي كاسح',
      descAr: 'عصف ذري مدمر يطيح باللاعب مع راحة 4.6 ثانية'
    }
  },
  {
    id: 'king_sniper',
    nameAr: 'السنايبر الملك الأسطوري',
    nameEn: 'The Sovereign King Sniper',
    descAr: 'أقوى سلاح في اللعبة بضرر 550 ملكي جبار يخترق الماب بأكمله برصاصة خارقة مع ارتداد كاسح فائق وراحة 7.5 ثانية.',
    descEn: 'The ultimate sovereign king sniper rifle dealing 550 piercing damage crossing the entire battlefield with extreme recoil and 7.5s rest time.',
    icon: 'fa-crown',
    color: '#ffd700',
    glow: 'rgba(255, 215, 0, 0.95)',
    damage: 550,
    fireRate: 7500, // 7.5s rest time as requested!
    speed: 46,
    spread: 0.0,
    cost: 9999,
    isBase: false,
    type: 'king_sniper',
    recoil: {
      kick: 36.0,
      pushback: 26.0,
      screenShake: 32.0,
      shakeDuration: 450,
      pitchClimb: 0.220,
      yawJitter: 0.035,
      recovery: 0.38,
      bloomPerShot: 0.200,
      hipSpread: 0.24,
      knockbackPower: 48.0,
      labelAr: 'ارتداد القناص الملكي الجبار والخارق',
      descAr: 'صدمة رأسية وارتداد ملكي كاسح للخلف مع راحة 7.5 ثانية'
    }
  }
];

class Projectile {
  constructor(x, y, vx, vy, weapon, isEnemy = false, customDamage = null, playerRef = null, pitch = 0, originZ = 2.6, vy3D = null) {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.vx = Number(vx) || 0;
    this.vy = Number(vy) || 0;
    this.pitch = Number(pitch) || 0;
    this.weapon = (weapon && typeof weapon === 'object') ? weapon : { type: 'bullet', damage: 15, color: '#00f0ff', glow: 'rgba(0, 240, 255, 0.85)', speed: 12 };
    this.isEnemy = !!isEnemy;
    this.damage = customDamage !== null ? Number(customDamage) : (Number(this.weapon.damage) || 15);
    this.color = isEnemy ? (this.weapon.color || '#ff3366') : (this.weapon.color || '#00f0ff');
    this.glow = isEnemy ? (this.weapon.glow || 'rgba(255, 51, 102, 0.85)') : (this.weapon.glow || 'rgba(0, 240, 255, 0.85)');
    this.playerRef = playerRef;
    this.y3D = Number(originZ) || 2.6;
    this.vy3D = (typeof vy3D === 'number' && !isNaN(vy3D)) ? vy3D : (Math.sin(this.pitch) * (Number(this.weapon.speed) || 14) * 0.1);
    this.knockbackPower = (this.weapon && this.weapon.recoil && typeof this.weapon.recoil.knockbackPower === 'number') ? this.weapon.recoil.knockbackPower : 6.0;

    // Sizing
    const wType = this.weapon.type || 'bullet';
    if (wType === 'rocket') this.radius = 6;
    else if (wType === 'nuke') this.radius = 9;
    else if (wType === 'disc') this.radius = 8;
    else if (wType === 'flame') this.radius = 8;
    else if (wType === 'vortex') this.radius = 12;
    else if (wType === 'homing') this.radius = 5;
    else if (wType === 'cryo') this.radius = 6;
    else if (wType === 'hack_dart') this.radius = 5;
    else if (wType === 'king_sniper') this.radius = 8;
    else this.radius = 4;

    this.life = wType === 'flame' ? 22 : (wType === 'cryo' ? 26 : (wType === 'vortex' ? 140 : (wType === 'disc' ? 90 : (wType === 'king_sniper' ? 500 : 120))));
    this.maxLife = Math.max(1, this.life);
    this.penetratedRobots = new Set();
    this.dead = false;
    this.animAngle = 0;
    this.isReturning = false;
  }

  update(allEnemies = []) {
    this.animAngle += 0.2;

    // 1. Smart Homing Tracking (Player & Enemy)
    if (this.weapon.type === 'homing' && allEnemies.length > 0) {
      let nearest = null;
      let minDist = this.isEnemy ? 500 : 380;
      for (const e of allEnemies) {
        if (!e || e.dead || (typeof e.isDead === 'boolean' && e.isDead)) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < minDist) {
          minDist = d;
          nearest = e;
        }
      }

      if (nearest) {
        const targetAngle = Math.atan2(nearest.y - this.y, nearest.x - this.x);
        const currentAngle = Math.atan2(this.vy, this.vx);
        let angleDiff = targetAngle - currentAngle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        const steerRate = this.isEnemy ? 0.08 : 0.14;
        const newAngle = currentAngle + angleDiff * steerRate;
        const spd = Number(this.weapon.speed) || 10;
        this.vx = Math.cos(newAngle) * spd;
        this.vy = Math.sin(newAngle) * spd;
      }
    }

    // 2. Quantum Singularity Vortex Gravity Pull (Player & Enemy)
    if (this.weapon.type === 'vortex' && allEnemies.length > 0) {
      const pullRadius = Number(this.weapon.radius) || 75;
      for (const e of allEnemies) {
        if (!e || e.dead || (typeof e.isDead === 'boolean' && e.isDead)) continue;
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < pullRadius && dist > 8) {
          const pullForce = (1 - dist / pullRadius) * (this.isEnemy ? 0.75 : 1.2);
          e.x += ((this.x - e.x) / dist) * pullForce;
          e.y += ((this.y - e.y) / dist) * pullForce;

          // Continuous vortex tick damage
          if (this.life % 8 === 0) {
            if (typeof e.takeDamage === 'function') {
              e.takeDamage(this.isEnemy ? Math.round(this.damage * 0.18) : 12, null);
            }
            if (typeof particleSystem !== 'undefined') {
              particleSystem.createSparks(e.x, e.y, '#ec4899', 1);
            }
          }
        }
      }
    }

    // 3. Boomerang Disc return logic
    if (this.weapon.type === 'disc' && this.playerRef) {
      if (this.life < this.maxLife * 0.55) {
        this.isReturning = true;
        const targetAngle = Math.atan2(this.playerRef.y - this.y, this.playerRef.x - this.x);
        const dSpd = (Number(this.weapon.speed) || 12) * 1.1;
        this.vx = Math.cos(targetAngle) * dSpd;
        this.vy = Math.sin(targetAngle) * dSpd;

        // Disappear if returned close to player
        if (Math.hypot(this.playerRef.x - this.x, this.playerRef.y - this.y) < 20) {
          this.dead = true;
        }
      }
    }

    this.x += this.vx;
    this.y += this.vy;
    if (typeof this.y3D === 'number' && typeof this.vy3D === 'number') {
      this.y3D += this.vy3D;
      if (this.y3D < 0.2 && this.vy3D < 0) {
        this.dead = true;
      }
    }
    this.life--;
    if (this.life <= 0) this.dead = true;

    // Trailing particles & physics
    if (this.weapon.type === 'king_sniper') {
      if (Math.random() < 0.85) {
        particleSystem.createSparks(this.x, this.y, '#f8fafc', 2);
      }
    } else if (this.weapon.type === 'hack_dart') {
      if (Math.random() < 0.65) {
        particleSystem.createSparks(this.x, this.y, '#00ff88', 1);
      }
    } else if (this.weapon.type === 'ego_cannon') {
      this.animAngle += 0.35;
      if (Math.random() < 0.8) {
        particleSystem.createLightningArc(this.x, this.y, this.x + (Math.random() - 0.5) * 35, this.y + (Math.random() - 0.5) * 35, '#00f0ff');
      }
      if (allEnemies) {
        for (const e of allEnemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < 120 && d > 12) {
            e.x += ((this.x - e.x) / d) * 2.2;
            e.y += ((this.y - e.y) / d) * 2.2;
          }
        }
      }
    } else if (this.weapon.type === 'rocket' && Math.random() < 0.8) {
      particleSystem.createSparks(this.x, this.y, '#ff6600', 1);
    } else if (this.weapon.type === 'nuke' && Math.random() < 0.85) {
      particleSystem.createSparks(this.x, this.y, '#f59e0b', 2);
    } else if (this.weapon.type === 'homing' && Math.random() < 0.7) {
      particleSystem.createSparks(this.x, this.y, '#22c55e', 1);
    } else if (this.weapon.type === 'flame') {
      this.radius = Math.min(16, this.radius + 0.35);
    } else if (this.weapon.type === 'cryo') {
      this.radius = Math.min(13, this.radius + 0.25);
    }
  }

  draw(ctx) {
    ctx.save();

    // The Sovereign King Sniper Hyper-Velocity Kinetic Piercing Round
    if (this.weapon.type === 'king_sniper') {
      ctx.translate(this.x, this.y);
      const moveAng = Math.atan2(this.vy, this.vx);
      ctx.rotate(moveAng);

      // Supersonic Shockwave Aura
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sharp High-Velocity Sabot / Needle Head
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-12, -5);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-12, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pure White Kinetic Pearl Core (from image)
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(3, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Trailing Supersonic Vapor Jet
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-38, 0);
      ctx.stroke();

      ctx.restore();
      return;
    }

    // Cyber Hacking Dart Custom Rendering
    if (this.weapon.type === 'hack_dart') {
      ctx.translate(this.x, this.y);
      const moveAng = Math.atan2(this.vy, this.vx);
      ctx.rotate(moveAng);

      // Dart Needle Body
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 14;

      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-6, -4);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing EMP Core & Micro Circuit lines
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      // Green energy trail tail
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-14, 0);
      ctx.stroke();

      ctx.restore();
      return;
    }

    // Ego Black Hole Volley Rendering
    if (this.weapon.type === 'ego_cannon') {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.animAngle);

      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#040711';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (this.radius - 2), Math.sin(a) * (this.radius - 2));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Singularity Vortex Special Rendering
    if (this.weapon.type === 'vortex') {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.animAngle);

      ctx.beginPath();
      ctx.arc(0, 0, this.radius + Math.sin(this.animAngle * 2) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 16;
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 / 3) * i;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 8, 0, Math.PI);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#05020a';
      ctx.fill();
      ctx.restore();
      return;
    }

    // Plasma Boomerang Disc Rendering
    if (this.weapon.type === 'disc') {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.animAngle * 3);

      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 12;
      ctx.fill();

      // 4 blades
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    if (this.weapon.type === 'flame' || this.weapon.type === 'cryo') {
      const alpha = Math.max(0, Math.min(1, this.life / (this.maxLife || 1)));
      ctx.fillStyle = this.color;
      ctx.globalAlpha = alpha * 0.75;
    } else {
      ctx.fillStyle = this.color;
    }
    ctx.fill();

    // Core bright center
    if (this.weapon.type !== 'flame' && this.weapon.type !== 'cryo') {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    ctx.restore();
  }
}

class WeaponManager {
  constructor() {
    this.weapons = JSON.parse(JSON.stringify(WEAPONS));
    this.currentIndex = 0;
    this.lastFireTime = 0;
    this.damageMultiplier = 1.0;
    this.fireRateMultiplier = 1.0;

    this.syncUnlockedWeapons();
    this.applyPersistentUpgrades();
  }

  applyPersistentUpgrades() {
    if (typeof saveManager !== 'undefined' && saveManager.data.persistentUpgrades) {
      const upgs = saveManager.data.persistentUpgrades;
      this.damageMultiplier = 1.0 + (upgs.damage || 0) * 0.18;
      this.fireRateMultiplier = 1.0 + (upgs.firerate || 0) * 0.15;
    }
  }

  syncUnlockedWeapons() {
    if (typeof saveManager !== 'undefined') {
      this.unlockedIds = new Set(saveManager.data.unlockedWeapons);
      if (typeof saveManager.isHostOrAdmin === 'function' && saveManager.isHostOrAdmin()) {
        this.unlockedIds.add('king_sniper');
      }
    } else {
      this.unlockedIds = new Set(['shotgun', 'railgun']);
    }
  }

  getUnlockedWeapons() {
    this.syncUnlockedWeapons();
    return this.weapons.filter(w => this.unlockedIds.has(w.id));
  }

  getCurrentWeapon() {
    const unlocked = this.getUnlockedWeapons();
    if (this.currentIndex >= unlocked.length) this.currentIndex = 0;
    return unlocked[this.currentIndex] || this.weapons[0];
  }

  selectWeapon(index) {
    const unlocked = this.getUnlockedWeapons();
    if (index >= 0 && index < unlocked.length) {
      this.currentIndex = index;
      if (window.audio && typeof audio.playClick === 'function') audio.playClick();
      if (window.ui && typeof window.ui.updateWeaponQuickbar === 'function') window.ui.updateWeaponQuickbar();
    }
  }

  selectWeaponById(weaponId) {
    const unlocked = this.getUnlockedWeapons();
    const idx = unlocked.findIndex(w => w.id === weaponId);
    if (idx !== -1) {
      this.currentIndex = idx;
      if (window.audio && typeof audio.playClick === 'function') audio.playClick();
      if (window.ui && typeof window.ui.updateWeaponQuickbar === 'function') window.ui.updateWeaponQuickbar();
    }
  }

  nextWeapon() {
    const unlocked = this.getUnlockedWeapons();
    if (unlocked.length > 0) {
      this.currentIndex = (this.currentIndex + 1) % unlocked.length;
      if (window.audio && typeof audio.playClick === 'function') audio.playClick();
      if (window.ui && typeof window.ui.updateWeaponQuickbar === 'function') window.ui.updateWeaponQuickbar();
    }
  }

  prevWeapon() {
    const unlocked = this.getUnlockedWeapons();
    if (unlocked.length > 0) {
      this.currentIndex = (this.currentIndex - 1 + unlocked.length) % unlocked.length;
      if (window.audio && typeof audio.playClick === 'function') audio.playClick();
      if (window.ui && typeof window.ui.updateWeaponQuickbar === 'function') window.ui.updateWeaponQuickbar();
    }
  }

  getCooldownTotalMs() {
    const wep = this.getCurrentWeapon();
    if (!wep) return 1000;
    return Math.max(50, wep.fireRate / this.fireRateMultiplier);
  }

  getRemainingCooldownMs() {
    const total = this.getCooldownTotalMs();
    const elapsed = performance.now() - (this.lastFireTime || 0);
    return Math.max(0, total - elapsed);
  }

  getCooldownProgress() {
    const total = this.getCooldownTotalMs();
    if (total <= 0) return 1.0;
    const elapsed = performance.now() - (this.lastFireTime || 0);
    return Math.min(1.0, Math.max(0.0, elapsed / total));
  }

  // All weapons have 100% INFINITE AMMO
  canFire() {
    const wep = this.getCurrentWeapon();
    const now = performance.now();
    const effectiveCooldown = wep.fireRate / this.fireRateMultiplier;
    return (now - this.lastFireTime >= effectiveCooldown);
  }

  fire(originX, originY, targetAngle, projectilesArray, player = null, pitch = 0, originZ = 2.6) {
    if (!this.canFire()) return false;

    const wep = this.getCurrentWeapon();
    const isScoped = !!(window.game && window.game.isScoped);
    const now = performance.now();

    // Dynamic Recoil Bloom Accumulation (Expands with continuous rapid fire)
    if (typeof this.recoilBloom !== 'number') this.recoilBloom = 0;
    const timeSinceLast = now - (this.lastFireTime || 0);
    if (timeSinceLast > Math.max(300, (wep.fireRate || 500) * 0.7)) {
      this.recoilBloom = 0;
    } else {
      const bloomStep = (wep.recoil && wep.recoil.bloomPerShot) ? wep.recoil.bloomPerShot : 0.025;
      this.recoilBloom = Math.min(0.22, this.recoilBloom + bloomStep);
    }
    this.lastFireTime = now;

    const pPitch = Number(pitch) || 0;
    const pOriginZ = Number(originZ) || 2.6;

    // Scoped Precision Combat Perk: Boost damage when aiming through tactical scopes
    let scopeMult = 1.0;
    if (isScoped) {
      const equippedScopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
      const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(equippedScopeId) : null;
      if (scopeCfg && scopeCfg.damageBonus) {
        scopeMult = 1.0 + scopeCfg.damageBonus;
      }
    }

    // Blue Lock & Character Weapon Perks:
    let skinDamageMult = 1.0;
    let bulletSpeedMult = 1.0;
    const is3DActive = !!(window.game && window.game.is3DMode);

    if (player && player.skinId) {
      // 1. ISAGI YOICHI: In 3D mode, weapon power is boosted by +30% (In 2D mode, it remains standard 1.0x)!
      if (is3DActive && (player.skinId === 'isagi_yoichi' || player.skinId === 'isagi_puzzle' || (typeof player.skinId === 'string' && player.skinId.startsWith('isagi')))) {
        skinDamageMult *= 1.30;
        if (Math.random() < 0.22 && typeof particleSystem !== 'undefined') {
          particleSystem.createFloatingText(originX, originY - 20, '🧩 +30% 3D WEAPON POWER!', '#00ff88', 14);
        }
      }

      // 2. BAROU SHOUEI: The King +50% permanent weapon damage
      if (player.skinId === 'barou_king') {
        skinDamageMult *= 1.50;
      }

      // 3. MICHAEL KAISER: Emperor Ballistics (+15% damage and +30% projectile speed)
      if (player.skinId === 'kaiser_michael') {
        skinDamageMult *= 1.15;
        bulletSpeedMult *= 1.30;
      }
    }

    const effectiveDamage = Math.round(wep.damage * this.damageMultiplier * scopeMult * skinDamageMult);
    const effectiveSpeed = (wep.speed || 14) * bulletSpeedMult;

    // Dynamic weapon recoil on player character - unique individual recoil profile per weapon!
    if (player && typeof player.triggerRecoil === 'function') {
      const recoilProfile = wep.recoil || {
        kick: 5.0,
        pushback: 2.5,
        screenShake: 4.5,
        shakeDuration: 120,
        pitchClimb: 0.02,
        yawJitter: 0.01,
        recovery: 0.76,
        bloomPerShot: 0.02,
        hipSpread: 0.08
      };
      player.triggerRecoil(recoilProfile, isScoped);
    }

    // Realistic tactical shell casings & muzzle propellant smoke
    if (window.particleSystem) {
      if (wep.type !== 'tesla' && wep.type !== 'rail') {
        particleSystem.createShellCasing(originX, originY, targetAngle);
      }
      if (wep.type === 'king_sniper' || wep.type === 'rocket' || wep.type === 'nuke' || wep.type === 'scatter' || wep.type === 'rail') {
        particleSystem.createMuzzleSmoke(originX, originY, targetAngle, (wep.type === 'scatter' || wep.type === 'king_sniper') ? 5 : 3);
      }
    }

    // Unscoped Bullet Spread (Inaccuracy / Hip-Fire Bloom)
    // Individual hip spread calibrated specifically per weapon
    const baseHipSpread = (wep.recoil && typeof wep.recoil.hipSpread === 'number') ? wep.recoil.hipSpread : 0.085;

    // Movement penalties: sprinting increases hip spread, stance reduces spread
    let movementInaccuracy = 0;
    if (player && player.isMoving) {
      movementInaccuracy = 0.035;
    }
    const stanceSpreadMult = (player && player.stance === 'prone') ? 0.35 : ((player && player.stance === 'crouch') ? 0.65 : 1.0);

    const effectiveSpread = isScoped 
      ? (wep.scopedSpread || 0) 
      : ((baseHipSpread + this.recoilBloom + movementInaccuracy) * stanceSpreadMult);
    const spreadAngle = targetAngle + (Math.random() - 0.5) * effectiveSpread;
    const spreadPitch = pPitch + (Math.random() - 0.5) * (effectiveSpread * 0.7);
    const cosSpreadP = Math.cos(spreadPitch);
    const sinSpreadP = Math.sin(spreadPitch);

    // 1. Scatter Shotgun (Devastating 8 Pellets)
    if (wep.type === 'scatter') {
      if (window.audio) audio.playShotgun();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      particleSystem.createSparks(originX, originY, wep.color, 8);
      const pelletBaseSpread = isScoped ? (wep.spread * 0.65) : (wep.spread * 1.3);
      for (let i = 0; i < (wep.pellets || 5); i++) {
        const pelAngle = spreadAngle + (Math.random() - 0.5) * pelletBaseSpread;
        const pelPitch = spreadPitch + (Math.random() - 0.5) * (pelletBaseSpread * 0.6);
        const pelCos = Math.cos(pelPitch);
        const spd = (effectiveSpeed + (Math.random() - 0.5) * 2);
        const vx = Math.cos(pelAngle) * spd * pelCos;
        const vy = Math.sin(pelAngle) * spd * pelCos;
        const vy3D = Math.sin(pelPitch) * spd * 0.1;
        projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, pelPitch, pOriginZ, vy3D));
      }
    }
    // 2. Laser Railgun (Piercing - Laser pinpoint when scoped, hip-fire bloom when unscoped)
    else if (wep.type === 'rail') {
      if (window.audio) audio.playRailgun();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 3. Rocket Launcher
    else if (wep.type === 'rocket') {
      if (window.audio) audio.playRocketLaunch();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 4. Plasma Flamethrower
    else if (wep.type === 'flame') {
      if (window.audio) audio.playFlamethrower();
      const flameSpread = isScoped ? (wep.spread * 0.7) : (wep.spread * 1.3);
      const fAngle = spreadAngle + (Math.random() - 0.5) * flameSpread;
      const fPitch = spreadPitch + (Math.random() - 0.5) * (flameSpread * 0.6);
      const fCos = Math.cos(fPitch);
      const spd = (effectiveSpeed + Math.random() * 2);
      const vx = Math.cos(fAngle) * spd * fCos;
      const vy = Math.sin(fAngle) * spd * fCos;
      const vy3D = Math.sin(fPitch) * spd * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, fPitch, pOriginZ, vy3D));
    }
    // 5. Heavy Gatling Minigun
    else if (wep.type === 'minigun') {
      if (window.audio) audio.playMinigun();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const miniSpread = isScoped ? (wep.spread * 0.6) : (wep.spread * 1.4);
      const mAngle = spreadAngle + (Math.random() - 0.5) * miniSpread;
      const mPitch = spreadPitch + (Math.random() - 0.5) * (miniSpread * 0.6);
      const mCos = Math.cos(mPitch);
      const vx = Math.cos(mAngle) * effectiveSpeed * mCos;
      const vy = Math.sin(mAngle) * effectiveSpeed * mCos;
      const vy3D = Math.sin(mPitch) * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, mPitch, pOriginZ, vy3D));
    }
    // 6. Plasma Boomerang Glaive Disc
    else if (wep.type === 'disc') {
      if (window.audio) audio.playDiscLaunch();
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 7. Tesla Arc Cannon
    else if (wep.type === 'tesla') {
      if (window.audio) audio.playTeslaArc();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 8. Smart Homing Missiles (3 micro-missiles)
    else if (wep.type === 'homing') {
      if (window.audio) audio.playHomingLaunch();
      for (let i = 0; i < (wep.pellets || 3); i++) {
        const hSpread = spreadAngle + (i - 1) * 0.24;
        const vx = Math.cos(hSpread) * effectiveSpeed * cosSpreadP;
        const vy = Math.sin(hSpread) * effectiveSpeed * cosSpreadP;
        const vy3D = sinSpreadP * effectiveSpeed * 0.1;
        projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
      }
    }
    // 9. Cryo Freeze Ray
    else if (wep.type === 'cryo') {
      if (window.audio) audio.playCryoRay();
      const cryoSpread = isScoped ? (wep.spread * 0.6) : (wep.spread * 1.3);
      const cAngle = spreadAngle + (Math.random() - 0.5) * cryoSpread;
      const cPitch = spreadPitch + (Math.random() - 0.5) * (cryoSpread * 0.6);
      const cCos = Math.cos(cPitch);
      const spd = (effectiveSpeed + Math.random() * 2);
      const vx = Math.cos(cAngle) * spd * cCos;
      const vy = Math.sin(cAngle) * spd * cCos;
      const vy3D = Math.sin(cPitch) * spd * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, cPitch, pOriginZ, vy3D));
    }
    // 10. Quantum Singularity Vortex
    else if (wep.type === 'vortex') {
      if (window.audio) audio.playVortexLaunch();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 11. Mini Tactical Nuke Cannon
    else if (wep.type === 'nuke') {
      if (window.audio) audio.playNukeLaunch();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 12. Ego Black Hole Cannon
    else if (wep.type === 'ego_cannon') {
      if (window.audio) audio.playEgoCannon();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 13. Cyber Hacking Dart (EMP Reprogrammer)
    else if (wep.type === 'hack_dart') {
      if (window.audio && typeof audio.playHackDartShoot === 'function') audio.playHackDartShoot();
      else if (window.audio) audio.playRailgun();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 14. The Sovereign King Sniper (Royal Penetrating Supreme Sniper)
    else if (wep.type === 'king_sniper') {
      if (window.audio && typeof audio.playKingSniper === 'function') audio.playKingSniper();
      else if (window.audio) audio.playRailgun();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, '#ffd700');
      particleSystem.triggerScreenShake(isScoped ? 5 : 10, 220);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }
    // 15. Default Plasma Blaster
    else {
      if (window.audio) audio.playBlaster();
      particleSystem.createMuzzleFlash(originX, originY, spreadAngle, wep.color);
      const vx = Math.cos(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy = Math.sin(spreadAngle) * effectiveSpeed * cosSpreadP;
      const vy3D = sinSpreadP * effectiveSpeed * 0.1;
      projectilesArray.push(new Projectile(originX, originY, vx, vy, wep, false, effectiveDamage, player, spreadPitch, pOriginZ, vy3D));
    }

    return true;
  }
}

// Global Exports
if (typeof window !== 'undefined') {
  window.WEAPONS = WEAPONS;
  window.Projectile = Projectile;
  window.WeaponManager = WeaponManager;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    WEAPONS,
    Projectile,
    WeaponManager
  };
}
