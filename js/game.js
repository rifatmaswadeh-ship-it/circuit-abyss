/**
 * Cyber Vanguard - Core Game Loop & Wave Director
 * Features: 5-Tier Difficulty Escalation, Boss Waves every 3 waves, 9 Robot Classes, 10 Infinite-Ammo Weapons, Save System Integration
 */

const DIFFICULTY_CONFIG = {
  easy: {
    nameAr: 'سهل',
    nameEn: 'Easy',
    hpMultiplier: 0.8,
    bossHpMultiplier: 0.75,
    countMultiplier: 1.3,
    speedMultiplier: 0.85,
    spawnInterval: 1100
  },
  medium: {
    nameAr: 'متوسط',
    nameEn: 'Medium',
    hpMultiplier: 1.0,
    bossHpMultiplier: 1.0,
    countMultiplier: 1.8,
    speedMultiplier: 1.0,
    spawnInterval: 950
  },
  hard: {
    nameAr: 'صعب',
    nameEn: 'Hard',
    hpMultiplier: 1.35,
    bossHpMultiplier: 1.45,
    countMultiplier: 2.4,
    speedMultiplier: 1.15,
    spawnInterval: 820
  },
  impossible: {
    nameAr: 'مستحيل',
    nameEn: 'Impossible',
    hpMultiplier: 1.75,
    bossHpMultiplier: 1.95,
    countMultiplier: 3.0,
    speedMultiplier: 1.28,
    spawnInterval: 680
  },
  insane: {
    nameAr: 'جنوني',
    nameEn: 'Insane',
    hpMultiplier: 2.2,
    bossHpMultiplier: 2.6,
    countMultiplier: 3.8,
    speedMultiplier: 1.40,
    spawnInterval: 550
  }
};

class Pickup {
  static nextId = 0;

  constructor(x, y, type) {
    this.id = 'pickup_' + (++Pickup.nextId);
    this.x = x;
    this.y = y;
    this.type = type; // 'health' | 'shield' | 'damage' | 'nuke' | 'scrap'
    this.radius = 11;
    this.life = 1200; // ~20 seconds
    this.animAngle = 0;

    const props = {
      health: { color: '#00ff88', icon: '❤️' },
      shield: { color: '#00f0ff', icon: '🛡️' },
      damage: { color: '#ff3366', icon: '⚡' },
      nuke: { color: '#ffe600', icon: '💣' },
      scrap: { color: '#ffe600', icon: '🪙' }
    };
    this.color = props[type].color;
    this.icon = props[type].icon;
  }

  update() {
    this.life--;
    this.animAngle += 0.05;
  }

  draw(ctx) {
    ctx.save();
    const pulse = Math.sin(this.animAngle * 3) * 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius + pulse, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    ctx.globalAlpha = this.life < 120 ? (this.life % 10 > 5 ? 0.3 : 0.8) : 0.85;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.icon, this.x, this.y);
    ctx.restore();
  }
}

class GameEngine {
  constructor(canvasId) {
    this.canvasId = canvasId;
    this.canvas = document.getElementById(canvasId);
    this.canvas.width = 1280;
    this.canvas.height = 720;
    this.ctx = this.canvas.getContext('2d');

    const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    this.isMobileDevice = typeof window !== 'undefined' && (isMobileUA || window.innerWidth <= 950);
    this._lastIdleDrawTime = 0;

    // Eliminate slow software Gaussian shadowBlur on mobile GPUs/browsers
    if (this.isMobileDevice && this.ctx) {
      try {
        Object.defineProperty(this.ctx, 'shadowBlur', {
          configurable: true,
          get() { return 0; },
          set() {}
        });
      } catch (e) {}
    }

    // Map Arena Dimensions & Theme Configuration
    this.mapThemeId = (typeof saveManager !== 'undefined' && saveManager.data.mapTheme) ? saveManager.data.mapTheme : 'emerald_river_bridges';
    this.mapSizeId = (typeof saveManager !== 'undefined' && saveManager.data.mapSize) ? saveManager.data.mapSize : 'giant';
    const initSizeCfg = (typeof getMapSizeConfig === 'function') ? getMapSizeConfig(this.mapSizeId) : { width: 6400, height: 3600 };
    this.arenaWidth = initSizeCfg.width;
    this.arenaHeight = initSizeCfg.height;
    this.initPillars();
    this.initSpawnZones();

    // 3D WebGL Engine Integration
    this.is3DMode = (typeof saveManager !== 'undefined' && typeof saveManager.data.is3DMode === 'boolean') ? saveManager.data.is3DMode : true;
    try {
      this.engine3d = new Game3DEngine('arena-canvas-wrapper', canvasId);
      if (this.engine3d) {
        this.engine3d.gameEngine = this;
        if (typeof this.engine3d.set3DMode === 'function') this.engine3d.set3DMode(this.is3DMode);
        if (typeof this.engine3d.applyMapConfig === 'function') this.engine3d.applyMapConfig(this.mapThemeId, this.mapSizeId);
      }
    } catch (err) {
      console.warn('Game3DEngine error:', err);
      this.engine3d = null;
    }

    // Engine Components (Instantiated with 500% Arena Dimensions)
    this.player = new Player(this.arenaWidth, this.arenaHeight);
    this.weaponManager = new WeaponManager();

    // Scopes & Optics System (ADS) + Universal Zoom
    this.isScoped = false;
    this.equippedScopeZoom = 1;
    this.cameraZoom = 1.0;

    // 2-Player Local PvP Duel Components
    this.player2 = new Player(this.arenaWidth, this.arenaHeight);
    this.player2.skinId = 'crimson';
    this.player2.skin = (typeof PLAYER_SKINS !== 'undefined' && PLAYER_SKINS.crimson) ? PLAYER_SKINS.crimson : this.player.skin;
    this.player2WeaponManager = new WeaponManager();
    this.player2Projectiles = [];

    this.p1MoveInput = { x: 0, y: 0 };
    this.p1Shooting = false;
    this.p2MoveInput = { x: 0, y: 0 };
    this.p2Shooting = false;
    this.pvpScore = { p1: 0, p2: 0 };
    this.pvpTargetScore = 5;
    this.pvpRoundPending = false;
    this.pvpPowerupTimer = 0;

    // Entities
    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.pickups = [];

    // State & Game Mode Management
    this.state = 'MENU'; // 'MENU' | 'PLAYING' | 'SHOP' | 'PAUSED' | 'GAMEOVER' | 'VICTORY'
    this.gameMode = (typeof saveManager !== 'undefined' && saveManager.data.gameMode) ? saveManager.data.gameMode : 'campaign';
    this.difficulty = (typeof saveManager !== 'undefined' && saveManager.data.difficulty) ? saveManager.data.difficulty : 'medium';
    this.currentWave = 1;
    this.waveRobotsToSpawn = [];
    this.lastSpawnTime = 0;
    this.activeBoss = null;
    this.activeBossConfig = null;

    // Time Attack Mode Variables
    this.timeAttackRemaining = 90.0;
    this.timeAttackKills = 0;

    // Dedicated Sniper Spawner Timer (30-second respawn cycle, max 1 bot)
    this.sniperRespawnTimer = 30000;

    // Boss Rush Progression
    this.bossRushCurrentBossIndex = 0;
    this.bossRushOrder = ['goliath', 'hydra', 'apex', 'overlord'];

    // Mutator Timers
    this.weaponRouletteTimer = 0;

    // Combat Stats
    this.robotsDestroyedTotal = 0;
    this.gameStartTime = 0;
    this.gameTimeSeconds = 0;
    this.killStreak = 0;
    this.lastKillTime = 0;

    // Inputs
    this.moveInput = { x: 0, y: 0 };
    this.aimPos = { x: this.canvas.width / 2 + 100, y: this.canvas.height / 2 };
    this.isShooting = false;

    // Sync persistent scrap into player
    if (typeof saveManager !== 'undefined') {
      this.player.scrap = saveManager.data.totalScrap;
    }

    // Anime Puzzle Arena Background
    this.arenaBgImg = new Image();
    this.arenaBgImg.src = 'images/arena_bg.jpg';
    this.arenaBgLoaded = false;
    this.arenaBgImg.onload = () => { this.arenaBgLoaded = true; };

    // Floating Glowing Blue Puzzle Particles on Arena Floor (No square grids!)
    this.puzzleFloorParticles = [];
    for (let i = 0; i < 28; i++) {
      this.puzzleFloorParticles.push({
        x: Math.random() * (this.canvas.width || 1280),
        y: Math.random() * (this.canvas.height || 720),
        size: 14 + Math.random() * 20,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        baseAlpha: 0.18 + Math.random() * 0.28,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        pulsePhase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35
      });
    }

    // Isagi Spatial Awareness & Meta-Vision System (توقع أماكن ظهور الأعداء)
    this.predictedSpawns = [];
    this.lastMetaVisionAlert = 0;

    // Opening Intro Gate & Interactive Tutorial State
    this.introGateOpen = false;
    this.tutorialActive = false;
    this.tutorialStep = 0; // 0: Movement | 1: Aim & Shoot | 2: Abilities & Stances | 3: Enemies & Hazards
    this.tutorialStepCompleted = [false, false, false, false];
    this._tutorialMoveAccum = 0;
    this._tutorialTargetSpawned = false;

    // Start Loop
    this.lastFrameTime = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  enterIntroGate() {
    this.introGateOpen = true;
    this.tutorialActive = false;
    this.state = 'INTRO';
    this.moveInput = { x: 0, y: 0 };
    this.isShooting = false;
    this.isMouseDown = false;
    this.isSpaceDown = false;
    this.shootTouchActive = false;
    if (window.ui && typeof window.ui.resetAllInputs === 'function') {
      window.ui.resetAllInputs();
    }
    if (window.ui && typeof window.ui.releaseMousePointer === 'function') {
      window.ui.releaseMousePointer();
    }
  }

  startInteractiveTutorial() {
    this.introGateOpen = false;
    this.tutorialActive = true;
    this.state = 'TUTORIAL';
    this.tutorialStep = 0;
    this.tutorialStepCompleted = [false, false, false, false];
    this._tutorialMoveAccum = 0;
    this._tutorialTargetSpawned = false;

    if (typeof saveManager !== 'undefined') {
      const savedTheme = saveManager.getMapTheme();
      const savedSize = saveManager.getMapSize();
      this.applyMapConfig(savedTheme, savedSize);
    }

    this.player.reset(this.arenaWidth, this.arenaHeight);
    this.player.applyPersistentUpgrades();
    this.player.isInvincible = true;
    this.player.isInvincibleMode = false;
    this.player.isGodMode = false;
    this.player.targetAngle = undefined;
    this.weaponManager.applyPersistentUpgrades();
    this.weaponManager.syncUnlockedWeapons();

    // Use top-down 2.5D/2D unlocked camera during interactive tutorial so HUD controls and mouse aim stay frictionless
    if (this.engine3d && this.engine3d.perspectiveMode !== 'normal') {
      this.engine3d.setPerspective('normal');
    }

    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.pickups = [];
    this.activeBoss = null;
    if (typeof particleSystem !== 'undefined') particleSystem.clear();

    if (window.ui) {
      window.ui.resetAllInputs();
      window.ui.mouseManuallyUnlocked = false;
      if (typeof window.ui.releaseMousePointer === 'function') window.ui.releaseMousePointer();
      if (typeof window.ui.updateWaveHUD === 'function') window.ui.updateWaveHUD();
      if (typeof window.ui.updateVitality === 'function') window.ui.updateVitality();
      if (typeof window.ui.refreshTutorialHUD === 'function') window.ui.refreshTutorialHUD();
    }
  }

  setTutorialStep(stepIndex) {
    if (!this.tutorialActive) return;
    const clamped = Math.max(0, Math.min(3, stepIndex));
    this.tutorialStep = clamped;
    this.isShooting = false;
    this.isMouseDown = false;
    this.moveInput = { x: 0, y: 0 };

    // Spawn a single stationary practice target on Step 1 (AI disabled!)
    if (clamped === 1 && !this._tutorialTargetSpawned && this.enemies.length === 0) {
      this._tutorialTargetSpawned = true;
      const tx = Math.min(this.arenaWidth - 120, this.player.x + 260);
      const ty = this.player.y;
      if (typeof Enemy === 'function' && typeof ENEMY_TYPES !== 'undefined') {
        const targetBot = new Enemy(tx, ty, ENEMY_TYPES.ASSAULT, 1, 1);
        targetBot.isEmerging = false;
        targetBot.emergeProgress = 1;
        targetBot.aiDisabled = true;
        targetBot.hp = 45;
        targetBot.maxHp = 45;
        targetBot.speed = 0;
        this.enemies.push(targetBot);
      }
    }

    if (clamped === 3) {
      // Freeze player combat inputs while reviewing Enemies & Hazards summary
      this.tutorialStepCompleted[3] = true;
      if (window.ui && typeof window.ui.resetAllInputs === 'function') {
        window.ui.resetAllInputs();
      }
    }

    if (window.ui && typeof window.ui.refreshTutorialHUD === 'function') {
      window.ui.refreshTutorialHUD();
    }
  }

  markTutorialStepCompleted(stepIndex) {
    if (!this.tutorialActive || stepIndex < 0 || stepIndex > 3) return;
    if (!this.tutorialStepCompleted[stepIndex]) {
      this.tutorialStepCompleted[stepIndex] = true;
      if (window.ui && typeof window.ui.refreshTutorialHUD === 'function') {
        window.ui.refreshTutorialHUD();
      }
    }
  }

  updateInteractiveTutorial(deltaTime) {
    if (!this.player || this.player.dead) return;
    this.player.isInvincible = true;

    // Step 3 (Hazards/Enemies overview): freeze all combat/movement inputs & AI
    if (this.tutorialStep === 3) {
      this.moveInput = { x: 0, y: 0 };
      this.isShooting = false;
      this.player.vx = 0;
      this.player.vy = 0;
      return;
    }

    // Step 0 blocks shooting; Step 1 & 2 allow aiming & shooting cleanly
    if (this.tutorialStep === 0) {
      this.isShooting = false;
      this.isMouseDown = false;
    } else {
      const isFiring = !!(this.isShooting || this.isMouseDown || this.isSpaceDown || this.shootTouchActive);
      if (isFiring && this.weaponManager && this.weaponManager.canFire()) {
        const curWep = this.weaponManager.getCurrentWeapon();
        const muzzlePos = this.player.getGunMuzzlePosition(curWep ? curWep.id : null);
        const fireOriginZ = (this.is3DMode && this.player) ? (3.8 + (this.player.jumpHeight || 0)) : 2.6;
        this.weaponManager.fire(muzzlePos.x, muzzlePos.y, this.player.angle, this.playerProjectiles, this.player, 0, fireOriginZ);
      }
    }

    const prevX = this.player.x;
    const prevY = this.player.y;
    this.player.update(this.moveInput, this.aimPos, deltaTime, this);
    this.resolveTerrainCollision(this.player);

    if (this.tutorialStep === 0) {
      const moved = Math.hypot(this.player.x - prevX, this.player.y - prevY);
      this._tutorialMoveAccum += moved;
      if (this._tutorialMoveAccum >= 55) {
        this.markTutorialStepCompleted(0);
      }
    }

    // Update player projectiles against stationary training targets (enemy AI remains disabled!)
    this.playerProjectiles.forEach(p => p.update(this.enemies));
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const p = this.playerProjectiles[i];
      if (!p || p.dead) continue;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (!e || e.dead) continue;
        if (Math.hypot(p.x - e.x, p.y - e.y) < (p.radius || 5) + (e.radius || 20)) {
          p.dead = true;
          const dmg = p.damage || 25;
          e.hp -= dmg;
          if (typeof particleSystem !== 'undefined') {
            particleSystem.createSparks(e.x, e.y, '#00f0ff', 6);
            particleSystem.createDamageNumber(e.x, e.y, Math.round(dmg), false);
          }
          if (e.hp <= 0) {
            e.dead = true;
            if (typeof particleSystem !== 'undefined') {
              particleSystem.createExplosion(e.x, e.y, '#00f0ff', 22, 4);
            }
            if (window.audio) audio.playExplosion();
            this.markTutorialStepCompleted(1);
          }
          break;
        }
      }
    }
    this.playerProjectiles = this.playerProjectiles.filter(p => !p.dead);
    this.enemies = this.enemies.filter(e => !e.dead);
  }

  cleanupTutorialStateOnly() {
    this.tutorialActive = false;
    this.introGateOpen = false;
    this.tutorialStep = 0;
    this._tutorialMoveAccum = 0;
    this._tutorialTargetSpawned = false;
    this.enemies = [];
    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.pickups = [];
    this.activeBoss = null;
    if (this.player) {
      this.player.isInvincible = false;
      this.player.targetAngle = undefined;
    }
    if (typeof particleSystem !== 'undefined') particleSystem.clear();
    if (window.ui) {
      window.ui.resetAllInputs();
      if (typeof window.ui.hideIntroAndTutorialUI === 'function') {
        window.ui.hideIntroAndTutorialUI();
      }
    }
  }

  cleanupTutorialAndStartWave1() {
    this.cleanupTutorialStateOnly();
    if (typeof saveManager !== 'undefined' && typeof saveManager.setIntroCompleted === 'function') {
      saveManager.setIntroCompleted(true);
    }
    if (this.engine3d && this.is3DMode && this.engine3d.perspectiveMode === 'normal') {
      this.set3DMode(true);
    }
    this.startNewGame();
  }

  setGameMode(mode) {
    this.gameMode = mode;
    if (typeof saveManager !== 'undefined') {
      saveManager.setGameMode(mode);
    }
  }

  startNewGame() {
    this.introGateOpen = false;
    this.tutorialActive = false;
    this.tutorialStep = 0;
    this._tutorialTargetSpawned = false;
    if (this.player) {
      this.player.isInvincible = false;
    }
    if (window.ui && typeof window.ui.hideIntroAndTutorialUI === 'function') {
      window.ui.hideIntroAndTutorialUI();
    }

    const validModes = ['campaign', 'endless', 'boss_rush', 'time_attack', 'sandbox', 'pvp_duel', 'online_ffa', 'online_1v1'];
    const savedMode = (typeof saveManager !== 'undefined' && saveManager.data.gameMode) ? saveManager.data.gameMode : 'campaign';
    this.gameMode = validModes.includes(savedMode) ? savedMode : 'campaign';
    const savedDiff = (typeof saveManager !== 'undefined' && saveManager.data.difficulty) ? saveManager.data.difficulty : 'medium';
    this.difficulty = DIFFICULTY_CONFIG[savedDiff] ? savedDiff : 'medium';

    if (typeof reseedMapTerrain === 'function') {
      reseedMapTerrain();
    }

    if (typeof saveManager !== 'undefined') {
      const savedTheme = saveManager.getMapTheme();
      const savedSize = saveManager.getMapSize();
      this.applyMapConfig(savedTheme, savedSize);
    } else {
      this.applyMapConfig(this.mapThemeId, this.mapSizeId);
    }

    // If online mode, directly join live online arena (works online and offline)
    if (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1') {
      if (window.networkManager) {
        if (this.gameMode === 'online_1v1') {
          window.networkManager.joinMatchmaking1v1();
        } else {
          window.networkManager.joinFFA();
        }
        return;
      }
    }

    this.state = 'PLAYING';
    this.currentWave = 1;

    this.player.reset(this.arenaWidth, this.arenaHeight);
    this.player.applyPersistentUpgrades();
    this.weaponManager.applyPersistentUpgrades();
    this.weaponManager.syncUnlockedWeapons();
    
    // Reset sandbox invincible mode on fresh game if not sandbox
    if (this.gameMode !== 'sandbox') {
      this.player.isInvincibleMode = false;
      this.player.isGodMode = false;
    }

    // Persistent scrap is maintained
    if (typeof saveManager !== 'undefined') {
      this.player.scrap = saveManager.data.totalScrap;
    }
    this.player.score = 0;

    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.pickups = [];
    particleSystem.clear();

    this.robotsDestroyedTotal = 0;
    this.gameStartTime = Date.now();
    this.gameTimeSeconds = 0;
    this.killStreak = 0;
    this.weaponRouletteTimer = 0;
    this.sniperRespawnTimer = 30000;

    // Initialize Mode-specific states
    if (this.gameMode === 'time_attack') {
      this.timeAttackRemaining = 90.0;
      this.timeAttackKills = 0;
    } else if (this.gameMode === 'boss_rush') {
      this.bossRushCurrentBossIndex = 0;
    } else if (this.gameMode === 'pvp_duel') {
      this.pvpScore = { p1: 0, p2: 0 };
      this.pvpRoundPending = false;
      this.pvpPowerupTimer = 0;
      this.respawnPvPPlayers();
    }

    this.startWave(this.currentWave);
    if (window.ui) window.ui.onGameStart();
  }

  startOnlineFFAMatch(scores = {}) {
    this.state = 'PLAYING';
    this.gameMode = 'online_ffa';
    this.currentWave = 1;
    this.difficulty = 'medium';

    this.player.reset(this.arenaWidth, this.arenaHeight);
    this.player.x = 200 + Math.random() * Math.max(400, this.arenaWidth - 400);
    this.player.y = 150 + Math.random() * Math.max(300, this.arenaHeight - 300);
    this.player.hp = 250;
    this.player.maxHp = 250;
    this.player.shield = 100;
    this.player.dead = false;
    this.player.applyPersistentUpgrades();
    this.weaponManager.applyPersistentUpgrades();
    this.weaponManager.syncUnlockedWeapons();

    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.pickups = [];
    particleSystem.clear();

    this.onlineScores = scores || {};
    this.gameStartTime = Date.now();

    // 1v1 & Online modes are strictly for human players - NO ROBOTS
    this.enemies = [];
    this.enemyProjectiles = [];
    this.predictedSpawns = [];
    this.waveRobotsToSpawn = [];

    if (window.ui) {
      window.ui.onGameStart();
    }
  }

  spawnWarmupTrainingDrones() {
    this.enemies = [];
  }

  spawnSingleWarmupDrone() {
    // Exclusively human players in 1v1 and online modes
  }

  clearWarmupTrainingDrones(withEffects = true) {
    this.enemies = [];
  }

  startOnline1v1Match(spawn, opponent, role) {
    this.state = 'PLAYING';
    this.gameMode = 'online_1v1';
    this.currentWave = 1;
    this.difficulty = 'medium';

    this.player.reset(this.arenaWidth, this.arenaHeight);
    if (spawn) {
      this.player.x = spawn.x;
      this.player.y = spawn.y;
    }
    this.player.hp = 250;
    this.player.maxHp = 250;
    this.player.shield = 100;
    this.player.dead = false;
    this.player.applyPersistentUpgrades();
    this.weaponManager.applyPersistentUpgrades();
    this.weaponManager.syncUnlockedWeapons();

    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.pickups = [];
    particleSystem.clear();

    this.onlineOpponent = opponent;
    this.onlineRole = role;
    this.gameStartTime = Date.now();

    if (window.ui) {
      window.ui.onGameStart();
      window.ui.showToast(`⚔️ مواجهة أونلاين ضد ${opponent ? opponent.nickname : 'الخصم'}!`, '#00f0ff');
    }
  }

  getBossForWave(waveNum) {
    if (waveNum === 3) return BOSS_ARCHETYPES.goliath;
    if (waveNum === 6) return BOSS_ARCHETYPES.hydra;
    if (waveNum === 9) return BOSS_ARCHETYPES.apex;
    return BOSS_ARCHETYPES.overlord;
  }

  resetPillarsForWave(waveNum, totalCount) {
    // 10 invisible big squares across the map: strictly 1 robot every 10s, 5 robots per square per wave
    this.resetSpawnZonesForWave(waveNum);
    if (!this.pillars || this.pillars.length === 0) return;
    this.pillars.forEach(p => {
      p.spawnTimer = 10000;
      p.spawnInterval = 10000;
      p.chargeProgress = 0;
      p.spawnFlash = 0;
      p.waveProduced = 0;
      p.waveQuota = 5;
    });
  }

  /**
   * Divides the arena into 10 invisible big rectangular sectors (5 columns x 2 rows).
   * Each square spawns 1 zombie-emerging robot every 10 seconds, max 5 robots per wave.
   */
  initSpawnZones() {
    const cols = 5;
    const rows = 2;
    const aw = this.arenaWidth || 6400;
    const ah = this.arenaHeight || 3600;
    const cellW = aw / cols;
    const cellH = ah / rows;
    this.spawnZones = [];
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        idx++;
        this.spawnZones.push({
          id: 'zone_' + idx,
          col: c,
          row: r,
          x: c * cellW,
          y: r * cellH,
          w: cellW,
          h: cellH,
          centerX: (c + 0.5) * cellW,
          centerY: (r + 0.5) * cellH,
          spawnTimer: 10000,
          spawnInterval: 10000,
          waveProduced: 0,
          waveQuota: 5
        });
      }
    }
  }

  resetSpawnZonesForWave(waveNum) {
    if (!this.spawnZones || this.spawnZones.length !== 10) {
      this.initSpawnZones();
    }
    this.spawnZones.forEach(z => {
      z.spawnTimer = 10000;
      z.spawnInterval = 10000;
      z.waveProduced = 0;
      z.waveQuota = 5;
    });
  }

  startWave(waveNum) {
    this.currentWave = waveNum;
    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.enemies = [];
    this.waveRobotsToSpawn = [];
    this.predictedSpawns = [];
    this.activeBoss = null;
    this.activeBossConfig = null;

    // 10 Invisible Big Map Squares x 5 Robots per Wave = 50 Max Wave Target (1 every 10 seconds per square)
    const diff = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.medium;
    const zoneTotalTarget = 50; // 10 invisible big zones * 5 robots per wave

    // ================= 1. CAMPAIGN MODE (6 Structured Waves) =================
    if (this.gameMode === 'campaign') {
      const isBossWave = (waveNum === 3 || waveNum === 6);
      const count = zoneTotalTarget;

      this.resetPillarsForWave(waveNum, count);

      if (waveNum === 1) {
        for (let i = 0; i < count; i++) {
          const roll = Math.random();
          if (roll < 0.06) this.waveRobotsToSpawn.push(ENEMY_TYPES.SCOUT);
          else if (roll < 0.10) this.waveRobotsToSpawn.push(ENEMY_TYPES.NANO);
          else if (roll < 0.28) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.58) this.waveRobotsToSpawn.push(ENEMY_TYPES.ASSAULT);
          else if (roll < 0.80) this.waveRobotsToSpawn.push(ENEMY_TYPES.SPIDER);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.SHOTGUN);
        }
      } else if (waveNum === 2) {
        for (let i = 0; i < count; i++) {
          const roll = Math.random();
          if (roll < 0.05) this.waveRobotsToSpawn.push(ENEMY_TYPES.SCOUT);
          else if (roll < 0.09) this.waveRobotsToSpawn.push(ENEMY_TYPES.KAMIKAZE);
          else if (roll < 0.25) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.45) this.waveRobotsToSpawn.push(ENEMY_TYPES.ASSAULT);
          else if (roll < 0.64) this.waveRobotsToSpawn.push(ENEMY_TYPES.SPIDER);
          else if (roll < 0.78) this.waveRobotsToSpawn.push(ENEMY_TYPES.SHOTGUN);
          else if (roll < 0.90) this.waveRobotsToSpawn.push(ENEMY_TYPES.TESLA);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.ROCKET);
        }
      } else if (waveNum === 3) {
        const bossConfig = BOSS_ARCHETYPES.goliath;
        this.activeBossConfig = bossConfig;
        if (window.audio) audio.playBossAlarm();
        particleSystem.createFloatingText(this.canvas.width / 2, 120, `⚠️ MID-BOSS: ${bossConfig.nameEn} ⚠️`, '#ffe600', 22);
        this.waveRobotsToSpawn.push(bossConfig);

        const supportCount = count - 1;
        for (let i = 0; i < supportCount; i++) {
          const roll = Math.random();
          if (roll < 0.12) this.waveRobotsToSpawn.push(ENEMY_TYPES.SNIPER);
          else if (roll < 0.30) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.44) this.waveRobotsToSpawn.push(ENEMY_TYPES.SHOTGUN);
          else if (roll < 0.60) this.waveRobotsToSpawn.push(ENEMY_TYPES.TESLA);
          else if (roll < 0.76) this.waveRobotsToSpawn.push(ENEMY_TYPES.HOMING);
          else if (roll < 0.88) this.waveRobotsToSpawn.push(ENEMY_TYPES.ROCKET);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.ASSAULT);
        }
      } else if (waveNum === 4) {
        for (let i = 0; i < count; i++) {
          const roll = Math.random();
          if (roll < 0.18) this.waveRobotsToSpawn.push(ENEMY_TYPES.KING_SNIPER);
          else if (roll < 0.34) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.44) this.waveRobotsToSpawn.push(ENEMY_TYPES.SNIPER);
          else if (roll < 0.58) this.waveRobotsToSpawn.push(ENEMY_TYPES.HOMING);
          else if (roll < 0.72) this.waveRobotsToSpawn.push(ENEMY_TYPES.SHOTGUN);
          else if (roll < 0.84) this.waveRobotsToSpawn.push(ENEMY_TYPES.SPIDER);
          else if (roll < 0.93) this.waveRobotsToSpawn.push(ENEMY_TYPES.MIRROR_SHIELD);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.ASSAULT);
        }
      } else if (waveNum === 5) {
        for (let i = 0; i < count; i++) {
          const roll = Math.random();
          if (roll < 0.16) this.waveRobotsToSpawn.push(ENEMY_TYPES.VORTEX);
          else if (roll < 0.32) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.44) this.waveRobotsToSpawn.push(ENEMY_TYPES.KING_SNIPER);
          else if (roll < 0.56) this.waveRobotsToSpawn.push(ENEMY_TYPES.HOMING);
          else if (roll < 0.68) this.waveRobotsToSpawn.push(ENEMY_TYPES.ROCKET);
          else if (roll < 0.80) this.waveRobotsToSpawn.push(ENEMY_TYPES.SHIELD);
          else if (roll < 0.90) this.waveRobotsToSpawn.push(ENEMY_TYPES.MORTAR);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.TITAN);
        }
      } else if (waveNum >= 6) {
        const bossConfig = BOSS_ARCHETYPES.hydra;
        this.activeBossConfig = bossConfig;
        if (window.audio) audio.playBossAlarm();
        particleSystem.createFloatingText(this.canvas.width / 2, 120, `⚠️ FINAL BOSS: ${bossConfig.nameEn} ⚠️`, '#ff0055', 24);
        this.waveRobotsToSpawn.push(bossConfig);

        const supportCount = count - 1;
        for (let i = 0; i < supportCount; i++) {
          const roll = Math.random();
          if (roll < 0.14) this.waveRobotsToSpawn.push(ENEMY_TYPES.KING_SNIPER);
          else if (roll < 0.28) this.waveRobotsToSpawn.push(ENEMY_TYPES.ENDO_CLAW);
          else if (roll < 0.40) this.waveRobotsToSpawn.push(ENEMY_TYPES.VORTEX);
          else if (roll < 0.52) this.waveRobotsToSpawn.push(ENEMY_TYPES.HOMING);
          else if (roll < 0.64) this.waveRobotsToSpawn.push(ENEMY_TYPES.SHOTGUN);
          else if (roll < 0.76) this.waveRobotsToSpawn.push(ENEMY_TYPES.TESLA);
          else if (roll < 0.88) this.waveRobotsToSpawn.push(ENEMY_TYPES.ROCKET);
          else this.waveRobotsToSpawn.push(ENEMY_TYPES.TITAN);
        }
      }

      if (window.ui) {
        window.ui.updateWaveHUD();
        if (isBossWave && this.activeBossConfig) {
          const scaledBossHp = Math.round(this.activeBossConfig.maxHp * diff.bossHpMultiplier);
          window.ui.toggleBossHUD(true, scaledBossHp, this.activeBossConfig.nameAr, this.activeBossConfig.nameEn);
        } else {
          window.ui.toggleBossHUD(false, 0);
        }
      }
    }

    // ================= 2. ENDLESS SURVIVAL MODE =================
    else if (this.gameMode === 'endless') {
      const isBossWave = (waveNum % 3 === 0);
      const totalCount = zoneTotalTarget;
      this.resetPillarsForWave(waveNum, totalCount);

      if (isBossWave) {
        const bossIndex = Math.floor((waveNum / 3) - 1) % 4;
        const bossKeys = ['goliath', 'hydra', 'apex', 'overlord'];
        const baseBoss = BOSS_ARCHETYPES[bossKeys[bossIndex]];
        const endlessCycle = Math.floor(waveNum / 12);
        const cycleScale = 1.0 + endlessCycle * 0.4 + (waveNum * 0.05);

        this.activeBossConfig = Object.assign({}, baseBoss, {
          maxHp: Math.round(baseBoss.maxHp * cycleScale)
        });

        if (window.audio) audio.playBossAlarm();
        particleSystem.createFloatingText(this.canvas.width / 2, 120, `⚠️ ENDLESS BOSS (Wave ${waveNum}): ${this.activeBossConfig.nameEn} ⚠️`, '#ff007f', 22);
        this.waveRobotsToSpawn.push(this.activeBossConfig);

        const supportCount = totalCount - 1;
        for (let i = 0; i < supportCount; i++) {
          const types = [ENEMY_TYPES.ENDO_CLAW, ENEMY_TYPES.ASSAULT, ENEMY_TYPES.SPIDER, ENEMY_TYPES.SHOTGUN, ENEMY_TYPES.TESLA, ENEMY_TYPES.SHIELD, ENEMY_TYPES.SCOUT];
          this.waveRobotsToSpawn.push(types[Math.floor(Math.random() * types.length)]);
        }
      } else {
        const pool = [ENEMY_TYPES.ENDO_CLAW, ENEMY_TYPES.ASSAULT, ENEMY_TYPES.SPIDER, ENEMY_TYPES.SHOTGUN, ENEMY_TYPES.SNIPER, ENEMY_TYPES.ROCKET, ENEMY_TYPES.SCOUT];
        if (waveNum >= 2) pool.push(ENEMY_TYPES.SHOTGUN, ENEMY_TYPES.TESLA, ENEMY_TYPES.SPIDER);
        if (waveNum >= 3) pool.push(ENEMY_TYPES.SHIELD, ENEMY_TYPES.MIRROR_SHIELD, ENEMY_TYPES.HOMING);
        if (waveNum >= 4) pool.push(ENEMY_TYPES.KING_SNIPER);
        if (waveNum >= 5) pool.push(ENEMY_TYPES.MORTAR, ENEMY_TYPES.TITAN, ENEMY_TYPES.VORTEX);

        for (let i = 0; i < totalCount; i++) {
          this.waveRobotsToSpawn.push(pool[Math.floor(Math.random() * pool.length)]);
        }
      }

      if (window.ui) {
        window.ui.updateWaveHUD();
        if (isBossWave && this.activeBossConfig) {
          const scaledBossHp = Math.round(this.activeBossConfig.maxHp * diff.bossHpMultiplier);
          window.ui.toggleBossHUD(true, scaledBossHp, this.activeBossConfig.nameAr, this.activeBossConfig.nameEn);
        } else {
          window.ui.toggleBossHUD(false, 0);
        }
      }
    }

    // ================= 3. BOSS RUSH MODE (4 Consecutive Bosses) =================
    else if (this.gameMode === 'boss_rush') {
      const bossIdx = Math.min(3, waveNum - 1);
      const bossKeys = ['goliath', 'hydra', 'apex', 'overlord'];
      const bossConfig = BOSS_ARCHETYPES[bossKeys[bossIdx]];
      this.activeBossConfig = bossConfig;

      if (window.audio) audio.playBossAlarm();
      particleSystem.createFloatingText(this.canvas.width / 2, 120, `👑 BOSS ${waveNum}/4: ${bossConfig.nameEn} 👑`, '#ffe600', 24);
      this.waveRobotsToSpawn.push(bossConfig);

      const totalWaveCount = zoneTotalTarget;
      this.resetPillarsForWave(waveNum, totalWaveCount);
      const supportCount = totalWaveCount - 1;
      const groundSupportPool = [ENEMY_TYPES.ENDO_CLAW, ENEMY_TYPES.ASSAULT, ENEMY_TYPES.SPIDER, ENEMY_TYPES.SHOTGUN, ENEMY_TYPES.TESLA, ENEMY_TYPES.ROCKET];
      for (let i = 0; i < supportCount; i++) {
        this.waveRobotsToSpawn.push(groundSupportPool[i % groundSupportPool.length]);
      }

      if (window.ui) {
        window.ui.updateWaveHUD();
        const scaledBossHp = Math.round(bossConfig.maxHp * diff.bossHpMultiplier);
        window.ui.toggleBossHUD(true, scaledBossHp, bossConfig.nameAr, bossConfig.nameEn);
      }
    }

    // ================= 4. TIME ATTACK / BLITZ MODE =================
    else if (this.gameMode === 'time_attack') {
      this.refillTimeAttackWave();
      if (window.ui) {
        window.ui.updateWaveHUD();
        window.ui.toggleBossHUD(false, 0);
      }
    }

    // ================= 5. CUSTOM SANDBOX ARENA =================
    else if (this.gameMode === 'sandbox') {
      this.waveRobotsToSpawn = [];
      if (window.ui) {
        window.ui.updateWaveHUD();
        window.ui.toggleBossHUD(false, 0);
      }
    }

    // ================= 6. 2-PLAYER LOCAL PVP DUEL & ONLINE MODES (HUMANS ONLY) =================
    else if (this.gameMode === 'pvp_duel' || this.gameMode === 'online_1v1' || this.gameMode === 'online_ffa') {
      this.waveRobotsToSpawn = [];
      this.predictedSpawns = [];
      this.enemies = [];
      this.activeBoss = null;
      if (this.gameMode === 'pvp_duel') {
        this.respawnPvPPlayers();
        if (window.ui) {
          window.ui.updateWaveHUD();
          window.ui.toggleBossHUD(false, 0);
          window.ui.updatePvPHUD(this.pvpScore.p1, this.pvpScore.p2, this.player, this.player2);
        }
      }
    }

    // Start with few robots initially, scaling smoothly across waves
    this.spawnInitialWaveBots();

    // Safety fallback: ensure wave-based solo modes never begin with zero bots & empty queue
    if ((this.gameMode === 'campaign' || this.gameMode === 'endless' || this.gameMode === 'boss_rush') &&
        this.enemies.length === 0 && this.waveRobotsToSpawn.length === 0) {
      for (let i = 0; i < 6; i++) {
        this.spawnEnemy(this.getEnemyTypeForCurrentWave());
      }
    }
  }

  // Spawn 1 zombie-emerging robot inside each of the 10 invisible big map squares at wave start
  spawnInitialWaveBots() {
    if (!this.spawnZones || this.spawnZones.length !== 10) {
      this.initSpawnZones();
    }
    if (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1' || this.gameMode === 'pvp_duel') return;

    for (let i = 0; i < this.spawnZones.length; i++) {
      const zone = this.spawnZones[i];
      if ((zone.waveProduced || 0) >= (zone.waveQuota || 5)) continue;

      let robotConfig = null;
      if (this.waveRobotsToSpawn && this.waveRobotsToSpawn.length > 0) {
        robotConfig = this.waveRobotsToSpawn.shift();
      } else {
        robotConfig = this.getEnemyTypeForCurrentWave();
      }

      if (robotConfig) {
        this.spawnEnemyInZone(zone, robotConfig);
        zone.waveProduced = (zone.waveProduced || 0) + 1;
      }
      zone.spawnTimer = zone.spawnInterval || 10000;
    }
  }

  initPillars() {
    const halfW = this.arenaWidth / 2; // 3200
    const halfH = this.arenaHeight / 2; // 1800

    const rawPillars = [
      // 1. 5 Inner Tactical Spires (Clear central perimeter >1050 px away from player start)
      { x: halfW + Math.cos(0) * 1200, y: halfH + Math.sin(0) * 1050 },
      { x: halfW + Math.cos(1 * (Math.PI * 2 / 5)) * 1200, y: halfH + Math.sin(1 * (Math.PI * 2 / 5)) * 1050 },
      { x: halfW + Math.cos(2 * (Math.PI * 2 / 5)) * 1200, y: halfH + Math.sin(2 * (Math.PI * 2 / 5)) * 1050 },
      { x: halfW + Math.cos(3 * (Math.PI * 2 / 5)) * 1200, y: halfH + Math.sin(3 * (Math.PI * 2 / 5)) * 1050 },
      { x: halfW + Math.cos(4 * (Math.PI * 2 / 5)) * 1200, y: halfH + Math.sin(4 * (Math.PI * 2 / 5)) * 1050 },

      // 2. 6 Mid-Field Hexagonal Tactical Spires (~2100 px X, ~1400 px Y)
      { x: halfW + Math.cos(Math.PI / 6) * 2100, y: halfH + Math.sin(Math.PI / 6) * 1400 },
      { x: halfW + Math.cos(Math.PI / 2) * 2100, y: halfH + Math.sin(Math.PI / 2) * 1400 },
      { x: halfW + Math.cos(5 * Math.PI / 6) * 2100, y: halfH + Math.sin(5 * Math.PI / 6) * 1400 },
      { x: halfW + Math.cos(7 * Math.PI / 6) * 2100, y: halfH + Math.sin(7 * Math.PI / 6) * 1400 },
      { x: halfW + Math.cos(3 * Math.PI / 2) * 2100, y: halfH + Math.sin(3 * Math.PI / 2) * 1400 },
      { x: halfW + Math.cos(11 * Math.PI / 6) * 2100, y: halfH + Math.sin(11 * Math.PI / 6) * 1400 },

      // 3. 4 Outer Corners (~86% radius)
      { x: halfW - halfW * 0.86, y: halfH - halfH * 0.86 },
      { x: halfW + halfW * 0.86, y: halfH - halfH * 0.86 },
      { x: halfW - halfW * 0.86, y: halfH + halfH * 0.86 },
      { x: halfW + halfW * 0.86, y: halfH + halfH * 0.86 }
    ];

    const isSanctuary = (this.mapThemeId === 'nature_grass' || this.mapThemeId === 'ruined_city');
    const isOrbital = (this.mapThemeId === 'orbital_station');
    const isVolcanic = (this.mapThemeId === 'volcanic_foundry');

    this.pillars = rawPillars.map((p, idx) => {
      let px = p.x;
      let py = p.y;
      if (isSanctuary && typeof resolveSanctuaryCollision2D === 'function') {
        const safeSanc = resolveSanctuaryCollision2D(px, py, 25, this.arenaWidth, this.arenaHeight, 0.1);
        px = safeSanc.x;
        py = safeSanc.y;
      } else if (isOrbital && typeof resolveOrbitalCollision2D === 'function') {
        const safeOrb = resolveOrbitalCollision2D(px, py, 30, this.arenaWidth, this.arenaHeight, 0.1);
        px = safeOrb.x;
        py = safeOrb.y;
      } else if (isVolcanic && typeof resolveVolcanicCollision2D === 'function') {
        const safeVol = resolveVolcanicCollision2D(px, py, 30, this.arenaWidth, this.arenaHeight, 0.1);
        px = safeVol.x;
        py = safeVol.y;
      }
      return {
        id: 'tower_' + (idx + 1),
        nameAr: `برج السايبر ${idx + 1}`,
        nameEn: `Cyber Tower ${idx + 1}`,
        x: px,
        y: py,
        spawnTimer: 10000,      // 10 seconds exact per tower (10000ms)
        spawnInterval: 10000,   // 10 seconds exact
        chargeProgress: 0,
        spawnFlash: 0,
        totalProduced: 0,
        waveProduced: 0,        // Count produced in current wave
        waveQuota: 1,           // Wave quota (wave 1 = 1, wave 2 = 2, wave 3 = 3...)
        pulsePhase: (idx * (Math.PI * 2 / rawPillars.length))
      };
    });
  }

  /**
   * Prevents players and ground enemies from walking inside solid mountain cliffs,
   * watchtower walls, Volcanic volcano slopes, or Orbital reactor cores/vaults.
   */
  resolveTerrainCollision(entity) {
    if (!entity) return;
    const isFlying = entity.isFlying || entity.type === 'scout' || entity.type === 'nano' || entity.type === 'kamikaze';
    if (isFlying) return;
    if ((this.mapThemeId === 'nature_grass' || this.mapThemeId === 'ruined_city') && typeof resolveSanctuaryCollision2D === 'function') {
      const fixed = resolveSanctuaryCollision2D(entity.x, entity.y, entity.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      entity.x = fixed.x;
      entity.y = fixed.y;
    } else if (this.mapThemeId === 'orbital_station' && typeof resolveOrbitalCollision2D === 'function') {
      const fixedOrb = resolveOrbitalCollision2D(entity.x, entity.y, entity.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      entity.x = fixedOrb.x;
      entity.y = fixedOrb.y;
    } else if (this.mapThemeId === 'volcanic_foundry' && typeof resolveVolcanicCollision2D === 'function') {
      const fixedVol = resolveVolcanicCollision2D(entity.x, entity.y, entity.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      entity.x = fixedVol.x;
      entity.y = fixedVol.y;
    }
  }

  applyMapConfig(themeId, sizeId) {
    if (!themeId) {
      themeId = (typeof saveManager !== 'undefined' && saveManager.data.mapTheme) ? saveManager.data.mapTheme : 'nature_grass';
    }
    if (!sizeId) {
      sizeId = (typeof saveManager !== 'undefined' && saveManager.data.mapSize) ? saveManager.data.mapSize : 'giant';
    }

    const themeChanged = (this.mapThemeId !== themeId);
    const sizeCfg = (typeof getMapSizeConfig === 'function') ? getMapSizeConfig(sizeId) : { width: 6400, height: 3600 };
    this.arenaWidth = sizeCfg.width;
    this.arenaHeight = sizeCfg.height;
    this.mapThemeId = themeId;
    this.mapSizeId = sizeId;
    this._lastIdleDrawTime = 0;

    if (themeChanged && typeof particleSystem !== 'undefined' && particleSystem.decals) {
      particleSystem.decals = [];
    }

    // Recalculate scenic pillars and 10 invisible big spawn zones
    this.initPillars();
    this.initSpawnZones();

    // Re-clamp player inside new bounds
    if (this.player) {
      this.player.canvasW = this.arenaWidth;
      this.player.canvasH = this.arenaHeight;
      this.player.x = Math.max(this.player.radius, Math.min(this.arenaWidth - this.player.radius, this.player.x));
      this.player.y = Math.max(this.player.radius, Math.min(this.arenaHeight - this.player.radius, this.player.y));
    }
    if (this.player2) {
      this.player2.canvasW = this.arenaWidth;
      this.player2.canvasH = this.arenaHeight;
      this.player2.x = Math.max(this.player2.radius, Math.min(this.arenaWidth - this.player2.radius, this.player2.x));
      this.player2.y = Math.max(this.player2.radius, Math.min(this.arenaHeight - this.player2.radius, this.player2.y));
    }

    // Propagate to 3D Engine
    if (this.engine3d && typeof this.engine3d.applyMapConfig === 'function') {
      this.engine3d.applyMapConfig(themeId, sizeId);
    }

    // Force immediate visual redraw on canvas
    if (this.state !== 'PLAYING' && typeof this.draw === 'function') {
      this.draw();
    }
  }

  // ================= EMERALD RIVER & BRIDGES SYSTEM =================
  getRiverCenterX(y) {
    const normY = y / Math.max(1, this.arenaHeight);
    // Divides the map cleanly down the middle (x = 50% width) with a gentle natural meander
    return this.arenaWidth * 0.5 + Math.sin(normY * Math.PI * 2.0) * (this.arenaWidth * 0.035) + Math.sin(normY * Math.PI * 4.0) * (this.arenaWidth * 0.012);
  }

  getRiverWidth() {
    return Math.max(380, this.arenaWidth * 0.11);
  }

  getBridgesList() {
    const rW = this.getRiverWidth();
    const rampLen = 140;
    const bridgeWidth = rW + rampLen * 2; // Extends seamlessly onto left and right riverbanks
    const bridgeHeight = 250; // Spacious road width for dynamic maneuvering and combat
    const count = 1; // جسر واحد فقط في الوسط
    const bridges = [];
    for (let i = 1; i <= count; i++) {
      const bY = this.arenaHeight * 0.5; // Exactly in the center of the arena
      const bX = this.getRiverCenterX(bY);
      bridges.push({
        x: bX - bridgeWidth / 2,
        y: bY - bridgeHeight / 2,
        w: bridgeWidth,
        h: bridgeHeight,
        centerX: bX,
        centerY: bY,
        rampLength: rampLen,
        elevation: 52 // 52 in 2D units (corresponds to Grand Bow Stone Bridge in 3D)
      });
    }
    return bridges;
  }

  getBridgeElevation(x, y) {
    if (this.mapThemeId !== 'emerald_river_bridges') return 0;
    const bridges = this.getBridgesList();
    for (let i = 0; i < bridges.length; i++) {
      const b = bridges[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        const relX = x - b.x;
        const normX = Math.max(0, Math.min(1, relX / b.w));
        // True 90% bow arch curve rising like a drawn bow from riverbank to riverbank (مقوس 90% مثل القوس)
        const bowFactor = Math.pow(Math.sin(normX * Math.PI), 0.9);
        const peakElev = 65.0; // 6.5 in 3D scene units
        return bowFactor * peakElev;
      }
    }
    return 0;
  }

  isPositionOnBridge(x, y, padding = 0) {
    if (this.mapThemeId !== 'emerald_river_bridges') return false;
    const bridges = this.getBridgesList();
    for (let i = 0; i < bridges.length; i++) {
      const b = bridges[i];
      if (x >= (b.x - padding) && x <= (b.x + b.w + padding) && y >= (b.y + padding) && y <= (b.y + b.h - padding)) {
        return true;
      }
    }
    return false;
  }

  isPositionInRiver(x, y) {
    if (this.mapThemeId !== 'emerald_river_bridges') return false;
    const rcX = this.getRiverCenterX(y);
    const halfW = this.getRiverWidth() / 2;
    return Math.abs(x - rcX) <= halfW;
  }

  // Free Movement Enabled: No invisible barriers blocking player or ground movement
  isWaterBarrierBlocked(x, y, radius = 0) {
    return false;
  }

  // Free Movement Enabled: Allow unrestricted movement across river, banks, and bridges
  isMovementBlockedByBridgeOrWater(fromX, fromY, toX, toY, radius = 20) {
    return false;
  }

  getPillarSpawnPoint() {
    const pillars = this.pillars || [];
    if (pillars.length > 0) {
      let candidates = pillars.filter(p => Math.hypot(p.x - this.player.x, p.y - this.player.y) > 420);
      if (candidates.length === 0) candidates = pillars;
      const pillar = candidates[Math.floor(Math.random() * candidates.length)];
      const angle = Math.random() * Math.PI * 2;
      const offset = 25 + Math.random() * 50;
      return {
        x: Math.max(80, Math.min(this.arenaWidth - 80, pillar.x + Math.cos(angle) * offset)),
        y: Math.max(80, Math.min(this.arenaHeight - 80, pillar.y + Math.sin(angle) * offset))
      };
    }
    return {
      x: 100 + Math.random() * (this.arenaWidth - 200),
      y: 100 + Math.random() * (this.arenaHeight - 200)
    };
  }

  respawnPvPPlayers() {
    this.player.hp = this.player.maxHp;
    this.player.shield = this.player.maxShield;
    this.player.dead = false;
    this.player.x = this.arenaWidth / 2 - 450;
    this.player.y = this.arenaHeight / 2;
    this.player.angle = 0;

    if (!this.player2) {
      this.player2 = new Player(this.arenaWidth, this.arenaHeight);
      this.player2.skinId = 'crimson';
      this.player2.skin = (typeof PLAYER_SKINS !== 'undefined' && PLAYER_SKINS.crimson) ? PLAYER_SKINS.crimson : this.player.skin;
    }
    this.player2.hp = this.player2.maxHp;
    this.player2.shield = this.player2.maxShield;
    this.player2.dead = false;
    this.player2.x = this.arenaWidth / 2 + 450;
    this.player2.y = this.arenaHeight / 2;
    this.player2.angle = Math.PI;

    this.playerProjectiles = [];
    this.player2Projectiles = [];
    this.pvpRoundPending = false;

    if (window.audio) audio.playRespawn ? audio.playRespawn() : audio.playClick();
    if (typeof particleSystem !== 'undefined') {
      particleSystem.createExplosion(this.player.x, this.player.y, '#00f0ff', 35, 6);
      particleSystem.createExplosion(this.player2.x, this.player2.y, '#ff3366', 35, 6);
    }
  }

  refillTimeAttackWave() {
    const diff = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.medium;
    const swarmCount = Math.round(14 * diff.countMultiplier);
    const pool = [ENEMY_TYPES.ENDO_CLAW, ENEMY_TYPES.SCOUT, ENEMY_TYPES.NANO, ENEMY_TYPES.ASSAULT, ENEMY_TYPES.KAMIKAZE, ENEMY_TYPES.SPIDER, ENEMY_TYPES.SNIPER, ENEMY_TYPES.ROCKET, ENEMY_TYPES.MIRROR_SHIELD];
    for (let i = 0; i < swarmCount; i++) {
      this.waveRobotsToSpawn.push(pool[Math.floor(Math.random() * pool.length)]);
    }
  }

  spawnEnemy(config, forcedX = null, forcedY = null) {
    // 1v1 and Online multiplayer modes are strictly human-only (NO ROBOTS)
    if (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1' || this.gameMode === 'pvp_duel') {
      return;
    }

    // STRICT RULE: At most ONE sniper robot can exist in the game at any time
    if (config.type === 'sniper') {
      const hasSniper = this.enemies.some(e => e.type === 'sniper' && !e.dead);
      if (hasSniper) {
        return; // Sniper robot already present, do not spawn another!
      }
    }

    const diff = DIFFICULTY_CONFIG[this.difficulty];
    const isBoss = config.type && config.type.startsWith('boss');

    let sx = forcedX, sy = forcedY;
    // Sniper bots spawn from the far outer edges/corners of the map ("ياتي من اخر الماب")
    if (config.type === 'sniper' && (sx === null || sy === null)) {
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) { // Top edge
        sx = 80 + Math.random() * (this.arenaWidth - 160);
        sy = 70;
      } else if (edge === 1) { // Bottom edge
        sx = 80 + Math.random() * (this.arenaWidth - 160);
        sy = this.arenaHeight - 70;
      } else if (edge === 2) { // Left edge
        sx = 70;
        sy = 80 + Math.random() * (this.arenaHeight - 160);
      } else { // Right edge
        sx = this.arenaWidth - 70;
        sy = 80 + Math.random() * (this.arenaHeight - 160);
      }
    } else if (sx === null || sy === null) {
      const pt = this.getPillarSpawnPoint();
      sx = pt.x;
      sy = pt.y;
    }

    // Ensure ground robots never spawn inside river water, steep mountain cliffs, or Orbital reactor cores
    const isFlying = (config.type === 'scout' || config.type === 'nano' || config.type === 'kamikaze');
    if (!isFlying && (this.mapThemeId === 'nature_grass' || this.mapThemeId === 'ruined_city') && typeof resolveSanctuaryCollision2D === 'function') {
      const safePos = resolveSanctuaryCollision2D(sx, sy, config.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      sx = safePos.x;
      sy = safePos.y;
    } else if (!isFlying && this.mapThemeId === 'orbital_station' && typeof resolveOrbitalCollision2D === 'function') {
      const safeOrb = resolveOrbitalCollision2D(sx, sy, config.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      sx = safeOrb.x;
      sy = safeOrb.y;
    } else if (!isFlying && this.mapThemeId === 'volcanic_foundry' && typeof resolveVolcanicCollision2D === 'function') {
      const safeVol = resolveVolcanicCollision2D(sx, sy, config.radius || 20, this.arenaWidth, this.arenaHeight, 0.1);
      sx = safeVol.x;
      sy = safeVol.y;
    } else if (!isFlying && this.mapThemeId === 'emerald_river_bridges') {
      if (this.isWaterBarrierBlocked(sx, sy, config.radius || 20)) {
        const rcX = this.getRiverCenterX(sy);
        const halfW = this.getRiverWidth() / 2;
        if (sx < rcX) {
          sx = Math.max(80, rcX - halfW - (config.radius || 20) - 50);
        } else {
          sx = Math.min(this.arenaWidth - 80, rcX + halfW + (config.radius || 20) + 50);
        }
      }
    }

    const multiplier = isBoss ? diff.bossHpMultiplier : diff.hpMultiplier;
    const enemy = new Enemy(sx, sy, config, multiplier, isBoss, this.difficulty);
    this.enemies.push(enemy);
    if (typeof particleSystem !== 'undefined' && typeof particleSystem.createEmergeBurst === 'function') {
      particleSystem.createEmergeBurst(sx, sy, config.color || '#00f0ff', isBoss);
    }

    if (isBoss) {
      this.activeBoss = enemy;
    }

    if (particleSystem && typeof particleSystem.createEmergeBurst === 'function') {
      particleSystem.createEmergeBurst(sx, sy, config.color || '#00f0ff', isBoss);
    } else {
      particleSystem.createExplosion(sx, sy, config.color || '#00f0ff', 30, 7);
      particleSystem.createShockwave(sx, sy, '#ffe600', 50);
    }
  }

  // Dynamic enemy picker according to wave progression and mode
  getEnemyTypeForCurrentWave() {
    const waveNum = this.currentWave || 1;
    const r = Math.random();
    let picked = null;
    if (waveNum === 1) {
      if (r < 0.07) picked = ENEMY_TYPES.SCOUT;
      else if (r < 0.12) picked = ENEMY_TYPES.NANO;
      else if (r < 0.30) picked = ENEMY_TYPES.ENDO_CLAW;
      else if (r < 0.58) picked = ENEMY_TYPES.ASSAULT;
      else if (r < 0.80) picked = ENEMY_TYPES.SPIDER;
      else picked = ENEMY_TYPES.SHOTGUN;
    } else if (waveNum === 2) {
      if (r < 0.05) picked = ENEMY_TYPES.SCOUT;
      else if (r < 0.09) picked = ENEMY_TYPES.KAMIKAZE;
      else if (r < 0.25) picked = ENEMY_TYPES.ENDO_CLAW;
      else if (r < 0.44) picked = ENEMY_TYPES.ASSAULT;
      else if (r < 0.64) picked = ENEMY_TYPES.SPIDER;
      else if (r < 0.78) picked = ENEMY_TYPES.SHOTGUN;
      else if (r < 0.90) picked = ENEMY_TYPES.TESLA;
      else picked = ENEMY_TYPES.ROCKET;
    } else if (waveNum === 3) {
      if (r < 0.22) picked = ENEMY_TYPES.SNIPER;
      else if (r < 0.40) picked = ENEMY_TYPES.ENDO_CLAW;
      else if (r < 0.56) picked = ENEMY_TYPES.SHOTGUN;
      else if (r < 0.72) picked = ENEMY_TYPES.HOMING;
      else if (r < 0.88) picked = ENEMY_TYPES.ROCKET;
      else picked = ENEMY_TYPES.ASSAULT;
    } else if (waveNum === 4) {
      if (r < 0.18) picked = ENEMY_TYPES.KING_SNIPER;
      else if (r < 0.34) picked = ENEMY_TYPES.ENDO_CLAW;
      else if (r < 0.48) picked = ENEMY_TYPES.SNIPER;
      else if (r < 0.64) picked = ENEMY_TYPES.HOMING;
      else if (r < 0.80) picked = ENEMY_TYPES.SHOTGUN;
      else if (r < 0.90) picked = ENEMY_TYPES.MIRROR_SHIELD;
      else picked = ENEMY_TYPES.ASSAULT;
    } else if (waveNum === 5) {
      if (r < 0.18) picked = ENEMY_TYPES.VORTEX;
      else if (r < 0.34) picked = ENEMY_TYPES.ENDO_CLAW;
      else if (r < 0.48) picked = ENEMY_TYPES.KING_SNIPER;
      else if (r < 0.62) picked = ENEMY_TYPES.HOMING;
      else if (r < 0.75) picked = ENEMY_TYPES.SHIELD;
      else if (r < 0.88) picked = ENEMY_TYPES.MORTAR;
      else picked = ENEMY_TYPES.TITAN;
    } else {
      const pool = [ENEMY_TYPES.ENDO_CLAW, ENEMY_TYPES.KING_SNIPER, ENEMY_TYPES.VORTEX, ENEMY_TYPES.HOMING, ENEMY_TYPES.SHOTGUN, ENEMY_TYPES.TESLA, ENEMY_TYPES.SNIPER, ENEMY_TYPES.ROCKET, ENEMY_TYPES.SCOUT, ENEMY_TYPES.ASSAULT, ENEMY_TYPES.SPIDER, ENEMY_TYPES.SHIELD, ENEMY_TYPES.MIRROR_SHIELD, ENEMY_TYPES.MORTAR, ENEMY_TYPES.TITAN];
      picked = pool[Math.floor(Math.random() * pool.length)];
    }

    // If sniper is already active in the arena, substitute with King Sniper or Rocket so we avoid sniper stacking
    if (picked && picked.type === 'sniper' && this.enemies.some(e => e.type === 'sniper' && !e.dead)) {
      return ENEMY_TYPES.SHOTGUN;
    }
    return picked;
  }

  // 10 Invisible Big Map Squares Spawner Engine: 1 zombie-emerging robot every 10s per square, 5 per wave
  updateTowerSpawners(deltaTime, gameSpeed, currentTime) {
    // 1v1 and Online multiplayer modes are strictly human-only (NO ROBOTS)
    if (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1' || this.gameMode === 'pvp_duel') {
      this.waveRobotsToSpawn = [];
      this.predictedSpawns = [];
      this.enemies = [];
      return;
    }

    if (!this.spawnZones || this.spawnZones.length !== 10) {
      this.initSpawnZones();
    }

    const isIsagi = this.player && (this.player.skinId === 'isagi_yoichi' || this.player.skinId === 'isagi_puzzle');
    const activePredictions = [];

    for (let i = 0; i < this.spawnZones.length; i++) {
      const zone = this.spawnZones[i];
      const quota = (typeof zone.waveQuota === 'number' && zone.waveQuota > 0) ? zone.waveQuota : 5;
      const quotaReached = ((zone.waveProduced || 0) >= quota);

      if (quotaReached && this.gameMode !== 'sandbox' && this.gameMode !== 'time_attack') {
        continue;
      }

      zone.spawnTimer -= (deltaTime * gameSpeed);
      const interval = zone.spawnInterval || 10000;

      if (isIsagi && zone.spawnTimer <= 3000 && activePredictions.length < 5) {
        activePredictions.push({
          id: 'pred_' + zone.id,
          config: (this.waveRobotsToSpawn.length > 0 ? this.waveRobotsToSpawn[0] : this.getEnemyTypeForCurrentWave()),
          isBoss: false,
          x: zone.centerX,
          y: zone.centerY,
          timer: Math.max(0, zone.spawnTimer),
          maxTimer: interval,
          pulseAngle: (currentTime * 0.005) + i
        });
      }

      // Exact 10-Second Spawn per Invisible Big Square (1 robot, NO mass overflow)
      if (zone.spawnTimer <= 0) {
        let robotConfig = null;

        if (this.gameMode === 'sandbox') {
          if (this.enemies.length < 30) {
            robotConfig = this.getEnemyTypeForCurrentWave();
          }
        } else if (this.gameMode === 'time_attack') {
          if (this.enemies.length < 30) {
            if (this.waveRobotsToSpawn.length === 0) {
              this.refillTimeAttackWave();
            }
            robotConfig = this.waveRobotsToSpawn.shift() || this.getEnemyTypeForCurrentWave();
          }
        } else {
          robotConfig = (this.waveRobotsToSpawn.length > 0) ? this.waveRobotsToSpawn.shift() : this.getEnemyTypeForCurrentWave();
        }

        if (robotConfig) {
          this.spawnEnemyInZone(zone, robotConfig);
          zone.waveProduced = (zone.waveProduced || 0) + 1;
        }

        zone.spawnTimer = zone.spawnInterval || 10000;
      }
    }

    if (isIsagi) {
      this.predictedSpawns = activePredictions;
      if (activePredictions.length > 0 && (!this.lastMetaVisionAlert || currentTime - this.lastMetaVisionAlert > 4500)) {
        this.lastMetaVisionAlert = currentTime;
        particleSystem.createFloatingText(this.player.x, this.player.y - 38, '🧩 META VISION: PREDICTING EMERGENCE! 👁️', '#00ff88', 16);
      }
    } else {
      this.predictedSpawns = [];
    }
  }

  // Spawn 1 zombie-emerging robot from underground at a walkable location inside one of the 10 invisible big zones
  spawnEnemyInZone(zone, config) {
    if (config.type === 'sniper' && this.enemies.some(e => e.type === 'sniper' && !e.dead)) {
      config = ENEMY_TYPES.ASSAULT;
    }

    const pad = 70;
    const minX = Math.max(pad, zone.x + pad);
    const maxX = Math.min((this.arenaWidth || 6400) - pad, zone.x + zone.w - pad);
    const minY = Math.max(pad, zone.y + pad);
    const maxY = Math.min((this.arenaHeight || 3600) - pad, zone.y + zone.h - pad);

    let sx = minX + Math.random() * Math.max(10, maxX - minX);
    let sy = minY + Math.random() * Math.max(10, maxY - minY);
    if (this.player) {
      for (let tries = 0; tries < 6; tries++) {
        const candX = minX + Math.random() * Math.max(10, maxX - minX);
        const candY = minY + Math.random() * Math.max(10, maxY - minY);
        if (Math.hypot(candX - this.player.x, candY - this.player.y) >= 340) {
          sx = candX;
          sy = candY;
          break;
        }
      }
    }

    this.spawnEnemy(config, sx, sy);
  }

  // Legacy wrapper delegating tower spawns into underground emergence
  spawnEnemyAtTower(tower, config) {
    if (config.type === 'sniper' && this.enemies.some(e => e.type === 'sniper' && !e.dead)) {
      config = ENEMY_TYPES.ASSAULT;
    }
    const sx = Math.max(80, Math.min(this.arenaWidth - 80, tower.x + (Math.random() - 0.5) * 80));
    const sy = Math.max(80, Math.min(this.arenaHeight - 80, tower.y + (Math.random() - 0.5) * 80));
    this.spawnEnemy(config, sx, sy);
  }

  // Dedicated 30-Second Sniper Spawner (At most 1 sniper robot alive in the battlefield)
  updateSniperRespawn(deltaTime, gameSpeed, currentTime) {
    // 1v1 and Online multiplayer modes are strictly human-only (NO ROBOTS)
    if (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1' || this.gameMode === 'pvp_duel') {
      return;
    }

    if (typeof this.sniperRespawnTimer !== 'number') {
      this.sniperRespawnTimer = 30000;
    }

    this.sniperRespawnTimer -= (deltaTime * gameSpeed);
    if (this.sniperRespawnTimer <= 0) {
      this.sniperRespawnTimer = 30000;

      // Check if a sniper bot is already alive
      const hasSniper = this.enemies.some(e => e.type === 'sniper' && !e.dead);
      if (!hasSniper) {
        this.spawnEnemy(ENEMY_TYPES.SNIPER);
        if (window.particleSystem && this.player) {
          window.particleSystem.createFloatingText(
            this.player.x,
            this.player.y - 48,
            '⚠️ CYBER SNIPER BOT DETECTED! 🎯',
            '#ff0055',
            18
          );
        }
      }
    }
  }

  // Backward compatibility alias
  updateMetaVisionSpawns(deltaTime, gameSpeed, currentTime) {
    this.updateTowerSpawners(deltaTime, gameSpeed, currentTime);
  }

  // Draw Meta Vision Prediction HUD, Tactical Lines & Rotating Blue Lock Puzzle Crosshairs
  drawMetaVisionRadar(ctx) {
    const isIsagi = this.player && (this.player.skinId === 'isagi_yoichi' || this.player.skinId === 'isagi_puzzle');
    if (!isIsagi || this.predictedSpawns.length === 0) return;

    ctx.save();
    const now = performance.now();

    // 1. Meta-Vision HUD Header over Player
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00ff88';
    ctx.fillText('🧩 META VISION: PREDICTING SPAWNS 👁️', this.player.x, this.player.y - 50);

    for (const p of this.predictedSpawns) {
      const remainingSec = (Math.max(0, p.timer) / 1000).toFixed(1);
      const progress = Math.max(0, Math.min(1, 1 - (p.timer / p.maxTimer)));
      const color = p.isBoss ? '#ffe600' : (p.config.color || '#00ff88');

      // Tactical Vector Line connecting Isagi to Spawn Point
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -now * 0.03;
      ctx.moveTo(this.player.x, this.player.y);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45 + Math.sin(p.pulseAngle * 2) * 0.25;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Holographic Puzzle Radar Portal Crosshairs
      ctx.save();
      ctx.translate(p.x, p.y);

      // Rotating Radar Ring
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Countdown Arc
      ctx.beginPath();
      ctx.arc(0, 0, 34, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Rotating Puzzle Crosshairs
      ctx.save();
      ctx.rotate(p.pulseAngle);
      for (let j = 0; j < 4; j++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(28, 0);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Draw Mini Blue Lock Puzzle in center
      this.drawPuzzlePiece(ctx, 0, 0, 18, -p.pulseAngle * 1.5, 0.9);

      ctx.restore();

      // Target Name & Countdown Badge
      ctx.save();
      const badgeY = p.y < 60 ? p.y + 48 : p.y - 42;
      const robotName = p.isBoss ? `👑 ${p.config.nameEn}` : (p.config.nameEn || 'ROBOT');
      
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const badgeW = 120;
      ctx.fillStyle = 'rgba(4, 10, 24, 0.88)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.fillRect(p.x - badgeW / 2, badgeY - 11, badgeW, 22);
      ctx.strokeRect(p.x - badgeW / 2, badgeY - 11, badgeW, 22);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(`👁️ ${robotName} (${remainingSec}s)`, p.x, badgeY);
      ctx.restore();
    }

    ctx.restore();
  }

  // Sandbox Spawner
  spawnSandboxEnemy(typeKey) {
    let config = ENEMY_TYPES[typeKey.toUpperCase()] || BOSS_ARCHETYPES[typeKey.toLowerCase()];
    if (!config) return;

    // Spawn near mouse or random edge
    let sx = Math.max(40, Math.min(this.canvas.width - 40, this.aimPos.x + (Math.random() - 0.5) * 80));
    let sy = Math.max(40, Math.min(this.canvas.height - 40, this.aimPos.y + (Math.random() - 0.5) * 80));
    const isFlying = (config.type === 'scout' || config.type === 'nano' || config.type === 'kamikaze');
    if (!isFlying && (this.mapThemeId === 'emerald_river_bridges' || this.mapThemeId === 'nature_grass')) {
      if (this.isWaterBarrierBlocked(sx, sy, config.radius || 20)) {
        const rcX = this.getRiverCenterX(sy);
        const halfW = this.getRiverWidth() / 2;
        if (sx < rcX) {
          sx = Math.max(80, rcX - halfW - (config.radius || 20) - 50);
        } else {
          sx = Math.min(this.arenaWidth - 80, rcX + halfW + (config.radius || 20) + 50);
        }
      }
    }
    const isBoss = config.type.startsWith('boss');
    const diff = DIFFICULTY_CONFIG[this.difficulty];
    const multiplier = isBoss ? diff.bossHpMultiplier : diff.hpMultiplier;

    const enemy = new Enemy(sx, sy, config, multiplier, isBoss, this.difficulty);
    this.enemies.push(enemy);
    if (typeof particleSystem !== 'undefined' && typeof particleSystem.createEmergeBurst === 'function') {
      particleSystem.createEmergeBurst(sx, sy, config.color || '#00f0ff', isBoss);
    }

    if (isBoss) {
      this.activeBoss = enemy;
      if (window.ui) {
        window.ui.toggleBossHUD(true, enemy.maxHp, config.nameAr, config.nameEn);
      }
    }

    particleSystem.createExplosion(sx, sy, config.color, 30, 6);
    if (window.audio) audio.playClick();
  }

  clearAllEnemies() {
    for (const e of this.enemies) {
      particleSystem.createExplosion(e.x, e.y, e.color, 25, 5);
    }
    this.enemies = [];
    this.waveRobotsToSpawn = [];
    this.predictedSpawns = [];
    this.activeBoss = null;
    if (window.ui) {
      window.ui.toggleBossHUD(false, 0);
      window.ui.updateStats();
    }
    if (window.audio) audio.playExplosion(1.5);
  }

  checkWaveProgression() {
    if (this.state !== 'PLAYING') return;
    if (this.gameMode === 'sandbox') return;

    if (this.gameMode === 'time_attack') {
      if (this.waveRobotsToSpawn.length === 0 && this.enemies.length <= 2) {
        this.refillTimeAttackWave();
      }
      return;
    }

    if (this.gameMode !== 'campaign' && this.gameMode !== 'endless' && this.gameMode !== 'boss_rush') {
      return;
    }

    if (this.waveRobotsToSpawn.length === 0 && this.enemies.length === 0) {
      // Release pointer lock so mouse cursor appears automatically at the end of the wave
      if (window.ui && typeof window.ui.releaseMousePointer === 'function') {
        window.ui.releaseMousePointer();
      } else if (typeof document !== 'undefined' && document.pointerLockElement && typeof document.exitPointerLock === 'function') {
        document.exitPointerLock();
      }

      // 1. CAMPAIGN MODE
      if (this.gameMode === 'campaign') {
        if (this.currentWave >= 6) {
          this.state = 'VICTORY';
          const victoryBonus = 100;
          this.player.scrap += victoryBonus;
          if (typeof saveManager !== 'undefined') {
            saveManager.addScrap(victoryBonus);
            saveManager.markDifficultyCompleted(this.difficulty);
            saveManager.recordGameEnd(this.player.score, 6, this.robotsDestroyedTotal);
          }
          if (window.audio) audio.playUpgrade();
          if (window.ui) {
            window.ui.toggleBossHUD(false, 0);
            window.ui.onVictory(this.difficulty);
          }
          return;
        }
      }

      // 2. BOSS RUSH MODE
      else if (this.gameMode === 'boss_rush') {
        if (this.currentWave >= 4) {
          this.state = 'VICTORY';
          const rushBonus = 250;
          this.player.scrap += rushBonus;
          if (typeof saveManager !== 'undefined') {
            saveManager.addScrap(rushBonus);
            saveManager.recordBossRushEnd(this.gameTimeSeconds, this.robotsDestroyedTotal);
          }
          if (window.audio) audio.playUpgrade();
          if (window.ui) {
            window.ui.toggleBossHUD(false, 0);
            window.ui.onBossRushVictory();
          }
          return;
        }
      }

      // 3. ENDLESS SURVIVAL MODE
      else if (this.gameMode === 'endless') {
        if (typeof saveManager !== 'undefined') {
          saveManager.recordEndlessEnd(this.player.score, this.currentWave, this.robotsDestroyedTotal);
        }
      }

      // Open Shop between waves for Campaign, Endless & Boss Rush
      this.state = 'SHOP';
      if (window.audio) audio.playUpgrade();

      // Award persistent wave completion scrap
      const scrapBonus = 15 + this.currentWave * 8;
      this.player.scrap += scrapBonus;
      if (typeof saveManager !== 'undefined') {
        saveManager.addScrap(scrapBonus);
      }

      if (window.ui) {
        window.ui.toggleBossHUD(false, 0);
        window.ui.openShopOverlay();
      }
    }
  }

  handleKill(enemy) {
    this.robotsDestroyedTotal++;
    this.player.score += enemy.score;
    
    // Play Robot / Boss Destruction Sound
    if (window.audio) {
      if (enemy.isBoss) {
        audio.playBossDestroyed();
      } else {
        audio.playRobotDestroyed(enemy.type);
      }
    }

    // Charge Ego Overdrive Gauge
    this.player.chargeEgo(enemy.isBoss ? 14 : 5.5);

    // Unified Kill Streak & Flow State Momentum (4.2s combo window)
    const now = performance.now();
    if (now - (this.lastKillTime || 0) < 4200) {
      this.killStreak = (this.killStreak || 0) + 1;
    } else {
      this.killStreak = 1;
      this.flowActive = false;
    }
    this.lastKillTime = now;

    if (this.killStreak >= 3 && window.ui) {
      window.ui.showKillStreak(this.killStreak);
    }

    if (this.killStreak >= 5) {
      if (!this.flowActive) {
        this.flowActive = true;
        this.player.rechargeShield(12);
        particleSystem.createFloatingText(this.player.x, this.player.y - 45, '⚡ FLOW STATE ACTIVATED! ⚡', '#00f0ff', 20);
        if (window.audio) audio.playPowerup();
      } else if (this.killStreak % 5 === 0) {
        this.player.rechargeShield(12);
        particleSystem.createFloatingText(this.player.x, this.player.y - 45, `🔥 FLOW x${this.killStreak}! +12 🛡️`, '#ffe600', 18);
      }
    }

    // Supernova Solar Prime: 2x Scrap Multiplier
    const isSupernova = this.player.skinId === 'supernova';
    const scrapEarned = isSupernova ? (enemy.scrapDrop * 2) : enemy.scrapDrop;
    this.player.scrap += scrapEarned;

    if (typeof saveManager !== 'undefined') {
      saveManager.addScrap(scrapEarned);
    }

    // Time Attack Timer Bonus (+2.5s per kill)
    if (this.gameMode === 'time_attack') {
      this.timeAttackRemaining = Math.min(180, this.timeAttackRemaining + 2.5);
      this.timeAttackKills++;
      particleSystem.createFloatingText(enemy.x, enemy.y - 20, '+2.5s ⏱️', '#22c55e', 16);
    }

    // Mutator: Vampirism (Life Leech on Kill)
    if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.vampirism) {
      this.player.heal(4);
      this.player.rechargeShield(3);
      particleSystem.createFloatingText(this.player.x, this.player.y - 30, '+4 HP 🩸', '#ff0055', 14);
    }

    // Mutator: Chain Reaction Explosions
    if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.explosiveChains) {
      particleSystem.createExplosion(enemy.x, enemy.y, '#f59e0b', 55, 9);
      for (const nearE of this.enemies) {
        if (nearE !== enemy && !nearE.dead) {
          const d = Math.hypot(nearE.x - enemy.x, nearE.y - enemy.y);
          if (d < 85) {
            particleSystem.createDamageNumber(nearE.x, nearE.y, 50, true);
            if (nearE.takeDamage(50, null)) this.handleKill(nearE);
          }
        }
      }
    }

    // Chain reaction cleanup (old duplicate killStreak block removed cleanly)

    // Supernova Nuclear Chain Explosion on Kill
    if (isSupernova) {
      particleSystem.createExplosion(enemy.x, enemy.y, '#f97316', 55, 9);
      for (const nearE of this.enemies) {
        if (nearE !== enemy && !nearE.dead) {
          const d = Math.hypot(nearE.x - enemy.x, nearE.y - enemy.y);
          if (d < 85) {
            particleSystem.createDamageNumber(nearE.x, nearE.y, 60, true);
            if (nearE.takeDamage(60, null)) this.handleKill(nearE);
          }
        }
      }
    }

    // Glacial Frost King: Ice Shatter on Kill
    if (enemy.isFrozen || this.player.skinId === 'frostking') {
      particleSystem.createExplosion(enemy.x, enemy.y, '#67e8f9', 40, 8);
      for (let i = 0; i < 6; i++) {
        const shardAngle = (i * Math.PI / 3);
        const shardProj = new Projectile(enemy.x, enemy.y, Math.cos(shardAngle) * 14, Math.sin(shardAngle) * 14, {
          id: 'ice_shard',
          nameAr: 'شظية جليد',
          nameEn: 'Ice Shard',
          color: '#67e8f9',
          glow: 'rgba(103, 232, 249, 0.95)',
          damage: 35,
          speed: 14,
          type: 'bullet'
        }, false, 35, this.player);
        this.playerProjectiles.push(shardProj);
      }
    }

    // Death explosion & sounds
    particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 60 : 25, 6);
    if (window.audio) audio.playExplosion(enemy.isBoss ? 1.7 : 0.9);
    particleSystem.createFloatingText(enemy.x, enemy.y, `+${enemy.score}`, '#ffe600', 14);

    // Random Drops (Vampirism removes health drop)
    const isVamp = typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.vampirism;
    const dropRoll = Math.random();
    if (!isVamp && dropRoll < 0.13) {
      this.pickups.push(new Pickup(enemy.x, enemy.y, 'health'));
    } else if (dropRoll < 0.24) {
      this.pickups.push(new Pickup(enemy.x, enemy.y, 'shield'));
    } else if (dropRoll < 0.32) {
      this.pickups.push(new Pickup(enemy.x, enemy.y, 'damage'));
    } else if (dropRoll < 0.36 && this.enemies.length > 5) {
      this.pickups.push(new Pickup(enemy.x, enemy.y, 'nuke'));
    } else if (dropRoll < 0.65) {
      this.pickups.push(new Pickup(enemy.x, enemy.y, 'scrap'));
    }

    if (window.ui) window.ui.updateStats();
  }

  triggerNuke() {
    if (window.audio) audio.playExplosion(2.2);
    particleSystem.triggerScreenShake(18, 480);
    particleSystem.createFloatingText(this.canvas.width / 2, this.canvas.height / 2, '💥 EMP NUKE BLAST! 💥', '#ffe600', 26);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.isBoss) {
        e.dead = true;
        this.handleKill(e);
      } else {
        e.takeDamage(450);
      }
    }
  }

  handleCollisions() {
    const player = this.player;

    // 1. Player Projectiles vs Enemies
    for (const proj of this.playerProjectiles) {
      if (proj.dead) continue;

      for (const enemy of this.enemies) {
        if (enemy.dead || proj.penetratedRobots.has(enemy)) continue;

        const dist = Math.hypot(proj.x - enemy.x, proj.y - enemy.y);
        if (dist < proj.radius + enemy.radius) {
          // Quad damage buff & Berserker 2x Rage damage below 50% HP
          const isQuad = player.buffs.damage > performance.now();
          const isBerserk = (player.skinId === 'berserker' && player.hp <= player.maxHp * 0.5);
          let finalDamage = proj.damage;
          if (isQuad) finalDamage *= 4;
          if (isBerserk) finalDamage *= 2;

          // Shidou Dragon Penalty Area Zone: +35% damage within 260px
          if (player.skinId === 'shidou_dragon' && Math.hypot(player.x - enemy.x, player.y - enemy.y) <= 260) {
            finalDamage = Math.round(finalDamage * 1.35);
          }

          const hitAngle = Math.atan2(proj.vy, proj.vx);

          // Rocket AoE Explosion
          if (proj.weapon.type === 'rocket') {
            proj.dead = true;
            particleSystem.createExplosion(proj.x, proj.y, '#ff3366', 36, 7);
            if (window.audio) audio.playExplosion(1.3);

            for (const nearEnemy of this.enemies) {
              if (nearEnemy.dead) continue;
              const nearDist = Math.hypot(proj.x - nearEnemy.x, proj.y - nearEnemy.y);
              if (nearDist < proj.weapon.radius) {
                const isCrit = Math.random() < 0.25;
                const hitDmg = Math.round(finalDamage * (1 - nearDist / proj.weapon.radius) * (isCrit ? 1.5 : 1.0));
                particleSystem.createDamageNumber(nearEnemy.x, nearEnemy.y, hitDmg, isCrit);
                if (nearEnemy.takeDamage(hitDmg, null)) this.handleKill(nearEnemy);
              }
            }
            break;
          }

          // Ego Black Hole Volley Blast
          if (proj.weapon.type === 'ego_cannon') {
            proj.dead = true;
            particleSystem.createExplosion(proj.x, proj.y, '#00f0ff', 55, 9);
            particleSystem.triggerScreenShake(12, 350);
            if (window.audio) audio.playExplosion(1.4);

            for (const nearEnemy of this.enemies) {
              if (nearEnemy.dead) continue;
              const nearDist = Math.hypot(proj.x - nearEnemy.x, proj.y - nearEnemy.y);
              if (nearDist < proj.weapon.radius) {
                const isCrit = Math.random() < 0.45;
                const hitDmg = Math.round(finalDamage * (1 - nearDist / proj.weapon.radius) * (isCrit ? 1.6 : 1.1));
                particleSystem.createDamageNumber(nearEnemy.x, nearEnemy.y, hitDmg, isCrit);
                particleSystem.createLightningArc(proj.x, proj.y, nearEnemy.x, nearEnemy.y, '#00f0ff');
                if (nearEnemy.takeDamage(hitDmg, null)) this.handleKill(nearEnemy);
              }
            }
            break;
          }

          // Tactical Mini-Nuke Blast
          if (proj.weapon.type === 'nuke') {
            proj.dead = true;
            particleSystem.createExplosion(proj.x, proj.y, '#f59e0b', 60, 10);
            particleSystem.triggerScreenShake(20, 500);
            if (window.audio) audio.playExplosion(2.2);

            for (const nearEnemy of this.enemies) {
              if (nearEnemy.dead) continue;
              const nearDist = Math.hypot(proj.x - nearEnemy.x, proj.y - nearEnemy.y);
              if (nearDist < proj.weapon.radius) {
                const isCrit = Math.random() < 0.35;
                const hitDmg = Math.round(finalDamage * (1 - nearDist / proj.weapon.radius) * (isCrit ? 1.6 : 1.0));
                particleSystem.createDamageNumber(nearEnemy.x, nearEnemy.y, hitDmg, isCrit);
                if (nearEnemy.takeDamage(hitDmg, null)) this.handleKill(nearEnemy);
              }
            }
            break;
          }

          // Shidou Dragon Drive Blazing Volley Explosion
          if (proj.weapon.id === 'dragon_drive') {
            proj.dead = true;
            particleSystem.createExplosion(proj.x, proj.y, '#d946ef', 60, 10);
            particleSystem.triggerScreenShake(14, 380);
            this.hitstopTimer = 45; // Crunchy impact
            if (window.audio) audio.playExplosion(1.5);

            for (const nearEnemy of this.enemies) {
              if (nearEnemy.dead) continue;
              const nearDist = Math.hypot(proj.x - nearEnemy.x, proj.y - nearEnemy.y);
              if (nearDist < 140) {
                const isCrit = Math.random() < 0.65;
                const hitDmg = Math.round(finalDamage * (1 - nearDist / 140) * (isCrit ? 1.7 : 1.2));
                particleSystem.createDamageNumber(nearEnemy.x, nearEnemy.y, hitDmg, isCrit);
                particleSystem.createSparks(nearEnemy.x, nearEnemy.y, '#ff007f', 8);
                if (nearEnemy.takeDamage(hitDmg, null)) this.handleKill(nearEnemy);
              }
            }
            break;
          }

          // Cyber Hacking Dart Reprogramming Trigger
          if (proj.weapon.type === 'hack_dart') {
            proj.dead = true;
            if (typeof enemy.hack === 'function') {
              enemy.hack(enemy.isBoss ? 5000 : 8000);
            }
            particleSystem.createDamageNumber(enemy.x, enemy.y, 45, true);
            break;
          }

          // Direct Hit (pass hitAngle and projType for Shield Bot and Mirror Shield deflection)
          const isSae = proj.weapon && proj.weapon.id === 'sae_calculated_laser';
          const isCrit = isSae || Math.random() < 0.22;
          const hitDmg = Math.round(finalDamage * (isCrit ? (isSae ? 1.85 : 1.6) : 1.0));
          const hitAngleForDeflection = (proj.weapon.type === 'rail' || proj.weapon.type === 'vortex' || proj.weapon.type === 'disc' || proj.weapon.type === 'ego_cannon' || proj.weapon.type === 'king_sniper') ? null : hitAngle;
          
          if (isCrit || enemy.isBoss || proj.weapon.type === 'king_sniper') {
            this.hitstopTimer = 35; // Crunchy anime hitstop freeze
          }

          const didDie = enemy.takeDamage(hitDmg, hitAngleForDeflection, proj.weapon.type);
          if (didDie) {
            this.handleKill(enemy);
          } else {
            if (enemy.type !== 'mirror_shield' || (proj.weapon.type === 'rocket' || proj.weapon.type === 'nuke' || proj.weapon.type === 'vortex' || proj.weapon.type === 'ego_cannon' || proj.weapon.type === 'king_sniper')) {
              particleSystem.createDamageNumber(enemy.x, enemy.y, hitDmg, isCrit || proj.weapon.type === 'king_sniper');
            }
          }

          // Kinetic Knockback Impulse on Robot Hit
          if (!enemy.isBoss && !didDie) {
            const kPower = (proj.knockbackPower || (proj.weapon && proj.weapon.recoil && proj.weapon.recoil.knockbackPower) || 6.0);
            const hitPDir = Math.atan2(proj.vy, proj.vx);
            enemy.x += Math.cos(hitPDir) * (kPower * 0.55);
            enemy.y += Math.sin(hitPDir) * (kPower * 0.55);
            if (typeof enemy.vx === 'number') enemy.vx += Math.cos(hitPDir) * (kPower * 0.25);
            if (typeof enemy.vy === 'number') enemy.vy += Math.sin(hitPDir) * (kPower * 0.25);
          }

          // Scatter Shotgun Heavy Pellets Impact FX
          if (proj.weapon && proj.weapon.type === 'scatter') {
            particleSystem.createSparks(enemy.x, enemy.y, '#ffe600', 5);
            if (Math.random() < 0.20) {
              particleSystem.triggerScreenShake(3.5, 90);
            }
          }

          // Laser Railgun Sniper Piercing Impact FX
          if (proj.weapon && proj.weapon.type === 'rail') {
            particleSystem.createSparks(enemy.x, enemy.y, '#0088ff', 12);
            particleSystem.createShockwave(enemy.x, enemy.y, '#0088ff', 26);
            particleSystem.triggerScreenShake(5.0, 140);
          }

          // Sovereign King Sniper Royal Impact FX
          if (proj.weapon.type === 'king_sniper') {
            particleSystem.createSparks(enemy.x, enemy.y, '#ffd700', 16);
            particleSystem.createShockwave(enemy.x, enemy.y, '#ffd700', 45);
            particleSystem.triggerScreenShake(8, 200);
            this.hitstopTimer = 40;
            if (window.audio && typeof audio.playRobotHit === 'function') audio.playRobotHit();
          }

          // Tesla Chain Lightning
          if (proj.weapon.type === 'tesla') {
            let chained = 0;
            for (const nextEnemy of this.enemies) {
              if (nextEnemy === enemy || nextEnemy.dead) continue;
              const chainDist = Math.hypot(nextEnemy.x - enemy.x, nextEnemy.y - enemy.y);
              if (chainDist < 140 && chained < 2) {
                chained++;
                particleSystem.createLightningArc(enemy.x, enemy.y, nextEnemy.x, nextEnemy.y, '#a855f7');
                const chainDmg = Math.round(hitDmg * 0.65);
                if (nextEnemy.takeDamage(chainDmg, null)) this.handleKill(nextEnemy);
                else particleSystem.createDamageNumber(nextEnemy.x, nextEnemy.y, chainDmg, false);
              }
            }
          }

          // Cryo Freeze
          if (proj.weapon.type === 'cryo') {
            enemy.speed = Math.max(0.35, enemy.speed * 0.45);
            particleSystem.createFrostParticles(enemy.x, enemy.y, 6);
          }

          const wType = proj.weapon ? proj.weapon.type : 'bullet';
          if (wType === 'rail' || wType === 'disc' || wType === 'flame' || wType === 'cryo' || wType === 'king_sniper') {
            proj.penetratedRobots.add(enemy);
          } else if (wType !== 'vortex') {
            proj.dead = true;
            break;
          }
        }
      }
    }

    // 2. Enemy Projectiles vs Player
    // Tactical Stance Hitbox: crouching reduces hitbox to 75%, prone reduces hitbox to 50%
    const stanceHitboxMult = (player.stance === 'crouch') ? 0.75 : ((player.stance === 'prone') ? 0.50 : 1.0);
    const effectivePlayerRadius = player.radius * stanceHitboxMult;

    for (const ep of this.enemyProjectiles) {
      if (ep.dead) continue;
      const dist = Math.hypot(ep.x - player.x, ep.y - player.y);
      if (dist < ep.radius + effectivePlayerRadius) {
        const pType = ep.weapon?.type || ep.type;
        if (pType === 'rocket') {
          ep.dead = true;
          player.takeDamage(ep.damage);
          particleSystem.createExplosion(ep.x, ep.y, '#ff4500', 36, 8);
          particleSystem.createShockwave(ep.x, ep.y, '#ff4500', 70);
          if (window.audio) audio.playExplosion(1.4);
          this.shake = Math.max(this.shake, 14);
          particleSystem.createFloatingText(player.x, player.y, `💥 ROCKET HIT! -${ep.damage}`, '#ff4500', 20);
        } else if (pType === 'rail') {
          // Cross-map piercing sniper railgun
          if (!ep.hitPlayerOnce) {
            ep.hitPlayerOnce = true;
            player.takeDamage(ep.damage);
            particleSystem.createExplosion(player.x, player.y, '#ff0055', 28, 7);
            if (window.audio) audio.playRailgun();
            this.shake = Math.max(this.shake, 18);
            particleSystem.createFloatingText(player.x, player.y, `⚡ SNIPER CRIT! -${ep.damage}`, '#ff0055', 22);
          }
          // Bullet keeps traveling across the map (does not die on first hit)
        } else {
          ep.dead = true;
          player.takeDamage(ep.damage);
        }
      }
    }

    // 3. Enemy Contact vs Player
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.isEmerging || enemy.meleeOnly) continue;
      const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (dist < enemy.radius + effectivePlayerRadius) {
        player.takeDamage(enemy.damage);
        if (enemy.type === 'kamikaze') {
          enemy.dead = true;
          particleSystem.createExplosion(enemy.x, enemy.y, '#ff3366', 32, 7);
          if (window.audio) audio.playExplosion(1.3);
        }
      }
    }

    // 4. Boss Shockwaves vs Player
    for (const sw of particleSystem.shockwaves) {
      if (sw.dead || sw.hasHitPlayer) continue;
      const distToCenter = Math.hypot(player.x - sw.x, player.y - sw.y);
      if (Math.abs(distToCenter - sw.radius) < 14) {
        if (!player.isInvincible && player.buffs.shield <= performance.now()) {
          sw.hasHitPlayer = true;
          player.takeDamage(sw.damage);
          particleSystem.createFloatingText(player.x, player.y, '⚡ SHOCKWAVE HIT!', '#ff0055', 18);
        }
      }
    }

    // 4b. Volcanic Magma Lava Burn Hazard (Standing on boiling lava pools, calderas or lava rivers damages player)
    if (this.mapThemeId === 'volcanic_foundry' && typeof isPointOnVolcanicLava === 'function') {
      const nowLava = performance.now();
      const lavaHit = isPointOnVolcanicLava(player.x, player.y, this.arenaWidth, this.arenaHeight, 0.1, player.jumpY || 0);
      if (lavaHit && nowLava - (this._lastLavaBurnTime || 0) >= 450) {
        this._lastLavaBurnTime = nowLava;
        player.takeDamage(lavaHit.damage);
        if (typeof particleSystem !== 'undefined') {
          particleSystem.createSparks(player.x, player.y, '#ff5500', 10);
          particleSystem.createFloatingText(player.x, player.y - 24, `🔥 -${lavaHit.damage}`, '#ff6600', 16);
        }
      }
      if (this.gameMode === 'pvp_duel' && this.player2 && !this.player2.dead) {
        const lavaHit2 = isPointOnVolcanicLava(this.player2.x, this.player2.y, this.arenaWidth, this.arenaHeight, 0.1, this.player2.jumpY || 0);
        if (lavaHit2 && nowLava - (this._lastLavaBurnTimeP2 || 0) >= 450) {
          this._lastLavaBurnTimeP2 = nowLava;
          this.player2.takeDamage(lavaHit2.damage);
          if (typeof particleSystem !== 'undefined') {
            particleSystem.createSparks(this.player2.x, this.player2.y, '#ff5500', 10);
            particleSystem.createFloatingText(this.player2.x, this.player2.y - 24, `🔥 -${lavaHit2.damage}`, '#ff6600', 16);
          }
        }
      }
    }

    // 5. Player vs Pickups (with Magnetic Loot Pull within 185px)
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      const dx = player.x - p.x;
      const dy = player.y - p.y;
      let dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < 185) {
        const pullSpeed = 2.8 + (1 - dist / 185) * 6.5;
        p.x += (dx / dist) * pullSpeed;
        p.y += (dy / dist) * pullSpeed;
        dist = Math.hypot(player.x - p.x, player.y - p.y);
      }
      if (dist < p.radius + player.radius + 4) {
        if (window.audio) audio.playPickup();
        if (p.type === 'health') player.heal(30);
        else if (p.type === 'shield') player.rechargeShield(35);
        else if (p.type === 'damage') {
          player.buffs.damage = performance.now() + 7000;
          particleSystem.createFloatingText(player.x, player.y, 'QUAD DAMAGE! x4', '#ff3366', 18);
        }
        else if (p.type === 'nuke') this.triggerNuke();
        else if (p.type === 'scrap') {
          const scrapAmt = Math.floor(Math.random() * 3 + 2);
          player.scrap += scrapAmt;
          if (typeof saveManager !== 'undefined') {
            saveManager.addScrap(scrapAmt);
          }
          particleSystem.createFloatingText(player.x, player.y, `+${scrapAmt} SCRAP`, '#ffe600', 14);
        }

        this.pickups.splice(i, 1);
        if (window.ui) {
          window.ui.updateStats();
          window.ui.updateBuffsHUD();
        }
      }
    }
  }

  applyPvPPickup(targetPlayer, pk) {
    if (pk.type === 'health') {
      targetPlayer.heal(35);
      particleSystem.createFloatingText(targetPlayer.x, targetPlayer.y - 25, '+35 HP ❤️', '#00ff88', 16);
    } else if (pk.type === 'shield') {
      targetPlayer.rechargeShield(30);
      particleSystem.createFloatingText(targetPlayer.x, targetPlayer.y - 25, '+30 SHIELD 🛡️', '#00f0ff', 16);
    } else if (pk.type === 'damage') {
      targetPlayer.buffs.damage = performance.now() + 6000;
      particleSystem.createFloatingText(targetPlayer.x, targetPlayer.y - 25, '⚡ QUAD DAMAGE! (6s)', '#ff3366', 18);
    }
    if (window.audio) audio.playPickup();
  }

  handlePvPCollisions() {
    if (this.pvpRoundPending) return;

    // 1. P1 Projectiles vs P2
    if (this.player2 && !this.player2.dead) {
      for (const proj of this.playerProjectiles) {
        if (proj.dead) continue;
        const d = Math.hypot(proj.x - this.player2.x, proj.y - this.player2.y);
        if (d < proj.radius + this.player2.radius) {
          proj.dead = true;
          let dmg = proj.damage;
          if (this.player.buffs.damage > performance.now()) dmg *= 2.5;

          this.player2.takeDamage(dmg);
          particleSystem.createDamageNumber(this.player2.x, this.player2.y, Math.round(dmg), true);
          particleSystem.createExplosion(proj.x, proj.y, '#00f0ff', 20, 5);
          if (window.audio) audio.playRobotHit();

          if (this.player2.dead) {
            this.handlePvPRoundEnd(1);
            break;
          }
        }
      }
    }

    // 2. P2 Projectiles vs P1
    if (this.player && !this.player.dead) {
      for (const proj of this.player2Projectiles) {
        if (proj.dead) continue;
        const d = Math.hypot(proj.x - this.player.x, proj.y - this.player.y);
        if (d < proj.radius + this.player.radius) {
          proj.dead = true;
          let dmg = proj.damage;
          if (this.player2.buffs.damage > performance.now()) dmg *= 2.5;

          this.player.takeDamage(dmg);
          particleSystem.createDamageNumber(this.player.x, this.player.y, Math.round(dmg), true);
          particleSystem.createExplosion(proj.x, proj.y, '#ff3366', 20, 5);
          if (window.audio) audio.playRobotHit();

          if (this.player.dead) {
            this.handlePvPRoundEnd(2);
            break;
          }
        }
      }
    }
  }

  handlePvPRoundEnd(winnerPlayerNum) {
    if (this.pvpRoundPending) return;
    this.pvpRoundPending = true;

    if (winnerPlayerNum === 1) {
      this.pvpScore.p1++;
      particleSystem.createExplosion(this.player2.x, this.player2.y, '#ff0055', 60, 9);
      particleSystem.createFloatingText(this.canvas.width / 2, this.canvas.height / 2 - 40, '🏆 فاز اللاعب 1 بالجولة! (P1 ROUND WIN)', '#00f0ff', 26);
    } else {
      this.pvpScore.p2++;
      particleSystem.createExplosion(this.player.x, this.player.y, '#00f0ff', 60, 9);
      particleSystem.createFloatingText(this.canvas.width / 2, this.canvas.height / 2 - 40, '🏆 فاز اللاعب 2 بالجولة! (P2 ROUND WIN)', '#ff3366', 26);
    }

    if (window.audio) audio.playUpgrade();
    particleSystem.triggerScreenShake(14, 380);

    // Check Match Winner (First to 5)
    if (this.pvpScore.p1 >= this.pvpTargetScore || this.pvpScore.p2 >= this.pvpTargetScore) {
      setTimeout(() => {
        this.state = 'VICTORY';
        const p1Won = this.pvpScore.p1 >= this.pvpTargetScore;
        const vicTitle = p1Won ? 'اللاعب 1 بطل المعركة! 🏆' : 'اللاعب 2 بطل المعركة! 🏆';
        const vicSub = p1Won ? `فاز اللاعب 1 بنتيجة ${this.pvpScore.p1} - ${this.pvpScore.p2}` : `فاز اللاعب 2 بنتيجة ${this.pvpScore.p2} - ${this.pvpScore.p1}`;
        if (window.ui) {
          window.ui.onPvPMatchVictory(vicTitle, vicSub);
        }
      }, 1600);
    } else {
      // Next Round
      setTimeout(() => {
        if (this.state === 'PLAYING') {
          this.respawnPvPPlayers();
        }
      }, 2400);
    }
  }

  // ================= ONLINE NETWORK EVENT HANDLERS =================
  handleRemoteBulletFired(msg) {
    if (!msg) return;
    const wep = msg.weapon || { color: '#ff0055', glow: 'rgba(255, 0, 85, 0.9)', damage: msg.damage || 20, type: 'bullet' };
    const p = new Projectile(
      msg.x,
      msg.y,
      msg.vx,
      msg.vy,
      wep,
      false, // isPlayerBullet = false (it's enemy projectile towards local player)
      msg.damage || 20
    );
    this.enemyProjectiles.push(p);
  }

  handleRemoteDamageEvent(msg) {
    if (!msg) return;
    if (msg.targetId === (window.networkManager && window.networkManager.playerId)) {
      this.player.takeDamage(msg.damage, 0);
      particleSystem.createDamageNumber(this.player.x, this.player.y, msg.damage, msg.isCrit);
    }
  }

  handleRemoteKillConfirmed(msg) {
    if (!msg) return;
    if (msg.killerId === (window.networkManager && window.networkManager.playerId)) {
      particleSystem.createFloatingText(this.player.x, this.player.y - 45, '🎯 ENEMY ELIMINATED! +100 🏆', '#00ff88', 20);
      if (window.audio) audio.playVictory();
    }
  }

  handleOnlineMatchFinished(msg) {
    if (!msg) return;
    const isWinner = msg.winnerId === (window.networkManager && window.networkManager.playerId);
    if (isWinner) {
      this.state = 'VICTORY';
      if (window.ui && typeof window.ui.showVictory === 'function') {
        window.ui.showVictory();
      }
    } else {
      this.state = 'GAMEOVER';
      if (window.ui && typeof window.ui.showGameOver === 'function') {
        window.ui.showGameOver();
      }
    }
  }

  handleOpponentDisconnectWin() {
    this.state = 'VICTORY';
    if (window.ui && typeof window.ui.showVictory === 'function') {
      window.ui.showVictory();
    }
  }

  applySmartAimAssist() {
    if (typeof saveManager === 'undefined' || !saveManager.data.gameplaySettings || !saveManager.data.gameplaySettings.autoAim) return;
    const isFiring = !!(this.isShooting || this.isMouseDown || this.isSpaceDown || this.shootTouchActive);
    if (!isFiring) return;
    if (this.enemies.length === 0) return;

    // Only gently assist when actively firing, without fighting manual mouse aim in 2D or 1P/3P
    if (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') return;

    let nearest = null;
    let minDist = 420;

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const d = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
      if (d < minDist) {
        minDist = d;
        nearest = enemy;
      }
    }

    if (nearest) {
      const targetAngle = Math.atan2(nearest.y - this.player.y, nearest.x - this.player.x);
      // Smoothly blend aim angle towards nearest enemy only if within a reasonable 45-degree cone
      let diff = targetAngle - this.player.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      if (Math.abs(diff) <= 0.8) {
        this.player.angle += diff * 0.18;
      }
    }
  }

  loop(currentTime) {
    try {

    const rawDelta = Math.min(64, Math.max(0, currentTime - (this.lastFrameTime || currentTime)));
    this.lastFrameTime = currentTime;

    // Crunchy Anime Hitstop Impact Freeze (Freezes frames momentarily on heavy crits)
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDelta;
      this.render();
      requestAnimationFrame((t) => this.loop(t));
      return;
    }

    // Apply Game Speed modifier (0.8x, 1.0x, 1.25x, 1.5x)
    const gameSpeed = (typeof saveManager !== 'undefined' && saveManager.data.gameplaySettings && saveManager.data.gameplaySettings.gameSpeed)
      ? saveManager.data.gameplaySettings.gameSpeed
      : 1.0;
    const deltaTime = rawDelta * gameSpeed;

    if (this.state === 'PLAYING') {

      // Mutator: Weapon Roulette (Random gun switch every 15s)
      if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.weaponRoulette) {
        this.weaponRouletteTimer += deltaTime;
        if (this.weaponRouletteTimer >= 15000) {
          this.weaponRouletteTimer = 0;
          const unlocked = this.weaponManager.unlockedWeapons;
          if (unlocked.length > 1) {
            const nextIdx = Math.floor(Math.random() * unlocked.length);
            this.weaponManager.selectWeapon(nextIdx);
            particleSystem.createFloatingText(this.player.x, this.player.y - 45, '🎲 WEAPON ROULETTE!', '#a855f7', 18);
            if (window.audio) audio.playClick();
          }
        }
      }

      // ================= ONLINE MULTIPLAYER (1V1 DUEL & FFA ARENA) =================
      if (this.gameMode === 'online_1v1' || this.gameMode === 'online_ffa') {
        // Sync local player state to server or run offline bot simulation
        if (window.networkManager) {
          if (window.networkManager.isOfflineSimulation) {
            window.networkManager.updateOfflineSimulation(deltaTime);
          } else {
            window.networkManager.sendState(this.player);
          }
        }

        // Local shooting (Support mouse click, isShooting flag, spacebar, and touch joystick)
        const isShooting = !!(this.isShooting || this.isMouseDown || this.isSpaceDown || this.shootTouchActive);
        if (isShooting && !this.player.dead && this.weaponManager.canFire()) {
          const wep = this.weaponManager.getCurrentWeapon();
          const muzzlePos = this.player.getGunMuzzlePosition(wep ? wep.id : null);
          const originX = muzzlePos.x;
          const originY = muzzlePos.y;
          const targetAngle = this.player.angle;
          const vx = Math.cos(targetAngle) * (wep.speed || 14);
          const vy = Math.sin(targetAngle) * (wep.speed || 14);

          const firePitch = (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') ? (this.engine3d.pitch || 0) : 0;
          const fireOriginZ = (this.is3DMode && this.player) ? (3.8 + (this.player.jumpHeight || 0)) : 2.6;

          if (this.weaponManager.fire(originX, originY, targetAngle, this.playerProjectiles, this.player, firePitch, fireOriginZ)) {
            if (window.networkManager) {
              window.networkManager.sendFire(originX, originY, vx, vy, wep, wep.damage);
            }
          }
        }

        // Update local player with active aimPos so angle and aim arrow move smoothly with cursor
        if (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') {
          if (window.ui && typeof window.ui.updateMovementInput === 'function') {
            window.ui.updateMovementInput();
          }
        }
        this.player.update(this.moveInput, this.aimPos, deltaTime, this);
        this.resolveTerrainCollision(this.player);

        // Update projectiles
        const remoteList = window.networkManager ? Array.from(window.networkManager.remotePlayers.values()) : [];
        this.playerProjectiles.forEach(p => p.update(remoteList));
        this.enemyProjectiles.forEach(p => p.update([this.player]));

        // Check local bullet hits against remote players
        for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
          const proj = this.playerProjectiles[i];
          if (proj.dead) continue;

          for (const rp of remoteList) {
            if (rp.hp <= 0) continue;
            const dist = Math.hypot(proj.x - rp.x, proj.y - rp.y);
            if (dist < (proj.radius || 5) + 18) {
              proj.dead = true;
              const isCrit = Math.random() < 0.25;
              const hitDmg = Math.round(proj.damage * (isCrit ? 1.5 : 1.0));
              rp.hp = Math.max(0, rp.hp - hitDmg);
              particleSystem.createDamageNumber(rp.x, rp.y, hitDmg, isCrit);
              particleSystem.createSparks(rp.x, rp.y, '#ff0055', 6);

              if (window.networkManager) {
                window.networkManager.sendHit(rp.id, hitDmg, isCrit);
                if (rp.hp <= 0) {
                  window.networkManager.sendKill(rp.id);
                }
              }
              break;
            }
          }
        }

        // Check incoming remote bullets against local player
        for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
          const proj = this.enemyProjectiles[i];
          if (proj.dead) continue;
          const dist = Math.hypot(proj.x - this.player.x, proj.y - this.player.y);
          if (dist < (proj.radius || 5) + this.player.radius && !this.player.dead) {
            proj.dead = true;
            this.player.takeDamage(proj.damage, Math.atan2(proj.vy, proj.vx));
            particleSystem.createDamageNumber(this.player.x, this.player.y, proj.damage, false);
            if (this.player.dead && window.networkManager) {
              window.networkManager.sendKill(window.networkManager.playerId);
            }
          }
        }

        this.playerProjectiles = this.playerProjectiles.filter(p => !p.dead);
        this.enemyProjectiles = this.enemyProjectiles.filter(p => !p.dead);

        // Auto-respawn in online mode after 2.5s
        if (this.player.dead) {
          if (!this.onlineRespawnTimer) {
            this.onlineRespawnTimer = setTimeout(() => {
              if (this.state === 'PLAYING' && (this.gameMode === 'online_ffa' || this.gameMode === 'online_1v1')) {
                this.player.dead = false;
                this.player.hp = 250;
                this.player.shield = 100;
                this.player.x = 200 + Math.random() * Math.max(400, this.arenaWidth - 400);
                this.player.y = 150 + Math.random() * Math.max(300, this.arenaHeight - 300);
                particleSystem.createExplosion(this.player.x, this.player.y, '#00ff88', 40, 6);
                if (window.ui) window.ui.showToast('⚡ تم إعادة إحيائك في ساحة المعركة الأونلاين!', '#00ff88');
              }
              this.onlineRespawnTimer = null;
            }, 2500);
          }
        }
      }

      // ================= 2-PLAYER LOCAL PVP DUEL MODE =================
      else if (this.gameMode === 'pvp_duel') {
        // 1. Shooting (P1 supports mouse click, isShooting, V, Space; P2 supports KeyL, Numpad0, Enter)
        const isP1Shooting = !!(this.p1Shooting || this.isShooting || this.isMouseDown || this.isSpaceDown || this.shootTouchActive);
        const firePitch = (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') ? (this.engine3d.pitch || 0) : 0;
        const p1OriginZ = (this.is3DMode && this.player) ? (3.8 + (this.player.jumpHeight || 0)) : 2.6;
        if (isP1Shooting && !this.player.dead && this.weaponManager.canFire()) {
          const curWep1 = this.weaponManager.getCurrentWeapon();
          const muzzle1 = this.player.getGunMuzzlePosition(curWep1 ? curWep1.id : null);
          this.weaponManager.fire(muzzle1.x, muzzle1.y, this.player.angle, this.playerProjectiles, this.player, firePitch, p1OriginZ);
        }
        if (this.p2Shooting && this.player2 && !this.player2.dead && this.player2WeaponManager.canFire()) {
          const p2OriginZ = (this.is3DMode && this.player2) ? (3.8 + (this.player2.jumpHeight || 0)) : 2.6;
          const curWep2 = this.player2WeaponManager.getCurrentWeapon();
          const muzzle2 = this.player2.getGunMuzzlePosition(curWep2 ? curWep2.id : null);
          this.player2WeaponManager.fire(muzzle2.x, muzzle2.y, this.player2.angle, this.player2Projectiles, this.player2, 0, p2OriginZ);
        }

        // 2. Aim & Movement Updates (P1 follows mouse cursor aimPos; P2 aims towards P1)
        const p1Aim = this.aimPos || (this.player2 ? { x: this.player2.x, y: this.player2.y } : { x: this.player.x + 100, y: this.player.y });
        this.player.update(this.p1MoveInput, p1Aim, deltaTime, this);
        this.resolveTerrainCollision(this.player);
        if (this.player2) {
          const p2Aim = (this.player ? { x: this.player.x, y: this.player.y } : { x: this.player2.x - 100, y: this.player2.y });
          this.player2.update(this.p2MoveInput, p2Aim, deltaTime, this);
          this.resolveTerrainCollision(this.player2);
        }

        // 3. Projectile updates
        this.playerProjectiles.forEach(p => p.update(this.player2 ? [this.player2] : []));
        this.player2Projectiles.forEach(p => p.update([this.player]));
        this.playerProjectiles = this.playerProjectiles.filter(p => !p.dead);
        this.player2Projectiles = this.player2Projectiles.filter(p => !p.dead);

        // 4. Pickups
        this.pvpPowerupTimer += deltaTime;
        if (this.pvpPowerupTimer >= 7000 && this.pickups.length < 3) {
          this.pvpPowerupTimer = 0;
          const types = ['health', 'shield', 'damage'];
          const pType = types[Math.floor(Math.random() * types.length)];
          const px = 250 + Math.random() * (this.canvas.width - 500);
          const py = 120 + Math.random() * (this.canvas.height - 240);
          this.pickups.push(new Pickup(px, py, pType));
        }

        this.pickups.forEach(p => p.update());
        this.pickups = this.pickups.filter(p => p.life > 0);

        // Check pickup collisions for both P1 and P2
        for (let i = this.pickups.length - 1; i >= 0; i--) {
          const pk = this.pickups[i];
          const d1 = Math.hypot(pk.x - this.player.x, pk.y - this.player.y);
          if (d1 < pk.radius + this.player.radius) {
            this.applyPvPPickup(this.player, pk);
            this.pickups.splice(i, 1);
            continue;
          }
          if (this.player2) {
            const d2 = Math.hypot(pk.x - this.player2.x, pk.y - this.player2.y);
            if (d2 < pk.radius + this.player2.radius) {
              this.applyPvPPickup(this.player2, pk);
              this.pickups.splice(i, 1);
            }
          }
        }

        // 5. PvP Projectile Collisions
        this.handlePvPCollisions();

        // 6. Update HUD
        if (window.ui) {
          window.ui.updatePvPHUD(this.pvpScore.p1, this.pvpScore.p2, this.player, this.player2);
        }
      } else {
        // ================= SOLO CAMPAIGN / SURVIVAL / BOSS RUSH / SANDBOX =================
        // 1. Sci-Fi Towers Production Engine (15 برج ينتج روبوت كل 10 ثواني بحسب حصة الموجة)
        this.updateTowerSpawners(deltaTime, gameSpeed, currentTime);

        // 2. Dedicated Cyber Sniper Bot Spawner (كل 30 ثانية مع حد أقصى روبوت واحد فقط)
        this.updateSniperRespawn(deltaTime, gameSpeed, currentTime);

        // Mutator: Weapon Roulette (Random gun switch every 15s)
        if (typeof saveManager !== 'undefined' && saveManager.data.mutators && saveManager.data.mutators.weaponRoulette) {
          this.weaponRouletteTimer += deltaTime;
          if (this.weaponRouletteTimer >= 15000) {
            this.weaponRouletteTimer = 0;
            const unlocked = this.weaponManager.unlockedWeapons;
            if (unlocked.length > 1) {
              const nextIdx = Math.floor(Math.random() * unlocked.length);
              this.weaponManager.selectWeapon(nextIdx);
              particleSystem.createFloatingText(this.player.x, this.player.y - 45, '🎲 WEAPON ROULETTE!', '#a855f7', 18);
              if (window.audio) audio.playClick();
            }
          }
        }

        // Auto-Aim Assist
        this.applySmartAimAssist();

        // Auto-Fire Setting
        if (typeof saveManager !== 'undefined' && saveManager.data.gameplaySettings && saveManager.data.gameplaySettings.autoFire) {
          if (this.enemies.length > 0) {
            this.isShooting = true;
          }
        }

        // 2. Shooting with recoil passed to player - bullets emerge directly from weapon barrel
        if (this.isShooting) {
          const curWep = this.weaponManager.getCurrentWeapon();
          const firePitch = (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') ? (this.engine3d.pitch || 0) : 0;
          const fireOriginZ = (this.is3DMode && this.player) ? (3.8 + (this.player.jumpHeight || 0)) : 2.6;
          const muzzlePos = this.player.getGunMuzzlePosition(curWep ? curWep.id : null);
          this.weaponManager.fire(muzzlePos.x, muzzlePos.y, this.player.angle, this.playerProjectiles, this.player, firePitch, fireOriginZ);
        }

        // 3. Player Update
        if (this.is3DMode && this.engine3d && this.engine3d.perspectiveMode !== 'normal') {
          if (window.ui && typeof window.ui.updateMovementInput === 'function') {
            window.ui.updateMovementInput();
          }
        }
        this.player.update(this.moveInput, this.aimPos, deltaTime, this);
        this.resolveTerrainCollision(this.player);

        // 4. Update Projectiles (with Bullet-Time Focus slowdown when scoped)
        let isEnemySlowed = false;
        if (this.isScoped) {
          const equippedScopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
          const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(equippedScopeId) : null;
          if (scopeCfg && scopeCfg.bulletTimeSlow > 0) {
            if (typeof this._bulletTimeCounter === 'undefined') this._bulletTimeCounter = 0;
            this._bulletTimeCounter += scopeCfg.bulletTimeSlow;
            if (this._bulletTimeCounter >= 1.0) {
              this._bulletTimeCounter -= 1.0;
              isEnemySlowed = true;
            }
          }
        }

        this.playerProjectiles.forEach(p => p.update(this.enemies));
        if (!isEnemySlowed) {
          this.enemyProjectiles.forEach(ep => ep.update());
        }
        this.playerProjectiles = this.playerProjectiles.filter(p => !p.dead);
        this.enemyProjectiles = this.enemyProjectiles.filter(ep => !ep.dead);

        // 5. Update Enemies (Subject to Bullet-Time Focus slowdown)
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          const e = this.enemies[i];
          if (!isEnemySlowed) {
            e.update(this.player, this.enemyProjectiles, this.enemies, this.arenaWidth, this.arenaHeight);
            this.resolveTerrainCollision(e);
          }
          if (e.dead) this.enemies.splice(i, 1);
        }

        // 6. Update Pickups
        this.pickups.forEach(p => p.update());
        this.pickups = this.pickups.filter(p => p.life > 0);

        // 7. Check Boss Health HUD
        if (this.activeBoss && !this.activeBoss.dead && window.ui) {
          window.ui.updateBossHp(this.activeBoss.hp, this.activeBoss.maxHp, this.activeBoss.isEnraged);
        }

        // 8. Collisions & Progression
        this.handleCollisions();
        this.checkWaveProgression();

        // 9. Time Attack Countdown Handling
        if (this.gameMode === 'time_attack') {
          this.timeAttackRemaining -= (deltaTime / 1000);
          if (this.timeAttackRemaining <= 0) {
            this.timeAttackRemaining = 0;
            this.state = 'VICTORY';
            if (typeof saveManager !== 'undefined') {
              saveManager.recordTimeAttackEnd(this.player.score, this.timeAttackKills);
            }
            if (window.audio) audio.playUpgrade();
            if (window.ui) window.ui.onTimeAttackComplete();
          }
          if (window.ui) window.ui.updateTimeAttackTimer(this.timeAttackRemaining);
        }

        // 10. Game Over check
        if (this.player.dead) {
          this.state = 'GAMEOVER';
          if (typeof saveManager !== 'undefined') {
            if (this.gameMode === 'endless') {
              saveManager.recordEndlessEnd(this.player.score, this.currentWave, this.robotsDestroyedTotal);
            } else {
              saveManager.recordGameEnd(this.player.score, this.currentWave, this.robotsDestroyedTotal);
            }
          }
          if (window.audio) audio.playGameOver();
          if (window.ui) {
            if (typeof window.ui.releaseMousePointer === 'function') window.ui.releaseMousePointer();
            window.ui.onGameOver();
          } else {
            try {
              if (document.exitPointerLock) document.exitPointerLock();
              else if (document.webkitExitPointerLock) document.webkitExitPointerLock();
              else if (document.mozExitPointerLock) document.mozExitPointerLock();
            } catch (e) {}
          }
        }
      }

      // Track time
      this.gameTimeSeconds = Math.floor((Date.now() - this.gameStartTime) / 1000);
    } else if (this.state === 'TUTORIAL' && this.tutorialActive) {
      this.updateInteractiveTutorial(deltaTime);
    }

    // Particle & VFX updates
    if (this.state === 'PLAYING' || this.state === 'TUTORIAL' || !this.isMobileDevice) {
      particleSystem.update(deltaTime);
    }

    // Render Canvas (Throttle background redraws when menu/shop is open on mobile to prevent UI freezes)
    if (this.state === 'PLAYING' || !this.isMobileDevice || (currentTime - (this._lastIdleDrawTime || 0) >= 200)) {
      this._lastIdleDrawTime = currentTime;
      this.draw();
    }


    } catch (err) {
      console.error('[CYBER VANGUARD] Game loop caught error:', err);
    } finally {
      requestAnimationFrame(this.loop);
    }
  }

  drawPuzzlePiece(ctx, x, y, size, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = Math.max(0.04, Math.min(0.75, alpha));
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.2;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.06)';

    const s = size * 0.5;
    const tab = s * 0.38;

    ctx.beginPath();
    // Top side with tab
    ctx.moveTo(-s, -s);
    ctx.lineTo(-tab, -s);
    ctx.arc(0, -s - tab * 0.5, tab * 0.6, Math.PI * 0.8, Math.PI * 0.2, false);
    ctx.lineTo(s, -s);

    // Right side with socket
    ctx.lineTo(s, -tab);
    ctx.arc(s - tab * 0.5, 0, tab * 0.6, -Math.PI * 0.3, Math.PI * 0.3, false);
    ctx.lineTo(s, s);

    // Bottom side with tab
    ctx.lineTo(tab, s);
    ctx.arc(0, s + tab * 0.5, tab * 0.6, Math.PI * 0.2, Math.PI * 0.8, false);
    ctx.lineTo(-s, s);

    // Left side with socket
    ctx.lineTo(-s, tab);
    ctx.arc(-s + tab * 0.5, 0, tab * 0.6, Math.PI * 0.3, -Math.PI * 0.3, false);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    // Central luminous point
    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.restore();
  }

  updateAndDrawPuzzleFloor(ctx, w, h) {
    for (const p of this.puzzleFloorParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.rotSpeed;
      p.pulsePhase += p.pulseSpeed;

      // Wrap around bounds smoothly
      if (p.x < -40) p.x = w + 40;
      if (p.x > w + 40) p.x = -40;
      if (p.y < -40) p.y = h + 40;
      if (p.y > h + 40) p.y = -40;

      const alpha = p.baseAlpha + Math.sin(p.pulsePhase) * 0.12;
      this.drawPuzzlePiece(ctx, p.x, p.y, p.size, p.angle, alpha);
    }
  }

  set3DMode(enabled) {
    this.is3DMode = !!enabled;
    if (this.is3DMode) {
      if (this.player) {
        this.player.isOverdrive = false;
        this.player.overdriveTimer = 0;
        this.player.egoMeter = 0;
      }
      if (window.ui) {
        window.ui.triggerEgoScreenFlash(false);
        window.ui.updateEgoHUD(0, false);
      }
    } else {
      if (this.player) {
        this.player.targetAngle = undefined;
      }
      if (this.player2) {
        this.player2.targetAngle = undefined;
      }
      if (window.ui) {
        window.ui.mouseManuallyUnlocked = false;
        if (typeof window.ui.releaseMousePointer === 'function') {
          window.ui.releaseMousePointer();
        }
      }
    }
    if (this.engine3d) {
      this.engine3d.set3DMode(this.is3DMode);
      if (this.is3DMode && this.engine3d.perspectiveMode === 'normal') {
        this.engine3d.setPerspective('third_person');
        if (window.ui && typeof window.ui.updatePerspectiveButtonsState === 'function') {
          window.ui.updatePerspectiveButtonsState('third_person');
        }
      } else if (!this.is3DMode && window.ui && typeof window.ui.updatePerspectiveButtonsState === 'function') {
        window.ui.updatePerspectiveButtonsState('normal');
      }
    }
    if (typeof saveManager !== 'undefined' && saveManager.data) {
      saveManager.data.is3DMode = this.is3DMode;
      saveManager.save();
    }
    if (window.ui && typeof window.ui.updateModeButtonsState === 'function') {
      window.ui.updateModeButtonsState(this.is3DMode);
    }
    if (window.audio) audio.playClick();
    return this.is3DMode;
  }

  setPerspective(mode) {
    if (!this.is3DMode) {
      this.set3DMode(true);
    }
    if (!this.engine3d) {
      try {
        this.engine3d = new Game3DEngine('arena-canvas-wrapper', this.canvasId || 'game-canvas');
        if (this.engine3d) {
          this.engine3d.gameEngine = this;
          this.engine3d.set3DMode(true);
          this.engine3d.applyMapConfig(this.mapThemeId, this.mapSizeId);
        }
      } catch (err) {
        console.warn('Game3DEngine init error:', err);
      }
    }
    if (!this.engine3d) return false;

    const newMode = this.engine3d.setPerspective(mode);
    if (window.ui && typeof window.ui.updatePerspectiveButtonsState === 'function') {
      window.ui.updatePerspectiveButtonsState(newMode);
    }
    if (window.audio) audio.playClick();

    // Floating feedback notification
    const isAr = (window.ui && window.ui.lang === 'ar');
    let toastText = '';
    let toastColor = '#00f0ff';
    if (newMode === 'first_person') {
      toastText = isAr ? '👁️ تم تفعيل منظور الشخص الأول (1P)' : '👁️ First-Person Perspective (1P)';
      toastColor = '#00f0ff';
    } else if (newMode === 'third_person') {
      toastText = isAr ? '👤 تم تفعيل منظور الشخص الثالث (3P)' : '👤 Third-Person Perspective (3P)';
      toastColor = '#ffe600';
    } else {
      toastText = isAr ? '🎥 تم الرجوع لمنظور الـ 3D الطبيعي' : '🎥 Returned to Normal 3D Mode';
      toastColor = '#00ff88';
    }
    if (typeof particleSystem !== 'undefined') {
      particleSystem.createFloatingText(this.canvas.width / 2, 90, toastText, toastColor, 20);
    }

    return newMode;
  }

  toggle3D() {
    return this.set3DMode(!this.is3DMode);
  }

  drawFPSCrosshair(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const isShooting = !!(this.isShooting || this.isMouseDown || this.shootTouchActive);

    // Smooth crosshair expansion lerping reflecting unscoped bloom vs scoped precision
    if (typeof this._fpsGapLerp === 'undefined') this._fpsGapLerp = 9;
    const isScoped = !!this.isScoped;
    const bloomBonus = (this.weaponManager && this.weaponManager.recoilBloom) ? (this.weaponManager.recoilBloom * 90) : 0;
    const recoilKick = (this.player && this.player.recoilOffset) ? (this.player.recoilOffset * 1.5) : 0;
    const targetGap = isScoped ? (isShooting ? 8 : 5) : (isShooting ? (16 + bloomBonus + recoilKick) : 9);
    this._fpsGapLerp += (targetGap - this._fpsGapLerp) * 0.24;
    const gap = this._fpsGapLerp;
    const len = 12;

    ctx.save();
    ctx.strokeStyle = isShooting ? '#ff0055' : '#00f0ff';
    ctx.fillStyle = isShooting ? '#ff0055' : '#00f0ff';
    ctx.lineWidth = 2;
    ctx.shadowColor = isShooting ? '#ff0055' : '#00f0ff';
    ctx.shadowBlur = 8;

    // Center point
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();

    // Crosshair brackets
    ctx.beginPath();
    ctx.moveTo(cx, cy - gap);
    ctx.lineTo(cx, cy - gap - len);
    ctx.moveTo(cx, cy + gap);
    ctx.lineTo(cx, cy + gap + len);
    ctx.moveTo(cx - gap, cy);
    ctx.lineTo(cx - gap - len, cy);
    ctx.moveTo(cx + gap, cy);
    ctx.lineTo(cx + gap + len, cy);
    ctx.stroke();

    // Subtle Outer Range Ring
    ctx.beginPath();
    ctx.arc(cx, cy, isShooting ? 28 : 22, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  drawFPSRearThreatWarnings(ctx, w, h) {
    if (!this.player || this.player.dead || !this.enemies || this.enemies.length === 0) return;

    const px = this.player.x;
    const py = this.player.y;
    const pAngle = this.player.angle;
    const maxDetectDist = 520;

    let targetBottom = 0;
    let targetLeft = 0;
    let targetRight = 0;

    // Scan all active enemies and assess threat from rear and flanks
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.dead) continue;

      const dx = e.x - px;
      const dy = e.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDetectDist || dist < 1) continue;

      // Closer enemies yield stronger yellow warning intensity
      const proximity = 1 - (dist / maxDetectDist);
      const intensity = Math.pow(proximity, 1.15) * (e.isBoss ? 1.35 : 1.0);

      const enemyAngle = Math.atan2(dy, dx);
      let rel = enemyAngle - pAngle;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;

      const absRel = Math.abs(rel);
      // Warning triggers if enemy is outside direct frontal FOV (|rel| > ~55 deg)
      if (absRel > Math.PI * 0.3) {
        // Behind factor (from 90 deg up to 180 deg) -> Bottom of screen
        if (absRel >= Math.PI * 0.48) {
          const rearFactor = (absRel - Math.PI * 0.48) / (Math.PI * 0.52);
          targetBottom = Math.max(targetBottom, intensity * rearFactor);
        }

        // Left flank / Left rear (rel < 0) -> Left edge of screen (only when not directly behind)
        if (rel < -0.05 && absRel < Math.PI * 0.88) {
          const leftFactor = Math.sin(absRel);
          targetLeft = Math.max(targetLeft, intensity * leftFactor);
        }

        // Right flank / Right rear (rel > 0) -> Right edge of screen (only when not directly behind)
        if (rel > 0.05 && absRel < Math.PI * 0.88) {
          const rightFactor = Math.sin(absRel);
          targetRight = Math.max(targetRight, intensity * rightFactor);
        }
      }
    }

    // Smooth lerping to eliminate harsh blinking
    if (typeof this._threatBottom === 'undefined') this._threatBottom = 0;
    if (typeof this._threatLeft === 'undefined') this._threatLeft = 0;
    if (typeof this._threatRight === 'undefined') this._threatRight = 0;

    this._threatBottom += (targetBottom - this._threatBottom) * 0.28;
    this._threatLeft += (targetLeft - this._threatLeft) * 0.28;
    this._threatRight += (targetRight - this._threatRight) * 0.28;

    // Organic warning pulsation
    const pulse = 0.86 + Math.sin(performance.now() * 0.009) * 0.14;

    ctx.save();

    // 1. Bottom Edge Yellow Gradient Warning (Enemy Directly Behind You)
    if (this._threatBottom > 0.02) {
      const bAlpha = Math.min(0.85, this._threatBottom * pulse);
      const bHeight = Math.min(140, 50 + this._threatBottom * 85);
      const gradB = ctx.createLinearGradient(0, h, 0, h - bHeight);
      gradB.addColorStop(0, `rgba(255, 220, 0, ${bAlpha})`);
      gradB.addColorStop(0.35, `rgba(255, 235, 0, ${bAlpha * 0.65})`);
      gradB.addColorStop(0.7, `rgba(255, 190, 0, ${bAlpha * 0.22})`);
      gradB.addColorStop(1, 'rgba(255, 220, 0, 0)');

      ctx.fillStyle = gradB;
      ctx.fillRect(0, h - bHeight, w, bHeight);

      // Warning Chevron Indicator at bottom center pointing down
      const cx = w / 2;
      ctx.fillStyle = `rgba(255, 230, 0, ${Math.min(1, bAlpha * 1.25)})`;
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 20, h - 18);
      ctx.lineTo(cx + 20, h - 18);
      ctx.lineTo(cx, h - 6);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Left Edge Yellow Gradient Warning (Enemy to Rear-Left / Flank)
    if (this._threatLeft > 0.02) {
      const lAlpha = Math.min(0.85, this._threatLeft * pulse);
      const lWidth = Math.min(130, 45 + this._threatLeft * 80);
      const gradL = ctx.createLinearGradient(0, 0, lWidth, 0);
      gradL.addColorStop(0, `rgba(255, 220, 0, ${lAlpha})`);
      gradL.addColorStop(0.35, `rgba(255, 235, 0, ${lAlpha * 0.65})`);
      gradL.addColorStop(0.7, `rgba(255, 190, 0, ${lAlpha * 0.22})`);
      gradL.addColorStop(1, 'rgba(255, 220, 0, 0)');

      ctx.fillStyle = gradL;
      ctx.fillRect(0, 0, lWidth, h);

      // Chevron indicator on left edge pointing left
      const cy = h / 2;
      ctx.fillStyle = `rgba(255, 230, 0, ${Math.min(1, lAlpha * 1.25)})`;
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(18, cy - 20);
      ctx.lineTo(18, cy + 20);
      ctx.lineTo(6, cy);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Right Edge Yellow Gradient Warning (Enemy to Rear-Right / Flank)
    if (this._threatRight > 0.02) {
      const rAlpha = Math.min(0.85, this._threatRight * pulse);
      const rWidth = Math.min(130, 45 + this._threatRight * 80);
      const gradR = ctx.createLinearGradient(w, 0, w - rWidth, 0);
      gradR.addColorStop(0, `rgba(255, 220, 0, ${rAlpha})`);
      gradR.addColorStop(0.35, `rgba(255, 235, 0, ${rAlpha * 0.65})`);
      gradR.addColorStop(0.7, `rgba(255, 190, 0, ${rAlpha * 0.22})`);
      gradR.addColorStop(1, 'rgba(255, 220, 0, 0)');

      ctx.fillStyle = gradR;
      ctx.fillRect(w - rWidth, 0, rWidth, h);

      // Chevron indicator on right edge pointing right
      const cy = h / 2;
      ctx.fillStyle = `rgba(255, 230, 0, ${Math.min(1, rAlpha * 1.25)})`;
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(w - 18, cy - 20);
      ctx.lineTo(w - 18, cy + 20);
      ctx.lineTo(w - 6, cy);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  setScoped(scoped) {
    const wasScoped = this.isScoped;
    this.isScoped = Boolean(scoped);
    const scopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
    const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(scopeId) : { zoom: 1 };
    this.equippedScopeZoom = scopeCfg.zoom || 1;

    const mobScopeBtn = (typeof document !== 'undefined') ? document.getElementById('mobile-btn-scope') : null;
    if (mobScopeBtn) mobScopeBtn.classList.toggle('active', this.isScoped);

    // Audio SFX on scope toggle
    if (this.isScoped !== wasScoped && window.audio) {
      if (this.isScoped) {
        if (typeof audio.playScopeZoomIn === 'function') audio.playScopeZoomIn(scopeCfg.zoom || 1);
      } else {
        if (typeof audio.playScopeZoomOut === 'function') audio.playScopeZoomOut();
      }
    }
    return this.isScoped;
  }

  get2DEffectiveZoom() {
    const isSae = this.player && this.player.skinId === 'sae_itoshi';
    const saeZoom = isSae ? 0.78 : 1.0;
    const scopeZoomFactor = this.isScoped
      ? Math.max(1.55, Math.min(2.3, (this.equippedScopeZoom || 1) > 1 ? 1.4 + this.equippedScopeZoom * 0.05 : 1.65))
      : (this.cameraZoom || 1.0);
    return saeZoom * scopeZoomFactor;
  }

  toggleScope() {
    return this.setScoped(!this.isScoped);
  }

  drawFPSScopeOptic(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2;

    const scopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
    const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(scopeId) : { zoom: 1, color: '#00f0ff', nameAr: 'منظار 1x' };
    const zoom = scopeCfg.zoom || 1;
    const color = scopeCfg.color || '#00f0ff';
    const reticleType = scopeCfg.reticleType || 'reflex';
    const isShooting = !!(this.isShooting || this.isMouseDown || this.shootTouchActive);
    const animTime = performance.now() * 0.001;

    // 1. Dynamic Target Acquisition Scanner (Check if an enemy is in reticle sights)
    let closestEnemy = null;
    let minAngleDiff = 0.22;
    if (this.enemies && this.player) {
      const pAngle = this.player.angle;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e || e.dead) continue;
        const dx = e.x - this.player.x;
        const dy = e.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        let angleToEnemy = Math.atan2(dy, dx);
        let diff = angleToEnemy - pAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const absDiff = Math.abs(diff);
        if (absDiff < minAngleDiff) {
          minAngleDiff = absDiff;
          closestEnemy = { enemy: e, distMeters: Math.round(dist * 0.1), diff: absDiff };
        }
      }
    }
    const hasLock = Boolean(closestEnemy && closestEnemy.diff < 0.12);

    ctx.save();

    // Base optical aperture sizing
    const isReflex = (reticleType === 'reflex');
    const radius = Math.min(w, h) * (isReflex ? 0.47 : 0.44);

    // =========================================================================
    // 2. OUTER HOUSING & VIGNETTE (Custom tailored per tier)
    // =========================================================================
    if (isReflex) {
      // 1x Reflex: Open CQB sight with minimal dark vignetting for maximum peripheral awareness
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(2, 6, 16, 0.62)';
      ctx.fill();

      // Reflex Top Hood Metal Arcs
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 12, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius + 22, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      // Telescopic Scopes: Full optical blackout vignette with razor precision circular cutout
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(2, 5, 14, 0.96)';
      ctx.fill();

      // Mechanical Scope Outer Bezel Rings
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 1, 0, Math.PI * 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 14;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // =========================================================================
    // 3. OPTICAL GLASS TINT, CHROMATIC ABERRATION & REFLECTIONS
    // =========================================================================
    // Crystal-Clear Ultra-Low Dispersion Natural Optical Glass (Anti-reflective, zero blue blinding / zero haze)
    const glassGrad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    glassGrad.addColorStop(0.85, 'rgba(255, 255, 255, 0.012)');
    glassGrad.addColorStop(1, 'rgba(15, 23, 42, 0.18)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = glassGrad;
    ctx.fill();

    // Outer Scope Rim
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = hasLock ? '#ff0055' : color;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = hasLock ? '#ff0055' : color;
    ctx.shadowBlur = hasLock ? 12 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Outer Compass & Telemetry Calipers
    const tickCount = (zoom >= 8) ? 48 : 24;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const isMajor = (i % (tickCount / 8) === 0);
      const tLen = isMajor ? 11 : 5;
      const x1 = cx + Math.cos(a) * (radius - 1);
      const y1 = cy + Math.sin(a) * (radius - 1);
      const x2 = cx + Math.cos(a) * (radius - 1 - tLen);
      const y2 = cy + Math.sin(a) * (radius - 1 - tLen);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = isMajor ? color : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.stroke();
    }

    // =========================================================================
    // 4. RETICLE RENDERING BY UNIQUE SCOPE TIER
    // =========================================================================
    const reticleColor = isShooting ? '#ff0055' : (hasLock ? '#ff0055' : color);
    ctx.strokeStyle = reticleColor;
    ctx.fillStyle = reticleColor;
    ctx.shadowColor = reticleColor;
    ctx.shadowBlur = 6;
    ctx.lineWidth = 1.5;

    // --- TIER 1: scope_1x (Red Dot Reflex) ---
    if (reticleType === 'reflex') {
      // Clean open reflex reticle: 2 MOA center dot and 4 micro-hash dots
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();

      // Precision micro cross dashes
      const rGap = 16;
      const rLen = 14;
      ctx.beginPath();
      ctx.moveTo(cx, cy - rGap); ctx.lineTo(cx, cy - rGap - rLen);
      ctx.moveTo(cx, cy + rGap); ctx.lineTo(cx, cy + rGap + rLen);
      ctx.moveTo(cx - rGap, cy); ctx.lineTo(cx - rGap - rLen, cy);
      ctx.moveTo(cx + rGap, cy); ctx.lineTo(cx + rGap + rLen, cy);
      ctx.stroke();

      // Delicate outer quadrant corner marks
      const qDist = 46;
      [-1, 1].forEach(sx => {
        [-1, 1].forEach(sy => {
          ctx.beginPath();
          ctx.moveTo(cx + sx * qDist, cy + sy * (qDist - 8));
          ctx.lineTo(cx + sx * qDist, cy + sy * qDist);
          ctx.lineTo(cx + sx * (qDist - 8), cy + sy * qDist);
          ctx.stroke();
        });
      });
    }

    // --- TIER 2: scope_2x (Tactical Holo / EOTech) ---
    else if (reticleType === 'holo2x') {
      // 68-MOA Broken Holographic Ring (4 distinct curved quadrants with gaps)
      const ringR = 48;
      for (let q = 0; q < 4; q++) {
        const startA = q * (Math.PI / 2) + 0.16;
        const endA = (q + 1) * (Math.PI / 2) - 0.16;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, startA, endA);
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Center 1-MOA precision dot
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Bottom holdover CQB chevron hash
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 24);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx + 8, cy + 24);
      ctx.lineWidth = 2;
      ctx.stroke();

      // Windage horizontal hold hash marks
      ctx.beginPath();
      ctx.moveTo(cx - ringR - 14, cy); ctx.lineTo(cx - ringR + 6, cy);
      ctx.moveTo(cx + ringR - 6, cy); ctx.lineTo(cx + ringR + 14, cy);
      ctx.stroke();
    }

    // --- TIER 3: scope_3x (Recon ACOG) ---
    else if (reticleType === 'acog3x') {
      // Illuminated Apex Chevron (^) at center
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 6);
      ctx.lineTo(cx, cy - 4);
      ctx.lineTo(cx + 10, cy + 6);
      ctx.stroke();

      // Center apex micro dot
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Vertical BDC (Bullet Drop Compensation) stadia ladder (100, 200, 300, 400m)
      ctx.lineWidth = 1.4;
      const bdcSteps = [18, 36, 56, 78];
      const bdcWidths = [12, 18, 24, 30];
      bdcSteps.forEach((stepY, idx) => {
        const bw = bdcWidths[idx];
        ctx.beginPath();
        ctx.moveTo(cx - bw, cy + stepY);
        ctx.lineTo(cx + bw, cy + stepY);
        ctx.stroke();
        ctx.font = '8px Outfit, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${idx + 1}00`, cx + bw + 4, cy + stepY);
      });

      // Main horizontal stadia line
      const hSpan = radius * 0.78;
      ctx.beginPath();
      ctx.moveTo(cx - hSpan, cy); ctx.lineTo(cx - 18, cy);
      ctx.moveTo(cx + 18, cy); ctx.lineTo(cx + hSpan, cy);
      ctx.stroke();
    }

    // --- TIER 4: scope_4x (Marksman Optic) ---
    else if (reticleType === 'sniper4x') {
      const span = radius * 0.82;
      // Precision Crosshair
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 14, cy);
      ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 14);
      ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Center dot with ring
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();

      // 0.5 and 1.0 mil dots along axes
      for (let d = 26; d < span - 16; d += 22) {
        ctx.beginPath();
        ctx.arc(cx + d, cy, 1.5, 0, Math.PI * 2);
        ctx.arc(cx - d, cy, 1.5, 0, Math.PI * 2);
        ctx.arc(cx, cy + d, 1.5, 0, Math.PI * 2);
        ctx.arc(cx, cy - d, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stadiametric Rangefinder Curve on bottom-left
      ctx.beginPath();
      ctx.moveTo(cx - 110, cy + 85);
      ctx.quadraticCurveTo(cx - 60, cy + 65, cx - 25, cy + 30);
      ctx.strokeStyle = 'rgba(255, 153, 0, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.font = '8px Outfit, monospace';
      ctx.fillText('1.7m BDC', cx - 110, cy + 96);

      // Artificial Horizon Tilt Level
      const rollPitch = (this.engine3d && this.engine3d.pitch) ? this.engine3d.pitch : 0;
      const hY = cy + Math.sin(rollPitch) * 20;
      ctx.beginPath();
      ctx.moveTo(cx - 40, hY);
      ctx.lineTo(cx - 16, hY);
      ctx.moveTo(cx + 16, hY);
      ctx.lineTo(cx + 40, hY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // --- TIER 5: scope_6x (Hunter Ballistic) ---
    else if (reticleType === 'sniper6x') {
      const span = radius * 0.82;
      // Heavy Crosshairs
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 16, cy);
      ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 16);
      ctx.moveTo(cx, cy + 16); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Dynamic Pulsing Target-Lock Chevrons (track in and out)
      const pulseOff = Math.sin(animTime * 6) * 4;
      const lockBox = (hasLock ? 24 : 32) + pulseOff;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      // Top-Left chevron
      ctx.moveTo(cx - lockBox, cy - lockBox + 10);
      ctx.lineTo(cx - lockBox, cy - lockBox);
      ctx.lineTo(cx - lockBox + 10, cy - lockBox);
      // Top-Right chevron
      ctx.moveTo(cx + lockBox - 10, cy - lockBox);
      ctx.lineTo(cx + lockBox, cy - lockBox);
      ctx.lineTo(cx + lockBox, cy - lockBox + 10);
      // Bottom-Left chevron
      ctx.moveTo(cx - lockBox, cy + lockBox - 10);
      ctx.lineTo(cx - lockBox, cy + lockBox);
      ctx.lineTo(cx - lockBox + 10, cy + lockBox);
      // Bottom-Right chevron
      ctx.moveTo(cx + lockBox - 10, cy + lockBox);
      ctx.lineTo(cx + lockBox, cy + lockBox);
      ctx.lineTo(cx + lockBox, cy + lockBox - 10);
      ctx.stroke();

      // Center aim dot
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Moving Target Lead Compensation Ticks (2m/s, 4m/s, 6m/s, 8m/s)
      for (let lead = 1; lead <= 4; lead++) {
        const lx = lead * 32;
        ctx.beginPath();
        ctx.moveTo(cx - lx, cy - 6); ctx.lineTo(cx - lx, cy + 6);
        ctx.moveTo(cx + lx, cy - 6); ctx.lineTo(cx + lx, cy + 6);
        ctx.stroke();
      }
    }

    // --- TIER 6: scope_8x (Eagle Radar Scope) ---
    else if (reticleType === 'sniper8x') {
      const span = radius * 0.84;
      // Diamond Smart Crosshair
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 18, cy);
      ctx.moveTo(cx + 18, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 18);
      ctx.moveTo(cx, cy + 18); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Diamond Center Cross
      ctx.beginPath();
      ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 9, cy); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();

      // Ballistic ladder up to 600m
      for (let step = 1; step <= 6; step++) {
        const stepY = cy + step * 24;
        const ladderW = 8 + step * 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - ladderW, stepY); ctx.lineTo(cx + ladderW, stepY);
        ctx.stroke();
        ctx.font = '8px Outfit, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${step * 100}m`, cx + ladderW + 4, stepY + 3);
      }

      // LIVE ROTATING MINI-RADAR DISPLAY in Upper Right Quadrant!
      const radarX = cx + radius * 0.52;
      const radarY = cy - radius * 0.48;
      const radarR = 38;

      ctx.beginPath();
      ctx.arc(radarX, radarY, radarR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 5, 28, 0.75)';
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Radar Crosshairs & Range Rings
      ctx.beginPath();
      ctx.arc(radarX, radarY, radarR * 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(radarX - radarR, radarY); ctx.lineTo(radarX + radarR, radarY);
      ctx.moveTo(radarX, radarY - radarR); ctx.lineTo(radarX, radarY + radarR);
      ctx.stroke();

      // Rotating Radar Sweep line
      const sweepAngle = animTime * 3.2;
      ctx.beginPath();
      ctx.moveTo(radarX, radarY);
      ctx.lineTo(radarX + Math.cos(sweepAngle) * radarR, radarY + Math.sin(sweepAngle) * radarR);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Plot live enemy blips on radar relative to player orientation
      if (this.enemies && this.player) {
        const pAng = this.player.angle;
        ctx.fillStyle = '#ff0055';
        for (let i = 0; i < Math.min(12, this.enemies.length); i++) {
          const e = this.enemies[i];
          if (!e || e.dead) continue;
          const edx = e.x - this.player.x;
          const edy = e.y - this.player.y;
          const edist = Math.hypot(edx, edy);
          if (edist < 1400) {
            const relAng = Math.atan2(edy, edx) - pAng - Math.PI / 2;
            const blipDist = (edist / 1400) * (radarR - 4);
            const bx = radarX + Math.cos(relAng) * blipDist;
            const by = radarY + Math.sin(relAng) * blipDist;
            ctx.beginPath();
            ctx.arc(bx, by, (e.isBoss ? 3.5 : 2), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.font = '8px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e879f9';
      ctx.fillText('LIVE RADAR 360°', radarX, radarY + radarR + 12);
    }

    // --- TIER 7: scope_10x (Thermal Quantum) ---
    else if (reticleType === 'sniper10x') {
      // 1. Rotating Caliper Rings (Clean & Natural Optical Sight)

      // 2. Rotating Caliper Rings
      const ringAngle = animTime * 0.8;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ringAngle);
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([8, 12]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Caliper notch ticks
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
        ctx.lineTo(Math.cos(a) * 60, Math.sin(a) * 60);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();

      // 3. Central Quantum Vulnerability Core Diamond
      ctx.strokeStyle = hasLock ? '#ff0055' : '#38bdf8';
      ctx.lineWidth = 2;
      const coreSize = hasLock ? 16 : 22;
      ctx.strokeRect(cx - coreSize / 2, cy - coreSize / 2, coreSize, coreSize);

      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();

      // Precision thermal crosshairs
      const span = radius * 0.84;
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - coreSize - 6, cy);
      ctx.moveTo(cx + coreSize + 6, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - coreSize - 6);
      ctx.moveTo(cx, cy + coreSize + 6); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Real-time Thermal Telemetry Box
      ctx.font = 'bold 9px Outfit, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('CORE FREQ: 4.8 THz [CRYOGENIC -196°C]', cx - radius + 26, cy + radius - 55);
      ctx.fillText(hasLock ? 'VULNERABILITY: EXPOSED [98.4%]' : 'SEARCHING SPECTRAL HEAT SIGNATURE...', cx - radius + 26, cy + radius - 42);
    }

    // --- TIER 8: scope_12x (Orbital Recon Eye) ---
    else if (reticleType === 'sniper12x') {
      // Dual Counter-Rotating Celestial Rings
      const rot1 = animTime * 0.5;
      const rot2 = -animTime * 0.75;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot1);
      ctx.beginPath();
      ctx.arc(0, 0, 78, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 10]);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot2);
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([12, 14]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Central Orbital Crosshair & Aim Lock
      const span = radius * 0.86;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 16, cy);
      ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 16);
      ctx.moveTo(cx, cy + 16); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Center Diamond & Floating Target Lock
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 10, cy); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 10, cy); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Four Corner Orbital Telemetry Vector Lines
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.35)';
      ctx.beginPath();
      ctx.moveTo(cx - 90, cy - 90); ctx.lineTo(cx - 50, cy - 50);
      ctx.moveTo(cx + 90, cy - 90); ctx.lineTo(cx + 50, cy - 50);
      ctx.moveTo(cx - 90, cy + 90); ctx.lineTo(cx - 50, cy + 50);
      ctx.moveTo(cx + 90, cy + 90); ctx.lineTo(cx + 50, cy + 50);
      ctx.stroke();

      // Satellite Uplink Telemetry readouts
      ctx.font = 'bold 9px Outfit, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e879f9';
      ctx.fillText('SAT-UPLINK: ACTIVE [500% MAP]', cx + radius - 26, cy + radius - 55);
      ctx.fillText('ORBITAL SYNC: 99.8% LOCKED', cx + radius - 26, cy + radius - 42);
    }

    // --- TIER 9: scope_15x (Quantum Singularity Eye - THE PINNACLE OF OPTICS 🔥) ---
    else if (reticleType === 'quantum15x') {
      // 1. Concentric Rotating Golden Astrolabe Rings
      const aRot = animTime * 0.45;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(aRot);
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([14, 8, 4, 8]);
      ctx.stroke();
      // Astrolabe Cardinal Sun Claws
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 64, Math.sin(a) * 64);
        ctx.lineTo(Math.cos(a) * 72, Math.sin(a) * 72);
        ctx.strokeStyle = '#ffe600';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // 2. Gravitational Singularity Swirling Particles (16 procedural golden stars)
      for (let p = 0; p < 16; p++) {
        const pAng = animTime * 2.2 + (p * Math.PI / 8);
        const pDist = 20 + Math.sin(animTime * 3.5 + p * 1.5) * 8 + p * 1.2;
        const px = cx + Math.cos(pAng) * pDist;
        const py = cy + Math.sin(pAng) * pDist;
        const pSize = 1.2 + Math.abs(Math.sin(animTime * 4 + p)) * 1.6;

        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fillStyle = (p % 2 === 0) ? '#ffd700' : '#ffffff';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 3. Central Pulsing Singularity Core Dot & Micro Event Horizon
      const singPulse = Math.sin(animTime * 8) * 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5 + singPulse, 0, Math.PI * 2);
      ctx.fillStyle = hasLock ? '#ff0055' : '#ffe600';
      ctx.shadowColor = hasLock ? '#ff0055' : '#ffe600';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;

      // 4. Heavy Golden Precision Crosshairs
      const span = radius * 0.86;
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = hasLock ? '#ff0055' : '#ffe600';
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 20, cy);
      ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 20);
      ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Ballistic Hyper-Ladder up to 1000m
      for (let step = 1; step <= 6; step++) {
        const stepY = cy + step * 22;
        const ladderW = 10 + step * 4;
        ctx.beginPath();
        ctx.moveTo(cx - ladderW, stepY); ctx.lineTo(cx + ladderW, stepY);
        ctx.stroke();
        ctx.font = '8px Outfit, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${step * 150}m`, cx + ladderW + 4, stepY + 3);
      }

      // 5. Four Giant Golden Plasma Target-Lock Brackets
      const bSize = hasLock ? 42 : 52;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = hasLock ? '#ff0055' : '#ffd700';
      // TL
      ctx.beginPath();
      ctx.moveTo(cx - bSize, cy - bSize + 16); ctx.lineTo(cx - bSize, cy - bSize); ctx.lineTo(cx - bSize + 16, cy - bSize);
      // TR
      ctx.moveTo(cx + bSize - 16, cy - bSize); ctx.lineTo(cx + bSize, cy - bSize); ctx.lineTo(cx + bSize, cy - bSize + 16);
      // BL
      ctx.moveTo(cx - bSize, cy + bSize - 16); ctx.lineTo(cx - bSize, cy + bSize); ctx.lineTo(cx - bSize + 16, cy + bSize);
      // BR
      ctx.moveTo(cx + bSize - 16, cy + bSize); ctx.lineTo(cx + bSize, cy + bSize); ctx.lineTo(cx + bSize, cy + bSize - 16);
      ctx.stroke();

      // 6. Dual Plasma Energy Flux Gauges on Left and Right borders
      [-1, 1].forEach(side => {
        const gx = cx + side * (radius - 28);
        const gh = 90;
        const gy = cy - gh / 2;
        // Background rail
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(gx - 3, gy, 6, gh);
        // Animated fluctuating plasma level
        const fluxLevel = 0.65 + Math.sin(animTime * 5 + side) * 0.3;
        const filledH = gh * fluxLevel;
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 8;
        ctx.fillRect(gx - 2, gy + (gh - filledH), 4, filledH);
        ctx.shadowBlur = 0;
      });

      // Apex-Tier HUD Readout
      ctx.font = 'bold 9px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('GRAVITATIONAL EVENT HORIZON: 100% LOCKED', cx, cy - radius + 62);
    }

    // --- TIER 10: scope_18x (Dark Neutron Pulsar - 18x) ---
    else if (reticleType === 'neutron18x') {
      const span = radius * 0.88;
      // 1. Oscillating Electromagnetic Frequency Bars (Left & Right)
      [-1, 1].forEach(side => {
        const bx = cx + side * (radius - 32);
        for (let i = -6; i <= 6; i++) {
          const by = cy + i * 14;
          const waveAmp = (Math.sin(animTime * 10 + i * 0.7) * 0.5 + 0.5) * 24;
          ctx.fillStyle = (i === 0) ? '#ffffff' : '#06b6d4';
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 6;
          ctx.fillRect(side === -1 ? bx - waveAmp : bx, by - 1.5, waveAmp, 3);
          ctx.shadowBlur = 0;
        }
      });

      // 2. Dual Counter-Rotating Pulsar Magnetic Rings
      const rotN1 = animTime * 0.7;
      const rotN2 = -animTime * 0.9;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotN1);
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([16, 10, 4, 10]);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotN2);
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([8, 12]);
      ctx.stroke();
      ctx.restore();

      // 3. Central Precision Mil-Ladder
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = hasLock ? '#ff0055' : '#06b6d4';
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 18, cy);
      ctx.moveTo(cx + 18, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 18);
      ctx.moveTo(cx, cy + 18); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Central Neutron Pulse Dot
      const nDotPulse = Math.sin(animTime * 12) * 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 3 + nDotPulse, 0, Math.PI * 2);
      ctx.fillStyle = hasLock ? '#ff0055' : '#06b6d4';
      ctx.shadowColor = hasLock ? '#ff0055' : '#06b6d4';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Telemetry
      ctx.font = 'bold 9px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#06b6d4';
      ctx.fillText('NEUTRON FLUX: 1.42 GHz [HYDROGEN PULSE LOCKED]', cx, cy - radius + 62);
    }

    // --- TIER 11: scope_20x (Cosmic Chrono Optic - 20x) ---
    else if (reticleType === 'chrono20x') {
      const span = radius * 0.90;
      // 1. Projected Future Trajectory Vector (Laser Line)
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - span);
      ctx.stroke();
      ctx.restore();

      // 2. Temporal Hourglass Chronosphere Geometry
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(animTime * 0.35);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.8;
      // Diamond Chrono Frame
      ctx.beginPath();
      ctx.moveTo(0, -56); ctx.lineTo(56, 0); ctx.lineTo(0, 56); ctx.lineTo(-56, 0); ctx.closePath();
      ctx.stroke();
      // Inner Circle
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.restore();

      // 3. Four Starlight Prism Flare Crosses in 4 Corners
      [[-70, -70], [70, -70], [-70, 70], [70, 70]].forEach(([ox, oy]) => {
        const starX = cx + ox;
        const starY = cy + oy;
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(starX - 10, starY); ctx.lineTo(starX + 10, starY);
        ctx.moveTo(starX, starY - 10); ctx.lineTo(starX, starY + 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(starX, starY, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });

      // 4. Central Temporal Crosshair
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = hasLock ? '#ff0055' : '#a855f7';
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 20, cy);
      ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 20);
      ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Center Diamond Aim Dot
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx - 8, cy); ctx.closePath();
      ctx.fillStyle = hasLock ? '#ff0055' : '#e879f9';
      ctx.shadowColor = hasLock ? '#ff0055' : '#e879f9';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Telemetry
      ctx.font = 'bold 9px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c084fc';
      ctx.fillText('TIME DILATION: 55% ACTIVE [BULLET-TIME FOCUS]', cx, cy - radius + 62);
    }

    // --- TIER 12: scope_25x (Stellar Apex Optic - 25x 👑🌌) ---
    else if (reticleType === 'celestial25x') {
      const span = radius * 0.92;
      // 1. Triple Starlight Geometry Rings
      const rotC1 = animTime * 0.3;
      const rotC2 = -animTime * 0.5;
      const rotC3 = animTime * 0.8;

      [ [84, rotC1, 2.0, [18, 12, 6, 12], '#f59e0b'],
        [58, rotC2, 2.2, [14, 8], '#ffd700'],
        [36, rotC3, 1.8, [8, 6], '#ffffff']
      ].forEach(([rRadius, rAngle, rWidth, rDash, rCol]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rAngle);
        ctx.beginPath();
        ctx.arc(0, 0, rRadius, 0, Math.PI * 2);
        ctx.strokeStyle = rCol;
        ctx.lineWidth = rWidth;
        ctx.setLineDash(rDash);
        ctx.stroke();
        ctx.restore();
      });

      // 2. Eight Cardinal Ray Needles
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
        ctx.lineTo(cx + Math.cos(a) * 115, cy + Math.sin(a) * 115);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // 3. Swirling Golden Cosmic Vortex (24 procedural star particles)
      for (let p = 0; p < 24; p++) {
        const pAng = animTime * 2.5 + (p * Math.PI / 12);
        const pDist = 18 + Math.sin(animTime * 4 + p * 1.2) * 10 + p * 1.4;
        const px = cx + Math.cos(pAng) * pDist;
        const py = cy + Math.sin(pAng) * pDist;
        const pSize = 1.4 + Math.abs(Math.sin(animTime * 5 + p)) * 2.0;

        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fillStyle = (p % 3 === 0) ? '#ffffff' : ((p % 3 === 1) ? '#ffd700' : '#f59e0b');
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 8;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 4. Heavy Golden Celestial Crosshair & Super-Ladder
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = hasLock ? '#ff0055' : '#ffd700';
      ctx.beginPath();
      ctx.moveTo(cx - span, cy); ctx.lineTo(cx - 22, cy);
      ctx.moveTo(cx + 22, cy); ctx.lineTo(cx + span, cy);
      ctx.moveTo(cx, cy - span); ctx.lineTo(cx, cy - 22);
      ctx.moveTo(cx, cy + 22); ctx.lineTo(cx, cy + span);
      ctx.stroke();

      // Ballistic Omni-Ladder up to 1500m
      for (let step = 1; step <= 7; step++) {
        const stepY = cy + step * 20;
        const ladderW = 12 + step * 4;
        ctx.beginPath();
        ctx.moveTo(cx - ladderW, stepY); ctx.lineTo(cx + ladderW, stepY);
        ctx.stroke();
        ctx.font = 'bold 8px Outfit, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${step * 200}m`, cx + ladderW + 4, stepY + 3);
      }

      // Center White Hole Core Dot
      const corePulse = Math.sin(animTime * 10) * 2.0;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5 + corePulse, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Stellar Apex Optic Header
      ctx.font = 'bold 10px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('👑 STELLAR APEX OPTIC: 25X [MAX RECON] // TRIPLE DAMAGE (+200%)', cx, cy - radius + 62);
    }

    // =========================================================================
    // 5. CRITICAL WEAKPOINT CORE SCANNER & 360° PERIMETER THREAT RING
    // =========================================================================

    // A. Critical Core Weakpoint Diamond (Highlights enemy core when on target)
    if (hasLock && closestEnemy) {
      const lockPulse = Math.sin(animTime * 12) * 3;
      ctx.strokeStyle = '#ff0055';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18 - lockPulse);
      ctx.lineTo(cx + 18 + lockPulse, cy);
      ctx.lineTo(cx, cy + 18 + lockPulse);
      ctx.lineTo(cx - 18 - lockPulse, cy);
      ctx.closePath();
      ctx.stroke();

      ctx.font = 'bold 10px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 10;
      ctx.fillText('⚡ CRITICAL CORE: EXPOSED [HEADSHOT +200%]', cx, cy + 34);
      ctx.shadowBlur = 0;
    }

    // B. 360° Perimeter Threat Warning Ring (Alerts player if attacked from flank/rear while scoping)
    const hasRearFlankThreat = (this._threatBack > 0.05 || this._threatLeft > 0.05 || this._threatRight > 0.05);
    if (hasRearFlankThreat) {
      const threatPulse = (Math.sin(animTime * 14) * 0.5 + 0.5);
      ctx.strokeStyle = `rgba(255, 34, 68, ${0.45 + threatPulse * 0.45})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = 'bold 11px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff2244';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 12;
      ctx.fillText('⚠️ تحذير: روبوت يقترب من محيطك!', cx, cy + radius - 55);
      ctx.shadowBlur = 0;
    }

    // =========================================================================
    // 6. UNIFIED HIGH-TECH HUD TELEMETRY HEADER & FOOTER
    // =========================================================================
    ctx.shadowBlur = 6;

    // Top-Left: Scope Name & Magnification
    ctx.font = 'bold 12px Outfit, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = color;
    ctx.fillText(`${scopeCfg.hudCode || `${zoom}x MAGNIFICATION`}`, cx - radius + 26, cy - radius + 24);
    ctx.font = '11px Cairo, sans-serif';
    ctx.fillText(`${scopeCfg.nameAr || 'المنظار التكتيكي'} (${scopeCfg.tierBadgeAr || 'تكتيكي'})`, cx - radius + 26, cy - radius + 42);

    // Top-Right: Target Lock Status & Real-Time Distance Telemetry
    ctx.textAlign = 'right';
    if (closestEnemy) {
      ctx.font = 'bold 12px Outfit, monospace';
      ctx.fillStyle = hasLock ? '#ff0055' : color;
      ctx.fillText(`TARGET: ${closestEnemy.distMeters}m [${hasLock ? 'LOCKED ✓' : 'TRACKING'}]`, cx + radius - 26, cy - radius + 24);
      ctx.font = '10px Cairo, sans-serif';
      ctx.fillText(hasLock ? '⚡ تم تثبيت الهدف بنجاح!' : '📡 جاري تعقب الروبوت...', cx + radius - 26, cy - radius + 42);
    } else {
      ctx.font = 'bold 11px Outfit, monospace';
      ctx.fillStyle = color;
      ctx.fillText('STABILIZATION: 100% [LOCKED]', cx + radius - 26, cy - radius + 24);
      ctx.font = '10px Cairo, sans-serif';
      ctx.fillText('تغطية الماب 500% بالكامل', cx + radius - 26, cy - radius + 42);
    }

    // Bottom Center: Active Scope Combat Perk & Controls Banner
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.font = 'bold 11px Cairo, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(`⚡ ميزة المنظار: ${scopeCfg.perkNameAr || ''}`, cx, cy + radius - 34);

    ctx.font = 'bold 10px Cairo, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('انقر بالزر الأيمن أو مفتاح [Z] للتكبير والتصويب', cx, cy + radius - 16);

    ctx.restore();
  }

  drawTPSCrosshair(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const isShooting = !!(this.isShooting || this.isMouseDown || this.shootTouchActive);
    const isScoped = !!this.isScoped;
    const scopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
    const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(scopeId) : { zoom: 1, color: '#ffe600' };
    const zoom = isScoped ? (scopeCfg.zoom || 1) : 1;
    const color = isScoped ? (scopeCfg.color || '#ffe600') : (isShooting ? '#ff3366' : '#ffe600');

    // Smooth crosshair bracket lerping reflecting unscoped spread vs scoped precision
    if (typeof this._tpsGapLerp === 'undefined') this._tpsGapLerp = 12;
    const bloomBonus = (this.weaponManager && this.weaponManager.recoilBloom) ? (this.weaponManager.recoilBloom * 85) : 0;
    const recoilKick = (this.player && this.player.recoilOffset) ? (this.player.recoilOffset * 1.4) : 0;
    const targetSize = isScoped ? (isShooting ? 9 : 6) : (isShooting ? (16 + bloomBonus + recoilKick) : 12);
    this._tpsGapLerp += (targetSize - this._tpsGapLerp) * 0.25;
    const d = this._tpsGapLerp;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = isScoped ? 2.5 : 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = isScoped ? 12 : 8;

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, isScoped ? 3 : 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Corner chevrons
    ctx.beginPath();
    ctx.moveTo(cx - d, cy - d / 2);
    ctx.lineTo(cx - d, cy - d);
    ctx.lineTo(cx - d / 2, cy - d);
    ctx.moveTo(cx + d / 2, cy - d);
    ctx.lineTo(cx + d, cy - d);
    ctx.lineTo(cx + d, cy - d / 2);
    ctx.moveTo(cx - d, cy + d / 2);
    ctx.lineTo(cx - d, cy + d);
    ctx.lineTo(cx - d / 2, cy + d);
    ctx.moveTo(cx + d / 2, cy + d);
    ctx.lineTo(cx + d, cy + d);
    ctx.lineTo(cx + d, cy + d / 2);
    ctx.stroke();

    if (isScoped) {
      // Zoom badge in TPS
      ctx.font = 'bold 11px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`[ ${zoom}x ZOOM ]`, cx, cy + d + 8);
      // Outer subtle focus circle
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // ================= 3D WEBGL ENGINE RENDERING =================
    if (this.engine3d && this.engine3d.enabled && this.is3DMode) {
      // 1. Render complete 3D Realistic Scene (Safe execution)
      try {
        this.engine3d.render(this);
      } catch (e3d) {
        console.warn('3D Render Exception:', e3d);
      }

      // 2. Clear 2D Canvas for crisp transparent Overlay FX
      ctx.clearRect(0, 0, w, h);

      const isFP = this.engine3d && this.engine3d.perspectiveMode === 'first_person';
      const isTP = this.engine3d && this.engine3d.perspectiveMode === 'third_person';

      // 3. HUD Crosshairs, Scopes & Rear Threat Directional Warnings in FPS & TPS ADS
      if (isFP) {
        this.drawFPSRearThreatWarnings(ctx, w, h);
        if (this.isScoped) {
          this.drawFPSScopeOptic(ctx, w, h);
        } else {
          this.drawFPSCrosshair(ctx, w, h);
        }
      } else if (isTP) {
        if (this.isScoped) {
          this.drawFPSRearThreatWarnings(ctx, w, h);
          this.drawFPSScopeOptic(ctx, w, h);
        } else {
          this.drawTPSCrosshair(ctx, w, h);
        }
      }

      const shake = particleSystem.getShakeOffset();
      ctx.save();
      // Zero shake translation for 1P HUD / Scoped ADS, gentle damping for 3P, full for normal 2D
      const shakeFactor = (isFP || this.isScoped) ? 0.0 : (isTP ? 0.25 : 1.0);
      ctx.translate(shake.x * shakeFactor, shake.y * shakeFactor);

      if (!isFP && !isTP) {
        // Tactical Laser Aim Guide in Normal 3D
        if (this.player && !this.player.dead) {
          this.player.drawTacticalLaser(ctx);
        }

        // Overhead Enemy Health Bars in Normal 3D
        if (this.enemies) {
          for (let i = 0; i < this.enemies.length; i++) {
            const e = this.enemies[i];
            if (e && !e.dead && (e.type === 'titan' || e.type === 'shield' || e.type === 'mortar' || e.type === 'assault' || e.isBoss)) {
              const hpRatio = Math.max(0, e.hp / e.maxHp);
              const barW = e.radius * 2;
              ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
              ctx.fillRect(e.x - barW / 2, e.y - e.radius - 8, barW, 4);
              ctx.fillStyle = e.color || '#ff0055';
              ctx.fillRect(e.x - barW / 2, e.y - e.radius - 8, barW * hpRatio, 4);
            }
          }
        }
      }

      // Isagi Spatial Meta-Vision Holographic Radar & Target Vectors
      this.drawMetaVisionRadar(ctx);

      // 2D Floating Text, Damage Numbers & Shockwaves
      particleSystem.drawParticles(ctx);

      ctx.restore();
      return;
    }

    // ================= 2D FALLBACK RENDERING =================
    ctx.clearRect(0, 0, w, h);
    const shake = particleSystem.getShakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);

    // Dynamic Camera Tracking in 500% Arena
    const camX = Math.round(w / 2 - this.player.x);
    const camY = Math.round(h / 2 - this.player.y);
    ctx.save();
    ctx.translate(camX, camY);

    // Dynamic Camera Zoom (Sae FOV + Phone Zoom/Pinch + Scope ADS)
    const isSae = this.player && this.player.skinId === 'sae_itoshi';
    const effectiveZoom = this.get2DEffectiveZoom();
    if (Math.abs(effectiveZoom - 1.0) > 0.001) {
      ctx.translate(this.player.x, this.player.y);
      ctx.scale(effectiveZoom, effectiveZoom);
      ctx.translate(-this.player.x, -this.player.y);
    }

    // 1. Draw Arena Floor with Active Map Theme Realism
    const themeCfg = (typeof getMapThemeConfig === 'function') ? getMapThemeConfig(this.mapThemeId) : null;
    const bgFill = (themeCfg && themeCfg.bg2D) ? themeCfg.bg2D : '#060913';
    const gridStroke = (themeCfg && themeCfg.gridColor2D) ? themeCfg.gridColor2D : 'rgba(0, 240, 255, 0.08)';
    const borderStroke = (themeCfg && themeCfg.borderColor2D) ? themeCfg.borderColor2D : 'rgba(212, 175, 55, 0.85)';

    // Visible world bounds for camera viewport culling (accounts for zoom scale)
    const halfVisW = (w / 2) / effectiveZoom + 140;
    const halfVisH = (h / 2) / effectiveZoom + 140;
    const visLeft = Math.max(0, this.player.x - halfVisW);
    const visRight = Math.min(this.arenaWidth, this.player.x + halfVisW);
    const visTop = Math.max(0, this.player.y - halfVisH);
    const visBottom = Math.min(this.arenaHeight, this.player.y + halfVisH);

    ctx.fillStyle = bgFill;
    ctx.fillRect(visLeft, visTop, Math.max(1, visRight - visLeft), Math.max(1, visBottom - visTop));

    if (this.mapThemeId === 'emerald_river_bridges') {
      // ================= EMERALD RIVER & BRIDGES: 2D REALISTIC RIVER & BRIDGES =================
      const now = performance.now();
      const rW = this.getRiverWidth();
      const halfW = rW / 2;

      // 1. Lush Emerald Grass Meadow Terrain (Culled to viewport)
      ctx.fillStyle = 'rgba(46, 204, 113, 0.05)';
      const patchSize = 280;
      const startPX = Math.floor(visLeft / patchSize) * patchSize;
      const startPY = Math.floor(visTop / patchSize) * patchSize;
      for (let px = startPX; px < visRight; px += patchSize) {
        for (let py = startPY; py < visBottom; py += patchSize) {
          if ((px + py) % (patchSize * 2) === 0) {
            ctx.fillRect(px, py, patchSize, patchSize);
          }
        }
      }

      // 2. Soft Natural Meadow Grid (Culled to viewport)
      ctx.strokeStyle = 'rgba(46, 204, 113, 0.12)';
      ctx.lineWidth = 1;
      const gridSpacing = 200;
      const startGX = Math.floor(visLeft / gridSpacing) * gridSpacing;
      const startGY = Math.floor(visTop / gridSpacing) * gridSpacing;
      ctx.beginPath();
      for (let gx = startGX; gx <= visRight; gx += gridSpacing) {
        ctx.moveTo(gx, visTop);
        ctx.lineTo(gx, visBottom);
      }
      for (let gy = startGY; gy <= visBottom; gy += gridSpacing) {
        ctx.moveTo(visLeft, gy);
        ctx.lineTo(visRight, gy);
      }
      ctx.stroke();

      // 3. Flowing River Bed & Water Channel (Culled to viewport Y span)
      const stepY = 30;
      const rStartY = Math.max(0, Math.floor(visTop / stepY) * stepY);
      const rEndY = Math.min(this.arenaHeight, Math.ceil(visBottom / stepY) * stepY + stepY);

      // Sandy Riverbed Banks (underneath water)
      ctx.beginPath();
      for (let y = rStartY; y <= rEndY; y += stepY) {
        const cy = Math.min(this.arenaHeight, y);
        const cx = this.getRiverCenterX(cy);
        const xLeft = cx - halfW - 24;
        if (y === rStartY) ctx.moveTo(xLeft, cy);
        else ctx.lineTo(xLeft, cy);
      }
      for (let y = rEndY; y >= rStartY; y -= stepY) {
        const cy = Math.min(this.arenaHeight, y);
        const cx = this.getRiverCenterX(cy);
        const xRight = cx + halfW + 24;
        ctx.lineTo(xRight, cy);
      }
      ctx.closePath();
      ctx.fillStyle = '#143820';
      ctx.fill();

      // River Water Surface (Crystal Turquoise Water)
      ctx.beginPath();
      for (let y = rStartY; y <= rEndY; y += stepY) {
        const cy = Math.min(this.arenaHeight, y);
        const cx = this.getRiverCenterX(cy);
        const xLeft = cx - halfW;
        if (y === rStartY) ctx.moveTo(xLeft, cy);
        else ctx.lineTo(xLeft, cy);
      }
      for (let y = rEndY; y >= rStartY; y -= stepY) {
        const cy = Math.min(this.arenaHeight, y);
        const cx = this.getRiverCenterX(cy);
        const xRight = cx + halfW;
        ctx.lineTo(xRight, cy);
      }
      ctx.closePath();
      // Rich vibrant crystal-clear deep blue water
      const waterGrad = ctx.createLinearGradient(this.arenaWidth * 0.35, 0, this.arenaWidth * 0.65, 0);
      waterGrad.addColorStop(0, '#022b68'); // Deep royal sapphire blue at bank
      waterGrad.addColorStop(0.15, '#005b96'); // Radiant cobalt blue
      waterGrad.addColorStop(0.35, '#0084b4'); // Brilliant azure blue
      waterGrad.addColorStop(0.5, '#00a8cc'); // Luminous turquoise mid-current
      waterGrad.addColorStop(0.65, '#0084b4');
      waterGrad.addColorStop(0.85, '#005b96');
      waterGrad.addColorStop(1, '#022b68');
      ctx.fillStyle = waterGrad;
      ctx.fill();

      // Optical Water Caustics (Culled to viewport)
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      ctx.lineWidth = 1.8;
      const tNow = now * 0.0016;
      const cStartY = Math.max(20, Math.floor(visTop / 120) * 120 + 20);
      for (let cy = cStartY; cy < visBottom; cy += 120) {
        const rcx = this.getRiverCenterX(cy);
        const cOffset = Math.sin(cy * 0.015 + tNow) * 22;
        ctx.beginPath();
        ctx.ellipse(rcx + cOffset, cy, halfW * 0.65, 34, Math.sin(tNow * 0.8 + cy * 0.01) * 0.4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.20)';
        ctx.beginPath();
        ctx.ellipse(rcx - cOffset * 0.7, cy + 50, halfW * 0.45, 24, -Math.cos(tNow * 0.7 + cy * 0.01) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      }
      ctx.restore();

      // Sharp, luminous shoreline water foam on both riverbanks
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.95)';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Vivid animated flowing wave ripples (Culled to viewport)
      const wStartY = Math.max(30, Math.floor(visTop / 65) * 65 + 30);
      for (let y = wStartY; y < visBottom; y += 65) {
        const cx = this.getRiverCenterX(y);
        const flowWave = Math.sin(y * 0.025 + now * 0.0035) * 14;
        const waveGrad = ctx.createLinearGradient(cx - halfW * 0.75, 0, cx + halfW * 0.75, 0);
        waveGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
        waveGrad.addColorStop(0.5, 'rgba(240, 249, 255, 0.85)');
        waveGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.strokeStyle = waveGrad;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(cx - halfW * 0.75, y + flowWave);
        ctx.bezierCurveTo(
          cx - halfW * 0.3, y + flowWave - 9,
          cx + halfW * 0.3, y + flowWave + 9,
          cx + halfW * 0.75, y + flowWave
        );
        ctx.stroke();

        // Interleaved subtle secondary ripple
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - halfW * 0.55, y + flowWave + 22);
        ctx.bezierCurveTo(
          cx - halfW * 0.2, y + flowWave + 16,
          cx + halfW * 0.2, y + flowWave + 28,
          cx + halfW * 0.55, y + flowWave + 22
        );
        ctx.stroke();
      }

      // 4. Grand Arched Stone Viaduct Bridges Spanning Across the Turquoise River (Photo Match)
      const bridges = this.getBridgesList();
      bridges.forEach((b, bIdx) => {
        ctx.save();
        const rampLen = b.rampLength || 140;

        // A. Deep Under-Arch Cast Shadow on River Water & Terrain (Simulating 6.5m Arch Vault)
        ctx.fillStyle = 'rgba(1, 28, 36, 0.82)';
        ctx.beginPath();
        ctx.rect(b.x + 24, b.y + 38, b.w, b.h + 10);
        ctx.fill();

        // B. CORBEL BRACKETS (الكورنيش الحجري النافر المزود بكوابيل حجرية)
        // Projecting stone corbels along the north and south bridge edges
        const corbelStep = 26;
        for (let cx = b.x + 12; cx <= b.x + b.w - 12; cx += corbelStep) {
          // North corbel bracket
          ctx.fillStyle = '#78716c';
          ctx.fillRect(cx - 5, b.y - 7, 10, 8);
          ctx.fillStyle = '#a8a29e'; // Highlight top edge
          ctx.fillRect(cx - 5, b.y - 7, 10, 2);

          // South corbel bracket
          ctx.fillStyle = '#78716c';
          ctx.fillRect(cx - 5, b.y + b.h - 1, 10, 8);
          ctx.fillStyle = '#57534e'; // Shadow bottom edge
          ctx.fillRect(cx - 5, b.y + b.h + 5, 10, 2);
        }

        // C. Natural Continuous 90% Bow Arched Cobblestone Roadway (جسر حجري طبيعي مقوس)
        const bowDeckGrad = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
        bowDeckGrad.addColorStop(0, '#4a4237');    // Natural bank stone
        bowDeckGrad.addColorStop(0.2, '#554c3f');  // Approach gradient
        bowDeckGrad.addColorStop(0.5, '#685e4f');  // Sunlit arch apex
        bowDeckGrad.addColorStop(0.8, '#554c3f');  // Descent
        bowDeckGrad.addColorStop(1, '#4a4237');    // Opposite bank
        ctx.fillStyle = bowDeckGrad;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        // Natural Roadway Stone Joint Lines (Weathered river stone pavers)
        ctx.strokeStyle = 'rgba(40, 35, 28, 0.55)';
        ctx.lineWidth = 1.2;
        const stoneW = 28;
        for (let px = b.x + stoneW; px < b.x + b.w; px += stoneW) {
          ctx.beginPath();
          ctx.moveTo(px, b.y + 14);
          ctx.lineTo(px, b.y + b.h - 14);
          ctx.stroke();
        }

        // F. Natural Riverside Refuge Balconies over Abutments
        const balconyLocations = [
          { x: b.x + rampLen, y: b.y - 6 },
          { x: b.x + b.w - rampLen, y: b.y - 6 },
          { x: b.x + rampLen, y: b.y + b.h + 6 },
          { x: b.x + b.w - rampLen, y: b.y + b.h + 6 }
        ];
        balconyLocations.forEach(bal => {
          ctx.fillStyle = '#554c3f';
          ctx.beginPath();
          ctx.arc(bal.x, bal.y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#383229';
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        // G. Natural Weathered Stone Parapets (أسوار حجرية طبيعية متناسقة بلا مستطيلات بيضاء)
        ctx.fillStyle = '#524a3e'; // Earthy stone parapet wall
        ctx.fillRect(b.x, b.y, b.w, 14);
        ctx.fillRect(b.x, b.y + b.h - 14, b.w, 14);

        // Deep stone coping border (natural earthy stone, not white)
        ctx.strokeStyle = '#383229';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x, b.y, b.w, 14);
        ctx.strokeRect(b.x, b.y + b.h - 14, b.w, 14);

        // Natural Stone Pilasters (دعامات حجرية طبيعية دافئة)
        for (let bx = b.x + 18; bx < b.x + b.w; bx += 48) {
          ctx.fillStyle = '#423b31';
          ctx.fillRect(bx - 4, b.y - 1, 8, 16);
          ctx.fillRect(bx - 4, b.y + b.h - 15, 8, 16);
          ctx.fillStyle = '#5c5344';
          ctx.fillRect(bx - 4, b.y - 1, 8, 2);
          ctx.fillRect(bx - 4, b.y + b.h - 1, 8, 2);
        }

        // I. Warm Glowing Classical Lanterns with Ambient Halo (Over Balconies & River Abutments)
        const lanternPoints = [
          { x: b.x + rampLen, y: b.y - 8 },
          { x: b.x + b.w - rampLen, y: b.y - 8 },
          { x: b.x + rampLen, y: b.y + b.h + 8 },
          { x: b.x + b.w - rampLen, y: b.y + b.h + 8 }
        ];

        const flicker = Math.sin(now * 0.005 + bIdx) * 2.5;
        lanternPoints.forEach(c => {
          const lGrad = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, 26 + flicker);
          lGrad.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
          lGrad.addColorStop(0.35, 'rgba(245, 158, 11, 0.45)');
          lGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = lGrad;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 26 + flicker, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      });

    } else if (this.mapThemeId === 'nature_grass' || this.mapThemeId === 'ruined_city') {
      // Shared 2D Diorama Renderer (Natural Sanctuary OR Neon-Lit Cyber Ruined City)
      const isNeonRuined = (this.mapThemeId === 'ruined_city');
      const now = performance.now();
      const aw = this.arenaWidth;
      const ah = this.arenaHeight;

      // 1. Photorealistic 2D Floor: Concrete Sidewalk Slabs, Puddles & Fractures (Ruined City) OR Lush Moss, Stones & Trails (Nature Sanctuary)
      const patchSize = 300;
      const startPX = Math.floor(visLeft / patchSize) * patchSize;
      const startPY = Math.floor(visTop / patchSize) * patchSize;
      for (let px = startPX; px < visRight; px += patchSize) {
        for (let py = startPY; py < visBottom; py += patchSize) {
          const isAlt = ((px + py) % (patchSize * 2) === 0);
          if (isNeonRuined) {
            ctx.fillStyle = isAlt ? 'rgba(28, 32, 42, 0.52)' : 'rgba(18, 21, 28, 0.42)';
            ctx.fillRect(px + 3, py + 3, patchSize - 6, patchSize - 6);
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.lineWidth = 2;
            ctx.strokeRect(px, py, patchSize, patchSize);
            // Asphalt fractures, faded lane dashes & reflective rainwater puddles
            if ((Math.abs(px * 7 + py * 13) % 5) === 0) {
              ctx.fillStyle = 'rgba(10, 46, 68, 0.48)';
              ctx.beginPath(); ctx.ellipse(px + 145, py + 150, 62, 34, 0.35, 0, Math.PI * 2); ctx.fill();
            }
            if ((Math.abs(px * 3 + py * 11) % 3) === 0) {
              ctx.strokeStyle = 'rgba(245, 166, 35, 0.38)';
              ctx.lineWidth = 5;
              ctx.beginPath(); ctx.moveTo(px + 40, py + 150); ctx.lineTo(px + 135, py + 150); ctx.stroke();
            }
          } else {
            ctx.fillStyle = isAlt ? 'rgba(74, 222, 128, 0.05)' : 'rgba(26, 68, 28, 0.08)';
            ctx.fillRect(px, py, patchSize, patchSize);
            // Organic moss & humus soil patches + granite pebbles + wildflowers
            const hash = Math.abs((px * 31 + py * 17) | 0);
            ctx.fillStyle = (hash % 2 === 0) ? 'rgba(54, 38, 22, 0.16)' : 'rgba(120, 130, 120, 0.18)';
            ctx.beginPath(); ctx.ellipse(px + 95, py + 110, 38, 24, (hash % 5) * 0.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = (hash % 3 === 0) ? 'rgba(253, 224, 71, 0.5)' : 'rgba(255, 255, 255, 0.42)';
            ctx.beginPath(); ctx.arc(px + 210, py + 85, 3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // 2. Stratified Organized-Random Mountain Peaks & Sloped Hills Across All Quadrants (Topographic Contours)
      const sLayout = (typeof getSanctuaryMountainLayout === 'function') ? getSanctuaryMountainLayout() : null;
      if (sLayout && sLayout.mountains) {
        sLayout.hills.forEach((hl) => {
          const hx = (hl.nx * 0.5 + 0.5) * aw;
          const hy = (hl.nz * 0.5 + 0.5) * ah;
          const hr = Math.sqrt(hl.radSq) * aw * 0.65;
          if (hx + hr < visLeft || hx - hr > visRight || hy + hr < visTop || hy - hr > visBottom) return;
          const hGrad = ctx.createRadialGradient(hx, hy, hr * 0.15, hx, hy, hr);
          hGrad.addColorStop(0, isNeonRuined ? 'rgba(0, 240, 255, 0.16)' : 'rgba(134, 239, 172, 0.18)');
          hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = hGrad;
          ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        });

        sLayout.mountains.forEach((m) => {
          const mx = (m.nx * 0.5 + 0.5) * aw;
          const my = (m.nz * 0.5 + 0.5) * ah;
          const baseR = Math.sqrt(m.radSq) * aw * 0.78;
          if (mx + baseR < visLeft || mx - baseR > visRight || my + baseR < visTop || my - baseR > visBottom) return;

          // Foothill rocky contour ring
          ctx.fillStyle = isNeonRuined ? 'rgba(71, 85, 105, 0.42)' : 'rgba(92, 99, 104, 0.45)';
          ctx.beginPath();
          ctx.ellipse(mx, my, baseR, baseR * 0.68 / (m.aspect || 1), m.angle || 0, 0, Math.PI * 2);
          ctx.fill();

          // Snow or neon summit crown
          ctx.fillStyle = isNeonRuined ? 'rgba(255, 0, 127, 0.52)' : 'rgba(241, 245, 249, 0.65)';
          ctx.beginPath();
          ctx.ellipse(mx, my, baseR * 0.46, (baseR * 0.32) / (m.aspect || 1), m.angle || 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Elevated Hill Contour Rings (Watchtower Hill & Ruins Terrace)
      const hillSpots = [{ x: aw * 0.21, y: ah * 0.24, rx: aw * 0.11, ry: ah * 0.11 }, { x: aw * 0.68, y: ah * 0.26, rx: aw * 0.10, ry: ah * 0.10 }];
      hillSpots.forEach((hl) => {
        const hGrad = ctx.createRadialGradient(hl.x, hl.y, hl.rx * 0.2, hl.x, hl.y, hl.rx * 1.3);
        hGrad.addColorStop(0, isNeonRuined ? 'rgba(0, 240, 255, 0.18)' : 'rgba(134, 239, 172, 0.18)');
        hGrad.addColorStop(0.65, isNeonRuined ? 'rgba(255, 0, 127, 0.08)' : 'rgba(34, 197, 94, 0.08)');
        hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.ellipse(hl.x, hl.y, hl.rx * 1.3, hl.ry * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Winding Dirt Trails / Neon Cyber Roads
      ctx.save();
      ctx.strokeStyle = isNeonRuined ? 'rgba(0, 240, 255, 0.45)' : 'rgba(180, 138, 92, 0.42)';
      ctx.lineWidth = Math.max(48, aw * 0.015);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(aw * 0.18, ah * 0.24);
      ctx.quadraticCurveTo(aw * 0.35, ah * 0.38, aw * 0.50, ah * 0.50);
      ctx.quadraticCurveTo(aw * 0.66, ah * 0.56, aw * 0.78, ah * 0.54);
      ctx.moveTo(aw * 0.68, ah * 0.25);
      ctx.quadraticCurveTo(aw * 0.60, ah * 0.40, aw * 0.50, ah * 0.50);
      ctx.moveTo(aw * 0.50, ah * 0.50);
      ctx.quadraticCurveTo(aw * 0.60, ah * 0.72, aw * 0.70, ah * 0.80);
      ctx.stroke();
      ctx.restore();

      // 4. Crystal Mountain Stream / Neon Plasma Canal + Suspension Bridge & Docks
      ctx.save();
      ctx.strokeStyle = isNeonRuined ? 'rgba(0, 210, 255, 0.78)' : 'rgba(14, 116, 144, 0.72)';
      ctx.lineWidth = Math.max(95, aw * 0.028);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(aw * 0.46, ah * 0.10);
      ctx.bezierCurveTo(aw * 0.34, ah * 0.32, aw * 0.56, ah * 0.48, aw * 0.49, ah * 0.62);
      ctx.bezierCurveTo(aw * 0.45, ah * 0.74, aw * 0.66, ah * 0.80, aw * 0.78, ah * 0.82);
      ctx.stroke();

      ctx.strokeStyle = isNeonRuined ? 'rgba(255, 0, 127, 0.42)' : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = Math.max(52, aw * 0.014);
      ctx.stroke();

      ctx.fillStyle = isNeonRuined ? 'rgba(0, 240, 255, 0.42)' : 'rgba(14, 165, 233, 0.42)';
      ctx.beginPath();
      ctx.ellipse(aw * 0.72, ah * 0.80, aw * 0.14, ah * 0.10, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Lakeside Docks only (bridges appear exclusively in maps with main river crossings)
      ctx.fillStyle = isNeonRuined ? '#334155' : '#85522d';
      ctx.fillRect(aw * 0.63, ah * 0.77, 74, 24);
      ctx.fillRect(aw * 0.74, ah * 0.71, 24, 68);
      ctx.restore();

      // 5. Watchtower, Ruined Arches & Campsite / Neon Outpost
      const wtX = aw * 0.18;
      const wtY = ah * 0.22;
      ctx.fillStyle = isNeonRuined ? '#334155' : '#6b7280';
      ctx.beginPath(); ctx.arc(wtX, wtY, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isNeonRuined ? '#ff007f' : '#b91c1c';
      ctx.beginPath(); ctx.arc(wtX, wtY, 22, 0, Math.PI * 2); ctx.fill();

      const ruX = aw * 0.68;
      const ruY = ah * 0.24;
      ctx.fillStyle = isNeonRuined ? '#475569' : '#78716c';
      ctx.fillRect(ruX - 42, ruY - 18, 28, 36);
      ctx.fillRect(ruX + 14, ruY - 22, 28, 40);
      if (isNeonRuined) {
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 3;
        ctx.strokeRect(ruX - 42, ruY - 18, 28, 36);
        ctx.strokeRect(ruX + 14, ruY - 22, 28, 40);
      }

      const cfX = aw * 0.78;
      const cfY = ah * 0.54;
      const firePulse = Math.sin(now * 0.01) * 4;
      const cfGrad = ctx.createRadialGradient(cfX, cfY, 2, cfX, cfY, 44 + firePulse);
      cfGrad.addColorStop(0, isNeonRuined ? 'rgba(0, 240, 255, 0.95)' : 'rgba(253, 224, 71, 0.92)');
      cfGrad.addColorStop(0.5, isNeonRuined ? 'rgba(255, 0, 127, 0.52)' : 'rgba(249, 115, 22, 0.45)');
      cfGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cfGrad;
      ctx.beginPath(); ctx.arc(cfX, cfY, 44 + firePulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isNeonRuined ? '#1e293b' : '#d97706';
      ctx.beginPath();
      ctx.moveTo(cfX - 70, cfY - 28); ctx.lineTo(cfX - 44, cfY - 62); ctx.lineTo(cfX - 20, cfY - 28);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cfX + 26, cfY - 24); ctx.lineTo(cfX + 54, cfY - 58); ctx.lineTo(cfX + 78, cfY - 24);
      ctx.closePath(); ctx.fill();

      // Viewport-culled tactical grid
      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      const gridSpacing = 200;
      const startGX = Math.floor(visLeft / gridSpacing) * gridSpacing;
      const startGY = Math.floor(visTop / gridSpacing) * gridSpacing;
      ctx.beginPath();
      for (let gx = startGX; gx <= visRight; gx += gridSpacing) {
        ctx.moveTo(gx, visTop);
        ctx.lineTo(gx, visBottom);
      }
      for (let gy = startGY; gy <= visBottom; gy += gridSpacing) {
        ctx.moveTo(visLeft, gy);
        ctx.lineTo(visRight, gy);
      }
      ctx.stroke();

    } else if (this.mapThemeId === 'volcanic_foundry') {
      // Volcanic Magma Island 2D Diorama View
      const now = performance.now();
      const aw = this.arenaWidth;
      const ah = this.arenaHeight;

      ctx.fillStyle = 'rgba(255, 68, 0, 0.04)';
      const vSize = 280;
      const startVX = Math.floor(visLeft / vSize) * vSize;
      const startVY = Math.floor(visTop / vSize) * vSize;
      for (let vx = startVX; vx < visRight; vx += vSize) {
        for (let vy = startVY; vy < visBottom; vy += vSize) {
          if ((vx + vy) % (vSize * 2) === 0) ctx.fillRect(vx, vy, vSize, vSize);
        }
      }

      // Winding Glowing Lava River (synced 1:1 with getVolcanicLavaZones)
      ctx.save();
      const vZones = (typeof getVolcanicLavaZones === 'function') ? getVolcanicLavaZones(aw, ah, 0.1) : null;
      const to2DX = (x3) => (x3 + (vZones ? vZones.halfW : aw * 0.05)) * 10;
      const to2DY = (z3) => (z3 + (vZones ? vZones.halfH : ah * 0.05)) * 10;

      if (vZones && vZones.riverPoints && vZones.riverPoints.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        vZones.riverPoints.forEach((pt, idx) => {
          const px = to2DX(pt.x);
          const py = to2DY(pt.z);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = '#241f21';
        ctx.lineWidth = 128;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 85, 0, 0.85)';
        ctx.lineWidth = 102;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 36;
        ctx.stroke();
      }

      // Photo-Faithful Craggy Basalt Magma Lakes, Calderas, Cooled Crust Plates & Boiling Lava Bubbles
      const pulse = Math.sin(now * 0.008) * 6;
      const renderCraterPool = (cx, cy, r, isMtn, idxSeed) => {
        if (isMtn) {
          ctx.fillStyle = 'rgba(41, 34, 36, 0.55)';
          ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2); ctx.fill();
        }
        // 1. Rugged dark charcoal volcanic rock crater wall rim
        ctx.fillStyle = '#211d1f';
        ctx.beginPath();
        const wallSteps = 16;
        for (let w = 0; w < wallSteps; w++) {
          const ang = (w / wallSteps) * Math.PI * 2;
          const jag = r * (1.06 + Math.sin(w * 2.7 + idxSeed) * 0.08);
          const wx = cx + Math.cos(ang) * jag;
          const wy = cy + Math.sin(ang) * jag;
          if (w === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.closePath();
        ctx.fill();

        // 2. Incandescent blazing molten lava base & bright orange/yellow edge
        const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r + pulse);
        g.addColorStop(0.0, '#b91c00');
        g.addColorStop(0.62, '#ff4d00');
        g.addColorStop(0.88, '#ff9900');
        g.addColorStop(1.0, '#ffe46b');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

        // 3. Dark cooled basalt crust islands floating over glowing cracks
        ctx.fillStyle = '#282124';
        ctx.strokeStyle = 'rgba(255, 136, 0, 0.8)';
        ctx.lineWidth = 2;
        for (let isl = 0; isl < 5; isl++) {
          const ang = (isl / 5) * Math.PI * 2 + idxSeed * 0.7;
          const dist = (isl === 0) ? r * 0.14 : r * 0.48;
          const ix = cx + Math.cos(ang) * dist;
          const iy = cy + Math.sin(ang) * dist;
          const ir = r * (isl === 0 ? 0.34 : 0.22);
          ctx.beginPath();
          ctx.ellipse(ix, iy, ir, ir * 0.72, ang * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 4. Boiling yellow-white molten lava bubbles & ripple rings
        for (let b = 0; b < 3; b++) {
          const bPhase = ((now * 0.0012 + b * 0.33 + idxSeed * 0.19) % 1.0);
          const bAng = b * 2.1 + idxSeed;
          const bx = cx + Math.cos(bAng) * (r * 0.46);
          const by = cy + Math.sin(bAng) * (r * 0.46);
          ctx.strokeStyle = 'rgba(255, 224, 102, ' + (0.75 * (1 - bPhase)).toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx, by, 6 + bPhase * 18, 0, Math.PI * 2);
          ctx.stroke();
          if (bPhase < 0.78) {
            ctx.fillStyle = '#fff5b3';
            ctx.beginPath();
            ctx.arc(bx, by, 4 + bPhase * 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };

      if (vZones) {
        vZones.calderas.forEach((c, idx) => renderCraterPool(to2DX(c.x), to2DY(c.z), c.r * 10, true, idx + 1));
        vZones.pools.forEach((p, idx) => renderCraterPool(to2DX(p.x), to2DY(p.z), p.r * 10, false, idx + 10));
      }

      // Natural Arched Basalt Rock Bridge Over Lower-Right Magma Lake
      const ax = aw * 0.66;
      const ay = ah * 0.68;
      ctx.fillStyle = '#292224';
      ctx.fillRect(ax - 210, ay - 52, 420, 104);
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 4;
      ctx.strokeRect(ax - 210, ay - 52, 420, 104);
      ctx.restore();

      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      const gridSpacing = 180;
      const startGX = Math.floor(visLeft / gridSpacing) * gridSpacing;
      const startGY = Math.floor(visTop / gridSpacing) * gridSpacing;
      ctx.beginPath();
      for (let gx = startGX; gx <= visRight; gx += gridSpacing) {
        ctx.moveTo(gx, visTop); ctx.lineTo(gx, visBottom);
      }
      for (let gy = startGY; gy <= visBottom; gy += gridSpacing) {
        ctx.moveTo(visLeft, gy); ctx.lineTo(visRight, gy);
      }
      ctx.stroke();

    } else if (this.mapThemeId === 'orbital_station') {
      // Orbital Space Station 2D Brushed Titanium Hull Plates, Deck Grates & Plasma Hub View
      const now = performance.now();
      const aw = this.arenaWidth;
      const ah = this.arenaHeight;

      const tile = 260;
      const stX = Math.floor(visLeft / tile) * tile;
      const stY = Math.floor(visTop / tile) * tile;
      for (let px = stX; px < visRight; px += tile) {
        for (let py = stY; py < visBottom; py += tile) {
          const isAlt = ((Math.round(px / tile) + Math.round(py / tile)) % 2 === 0);
          ctx.fillStyle = isAlt ? 'rgba(24, 31, 48, 0.65)' : 'rgba(15, 19, 31, 0.65)';
          ctx.fillRect(px + 3, py + 3, tile - 6, tile - 6);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 3, py + 3, tile - 6, tile - 6);
          if (isAlt) {
            // Slotted deck grate bay + corner titanium rivets
            ctx.fillStyle = 'rgba(8, 10, 18, 0.65)';
            ctx.fillRect(px + 54, py + 54, tile - 108, tile - 108);
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.30)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let s = 70; s < tile - 60; s += 20) {
              ctx.moveTo(px + s, py + 56); ctx.lineTo(px + s, py + tile - 56);
            }
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(168, 85, 247, 0.48)';
          ctx.beginPath(); ctx.arc(px + 14, py + 14, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(px + tile - 14, py + tile - 14, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.strokeStyle = 'rgba(168, 85, 247, 0.32)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let px = 500; px < aw; px += 1000) {
        ctx.moveTo(px, 0); ctx.lineTo(px, ah);
      }
      for (let py = 450; py < ah; py += 900) {
        ctx.moveTo(0, py); ctx.lineTo(aw, py);
      }
      ctx.stroke();

      // Three Colossal Reactor Towers + Sky-Walkways + Plasma Vortex Conduit Beams
      const rearPt = { x: aw * 0.50, y: ah * 0.27 };
      const leftPt = { x: aw * 0.31, y: ah * 0.53 };
      const rightPt = { x: aw * 0.70, y: ah * 0.54 };
      const ctrPt = { x: aw * 0.50, y: ah * 0.50 };

      // Truss Sky-Walkways
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(rearPt.x, rearPt.y); ctx.lineTo(leftPt.x, leftPt.y);
      ctx.moveTo(rearPt.x, rearPt.y); ctx.lineTo(rightPt.x, rightPt.y);
      ctx.moveTo(leftPt.x, leftPt.y); ctx.lineTo(rightPt.x, rightPt.y);
      ctx.stroke();

      // Violet Plasma Conduit Beams to Central Singularity Vortex
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      [rearPt, leftPt, rightPt].forEach((tp) => {
        ctx.moveTo(tp.x, tp.y); ctx.lineTo(ctrPt.x, ctrPt.y);
      });
      // Left Tower Side Plasma Cannon Beam firing left into space
      ctx.moveTo(leftPt.x, leftPt.y); ctx.lineTo(0, leftPt.y);
      ctx.stroke();

      // Central Swirling Plasma Vortex Ring
      const vPulse = Math.sin(now * 0.008) * 10;
      const vGrad = ctx.createRadialGradient(ctrPt.x, ctrPt.y, 12, ctrPt.x, ctrPt.y, 120 + vPulse);
      vGrad.addColorStop(0, 'rgba(243, 232, 255, 0.92)');
      vGrad.addColorStop(0.45, 'rgba(168, 85, 247, 0.55)');
      vGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = vGrad;
      ctx.beginPath(); ctx.arc(ctrPt.x, ctrPt.y, 120 + vPulse, 0, Math.PI * 2); ctx.fill();

      // Reactor Tower Hubs
      [rearPt, leftPt, rightPt].forEach((tp) => {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(tp.x, tp.y, 82, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(192, 132, 252, 0.85)';
        ctx.beginPath(); ctx.arc(tp.x, tp.y, 38, 0, Math.PI * 2); ctx.fill();
      });

      // Front Generator Vault & Solar Wings
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(aw * 0.50 - 165, ah * 0.79 - 85, 330, 170);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4;
      ctx.strokeRect(aw * 0.50 - 165, ah * 0.79 - 85, 330, 170);

      // Left/Right Solar Wing Panels
      ctx.fillStyle = 'rgba(30, 58, 95, 0.85)';
      ctx.fillRect(aw * 0.14 - 90, ah * 0.525 - 42, 180, 84);
      ctx.fillRect(aw * 0.86 - 90, ah * 0.525 - 42, 180, 84);
      ctx.restore();

      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      const gridSpacing = 160;
      const startGX = Math.floor(visLeft / gridSpacing) * gridSpacing;
      const startGY = Math.floor(visTop / gridSpacing) * gridSpacing;
      ctx.beginPath();
      for (let gx = startGX; gx <= visRight; gx += gridSpacing) {
        ctx.moveTo(gx, visTop); ctx.lineTo(gx, visBottom);
      }
      for (let gy = startGY; gy <= visBottom; gy += gridSpacing) {
        ctx.moveTo(visLeft, gy); ctx.lineTo(visRight, gy);
      }
      ctx.stroke();

    } else {
      // Standard Tactical Cyber / Sci-Fi Grid
      ctx.strokeStyle = gridStroke;
      ctx.lineWidth = 1;
      const gridSpacing = (themeCfg && themeCfg.gridSpacing2D) ? themeCfg.gridSpacing2D : 160;
      ctx.beginPath();
      for (let gx = 0; gx <= this.arenaWidth; gx += gridSpacing) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, this.arenaHeight);
      }
      for (let gy = 0; gy <= this.arenaHeight; gy += gridSpacing) {
        ctx.moveTo(0, gy);
        ctx.lineTo(this.arenaWidth, gy);
      }
      ctx.stroke();
    }

    // 2. Arena Outer Defense Border Frame
    ctx.strokeStyle = borderStroke;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, this.arenaWidth - 12, this.arenaHeight - 12);

    // 3. Draw 24 Landmark Spawners (Trees for Nature, Destroyed Buildings for Ruined City, Sci-Fi Towers for others)
    if (this.pillars) {
      const now = performance.now();
      const margin = 140;
      const zoom = (this.camera && this.camera.zoom) ? this.camera.zoom : 1;
      const camX = this.camera ? this.camera.x : (this.arenaWidth / 2);
      const camY = this.camera ? this.camera.y : (this.arenaHeight / 2);
      const screenL = camX - (this.canvas.width / (2 * zoom)) - margin;
      const screenR = camX + (this.canvas.width / (2 * zoom)) + margin;
      const screenT = camY - (this.canvas.height / (2 * zoom)) - margin;
      const screenB = camY + (this.canvas.height / (2 * zoom)) + margin;

      for (let i = 0; i < this.pillars.length; i++) {
        const p = this.pillars[i];
        if (p.x < screenL || p.x > screenR || p.y < screenT || p.y > screenB) continue;

        const interval = p.spawnInterval || 10000;
        const progress = Math.max(0, Math.min(1, 1 - (p.spawnTimer / interval)));
        const secLeft = Math.max(0, (p.spawnTimer / 1000)).toFixed(1);

        ctx.save();

        if (this.mapThemeId === 'nature_grass' || this.mapThemeId === 'emerald_river_bridges') {
          // ================= NATURE GRASS MAP: 2D REALISTIC TREE (REALISTIC LIVING BOTANICAL TREES) =================
          const sway = Math.sin(now * 0.0025 + (p.pulsePhase || 0)) * 2.0;

          // A. Soft Tree Ground Shadow
          ctx.beginPath();
          ctx.ellipse(p.x + 8, p.y + 12, 42, 34, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(3, 15, 8, 0.45)';
          ctx.fill();

          // B. 5-Second Botanical Life Progress Ring (Charging vitality 0% -> 100%)
          ctx.beginPath();
          ctx.arc(p.x, p.y, 46, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
          ctx.strokeStyle = progress > 0.85 ? '#ffe600' : (progress > 0.5 ? '#38ef7d' : '#00ff88');
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = ctx.strokeStyle;
          ctx.shadowBlur = progress > 0.85 ? 16 : 8;
          ctx.stroke();

          // C. Lush Multi-Lobed Tree Foliage Canopy
          const leafOffsets = [
            { x: -16 + sway, y: -14, r: 24, c: '#1e5e20' },
            { x: 18 + sway * 0.8, y: -12, r: 25, c: '#2e7d32' },
            { x: -12 + sway * 1.1, y: 16, r: 23, c: '#236e1b' },
            { x: 16 + sway * 0.7, y: 14, r: 26, c: '#2e7d32' },
            { x: sway * 0.9, y: 0, r: 28, c: '#388e3c' }
          ];

          leafOffsets.forEach(lf => {
            ctx.beginPath();
            ctx.arc(p.x + lf.x, p.y + lf.y, lf.r, 0, Math.PI * 2);
            ctx.fillStyle = lf.c;
            ctx.fill();
            ctx.strokeStyle = 'rgba(134, 239, 172, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });

          // D. Tree Trunk Center Core
          ctx.beginPath();
          ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = '#3e2415';
          ctx.fill();
          ctx.strokeStyle = '#5a3821';
          ctx.lineWidth = 2;
          ctx.stroke();

          // E. Glowing Nature Energy Core (Blossom / mystical crystal)
          const pulse = Math.sin(now * 0.006 + (p.pulsePhase || 0)) * 2;
          const blossomR = 6 + (progress * 3) + (pulse * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, blossomR, 0, Math.PI * 2);
          ctx.fillStyle = progress > 0.85 ? '#ffe600' : '#00ff88';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 14 + (progress * 12);
          ctx.fill();

          // F. Nature Life Pulse Shockwave on Spawn
          if (p.spawnFlash > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 44 + (1 - p.spawnFlash) * 40, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(56, 239, 125, ${p.spawnFlash})`;
            ctx.lineWidth = 4 * p.spawnFlash;
            ctx.shadowColor = '#00ff88';
            ctx.shadowBlur = 16;
            ctx.stroke();
          }

          // G. Natural Badge Indicator
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const badgeW = 62;
          const badgeH = 18;
          const badgeY = p.y - 60;

          ctx.fillStyle = 'rgba(8, 28, 14, 0.9)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 4);
          else ctx.rect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH);
          ctx.fill();
          ctx.strokeStyle = progress > 0.85 ? '#ffe600' : '#00ff88';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = progress > 0.85 ? '#ffe600' : '#38ef7d';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 6;
          ctx.fillText(`🌿 ${secLeft}s`, p.x, badgeY + 1);

        } else if (this.mapThemeId === 'ruined_city') {
          // ================= RUINED CITY: 2D DESTROYED BUILDING / RUIN =================
          // A. Warzone Shadow & Rubble Perimeter
          ctx.fillStyle = 'rgba(10, 8, 8, 0.55)';
          ctx.fillRect(p.x - 36, p.y - 32, 76, 72);

          // B. 5-Second Warzone Hazard Charging Ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, 42, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
          ctx.strokeStyle = progress > 0.85 ? '#ff2200' : (progress > 0.5 ? '#ff7700' : '#ffaa00');
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = ctx.strokeStyle;
          ctx.shadowBlur = progress > 0.85 ? 16 : 8;
          ctx.stroke();

          // C. Shattered Concrete Building Footprint with Jagged Breaches
          ctx.fillStyle = '#3a3c42';
          ctx.fillRect(p.x - 28, p.y - 28, 56, 56);
          ctx.strokeStyle = '#5a5d66';
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x - 28, p.y - 28, 56, 56);

          // Collapsed breach notch
          ctx.fillStyle = '#1e2024';
          ctx.beginPath();
          ctx.moveTo(p.x - 12, p.y - 28);
          ctx.lineTo(p.x + 28, p.y - 28);
          ctx.lineTo(p.x + 28, p.y + 6);
          ctx.lineTo(p.x + 8, p.y + 6);
          ctx.lineTo(p.x - 12, p.y - 8);
          ctx.closePath();
          ctx.fill();

          // D. Exposed Rusty Iron Rebars (Protruding wires/bars)
          ctx.strokeStyle = '#943d1d';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x + 26, p.y - 18);
          ctx.lineTo(p.x + 38, p.y - 24);
          ctx.moveTo(p.x + 24, p.y - 6);
          ctx.lineTo(p.x + 36, p.y - 4);
          ctx.moveTo(p.x - 18, p.y - 26);
          ctx.lineTo(p.x - 24, p.y - 36);
          ctx.moveTo(p.x - 26, p.y + 16);
          ctx.lineTo(p.x - 38, p.y + 22);
          ctx.stroke();

          // E. Yellow/Black Hazard Stripes on Parapet
          ctx.fillStyle = '#ffaa00';
          ctx.fillRect(p.x - 28, p.y + 20, 24, 7);
          ctx.fillStyle = '#111111';
          ctx.fillRect(p.x - 22, p.y + 20, 6, 7);
          ctx.fillRect(p.x - 10, p.y + 20, 6, 7);

          // F. Flashing Emergency Beacon Transmitter
          const pulse = Math.sin(now * 0.007 + (p.pulsePhase || 0)) * 2;
          const beaconR = 6 + (progress * 3) + (pulse * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, beaconR, 0, Math.PI * 2);
          ctx.fillStyle = progress > 0.85 ? '#ff2200' : '#ff7700';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 14 + (progress * 14);
          ctx.fill();

          // G. Warzone Blast Shockwave on Spawn
          if (p.spawnFlash > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 40 + (1 - p.spawnFlash) * 38, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 102, 0, ${p.spawnFlash})`;
            ctx.lineWidth = 4 * p.spawnFlash;
            ctx.shadowColor = '#ff6600';
            ctx.shadowBlur = 15;
            ctx.stroke();
          }

          // H. Hazard Badge Countdown Indicator
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const badgeW = 62;
          const badgeH = 18;
          const badgeY = p.y - 56;

          ctx.fillStyle = 'rgba(24, 14, 10, 0.92)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 4);
          else ctx.rect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH);
          ctx.fill();
          ctx.strokeStyle = progress > 0.85 ? '#ff2200' : '#ff8800';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = progress > 0.85 ? '#ff3344' : '#ffaa00';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 6;
          ctx.fillText(`⚠️ ${secLeft}s`, p.x, badgeY + 1);

        } else if (this.mapThemeId === 'volcanic_foundry') {
          // ================= VOLCANIC FOUNDRY: 2D MOLTEN LAVA CALDERA SPIRE =================
          // A. Dark Basalt Rock Shadow & Crust Base
          ctx.beginPath();
          ctx.arc(p.x, p.y, 36, 0, Math.PI * 2);
          ctx.fillStyle = '#1c0809';
          ctx.fill();
          ctx.strokeStyle = '#5a191b';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // B. 5-Second Blazing Magma Charging Progress Ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, 32, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
          ctx.strokeStyle = progress > 0.85 ? '#ffffff' : (progress > 0.5 ? '#ffcc00' : '#ff3300');
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = progress > 0.85 ? 18 : 8;
          ctx.stroke();

          // C. Inner Magma Vent & Pulsing Lava Core
          const pulse = Math.sin(now * 0.007 + (p.pulsePhase || 0)) * 2;
          const lavaR = 14 + (progress * 4) + (pulse * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, lavaR, 0, Math.PI * 2);
          ctx.fillStyle = progress > 0.85 ? '#fef08a' : '#ff4400';
          ctx.shadowColor = '#ff2200';
          ctx.shadowBlur = 16 + (progress * 14);
          ctx.fill();

          // D. Thermal Eruption Shockwave on Spawn
          if (p.spawnFlash > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 36 + (1 - p.spawnFlash) * 40, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 68, 0, ${p.spawnFlash})`;
            ctx.lineWidth = 4.5 * p.spawnFlash;
            ctx.shadowColor = '#ff4400';
            ctx.shadowBlur = 18;
            ctx.stroke();
          }

          // E. Volcanic Badge Countdown Indicator
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const badgeW = 60;
          const badgeH = 18;
          const badgeY = p.y - 54;
          ctx.fillStyle = 'rgba(28, 8, 9, 0.92)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 4);
          else ctx.rect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH);
          ctx.fill();
          ctx.strokeStyle = progress > 0.85 ? '#ff2200' : '#ff6600';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = progress > 0.85 ? '#fef08a' : '#ff7700';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 6;
          ctx.fillText(`🔥 ${secLeft}s`, p.x, badgeY + 1);

        } else if (this.mapThemeId === 'orbital_station') {
          // ================= ORBITAL STATION: 2D TITANIUM PLASMA REACTOR NODE =================
          // A. Triangular Outer Titanium Hull Flange
          ctx.beginPath();
          ctx.arc(p.x, p.y, 35, 0, Math.PI * 2);
          ctx.fillStyle = '#0f0c1c';
          ctx.fill();
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // B. 5-Second Plasma Containment Progress Ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, 31, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
          ctx.strokeStyle = progress > 0.85 ? '#f0abfc' : (progress > 0.5 ? '#c084fc' : '#a855f7');
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = progress > 0.85 ? 18 : 9;
          ctx.stroke();

          // C. Inner Deep Space Plasma Core
          const pulse = Math.sin(now * 0.006 + (p.pulsePhase || 0)) * 2;
          const plasmaR = 12 + (progress * 3.5) + (pulse * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, plasmaR, 0, Math.PI * 2);
          ctx.fillStyle = progress > 0.85 ? '#ffffff' : '#a855f7';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 14 + (progress * 12);
          ctx.fill();

          // D. Plasma Shockwave on Spawn
          if (p.spawnFlash > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 35 + (1 - p.spawnFlash) * 38, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(168, 85, 247, ${p.spawnFlash})`;
            ctx.lineWidth = 4 * p.spawnFlash;
            ctx.shadowColor = '#c084fc';
            ctx.shadowBlur = 16;
            ctx.stroke();
          }

          // E. Orbital Plasma Badge Indicator
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const badgeW = 60;
          const badgeH = 18;
          const badgeY = p.y - 52;
          ctx.fillStyle = 'rgba(15, 10, 28, 0.92)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 4);
          else ctx.rect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH);
          ctx.fill();
          ctx.strokeStyle = progress > 0.85 ? '#f0abfc' : '#a855f7';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = progress > 0.85 ? '#ffffff' : '#c084fc';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 6;
          ctx.fillText(`🛰️ ${secLeft}s`, p.x, badgeY + 1);

        } else {
          // ================= STANDARD SCI-FI CYBER OBELISK =================
          // A. Outer Metallic Foundation Ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
          ctx.fillStyle = '#080d1a';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 230, 0, 0.4)';
          ctx.lineWidth = 2;
          ctx.stroke();

          // B. 5-Second Circular Charging Progress Ring (0% -> 100% every 5s)
          ctx.beginPath();
          ctx.arc(p.x, p.y, 30, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
          ctx.strokeStyle = progress > 0.85 ? '#ff0055' : (progress > 0.5 ? '#00f0ff' : '#00aaff');
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.shadowColor = ctx.strokeStyle;
          ctx.shadowBlur = progress > 0.85 ? 16 : 8;
          ctx.stroke();

          // C. Inner Obelisk Spire Base
          ctx.beginPath();
          ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
          ctx.fillStyle = '#111726';
          ctx.fill();
          ctx.strokeStyle = '#ffe600';
          ctx.lineWidth = 2;
          ctx.stroke();

          // D. Glowing Core Crystal (Pulses and brightens as 5s approaches)
          const pulse = Math.sin(now * 0.006 + (p.pulsePhase || 0)) * 2;
          const crystalRadius = 6 + (progress * 3) + (pulse * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, crystalRadius, 0, Math.PI * 2);
          ctx.fillStyle = progress > 0.85 ? '#ff0077' : '#ffe600';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 12 + (progress * 14);
          ctx.fill();

          // E. Expanding Neon Shockwave on Robot Production Surge
          if (p.spawnFlash > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 34 + (1 - p.spawnFlash) * 36, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 240, 255, ${p.spawnFlash})`;
            ctx.lineWidth = 4 * p.spawnFlash;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 15;
            ctx.stroke();
          }

          // F. Sleek Cyber Countdown Badge (⏱️ 5.0s -> 0.0s)
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const badgeW = 56;
          const badgeH = 18;
          const badgeY = p.y - 50;

          ctx.fillStyle = 'rgba(8, 14, 28, 0.88)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 4);
          else ctx.rect(p.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH);
          ctx.fill();
          ctx.strokeStyle = progress > 0.85 ? 'rgba(255, 0, 85, 0.8)' : 'rgba(0, 240, 255, 0.7)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = progress > 0.85 ? '#ff3366' : '#00f0ff';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 6;
          ctx.fillText(`⚡ ${secLeft}s`, p.x, badgeY + 1);
        }

        ctx.restore();
      }
    }

    // 4. Floating Puzzle Particles (Active for Isagi Meta-Vision skins)
    const isIsagiSkin = this.player && (this.player.skinId === 'isagi_yoichi' || this.player.skinId === 'isagi_puzzle');
    if (isIsagiSkin) {
      this.updateAndDrawPuzzleFloor(ctx, this.arenaWidth, this.arenaHeight);
    }

    // 5. Decals
    particleSystem.drawDecals(ctx);

    // 6. Meta-Vision
    this.drawMetaVisionRadar(ctx);

    // 7. Pickups
    this.pickups.forEach(p => p.draw(ctx));

    // 8. Enemies
    this.enemies.forEach(e => e.draw(ctx, this.mapThemeId));

    // 9. Enemy Projectiles
    this.enemyProjectiles.forEach(ep => ep.draw(ctx));

    // 10. Local Player, PvP Player 2, and Online Remote Players
    this.player.draw(ctx);
    if (this.gameMode === 'pvp_duel' && this.player2 && !this.player2.dead) {
      this.player2.draw(ctx);
    }

    // Remote Players in Online Multiplayer Modes
    if ((this.gameMode === 'online_1v1' || this.gameMode === 'online_ffa') && window.networkManager) {
      const remotes = Array.from(window.networkManager.remotePlayers.values());
      for (const rp of remotes) {
        if (rp.hp <= 0) continue;
        ctx.save();
        ctx.translate(rp.x, rp.y);
        ctx.rotate(rp.angle || 0);

        const rSkin = rp.skin || { color: '#ff0055' };
        const rColor = (typeof rSkin === 'string' && rSkin.startsWith('#')) ? rSkin : (rSkin.color || '#ff0055');

        // Chassis
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = rColor;
        ctx.stroke();

        // Gun barrel
        ctx.fillStyle = rColor;
        ctx.fillRect(10, -4, 16, 8);

        // Core / Visor
        ctx.beginPath();
        ctx.arc(4, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.restore();

        // Nickname & HP Bar above head
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Outfit, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(rp.nickname || 'Enemy', rp.x, rp.y - 28);

        // HP Bar
        const barW = 38;
        const hpRatio = Math.max(0, rp.hp / (rp.maxHp || 200));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(rp.x - barW / 2, rp.y - 23, barW, 4);
        ctx.fillStyle = rColor;
        ctx.fillRect(rp.x - barW / 2, rp.y - 23, barW * hpRatio, 4);
        ctx.restore();
      }
    }

    // 11. Player Projectiles
    this.playerProjectiles.forEach(p => p.draw(ctx));
    if (this.player2Projectiles) {
      this.player2Projectiles.forEach(p => p.draw(ctx));
    }

    // 12. Particles & Damage Numbers
    particleSystem.drawParticles(ctx);

    ctx.restore(); // Restore world camera translation
    ctx.restore(); // Restore shake

    if (this.isScoped) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = 'rgba(4, 12, 26, 0.78)';
      ctx.fillRect(18, 18, 112, 24);
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 12px Outfit, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🔍 ZOOM ${effectiveZoom.toFixed(1)}x`, 74, 30);
      ctx.restore();
    }
  }
}

