/**
 * Cyber Vanguard - Particle & VFX Engine
 * Sparks, smoke, explosions, floating damage text, ground scorches, shockwaves, laser beams, and screen shake
 * Features: High performance memory capping & zero GC stalls
 */

class Particle {
  constructor(x, y, color, speed = 3, size = 3, life = 1.0, isSpark = false) {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.color = color || '#00f0ff';
    this.baseSize = size;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.isSpark = isSpark;

    const angle = Math.random() * Math.PI * 2;
    const vel = (Math.random() * 0.8 + 0.2) * speed;
    this.vx = Math.cos(angle) * vel;
    this.vy = Math.sin(angle) * vel;
    this.decay = Math.random() * 0.02 + 0.02;
    this.friction = isSpark ? 0.96 : 0.92;
  }

  update() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    this.size = Math.max(0, this.baseSize * (this.life / (this.maxLife || 1)));
  }

  draw(ctx) {
    if (this.life <= 0 || this.size <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.life / (this.maxLife || 1)));
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class FloatingNumber {
  constructor(x, y, text, color = '#ffffff', size = 15, isCrit = false) {
    this.x = (Number(x) || 0) + (Math.random() - 0.5) * 12;
    this.y = (Number(y) || 0) + (Math.random() - 0.5) * 8;
    this.text = String(text);
    this.color = color || '#ffffff';
    this.size = size;
    this.isCrit = isCrit;
    this.life = 1.0;
    this.vy = isCrit ? -1.8 : -1.2;
  }

  update() {
    this.y += this.vy;
    this.life -= 0.028;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.life));
    ctx.font = `bold ${this.size}px Outfit, Cairo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.isCrit ? 12 : 6;
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

class GroundDecal {
  constructor(x, y, radius = 22, color = 'rgba(0, 0, 0, 0.45)') {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.radius = radius;
    this.color = color;
    this.life = 1.0;
  }

  update() {
    this.life -= 0.001; // Fades out very slowly
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.life * 0.45));
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class ShellCasing {
  constructor(x, y, angle) {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    // Eject to the right side of the weapon barrel
    const ejectAngle = angle + (Math.PI * 0.5) + (Math.random() - 0.5) * 0.35;
    const speed = Math.random() * 2.5 + 2.0;
    this.vx = Math.cos(ejectAngle) * speed;
    this.vy = Math.sin(ejectAngle) * speed;
    this.rot = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.45;
    this.life = 1.0;
    this.decay = 0.02;
    this.length = 5;
    this.width = 2.2;
    this.color = '#ffd700';
  }

  update() {
    this.vx *= 0.90;
    this.vy *= 0.90;
    this.x += this.vx;
    this.y += this.vy;
    this.rot += this.rotSpeed;
    this.life -= this.decay;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, this.life * 1.2));
    ctx.fillStyle = this.color;
    ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
    ctx.shadowBlur = 4;
    ctx.fillRect(-this.length / 2, -this.width / 2, this.length, this.width);
    ctx.restore();
  }
}

class SmokePuff {
  constructor(x, y, angle, speed = 1.2, size = 5) {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    const spread = angle + (Math.random() - 0.5) * 0.5;
    const vel = (Math.random() * 0.8 + 0.3) * speed;
    this.vx = Math.cos(spread) * vel;
    this.vy = Math.sin(spread) * vel;
    this.baseSize = size;
    this.size = size;
    this.life = 1.0;
    this.decay = Math.random() * 0.025 + 0.025;
    this.color = 'rgba(180, 195, 210, ';
  }

  update() {
    this.vx *= 0.94;
    this.vy *= 0.94;
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    this.size = this.baseSize + (1.0 - this.life) * 8;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life * 0.35);
    ctx.fillStyle = this.color + ctx.globalAlpha + ')';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class ShockwaveRing {
  constructor(x, y, maxRadius = 180, speed = 4, damage = 25, color = '#ff0055') {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.radius = 10;
    this.maxRadius = maxRadius;
    this.speed = speed;
    this.damage = damage;
    this.color = color;
    this.thickness = 5;
    this.dead = false;
    this.hasHitPlayer = false;
  }

  update() {
    this.radius += this.speed;
    if (this.radius >= this.maxRadius) {
      this.dead = true;
    }
  }

  draw(ctx) {
    if (this.dead) return;
    const progress = this.radius / (this.maxRadius || 1);
    const alpha = Math.max(0, (1 - progress) * 0.85);

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.thickness * (1 - progress * 0.5);
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 14;
    ctx.globalAlpha = alpha;
    ctx.stroke();
    ctx.restore();
  }
}

class GroundWarningCircle {
  constructor(x, y, radius = 55, durationMs = 1300, onDetonate = null) {
    this.x = Number(x) || 0;
    this.y = Number(y) || 0;
    this.radius = radius;
    this.duration = durationMs;
    this.startTime = performance.now();
    this.onDetonate = onDetonate;
    this.dead = false;
  }

  update() {
    const elapsed = performance.now() - this.startTime;
    if (elapsed >= this.duration && !this.dead) {
      this.dead = true;
      if (this.onDetonate) this.onDetonate(this.x, this.y, this.radius);
    }
  }

  draw(ctx) {
    if (this.dead) return;
    const elapsed = performance.now() - this.startTime;
    const progress = Math.min(1, elapsed / (this.duration || 1));
    const pulse = Math.sin(elapsed * 0.02) * 0.2 + 0.8;

    ctx.save();
    // Danger ring fill
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * progress, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 51, 102, 0.22)';
    ctx.fill();

    // Outer warning border
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 51, 102, ${0.4 + pulse * 0.4})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(this.x - 12, this.y);
    ctx.lineTo(this.x + 12, this.y);
    ctx.moveTo(this.x, this.y - 12);
    ctx.lineTo(this.x, this.y + 12);
    ctx.strokeStyle = '#ff3366';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }
}

class LightningArc {
  constructor(x1, y1, x2, y2, color = '#a855f7') {
    this.x1 = Number(x1) || 0;
    this.y1 = Number(y1) || 0;
    this.x2 = Number(x2) || 0;
    this.y2 = Number(y2) || 0;
    this.color = color || '#a855f7';
    this.life = 0.25;
    this.points = this.generateJitterPoints();
  }

  generateJitterPoints() {
    const pts = [{ x: this.x1, y: this.y1 }];
    const steps = 5;
    const dx = (this.x2 - this.x1) / steps;
    const dy = (this.y2 - this.y1) / steps;
    for (let i = 1; i < steps; i++) {
      const jx = (Math.random() - 0.5) * 18;
      const jy = (Math.random() - 0.5) * 18;
      pts.push({ x: this.x1 + dx * i + jx, y: this.y1 + dy * i + jy });
    }
    pts.push({ x: this.x2, y: this.y2 });
    return pts;
  }

  update() {
    this.life -= 0.05;
  }

  draw(ctx) {
    if (this.life <= 0 || !this.points || this.points.length === 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 12;
    ctx.globalAlpha = Math.max(0, Math.min(1, this.life * 4));
    ctx.stroke();

    // Core white bolt
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.floatingTexts = [];
    this.decals = [];
    this.shockwaves = [];
    this.warningCircles = [];
    this.lightningArcs = [];
    this.casings = [];
    this.smokePuffs = [];
    this.shakeIntensity = 0;
    this.shakeDuration = 0;

    const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    const isMobile = typeof window !== 'undefined' && (isMobileUA || window.innerWidth <= 950);
    this.isMobile = isMobile;

    // Hard Caps for zero lag & zero memory leaks (Tighter on mobile GPUs)
    this.MAX_PARTICLES = isMobile ? 65 : 250;
    this.MAX_TEXTS = isMobile ? 16 : 40;
    this.MAX_DECALS = isMobile ? 15 : 50;
    this.MAX_SHOCKWAVES = isMobile ? 8 : 15;
    this.MAX_ARCS = isMobile ? 8 : 20;
    this.MAX_WARNINGS = isMobile ? 14 : 20;
    this.MAX_CASINGS = isMobile ? 12 : 35;
    this.MAX_SMOKE = isMobile ? 12 : 40;
  }

  triggerScreenShake(intensity = 6, duration = 200) {
    if (typeof saveManager !== 'undefined' && saveManager.data.gameplaySettings && saveManager.data.gameplaySettings.screenShake === false) {
      return;
    }
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  getShakeOffset() {
    if (this.shakeDuration <= 0 || this.shakeIntensity <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeIntensity * 2,
      y: (Math.random() - 0.5) * this.shakeIntensity * 2
    };
  }

  createExplosion(x, y, color = '#ff3366', count = 25, speed = 5, hasScorches = true) {
    const actualCount = Math.min(count, 35);
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const isSpark = Math.random() < 0.6;
      this.particles.push(new Particle(
        x, y,
        isSpark ? '#ffe600' : color,
        speed,
        Math.random() * 4 + 2,
        Math.random() * 0.5 + 0.5,
        isSpark
      ));
    }
    if (hasScorches) {
      if (this.decals.length >= this.MAX_DECALS) this.decals.shift();
      this.decals.push(new GroundDecal(x, y, Math.random() * 12 + 18));
    }
    this.triggerScreenShake(count > 30 ? 10 : 5, 250);
  }

  createSparks(x, y, color = '#00f0ff', count = 8) {
    const actualCount = Math.min(count, 12);
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      this.particles.push(new Particle(x, y, color, 3.5, 2.5, 0.4, true));
    }
  }

  createFootstepDust(x, y, angle) {
    for (let i = 0; i < 2; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const p = new Particle(x, y, 'rgba(160, 200, 240, 0.4)', 1.2, 3.5, 0.35, false);
      const spread = angle + Math.PI + (Math.random() - 0.5) * 0.8;
      p.vx = Math.cos(spread) * (Math.random() * 1.5 + 0.5);
      p.vy = Math.sin(spread) * (Math.random() * 1.5 + 0.5);
      this.particles.push(p);
    }
  }

  createWaterRipple(x, y) {
    for (let i = 0; i < 3; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const p = new Particle(x, y, 'rgba(100, 220, 255, 0.65)', 0.8, 3.8, 0.4, false);
      const a = Math.random() * Math.PI * 2;
      p.vx = Math.cos(a) * (Math.random() * 1.2 + 0.4);
      p.vy = Math.sin(a) * (Math.random() * 1.2 + 0.4);
      this.particles.push(p);
    }
  }

  createDamageNumber(x, y, amount, isCrit = false) {
    if (typeof saveManager !== 'undefined' && saveManager.data.gameplaySettings && saveManager.data.gameplaySettings.floatingDamage === false) {
      return;
    }
    if (this.floatingTexts.length >= this.MAX_TEXTS) this.floatingTexts.shift();
    const text = isCrit ? `${amount} CRIT!` : `${amount}`;
    const color = isCrit ? '#ffe600' : '#ffffff';
    const size = isCrit ? 18 : 14;
    this.floatingTexts.push(new FloatingNumber(x, y, text, color, size, isCrit));
  }

  createFloatingText(x, y, text, color = '#00f0ff', size = 16) {
    if (this.floatingTexts.length >= this.MAX_TEXTS) this.floatingTexts.shift();
    this.floatingTexts.push(new FloatingNumber(x, y, text, color, size, true));
  }

  createMuzzleFlash(x, y, angle, color = '#00f0ff') {
    for (let i = 0; i < 5; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const p = new Particle(x, y, color, 3.2, 2.5, 0.25, true);
      const spread = angle + (Math.random() - 0.5) * 0.4;
      p.vx = Math.cos(spread) * 4;
      p.vy = Math.sin(spread) * 4;
      this.particles.push(p);
    }
  }

  createShockwave(x, y, maxRadius = 180, speed = 4, damage = 25, color = '#ff0055') {
    if (this.shockwaves.length >= this.MAX_SHOCKWAVES) this.shockwaves.shift();
    this.shockwaves.push(new ShockwaveRing(x, y, maxRadius, speed, damage, color));
    this.triggerScreenShake(7, 220);
  }

  createLightningArc(x1, y1, x2, y2, color = '#a855f7') {
    if (this.lightningArcs.length >= this.MAX_ARCS) this.lightningArcs.shift();
    this.lightningArcs.push(new LightningArc(x1, y1, x2, y2, color));
  }

  createFrostParticles(x, y, count = 7) {
    const actualCount = Math.min(count, 10);
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const p = new Particle(x, y, '#00ffff', 2.5, 2.5, 0.4, true);
      this.particles.push(p);
    }
  }

  createMortarWarning(x, y, radius, duration, onDetonate) {
    if (this.warningCircles.length >= this.MAX_WARNINGS) this.warningCircles.shift();
    this.warningCircles.push(new GroundWarningCircle(x, y, radius, duration, onDetonate));
  }

  createShellCasing(x, y, angle) {
    if (this.casings.length >= this.MAX_CASINGS) this.casings.shift();
    this.casings.push(new ShellCasing(x, y, angle));
  }

  createMuzzleSmoke(x, y, angle, count = 2) {
    for (let i = 0; i < count; i++) {
      if (this.smokePuffs.length >= this.MAX_SMOKE) this.smokePuffs.shift();
      this.smokePuffs.push(new SmokePuff(x, y, angle));
    }
  }

  createRobotHitDebris(x, y, hitAngle, color = '#ff3366') {
    const oppAngle = (Number(hitAngle) || 0) + Math.PI;
    for (let i = 0; i < 4; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const p = new Particle(x, y, (Math.random() < 0.6) ? '#ffe600' : color, 3.8, 2.5, 0.35, true);
      const sp = oppAngle + (Math.random() - 0.5) * 1.2;
      const spd = Math.random() * 3 + 1.5;
      p.vx = Math.cos(sp) * spd;
      p.vy = Math.sin(sp) * spd;
      this.particles.push(p);
    }
  }

  /**
   * Dramatic initial earth-crack rupture burst matching the video:
   * orange magma fissure sparks, billowing white/gray smoke clouds, and flying rocks/dirt clods.
   */
  createEmergeBurst(x, y, accentColor = '#ff5500', isBoss = false) {
    const clodColors = ['#292524', '#44352c', '#574133', '#ff5500', '#ffaa22', '#ffffff'];
    const count = isBoss ? 34 : 20;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const isSpark = (i % 3 === 0);
      const spd = (isBoss ? 5.8 : 4.2) * (isSpark ? (0.9 + Math.random() * 0.9) : (0.5 + Math.random() * 0.75));
      const col = isSpark ? (i % 6 === 0 ? '#ff4500' : '#ffbb33') : clodColors[i % 3];
      const p = new Particle(x, y, col, spd, isSpark ? (isBoss ? 3.8 : 2.6) : (isBoss ? 5.4 : 3.6), isSpark ? 0.55 : (0.7 + Math.random() * 0.35), isSpark);
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd - (isSpark ? 2.2 : 1.0 + Math.random() * 1.4);
      this.particles.push(p);
    }
    const smokeBurst = isBoss ? 8 : 5;
    for (let s = 0; s < smokeBurst; s++) {
      if (this.smokePuffs.length >= this.MAX_SMOKE) this.smokePuffs.shift();
      const sm = new SmokePuff(
        x + (Math.random() - 0.5) * (isBoss ? 46 : 26),
        y + (Math.random() - 0.5) * (isBoss ? 24 : 14),
        -Math.PI / 2 + (Math.random() - 0.5) * 1.6,
        1.8 + Math.random() * 0.9,
        (isBoss ? 11 : 7) + Math.random() * 5
      );
      sm.color = 'rgba(205, 213, 224, ';
      this.smokePuffs.push(sm);
    }
    if (this.decals.length >= this.MAX_DECALS) this.decals.shift();
    this.decals.push(new GroundDecal(x, y, isBoss ? 52 : 28));
    if (isBoss) {
      this.createShockwave(x, y, 130, 6, 0, accentColor || '#ff4500');
      this.triggerScreenShake(11, 350);
    } else {
      this.triggerScreenShake(4.2, 160);
    }
  }

  /**
   * Continuous rising dirt clods, twin-exhaust white/gray smoke plumes, and electrical sparks
   * as a robot punches its hand up and crawls out of the glowing fissured earth.
   */
  createEmergeStepDebris(x, y, progress = 0.5, accentColor = '#ff5500') {
    const dustCount = progress > 0.35 ? 3 : 2;
    for (let i = 0; i < dustCount; i++) {
      if (this.smokePuffs.length >= this.MAX_SMOKE) this.smokePuffs.shift();
      // Alternate left/right exhaust & fissure plumes once shoulders begin emerging
      const sideSpread = progress > 0.45 ? ((i % 2 === 0 ? -1 : 1) * 14 + (Math.random() - 0.5) * 8) : (Math.random() - 0.5) * 16;
      const sm = new SmokePuff(
        x + sideSpread,
        y + (Math.random() - 0.5) * 10 - progress * 8,
        -Math.PI / 2 + (Math.random() - 0.5) * 0.85,
        1.5 + Math.random() * 0.7,
        6 + Math.random() * 5.5
      );
      sm.color = progress > 0.4 ? 'rgba(214, 222, 232, ' : 'rgba(130, 114, 102, ';
      this.smokePuffs.push(sm);
    }
    const clodCount = progress > 0.55 ? 4 : 3;
    for (let j = 0; j < clodCount; j++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const isSpark = (j <= 1 && Math.random() < 0.72);
      const spd = isSpark ? (2.4 + Math.random() * 3.4) : (1.5 + Math.random() * 2.4);
      const col = isSpark ? (j === 0 ? '#ffbb33' : '#ff5500') : ((j % 2 === 0) ? '#3b2e26' : '#5e493c');
      const p = new Particle(
        x + Math.cos(ang) * (isSpark ? 10 : 7),
        y + Math.sin(ang) * 6 - progress * 6,
        col,
        spd,
        isSpark ? 2.5 : 3.5,
        isSpark ? 0.38 : 0.48,
        isSpark
      );
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd - (isSpark ? 1.8 : 0.9);
      this.particles.push(p);
    }
  }

  update(deltaTime) {
    if (this.shakeDuration > 0) {
      this.shakeDuration -= deltaTime;
      if (this.shakeDuration <= 0) this.shakeIntensity = 0;
    }

    for (let i = this.casings.length - 1; i >= 0; i--) {
      this.casings[i].update();
      if (this.casings[i].life <= 0) this.casings.splice(i, 1);
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      this.smokePuffs[i].update();
      if (this.smokePuffs[i].life <= 0) this.smokePuffs.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].update();
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.decals.length - 1; i >= 0; i--) {
      this.decals[i].update();
      if (this.decals[i].life <= 0) this.decals.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].update();
      if (this.shockwaves[i].dead) this.shockwaves.splice(i, 1);
    }

    for (let i = this.warningCircles.length - 1; i >= 0; i--) {
      this.warningCircles[i].update();
      if (this.warningCircles[i].dead) this.warningCircles.splice(i, 1);
    }

    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].update();
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }
  }

  drawDecals(ctx) {
    for (const d of this.decals) d.draw(ctx);
    for (const wc of this.warningCircles) wc.draw(ctx);
  }

  drawParticles(ctx) {
    for (const c of this.casings) c.draw(ctx);
    for (const sm of this.smokePuffs) sm.draw(ctx);
    for (const la of this.lightningArcs) la.draw(ctx);
    for (const sw of this.shockwaves) sw.draw(ctx);
    for (const p of this.particles) p.draw(ctx);
    for (const ft of this.floatingTexts) ft.draw(ctx);
  }

  clear() {
    this.particles = [];
    this.floatingTexts = [];
    this.decals = [];
    this.shockwaves = [];
    this.warningCircles = [];
    this.lightningArcs = [];
    this.casings = [];
    this.smokePuffs = [];
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
  }
}

const particleSystem = new ParticleSystem();

if (typeof window !== 'undefined') {
  window.particleSystem = particleSystem;
}
