/**
 * Cyber Snake - Snake Entity & Skin Customizer
 * High-definition segmented rendering, dynamic eyes, flickering tongue & powerup states
 */

const SKINS = {
  neon: {
    id: 'neon',
    nameAr: 'نيون السايبر',
    nameEn: 'Cyber Neon',
    headColor: '#00f0ff',
    tailColor: '#0088ff',
    eyeColor: '#ffffff',
    pupilColor: '#050811',
    glowColor: 'rgba(0, 240, 255, 0.6)',
    previewGradient: 'linear-gradient(135deg, #00f0ff, #0088ff)'
  },
  fire: {
    id: 'fire',
    nameAr: 'التنين الناري',
    nameEn: 'Inferno Dragon',
    headColor: '#ff3366',
    tailColor: '#ff9900',
    eyeColor: '#ffe600',
    pupilColor: '#2b0000',
    glowColor: 'rgba(255, 51, 102, 0.65)',
    previewGradient: 'linear-gradient(135deg, #ff3366, #ff9900)'
  },
  emerald: {
    id: 'emerald',
    nameAr: 'الزمرد المتوهج',
    nameEn: 'Emerald Serpent',
    headColor: '#00ff88',
    tailColor: '#00aa55',
    eyeColor: '#ffffff',
    pupilColor: '#022410',
    glowColor: 'rgba(0, 255, 136, 0.6)',
    previewGradient: 'linear-gradient(135deg, #00ff88, #00aa55)'
  },
  rainbow: {
    id: 'rainbow',
    nameAr: 'طيف الكوانتم',
    nameEn: 'Quantum Spectrum',
    headColor: '#ff007f',
    tailColor: '#ffe600',
    eyeColor: '#00f0ff',
    pupilColor: '#000000',
    glowColor: 'rgba(255, 0, 127, 0.6)',
    previewGradient: 'linear-gradient(135deg, #ff007f, #ffe600, #00f0ff)'
  },
  matrix: {
    id: 'matrix',
    nameAr: 'مصفوفة الماتريكس',
    nameEn: 'Matrix Pulse',
    headColor: '#55ff55',
    tailColor: '#005500',
    eyeColor: '#ffffff',
    pupilColor: '#000000',
    glowColor: 'rgba(85, 255, 85, 0.65)',
    previewGradient: 'linear-gradient(135deg, #55ff55, #004400)'
  },
  void: {
    id: 'void',
    nameAr: 'طيف الفراغ البنفسجي',
    nameEn: 'Cosmic Void',
    headColor: '#c77dff',
    tailColor: '#7b2cbf',
    eyeColor: '#ffe600',
    pupilColor: '#10002b',
    glowColor: 'rgba(199, 125, 255, 0.65)',
    previewGradient: 'linear-gradient(135deg, #c77dff, #7b2cbf)'
  }
};

class Snake {
  constructor(gridSize, tileCount) {
    this.gridSize = gridSize;
    this.tileCount = tileCount;
    this.activeSkin = SKINS.neon;
    this.reset();
  }

  reset() {
    const mid = Math.floor(this.tileCount / 2);
    this.segments = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid }
    ];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.growPending = 0;
    this.isGhost = false;
    this.isSpeed = false;
    this.isFrozen = false;
    this.tongueCycle = 0;
  }

  setSkin(skinId) {
    if (SKINS[skinId]) {
      this.activeSkin = SKINS[skinId];
    }
  }

  setDirection(dx, dy) {
    // Prevent immediate 180-degree reversing
    if (this.direction.x + dx === 0 && this.direction.y + dy === 0) {
      return;
    }
    this.nextDirection = { x: dx, y: dy };
  }

  move(allowWallPass = true) {
    this.direction = { ...this.nextDirection };
    const head = { ...this.segments[0] };

    head.x += this.direction.x;
    head.y += this.direction.y;

    if (allowWallPass) {
      if (head.x < 0) head.x = this.tileCount - 1;
      else if (head.x >= this.tileCount) head.x = 0;

      if (head.y < 0) head.y = this.tileCount - 1;
      else if (head.y >= this.tileCount) head.y = 0;
    }

    this.segments.unshift(head);

    if (this.growPending > 0) {
      this.growPending--;
    } else {
      this.segments.pop();
    }

    // Emit trail particle
    const headPixelX = head.x * this.gridSize + this.gridSize / 2;
    const headPixelY = head.y * this.gridSize + this.gridSize / 2;
    particleSystem.createTrail(headPixelX, headPixelY, this.activeSkin.headColor);
  }

  grow(amount = 1) {
    this.growPending += amount;
  }

  checkSelfCollision() {
    if (this.isGhost) return false;
    const head = this.segments[0];
    for (let i = 1; i < this.segments.length; i++) {
      if (head.x === this.segments[i].x && head.y === this.segments[i].y) {
        return true;
      }
    }
    return false;
  }

  checkWallCollision() {
    const head = this.segments[0];
    return (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount);
  }

  update(deltaTime) {
    this.tongueCycle += deltaTime * 0.006;
  }

  draw(ctx) {
    const len = this.segments.length;
    const skin = this.activeSkin;
    const radius = (this.gridSize / 2) * 0.85;

    ctx.save();

    if (this.isGhost) {
      ctx.globalAlpha = 0.55;
    }

    // Draw snake body segments from tail to head
    for (let i = len - 1; i >= 0; i--) {
      const seg = this.segments[i];
      const cx = seg.x * this.gridSize + this.gridSize / 2;
      const cy = seg.y * this.gridSize + this.gridSize / 2;
      const ratio = i / len;
      const currentRadius = radius * (1 - ratio * 0.35);

      ctx.beginPath();
      ctx.arc(cx, cy, currentRadius, 0, Math.PI * 2);

      if (i === 0) {
        // Head
        ctx.fillStyle = skin.headColor;
        ctx.shadowColor = skin.glowColor;
        ctx.shadowBlur = this.isSpeed ? 25 : 15;
        ctx.fill();

        this.drawHeadDetails(ctx, cx, cy, radius);
      } else {
        // Body segment
        const gradient = ctx.createRadialGradient(cx - 2, cy - 2, 2, cx, cy, currentRadius);
        gradient.addColorStop(0, skin.headColor);
        gradient.addColorStop(1, skin.tailColor);

        ctx.fillStyle = gradient;
        ctx.shadowColor = skin.glowColor;
        ctx.shadowBlur = 8;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  drawHeadDetails(ctx, cx, cy, radius) {
    const skin = this.activeSkin;
    const dx = this.direction.x;
    const dy = this.direction.y;
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Dynamic Eyes
    const eyeOffsetX = radius * 0.45;
    const eyeOffsetY = radius * 0.55;
    const eyeRadius = radius * 0.32;
    const pupilRadius = eyeRadius * 0.5;

    // Left Eye
    ctx.beginPath();
    ctx.arc(eyeOffsetX, -eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = skin.eyeColor;
    ctx.shadowBlur = 0;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(eyeOffsetX + 1.5, -eyeOffsetY, pupilRadius, 0, Math.PI * 2);
    ctx.fillStyle = skin.pupilColor;
    ctx.fill();

    // Right Eye
    ctx.beginPath();
    ctx.arc(eyeOffsetX, eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = skin.eyeColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(eyeOffsetX + 1.5, eyeOffsetY, pupilRadius, 0, Math.PI * 2);
    ctx.fillStyle = skin.pupilColor;
    ctx.fill();

    // Flickering Tongue Animation
    const tongueProg = Math.sin(this.tongueCycle * 8);
    if (tongueProg > 0.4) {
      const tongueLen = radius * 0.9 * (tongueProg);
      ctx.strokeStyle = '#ff0055';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(radius * 0.9, 0);
      ctx.lineTo(radius * 0.9 + tongueLen, 0);
      // Forked tip
      ctx.lineTo(radius * 0.9 + tongueLen + 3, -3);
      ctx.moveTo(radius * 0.9 + tongueLen, 0);
      ctx.lineTo(radius * 0.9 + tongueLen + 3, 3);
      ctx.stroke();
    }

    ctx.restore();
  }
}
