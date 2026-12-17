/**
 * Cyber Snake - Food & Power-up Logic
 * Dynamic spawning, timers, floating animation and Canvas rendering
 */

const FOOD_TYPES = {
  APPLE: {
    type: 'apple',
    points: 10,
    color: '#ff3366',
    glow: 'rgba(255, 51, 102, 0.8)',
    icon: '🍎',
    duration: 0, // Permanent until eaten
    weight: 70
  },
  STAR: {
    type: 'star',
    points: 50,
    color: '#ffe600',
    glow: 'rgba(255, 230, 0, 0.85)',
    icon: '⭐',
    duration: 8000, // 8 seconds before disappearing
    weight: 12
  },
  SPEED: {
    type: 'speed',
    points: 25,
    color: '#ff6600',
    glow: 'rgba(255, 102, 0, 0.85)',
    icon: '⚡',
    duration: 7000,
    weight: 6
  },
  FREEZE: {
    type: 'freeze',
    points: 20,
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.85)',
    icon: '❄️',
    duration: 7000,
    weight: 6
  },
  GHOST: {
    type: 'ghost',
    points: 30,
    color: '#9d4edd',
    glow: 'rgba(157, 78, 221, 0.85)',
    icon: '👻',
    duration: 6000,
    weight: 3
  },
  GEM: {
    type: 'gem',
    points: 100,
    color: '#00ff88',
    glow: 'rgba(0, 255, 136, 0.9)',
    icon: '💎',
    duration: 6000,
    weight: 3
  }
};

class FoodManager {
  constructor(gridSize, tileCount) {
    this.gridSize = gridSize;
    this.tileCount = tileCount;
    this.currentFood = null;
    this.specialFood = null;
    this.specialTimer = null;
    this.specialExpiresAt = 0;
    this.animTime = 0;
  }

  reset() {
    this.currentFood = null;
    this.specialFood = null;
    if (this.specialTimer) clearTimeout(this.specialTimer);
    this.specialTimer = null;
    this.specialExpiresAt = 0;
  }

  spawnRegularFood(snakeSegments, obstacles = []) {
    const pos = this.getRandomFreeTile(snakeSegments, obstacles);
    this.currentFood = {
      x: pos.x,
      y: pos.y,
      config: FOOD_TYPES.APPLE,
      spawnedAt: Date.now()
    };
  }

  maybeSpawnSpecialFood(snakeSegments, obstacles = []) {
    if (this.specialFood) return;

    // Roll chances for special food
    const specialPool = [
      FOOD_TYPES.STAR,
      FOOD_TYPES.SPEED,
      FOOD_TYPES.FREEZE,
      FOOD_TYPES.GHOST,
      FOOD_TYPES.GEM
    ];

    const chosen = specialPool[Math.floor(Math.random() * specialPool.length)];
    const pos = this.getRandomFreeTile(snakeSegments, obstacles, [this.currentFood]);
    if (!pos) return;

    this.specialFood = {
      x: pos.x,
      y: pos.y,
      config: chosen,
      spawnedAt: Date.now()
    };
    this.specialExpiresAt = Date.now() + chosen.duration;

    if (this.specialTimer) clearTimeout(this.specialTimer);
    this.specialTimer = setTimeout(() => {
      this.specialFood = null;
      this.specialTimer = null;
    }, chosen.duration);
  }

  getRandomFreeTile(snakeSegments, obstacles = [], otherFoods = []) {
    const occupied = new Set();
    snakeSegments.forEach(seg => occupied.add(`${seg.x},${seg.y}`));
    obstacles.forEach(obs => occupied.add(`${obs.x},${obs.y}`));
    otherFoods.forEach(f => {
      if (f) occupied.add(`${f.x},${f.y}`);
    });

    const freeTiles = [];
    for (let x = 1; x < this.tileCount - 1; x++) {
      for (let y = 1; y < this.tileCount - 1; y++) {
        if (!occupied.has(`${x},${y}`)) {
          freeTiles.push({ x, y });
        }
      }
    }

    if (freeTiles.length === 0) return { x: 0, y: 0 };
    return freeTiles[Math.floor(Math.random() * freeTiles.length)];
  }

  update(deltaTime) {
    this.animTime += deltaTime * 0.005;

    // Trigger subtle sparkles around special food
    if (this.specialFood && Math.random() < 0.15) {
      const px = this.specialFood.x * this.gridSize + this.gridSize / 2;
      const py = this.specialFood.y * this.gridSize + this.gridSize / 2;
      particleSystem.createTrail(
        px + (Math.random() - 0.5) * 16,
        py + (Math.random() - 0.5) * 16,
        this.specialFood.config.color,
        2.5
      );
    }
  }

  draw(ctx) {
    if (this.currentFood) {
      this.drawFoodItem(ctx, this.currentFood, false);
    }
    if (this.specialFood) {
      this.drawFoodItem(ctx, this.specialFood, true);
    }
  }

  drawFoodItem(ctx, food, isSpecial = false) {
    const cx = food.x * this.gridSize + this.gridSize / 2;
    const cy = food.y * this.gridSize + this.gridSize / 2;
    const radius = (this.gridSize / 2) * 0.75;
    const pulse = Math.sin(this.animTime * 4) * 2;

    ctx.save();

    // Outer Glow Ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = isSpecial ? food.config.glow : 'rgba(255, 51, 102, 0.25)';
    ctx.fill();

    // Main Body
    ctx.beginPath();
    ctx.arc(cx, cy, radius + pulse * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = food.config.color;
    ctx.shadowColor = food.config.color;
    ctx.shadowBlur = isSpecial ? 18 : 10;
    ctx.fill();

    // Center Core Light
    ctx.beginPath();
    ctx.arc(cx - radius * 0.25, cy - radius * 0.25, radius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fill();

    // Expiration Ring indicator for special foods
    if (isSpecial && this.specialExpiresAt > 0) {
      const remainingRatio = Math.max(0, (this.specialExpiresAt - Date.now()) / food.config.duration);
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remainingRatio, false);
      ctx.strokeStyle = food.config.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.restore();
  }
}
