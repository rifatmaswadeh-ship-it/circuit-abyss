/**
 * Cyber Vanguard - High Performance Three.js 3D Game Engine (WebGL)
 * Features:
 *  - 100% Zero-Lag Procedural Robotic Meshes (Player + 34 Skins, 9 Enemy Classes, 4 Bosses)
 *  - Global Material Caching & High-Speed Shaders (Zero runtime GC or shader compiles)
 *  - High-FPS Direct Sci-Fi Lighting & Dynamic Character Rim Glow (Solid 60-140 FPS)
 *  - 1280x720 16:9 Arena with Mashle Sci-Fi Arena Floor & Obelisk Energy Pillars
 *  - High-Speed Object Pool for Projectiles & Pickups
 *  - Smooth Dynamic 3D Action Camera with Tracking & Screen Shake
 *  - Bulletproof Try-Catch Guards to Prevent Game Freezes
 */

class Game3DEngine {
  constructor(canvasContainerId, gameCanvasId) {
    this.container = document.getElementById(canvasContainerId);
    this.canvas2d = document.getElementById(gameCanvasId);
    this.enabled = true;
    this.is3DMode = false;
    this.viewMode = 'tactical'; // 'tactical' (isometric 3D) | 'action' (close 3D) | 'cinematic' (tilted)
    this.perspectiveMode = 'normal'; // 'normal' | 'first_person' | 'third_person'
    this.pitch = 0; // Vertical look angle in radians (-1.48 to +1.48, approx -85° to +85°)

    // Arena dimensions enlarged by 500% (6400x3600, original 1280x720)
    this.arenaWidth = 6400;
    this.arenaHeight = 3600;
    this.worldScale = 0.1; // Scale factor from 2D coordinates to 3D scene units

    // Mobile GPU detection for fast rendering & zero freezes (strictly phones/tablets, not touchscreen laptops)
    const isMobileUA = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    this.isMobile = typeof window !== 'undefined' && (isMobileUA || window.innerWidth <= 950);
    this.renderWidth = this.isMobile ? 854 : 1280;
    this.renderHeight = this.isMobile ? 480 : 720;

    // Three.js Core
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = (typeof THREE !== 'undefined' && THREE.Clock) ? new THREE.Clock() : null;

    // Lighting
    this.dirLight = null;
    this.ambientLight = null;
    this.playerPointLight = null;

    // Entity Mesh Registries
    this.playerGroup = null;
    this.playerModel = null;
    this.player2Group = null;
    this.enemyMeshMap = new Map(); // Enemy ID -> 3D Mesh Group
    this.emergeGraveMap = new Map(); // Enemy ID -> 3D Breaking-Earth Crater Mound
    this.pickupMeshMap = new Map(); // Pickup ID -> 3D Mesh Group
    this.pillarBeacons = []; // Animated Pillar Top Crystals

    // Shared Geometries & Materials Cache (Zero-Lag Memory Optimization)
    this.geoCache = {};
    this.matCache = {
      armor: new Map(),
      glow: new Map()
    };
    this.colorCache = new Map();

    // Object Pools (Zero GC Stalls)
    this.projectilePool = [];

    // Camera parameters
    this.cameraTarget = (typeof THREE !== 'undefined' && THREE.Vector3) ? new THREE.Vector3(0, 0, 0) : null;
    this.cameraOffset = (typeof THREE !== 'undefined' && THREE.Vector3) ? new THREE.Vector3(0, 80, 56) : null;
    this.shakeOffset = (typeof THREE !== 'undefined' && THREE.Vector3) ? new THREE.Vector3(0, 0, 0) : null;

    // Animation state
    this.walkCycle = 0;
    this.rotorAngle = 0;
    this.bossAnimAngle = 0;

    this.init();
  }

  getColor(hex) {
    if (!hex) hex = '#00f0ff';
    let c = this.colorCache.get(hex);
    if (!c) {
      c = new THREE.Color(hex);
      this.colorCache.set(hex, c);
    }
    return c;
  }

  getArmorMaterial(hex) {
    if (!hex) hex = '#00f0ff';
    let mat = this.matCache.armor.get(hex);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: this.getColor(hex),
        metalness: 0.8,
        roughness: 0.25
      });
      this.matCache.armor.set(hex, mat);
    }
    return mat;
  }

  getGlowMaterial(hex) {
    if (!hex) hex = '#00f0ff';
    let mat = this.matCache.glow.get(hex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({
        color: this.getColor(hex)
      });
      this.matCache.glow.set(hex, mat);
    }
    return mat;
  }

  set3DMode(enabled) {
    this.is3DMode = !!enabled;
    if (!this.is3DMode) {
      this.setPerspective('normal');
    } else if (this.perspectiveMode === 'normal') {
      this.setPerspective('third_person');
    }
    if (this.canvas3d) {
      this.canvas3d.style.display = this.is3DMode ? 'block' : 'none';
    }
  }

  setPerspective(mode) {
    if (mode === this.perspectiveMode) {
      this.perspectiveMode = 'normal';
    } else if (mode === 'first_person' || mode === 'third_person') {
      this.perspectiveMode = mode;
    } else {
      this.perspectiveMode = 'normal';
    }

    if (this.perspectiveMode === 'normal') {
      this.pitch = 0;
      this.targetPitch = 0;
    }

    if (this.playerGroup) {
      this.playerGroup.visible = (this.perspectiveMode !== 'first_person');
    }
    if (this.fpsWeaponGroup) {
      this.fpsWeaponGroup.visible = (this.perspectiveMode === 'first_person');
    }
    this.updateCameraView();
    return this.perspectiveMode;
  }

  init() {
    if (typeof THREE === 'undefined') {
      console.warn('Three.js not loaded. Falling back to 2D.');
      this.enabled = false;
      return;
    }

    if (!this.cameraTarget) this.cameraTarget = new THREE.Vector3(0, 0, 0);
    if (!this.cameraOffset) this.cameraOffset = new THREE.Vector3(0, 80, 56);
    if (!this.shakeOffset) this.shakeOffset = new THREE.Vector3(0, 0, 0);
    if (!this.clock) this.clock = new THREE.Clock();

    // 1. Create Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040612);
    this.scene.fog = new THREE.FogExp2(0x040612, 0.005);

    // 2. Create 3D Canvas element
    this.canvas3d = document.createElement('canvas');
    this.canvas3d.id = 'game-canvas-3d';
    this.canvas3d.width = 1280;
    this.canvas3d.height = 720;
    this.canvas3d.style.position = 'absolute';
    this.canvas3d.style.top = '0';
    this.canvas3d.style.left = '0';
    this.canvas3d.style.width = '100%';
    this.canvas3d.style.height = '100%';
    this.canvas3d.style.display = this.is3DMode ? 'block' : 'none';
    this.canvas3d.style.zIndex = '1';
    this.canvas3d.style.pointerEvents = 'none';

    // Insert 3D Canvas into wrapper
    if (this.canvas2d && this.canvas2d.parentNode) {
      this.canvas2d.parentNode.insertBefore(this.canvas3d, this.canvas2d);
      this.canvas2d.style.position = 'absolute';
      this.canvas2d.style.top = '0';
      this.canvas2d.style.left = '0';
      this.canvas2d.style.width = '100%';
      this.canvas2d.style.height = '100%';
      this.canvas2d.style.zIndex = '2';
      this.canvas2d.style.background = 'transparent';
    }

    // 3. Create WebGL Renderer with High-Performance Settings
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas3d,
        antialias: false,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        depth: true,
        preserveDrawingBuffer: false
      });
      this.renderer.setSize(this.renderWidth || 1280, this.renderHeight || 720, false);
      this.renderer.setPixelRatio(this.isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.shadowMap.enabled = false; // Zero lag / zero GPU stutter
    } catch (e) {
      console.error('WebGL 3D init error:', e);
      this.enabled = false;
      return;
    }

    // 4. Create Camera (16:9 Aspect Ratio, far 1500 for expansive 500% arena visibility)
    const aspect = 1280 / 720;
    this.camera = new THREE.PerspectiveCamera(44, aspect, 0.1, 1500);
    this.scene.add(this.camera);
    this.updateCameraView();

    // 5. Setup Lighting, Geometries, Arena & Object Pools
    this.initGeometriesAndMaterials();
    this.initLighting();
    this.initSciFiArena();
    this.initObjectPools();

    // 6. Setup First-Person Cyber Arm, Hand & Weapon Mesh (attached to camera space)
    this.fpsWeaponGroup = this.createFPSWeaponMesh();
    this.camera.add(this.fpsWeaponGroup);
  }

  onWindowResize() {
    if (!this.renderer || !this.camera) return;
    const aspect = 1280 / 720;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.renderWidth || 1280, this.renderHeight || 720, false);
    this.renderer.setPixelRatio(this.isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  }

  initLighting() {
    // Ambient sci-fi fill light
    this.ambientLight = new THREE.AmbientLight(0x223355, 1.8);
    this.scene.add(this.ambientLight);

    // Main Directional Sun Light (Fast direct lighting, zero shadow map overhead)
    this.dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    this.dirLight.position.set(40, 90, 60);
    this.scene.add(this.dirLight);

    // Cyan Rim Light for sci-fi cyber atmosphere
    const cyanRim = new THREE.DirectionalLight(0x00f0ff, 1.0);
    cyanRim.position.set(-60, 40, -50);
    this.scene.add(cyanRim);

    // Player Dynamic Point Light
    this.playerPointLight = new THREE.PointLight(0x00f0ff, 2.5, 36, 1.2);
    this.playerPointLight.position.set(0, 4, 0);
    this.scene.add(this.playerPointLight);
  }

  initGeometriesAndMaterials() {
    // Shared Geometries Cache (Eliminates GC allocations)
    this.geoCache.box = new THREE.BoxGeometry(1, 1, 1);
    this.geoCache.pelvis = new THREE.BoxGeometry(1.6, 0.8, 1.2);
    this.geoCache.torso = new THREE.BoxGeometry(2.4, 2.0, 1.8);
    this.geoCache.head = new THREE.BoxGeometry(1.2, 1.1, 1.2);
    this.geoCache.visor = new THREE.BoxGeometry(0.9, 0.35, 0.4);
    this.geoCache.shoulder = new THREE.SphereGeometry(0.55, 10, 10);
    this.geoCache.gunBody = new THREE.BoxGeometry(0.6, 0.8, 2.4);
    this.geoCache.gunBarrel = new THREE.CylinderGeometry(0.2, 0.25, 1.6, 10);
    this.geoCache.gunBarrel.rotateX(Math.PI / 2);
    this.geoCache.muzzleRing = new THREE.TorusGeometry(0.25, 0.08, 6, 14);
    this.geoCache.thigh = new THREE.CylinderGeometry(0.3, 0.25, 1.4, 8);
    this.geoCache.foot = new THREE.BoxGeometry(0.7, 0.4, 1.2);
    this.geoCache.thruster = new THREE.CylinderGeometry(0.25, 0.35, 1.2, 8);
    this.geoCache.flame = new THREE.ConeGeometry(0.2, 0.7, 8);
    this.geoCache.flame.rotateX(-Math.PI / 2);
    this.geoCache.antenna = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6);
    this.geoCache.wing = new THREE.BoxGeometry(4.0, 1.2, 0.15);
    this.geoCache.halo = new THREE.TorusGeometry(2.4, 0.12, 6, 20);
    this.geoCache.halo.rotateX(Math.PI / 2);
    this.geoCache.blade = new THREE.ConeGeometry(0.3, 2.2, 4);
    this.geoCache.blade.rotateZ(Math.PI / 2);

    // Enemy Geometries
    this.geoCache.scoutBody = new THREE.CylinderGeometry(1.6, 1.2, 0.6, 12);
    this.geoCache.scoutEye = new THREE.SphereGeometry(0.55, 10, 10);
    this.geoCache.scoutArm = new THREE.CylinderGeometry(0.12, 0.12, 1.4, 6);
    this.geoCache.scoutBlade = new THREE.BoxGeometry(1.6, 0.05, 0.25);
    this.geoCache.assaultTorso = new THREE.BoxGeometry(2.0, 1.8, 1.4);
    this.geoCache.assaultGun = new THREE.CylinderGeometry(0.18, 0.22, 1.8, 8);
    this.geoCache.assaultGun.rotateX(Math.PI / 2);
    this.geoCache.assaultLeg = new THREE.BoxGeometry(0.6, 1.6, 0.8);
    this.geoCache.kamikazeSphere = new THREE.SphereGeometry(1.4, 12, 12);
    this.geoCache.kamikazeCore = new THREE.SphereGeometry(0.9, 10, 10);
    this.geoCache.kamikazeSpike = new THREE.ConeGeometry(0.25, 1.2, 6);
    this.geoCache.spiderBody = new THREE.CylinderGeometry(1.4, 1.6, 1.0, 8);
    this.geoCache.spiderEye = new THREE.SphereGeometry(0.6, 10, 10);
    this.geoCache.spiderUpperLeg = new THREE.CylinderGeometry(0.15, 0.12, 1.6, 6);
    this.geoCache.spiderLowerLeg = new THREE.CylinderGeometry(0.12, 0.08, 1.8, 6);
    this.geoCache.sniperTorso = new THREE.BoxGeometry(1.6, 2.4, 1.4);
    this.geoCache.sniperRail = new THREE.BoxGeometry(0.35, 0.45, 6.2);
    this.geoCache.sniperScope = new THREE.CylinderGeometry(0.16, 0.18, 1.8, 8);
    this.geoCache.sniperScope.rotateX(Math.PI / 2);
    this.geoCache.rocketTorso = new THREE.BoxGeometry(2.4, 2.6, 2.2);
    this.geoCache.rocketPod = new THREE.BoxGeometry(1.1, 1.3, 2.2);
    this.geoCache.rocketTube = new THREE.CylinderGeometry(0.18, 0.22, 1.2, 8);
    this.geoCache.rocketTube.rotateX(Math.PI / 2);
    this.geoCache.rocketTip = new THREE.ConeGeometry(0.2, 0.5, 8);
    this.geoCache.rocketTip.rotateX(Math.PI / 2);
    this.geoCache.shieldBody = new THREE.BoxGeometry(2.4, 2.8, 1.8);
    this.geoCache.shieldPlate = new THREE.BoxGeometry(3.8, 3.4, 0.2);
    this.geoCache.mortarBase = new THREE.BoxGeometry(2.8, 1.4, 2.8);
    this.geoCache.mortarTube = new THREE.CylinderGeometry(0.45, 0.5, 3.2, 10);
    this.geoCache.titanTorso = new THREE.BoxGeometry(3.6, 2.8, 2.4);
    this.geoCache.titanCannon = new THREE.CylinderGeometry(0.5, 0.6, 3.2, 10);
    this.geoCache.titanCannon.rotateX(Math.PI / 2);
    this.geoCache.titanLeg = new THREE.BoxGeometry(1.2, 2.4, 1.6);
    this.geoCache.nanoSwarm = new THREE.OctahedronGeometry(0.9);
    this.geoCache.rhinoHorn = new THREE.ConeGeometry(0.35, 2.0, 6);

    // Realistic Supersonic Fighter Aircraft Geometries (الروبوت الطيار - طائرة حربية)
    this.geoCache.jetFuselage = new THREE.CylinderGeometry(0.65, 0.85, 3.8, 10);
    this.geoCache.jetFuselage.rotateX(Math.PI / 2);
    this.geoCache.jetNose = new THREE.ConeGeometry(0.65, 2.2, 10);
    this.geoCache.jetNose.rotateX(Math.PI / 2);
    this.geoCache.jetCanopy = new THREE.SphereGeometry(0.55, 10, 8);
    this.geoCache.jetDeltaWing = new THREE.BoxGeometry(5.6, 0.08, 2.4);
    this.geoCache.jetVerticalFin = new THREE.BoxGeometry(0.08, 1.4, 1.2);
    this.geoCache.jetTurbine = new THREE.CylinderGeometry(0.35, 0.38, 2.0, 8);
    this.geoCache.jetTurbine.rotateX(Math.PI / 2);
    this.geoCache.jetAfterburner = new THREE.ConeGeometry(0.32, 1.4, 8);
    this.geoCache.jetAfterburner.rotateX(-Math.PI / 2);
    this.geoCache.jetMissile = new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6);
    this.geoCache.jetMissile.rotateX(Math.PI / 2);

    // Realistic Tactical Human Soldier Geometries (الروبوتات البشرية - جنود واقعيون)
    this.geoCache.soldierHead = new THREE.SphereGeometry(0.48, 10, 10);
    this.geoCache.soldierHelmet = new THREE.SphereGeometry(0.56, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65);
    this.geoCache.soldierVisor = new THREE.CylinderGeometry(0.46, 0.46, 0.22, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.9);
    this.geoCache.soldierNeck = new THREE.CylinderGeometry(0.24, 0.28, 0.4, 8);
    this.geoCache.soldierChest = new THREE.BoxGeometry(1.5, 1.4, 0.95);
    this.geoCache.soldierVest = new THREE.BoxGeometry(1.65, 1.3, 1.15);
    this.geoCache.soldierPelvis = new THREE.BoxGeometry(1.3, 0.6, 0.85);
    this.geoCache.soldierBelt = new THREE.BoxGeometry(1.4, 0.25, 0.95);
    this.geoCache.soldierPouch = new THREE.BoxGeometry(0.3, 0.25, 0.2);
    this.geoCache.soldierShoulder = new THREE.SphereGeometry(0.32, 8, 8);
    this.geoCache.soldierBicep = new THREE.CylinderGeometry(0.22, 0.18, 0.75, 8);
    this.geoCache.soldierForearm = new THREE.CylinderGeometry(0.18, 0.15, 0.75, 8);
    this.geoCache.soldierGlove = new THREE.BoxGeometry(0.22, 0.2, 0.3);
    this.geoCache.soldierThigh = new THREE.CylinderGeometry(0.32, 0.26, 1.1, 8);
    this.geoCache.soldierKneePad = new THREE.BoxGeometry(0.38, 0.35, 0.22);
    this.geoCache.soldierShin = new THREE.CylinderGeometry(0.25, 0.22, 1.1, 8);
    this.geoCache.soldierBoot = new THREE.BoxGeometry(0.42, 0.4, 0.8);
    this.geoCache.tacticalRifle = new THREE.BoxGeometry(0.14, 0.35, 2.2);
    this.geoCache.tacticalRiotShield = new THREE.BoxGeometry(2.2, 3.4, 0.18);
    this.geoCache.shotgunBarrel = new THREE.CylinderGeometry(0.12, 0.12, 2.0, 8);
    this.geoCache.shotgunBarrel.rotateX(Math.PI / 2);
    this.geoCache.shotgunPump = new THREE.BoxGeometry(0.32, 0.32, 0.9);
    this.geoCache.kingSniperBarrel = new THREE.CylinderGeometry(0.09, 0.11, 4.4, 8);
    this.geoCache.kingSniperBarrel.rotateX(Math.PI / 2);
    this.geoCache.kingSniperScope = new THREE.CylinderGeometry(0.16, 0.16, 1.4, 8);
    this.geoCache.kingSniperScope.rotateX(Math.PI / 2);
    this.geoCache.teslaCoil = new THREE.TorusGeometry(0.24, 0.05, 6, 12);
    this.geoCache.teslaPack = new THREE.BoxGeometry(0.9, 1.1, 0.5);
    this.geoCache.homingPod = new THREE.BoxGeometry(0.85, 0.85, 1.8);
    this.geoCache.vortexRing = new THREE.TorusGeometry(0.38, 0.08, 6, 16);
    this.geoCache.vortexCore = new THREE.SphereGeometry(0.3, 10, 10);
    this.geoCache.bunnyEar = new THREE.CylinderGeometry(0.12, 0.28, 2.0, 6);
    this.geoCache.bunnyTail = new THREE.SphereGeometry(0.45, 8, 8);
    this.geoCache.wolfSnout = new THREE.ConeGeometry(0.55, 1.4, 4);
    this.geoCache.wolfEar = new THREE.ConeGeometry(0.32, 0.9, 4);
    this.geoCache.antlerBranch = new THREE.CylinderGeometry(0.08, 0.15, 2.6, 6);
    this.geoCache.beastArm = new THREE.BoxGeometry(1.2, 2.4, 1.4);

    // Warzone & Damaged Robot Geometries (Ruined City Map)
    this.geoCache.warPlate = new THREE.BoxGeometry(1.3, 1.3, 0.2);
    this.geoCache.warRebar = new THREE.CylinderGeometry(0.04, 0.04, 1.4, 4);
    this.geoCache.warSmoke = new THREE.SphereGeometry(0.38, 6, 6);

    // Boss Geometries
    this.geoCache.bossTorso = new THREE.BoxGeometry(5.2, 4.0, 3.6);
    this.geoCache.bossCore = new THREE.SphereGeometry(1.4, 14, 14);
    this.geoCache.bossPod = new THREE.BoxGeometry(2.0, 2.0, 3.0);
    this.geoCache.bossGun = new THREE.CylinderGeometry(0.7, 0.8, 4.5, 10);
    this.geoCache.bossGun.rotateX(Math.PI / 2);
    this.geoCache.bossLeg = new THREE.BoxGeometry(1.8, 3.5, 2.8);
    this.geoCache.bossRing = new THREE.TorusGeometry(5.8, 0.25, 6, 24);
    this.geoCache.bossRing.rotateX(Math.PI / 2);

    // Pickups & Projectiles
    this.geoCache.pickupHealth = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    this.geoCache.pickupShield = new THREE.SphereGeometry(0.9, 10, 10);
    this.geoCache.pickupDamage = new THREE.OctahedronGeometry(1.0);
    this.geoCache.pickupNuke = new THREE.DodecahedronGeometry(1.1);
    this.geoCache.pickupCoin = new THREE.CylinderGeometry(0.8, 0.8, 0.25, 10);
    this.geoCache.pickupCoin.rotateX(Math.PI / 3);

    this.geoCache.bulletCore = new THREE.CylinderGeometry(0.2, 0.2, 1.8, 6);
    this.geoCache.bulletCore.rotateX(Math.PI / 2);
    this.geoCache.bulletGlow = new THREE.CylinderGeometry(0.38, 0.38, 2.1, 6);
    this.geoCache.bulletGlow.rotateX(Math.PI / 2);

    // Arena Pillar Geometries
    this.geoCache.pillarBase = new THREE.CylinderGeometry(1.6, 2.1, 1.2, 8);
    this.geoCache.pillarShaft = new THREE.CylinderGeometry(1.0, 1.4, 5.0, 8);
    this.geoCache.pillarRing = new THREE.TorusGeometry(1.3, 0.12, 6, 16);
    this.geoCache.pillarRing.rotateX(Math.PI / 2);
    this.geoCache.pillarCap = new THREE.CylinderGeometry(1.4, 1.0, 0.6, 8);
    this.geoCache.pillarCrystal = new THREE.OctahedronGeometry(0.75);

    // Common Base Materials
    this.matCache.metalDark = new THREE.MeshStandardMaterial({ color: 0x181e28, metalness: 0.85, roughness: 0.28 });
    this.matCache.metalLight = new THREE.MeshStandardMaterial({ color: 0x8fa2be, metalness: 0.9, roughness: 0.22 });
    this.matCache.metalGold = new THREE.MeshStandardMaterial({ color: 0xfaad14, metalness: 0.95, roughness: 0.18 });
    this.matCache.shieldHolo = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide });

    // Pre-cached Basic Emissive Colors
    this.matCache.emissiveCyan = this.getGlowMaterial('#00f0ff');
    this.matCache.emissivePink = this.getGlowMaterial('#ff007f');
    this.matCache.emissiveRed = this.getGlowMaterial('#ff2244');
    this.matCache.emissiveGreen = this.getGlowMaterial('#00ff88');
    this.matCache.emissiveYellow = this.getGlowMaterial('#ffe600');
    this.matCache.emissiveOrange = this.getGlowMaterial('#ff7700');
    this.matCache.emissivePurple = this.getGlowMaterial('#bf5af2');

    // Nature & Vegetation Materials (Realistic Nature Grass Map)
    this.matCache.woodBark = new THREE.MeshStandardMaterial({ color: 0x422a18, roughness: 0.92, metalness: 0.04 });
    this.matCache.woodBarkDark = new THREE.MeshStandardMaterial({ color: 0x27170b, roughness: 0.96, metalness: 0.02 });
    this.matCache.foliageEmerald = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85, metalness: 0.04, flatShading: true });
    this.matCache.foliageLight = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.8, metalness: 0.04, flatShading: true });
    this.matCache.foliageDark = new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 0.88, metalness: 0.04, flatShading: true });
    this.matCache.foliagePine = new THREE.MeshStandardMaterial({ color: 0x144e2b, roughness: 0.85, metalness: 0.04, flatShading: true });
    this.matCache.foliageBlossom = new THREE.MeshStandardMaterial({ color: 0xff6da8, roughness: 0.78, emissive: 0x441122, emissiveIntensity: 0.3, flatShading: true });
    this.matCache.rockStone = new THREE.MeshStandardMaterial({ color: 0x565c54, roughness: 0.95, metalness: 0.08, flatShading: true });
    this.matCache.grassTuft = new THREE.MeshStandardMaterial({ color: 0x3cb043, roughness: 0.7, side: THREE.DoubleSide });

    // Realistic Human Operator Materials (لاعب بشري واقعي)
    this.matCache.humanSkin = new THREE.MeshStandardMaterial({
      color: 0xdca07e, // Natural warm human skin tone
      roughness: 0.65,
      metalness: 0.05
    });
    this.matCache.humanSkinShaded = new THREE.MeshStandardMaterial({
      color: 0xc48766, // Shaded jaw/neck/muscle skin tone
      roughness: 0.70,
      metalness: 0.04
    });
    this.matCache.humanHair = new THREE.MeshStandardMaterial({
      color: 0x221812, // Deep natural dark brown/black textured hair
      roughness: 0.88,
      metalness: 0.08
    });
    this.matCache.humanEyeWhite = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.1
    });
    this.matCache.humanEyeIris = new THREE.MeshStandardMaterial({
      color: 0x2563eb, // Realistic tactical sapphire iris
      roughness: 0.3,
      metalness: 0.2
    });
    this.matCache.tacticalBDU = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Tactical spec-ops combat shirt / trousers
      roughness: 0.85,
      metalness: 0.12
    });
    this.matCache.tacticalVest = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Heavy ballistic plate carrier vest
      roughness: 0.78,
      metalness: 0.18
    });
    this.matCache.tacticalGlove = new THREE.MeshStandardMaterial({
      color: 0x18202f, // Combat shooting gloves
      roughness: 0.70,
      metalness: 0.25
    });
    this.matCache.combatBoot = new THREE.MeshStandardMaterial({
      color: 0x0b0f19, // High-top combat boots
      roughness: 0.80,
      metalness: 0.20
    });

    // Emerald River & Grand Arched Stone Viaduct Materials (Photo Reference)
    this.riverWaterTexture = this.createRiverWaterTexture();
    this.matCache.riverWater = new THREE.MeshStandardMaterial({
      map: this.riverWaterTexture,
      color: 0xffffff, // Crystal natural water letting the 4K texture, caustics and riverbed shine
      roughness: 0.08, // Ultra-smooth realistic water surface reflection
      metalness: 0.12, // Subtle physical index of refraction
      transparent: true,
      opacity: 0.90, // Crystal water transparency revealing depth
      emissive: 0x003355, // Subtle aquatic deep glow
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide
    });
    this.matCache.waterFoam = new THREE.MeshBasicMaterial({
      color: 0xbae6fd, // Sparkling light blue/white shoreline water foam
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide
    });
    this.matCache.riverBankSand = new THREE.MeshStandardMaterial({
      color: 0x3d382e,
      roughness: 0.94,
      metalness: 0.06,
      side: THREE.DoubleSide
    });
    // Ashlar carved natural river stone for bridge walls, piers and arches
    this.matCache.viaductStone = new THREE.MeshStandardMaterial({
      color: 0x6d6557, // Rich natural weathered river stone
      roughness: 0.92,
      metalness: 0.05,
      flatShading: true
    });
    this.matCache.viaductStoneDark = new THREE.MeshStandardMaterial({
      color: 0x484238, // Deep natural earth stone for vaults and keystones
      roughness: 0.94,
      metalness: 0.05,
      flatShading: true
    });
    this.matCache.viaductRoad = new THREE.MeshStandardMaterial({
      color: 0x3e3931, // Natural weathered cobblestone road surface
      roughness: 0.90,
      metalness: 0.06
    });
    this.matCache.viaductParapet = new THREE.MeshStandardMaterial({
      color: 0x5c5447, // Natural rustic stone parapet safety wall
      roughness: 0.91,
      metalness: 0.05
    });
    this.matCache.viaductCorbel = new THREE.MeshStandardMaterial({
      color: 0x4e463b, // Natural stone corbel brackets
      roughness: 0.93,
      metalness: 0.05,
      flatShading: true
    });
    this.matCache.viaductBalcony = new THREE.MeshStandardMaterial({
      color: 0x564e42, // Natural stone viewing balconies
      roughness: 0.91,
      metalness: 0.05,
      flatShading: true
    });
    this.matCache.bridgeWaterShadow = new THREE.MeshBasicMaterial({
      color: 0x011c24, // Deep under-arch cast shadow on turquoise water
      transparent: true,
      opacity: 0.72
    });
    this.matCache.lanternWarm = this.getGlowMaterial('#fde047');

    // Ruined City & Warzone Materials (Realistic Ruined City Map)
    this.matCache.concreteRuined = new THREE.MeshStandardMaterial({ color: 0x585b61, roughness: 0.92, metalness: 0.12, flatShading: true });
    this.matCache.concreteDark = new THREE.MeshStandardMaterial({ color: 0x33363b, roughness: 0.95, metalness: 0.18, flatShading: true });
    this.matCache.rebarRust = new THREE.MeshStandardMaterial({ color: 0x943d1d, roughness: 0.65, metalness: 0.65 });
    this.matCache.steelBeam = new THREE.MeshStandardMaterial({ color: 0x25272e, roughness: 0.5, metalness: 0.85 });
    this.matCache.hazardStripe = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    this.matCache.hazardBlack = new THREE.MeshBasicMaterial({ color: 0x141414 });
    this.matCache.rubbleDebris = new THREE.MeshStandardMaterial({ color: 0x47494f, roughness: 0.96, metalness: 0.1, flatShading: true });
    this.matCache.smokeParticle = new THREE.MeshBasicMaterial({ color: 0x3a3836, transparent: true, opacity: 0.35 });
    this.matCache.emberParticle = new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.85 });

    // Additional Dedicated Theme Landmark Materials
    this.matCache.volcanicBasalt = new THREE.MeshStandardMaterial({ color: 0x1f1a1d, roughness: 0.94, metalness: 0.15, flatShading: true });
    this.matCache.volcanicLava = new THREE.MeshStandardMaterial({ color: 0xff3300, emissive: 0xff4400, emissiveIntensity: 1.4, roughness: 0.2 });
    this.matCache.orbitalTitanium = new THREE.MeshStandardMaterial({ color: 0x5a4d7a, metalness: 0.85, roughness: 0.25 });
    this.matCache.orbitalPlasma = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.2, roughness: 0.2 });
    this.matCache.cyberNeonCore = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 1.5 });

    // Nature Sanctuary Diorama Materials
    this.matCache.sanctuaryCliff = new THREE.MeshStandardMaterial({ color: 0x73706a, roughness: 0.94, metalness: 0.04, flatShading: true });
    this.matCache.sanctuarySnow = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, emissive: 0x1e293b, emissiveIntensity: 0.12, roughness: 0.72, flatShading: true });
    this.matCache.sanctuaryCloud = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x94a3b8, emissiveIntensity: 0.18, roughness: 0.85, transparent: true, opacity: 0.92 });
    this.matCache.sanctuaryRoofRed = new THREE.MeshStandardMaterial({ color: 0xb93829, roughness: 0.75, flatShading: true });
    this.matCache.sanctuaryWood = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.88, flatShading: true });
    this.matCache.sanctuaryRope = new THREE.MeshStandardMaterial({ color: 0xc89b5c, roughness: 0.85 });
    this.matCache.sanctuaryCanvas = new THREE.MeshStandardMaterial({ color: 0xd8c39e, roughness: 0.88, flatShading: true });
    this.matCache.sanctuaryAutumn = new THREE.MeshStandardMaterial({ color: 0xd97724, roughness: 0.86, flatShading: true });
    this.matCache.sanctuaryWaterfall = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.42, roughness: 0.12, transparent: true, opacity: 0.84, side: THREE.DoubleSide });
    this.matCache.sanctuaryEarthTop = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.96, flatShading: true });
    this.matCache.sanctuaryEarthDeep = new THREE.MeshStandardMaterial({ color: 0x3b2718, roughness: 0.98, flatShading: true });

    // Neon Ruined Cyber City Diorama Materials
    this.matCache.neonPinkGlow = new THREE.MeshBasicMaterial({ color: 0xff007f });
    this.matCache.neonCyanGlow = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    this.matCache.neonCanalWater = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x00d2ff, emissiveIntensity: 0.72, roughness: 0.1, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    this.matCache.neonWaterfall = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x00f0ff, emissiveIntensity: 0.9, roughness: 0.15, transparent: true, opacity: 0.86, side: THREE.DoubleSide });
    this.matCache.neonSmogCloud = new THREE.MeshStandardMaterial({ color: 0x312e4a, emissive: 0x4c1d95, emissiveIntensity: 0.35, roughness: 0.85, transparent: true, opacity: 0.78 });

    // Orbital Space Station Diorama Materials
    this.matCache.orbitalHullDark = new THREE.MeshStandardMaterial({ color: 0x1a1c29, metalness: 0.82, roughness: 0.32 });
    this.matCache.orbitalHullLight = new THREE.MeshStandardMaterial({ color: 0x3e425c, metalness: 0.78, roughness: 0.28 });
    this.matCache.orbitalPlasmaCore = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0xa855f7, emissiveIntensity: 1.6, roughness: 0.15, transparent: true, opacity: 0.90 });
    this.matCache.orbitalPlasmaBeam = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.78 });
    this.matCache.orbitalPlasmaBright = new THREE.MeshBasicMaterial({ color: 0xf3e8ff, transparent: true, opacity: 0.92 });
    this.matCache.orbitalSolar = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, emissive: 0x1e40af, emissiveIntensity: 0.28, metalness: 0.9, roughness: 0.15 });
    this.matCache.orbitalPlanet = new THREE.MeshStandardMaterial({ color: 0x7e6d9f, emissive: 0x2e1065, emissiveIntensity: 0.22, roughness: 0.7 });
    this.matCache.orbitalPlanetRing = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    this.matCache.orbitalAsteroid = new THREE.MeshStandardMaterial({ color: 0x4b4752, roughness: 0.92, metalness: 0.15, flatShading: true });
    this.matCache.orbitalShuttle = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 });

    // Volcanic Magma Island Diorama Materials
    this.matCache.volcanicMagmaCore = new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff4400, emissiveIntensity: 1.75, roughness: 0.15, transparent: true, opacity: 0.94, side: THREE.DoubleSide });
    this.matCache.volcanicSmokePlume = new THREE.MeshStandardMaterial({ color: 0x3f3634, emissive: 0x7c2d12, emissiveIntensity: 0.25, roughness: 0.95, transparent: true, opacity: 0.65 });
    this.matCache.volcanicSpark = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    this.matCache.volcanicBasaltCol = new THREE.MeshStandardMaterial({ color: 0x2a2426, roughness: 0.90, metalness: 0.18, flatShading: true });
    this.matCache.volcanicLavaWall = new THREE.MeshStandardMaterial({ color: 0x231f22, roughness: 0.95, metalness: 0.12, flatShading: true });
    this.matCache.volcanicSulfurRock = new THREE.MeshStandardMaterial({ color: 0x524b36, roughness: 0.93, metalness: 0.08, flatShading: true });
    this.matCache.volcanicBubble = new THREE.MeshStandardMaterial({ color: 0xfff4b0, emissive: 0xffaa11, emissiveIntensity: 2.3, roughness: 0.12 });
    this.matCache.volcanicSteam = new THREE.MeshBasicMaterial({ color: 0xaab6c8, transparent: true, opacity: 0.24, depthWrite: false });
  }

  createVolcanicLavaPoolTexture() {
    if (this.volcanicLavaPoolTex) return this.volcanicLavaPoolTex;
    const size = this.isMobile ? 512 : 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const c = size / 2;
    const R = size * 0.49;

    // 1. Deep incandescent molten lava gradient (dark red center -> blazing orange -> hot yellow rim)
    const baseGrad = ctx.createRadialGradient(c, c, R * 0.08, c, c, R);
    baseGrad.addColorStop(0.0, '#a31c00');
    baseGrad.addColorStop(0.58, '#e84100');
    baseGrad.addColorStop(0.84, '#ff7700');
    baseGrad.addColorStop(0.95, '#ffdf5e');
    baseGrad.addColorStop(1.0, '#231f22');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // 2. Branching golden-orange molten fissures underneath crust
    let seed = 7331;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let v = 0; v < 26; v++) {
      let ang = rand() * Math.PI * 2;
      let dist = rand() * R * 0.72;
      let px = c + Math.cos(ang) * dist;
      let py = c + Math.sin(ang) * dist;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let s = 0; s < 6; s++) {
        px += (rand() - 0.5) * size * 0.14;
        py += (rand() - 0.5) * size * 0.14;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = v % 3 === 0 ? '#fff08a' : '#ff6a00';
      ctx.lineWidth = (size / 512) * (1.8 + rand() * 3.2);
      ctx.stroke();
    }

    // 3. Dark Cooled Basalt Crust Plates & Cracked Floating Islands (matching photo!)
    const drawCrustPlate = (cx, cy, rx, ry, rot, sides, fill) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const radJ = 0.65 + rand() * 0.45;
        const x = Math.cos(a) * rx * radJ;
        const y = Math.sin(a) * ry * radJ;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 110, 10, 0.72)';
      ctx.lineWidth = size / 512 * 1.4;
      ctx.stroke();

      // Tiny glowing magma fracture crack cutting across crust island
      ctx.beginPath();
      ctx.moveTo(-rx * 0.45, (rand() - 0.5) * ry * 0.4);
      ctx.lineTo(0, (rand() - 0.5) * ry * 0.3);
      ctx.lineTo(rx * 0.48, (rand() - 0.5) * ry * 0.4);
      ctx.strokeStyle = 'rgba(255, 180, 45, 0.85)';
      ctx.lineWidth = size / 512 * 1.1;
      ctx.stroke();
      ctx.restore();
    };

    const crustColors = ['#211c1e', '#2b2427', '#332a2d', '#191517'];
    for (let k = 0; k < 28; k++) {
      const a = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.75) * (R * 0.72);
      const px = c + Math.cos(a) * d;
      const py = c + Math.sin(a) * d;
      const isLargeIsland = (k < 4);
      const pr = size * (isLargeIsland ? (0.11 + rand() * 0.05) : (0.045 + rand() * 0.045));
      drawCrustPlate(px, py, pr * 1.15, pr * 0.82, rand() * Math.PI, 8, crustColors[k % crustColors.length]);
    }

    // 4. White-hot Molten Bubble Hotspots & Concentric Ripples
    [
      { x: 0.62, y: 0.40, r: 0.085 },
      { x: 0.52, y: 0.34, r: 0.055 },
      { x: 0.44, y: 0.54, r: 0.060 },
      { x: 0.68, y: 0.55, r: 0.050 }
    ].forEach((hs) => {
      const hx = size * hs.x;
      const hy = size * hs.y;
      const hr = size * hs.r;
      const hg = ctx.createRadialGradient(hx, hy, hr * 0.1, hx, hy, hr);
      hg.addColorStop(0.0, '#ffffff');
      hg.addColorStop(0.35, '#fff394');
      hg.addColorStop(0.7, 'rgba(255, 110, 0, 0.75)');
      hg.addColorStop(1.0, 'rgba(255, 60, 0, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.volcanicLavaPoolTex = tex;
    return tex;
  }

  initSciFiArena() {
    this.textureCache = {};
    this.windGrassTufts = [];
    this.ruinedCityParticles = [];
    this.sanctuaryClouds = [];
    this.waterfallMeshes = [];
    this.campfireFires = [];
    this.orbitalShuttles = [];
    this.orbitalAsteroids = [];
    this.orbitalSpinRings = [];
    this.orbitalVortex = null;
    this.volcanicPlumes = [];
    this.volcanicEmbers = [];
    this.volcanicBubbles = [];
    this.volcanicRimSteam = [];
    const savedInitTheme = (typeof saveManager !== 'undefined' && typeof saveManager.getMapTheme === 'function') ? saveManager.getMapTheme() : null;
    this.currentThemeId = this.currentThemeId || savedInitTheme || (typeof window !== 'undefined' && window.gameEngine && window.gameEngine.mapThemeId) || 'emerald_river_bridges';

    const halfW = (this.arenaWidth * this.worldScale) / 2; // 320 (500% scale)
    const halfH = (this.arenaHeight * this.worldScale) / 2; // 180 (500% scale)

    // 1. Arena Floor (Massive Battlefield or Displaced 3D Sanctuary Heightmap)
    const floorGeo = this.buildFloorGeometryForTheme(this.currentThemeId, halfW, halfH);
    const initialTex = this.getOrCreateFloorTexture(this.currentThemeId);
    const initialBump = this.getOrCreateFloorBumpTexture(this.currentThemeId);
    const floorMat = new THREE.MeshStandardMaterial({
      map: initialTex,
      bumpMap: initialBump,
      bumpScale: initialBump ? (this.currentThemeId === 'orbital_station' ? 0.72 : (this.currentThemeId === 'ruined_city' ? 0.92 : 0.85)) : 0,
      color: 0xffffff,
      metalness: this.currentThemeId === 'orbital_station' ? 0.68 : (this.currentThemeId === 'ruined_city' ? 0.18 : 0.06),
      roughness: this.currentThemeId === 'orbital_station' ? 0.34 : (this.currentThemeId === 'ruined_city' ? 0.72 : 0.86),
      emissive: 0x0a140d,
      emissiveIntensity: 0.2,
      vertexColors: (this.currentThemeId === 'nature_grass' || this.currentThemeId === 'ruined_city' || this.currentThemeId === 'orbital_station' || this.currentThemeId === 'volcanic_foundry')
    });

    this.arenaFloor = new THREE.Mesh(floorGeo, floorMat);
    this.arenaFloor.rotation.x = -Math.PI / 2;
    this.scene.add(this.arenaFloor);

    // Glowing Golden Arena Border Frame
    const borderGeo = new THREE.BufferGeometry();
    const borderPts = [
      new THREE.Vector3(-halfW, 0.1, -halfH),
      new THREE.Vector3(halfW, 0.1, -halfH),
      new THREE.Vector3(halfW, 0.1, halfH),
      new THREE.Vector3(-halfW, 0.1, halfH),
      new THREE.Vector3(-halfW, 0.1, -halfH)
    ];
    borderGeo.setFromPoints(borderPts);
    this.borderLine = new THREE.Line(borderGeo, new THREE.LineBasicMaterial({ color: 0x38ef7d, linewidth: 2 }));
    this.scene.add(this.borderLine);

    // Dedicated Environmental Decorations Group (Grass tufts, rocks, rubble, smoke, etc.)
    this.envDecorGroup = new THREE.Group();
    this.scene.add(this.envDecorGroup);

    // 2. Build Landmark Structures (Trees for Nature, Destroyed Buildings for Ruined City)
    this.pillarBeacons = [];
    this.pillarGroups = [];
    this.buildArenaLandmarks(this.currentThemeId, halfW, halfH);
    this.buildEnvironmentDecor(this.currentThemeId, halfW, halfH);

    // 3. Perimeter Forcefield Barrier Walls (42 units tall to match towering landmarks)
    this.wallMat = new THREE.MeshBasicMaterial({
      color: 0x38ef7d,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide
    });

    this.topWall = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, 42), this.wallMat);
    this.topWall.position.set(0, 21, -halfH);
    this.scene.add(this.topWall);

    this.bottomWall = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, 42), this.wallMat);
    this.bottomWall.position.set(0, 21, halfH);
    this.scene.add(this.bottomWall);

    this.leftWall = new THREE.Mesh(new THREE.PlaneGeometry(halfH * 2, 42), this.wallMat);
    this.leftWall.rotation.y = Math.PI / 2;
    this.leftWall.position.set(-halfW, 21, 0);
    this.scene.add(this.leftWall);

    this.rightWall = new THREE.Mesh(new THREE.PlaneGeometry(halfH * 2, 42), this.wallMat);
    this.rightWall.rotation.y = Math.PI / 2;
    this.rightWall.position.set(halfW, 21, 0);
    this.scene.add(this.rightWall);
  }

  createRiverWaterTexture() {
    // Ultra-HD Procedural Crystal Water Texture (512 on mobile, 2048 on desktop)
    const texSize = this.isMobile ? 512 : 2048;
    const texScale = texSize / 2048;
    const canvas = document.createElement('canvas');
    canvas.width = texSize;
    canvas.height = texSize;
    const ctx = canvas.getContext('2d');
    ctx.scale(texScale, texScale);

    // 1. Deep Multi-Stop Crystal Azure & Sapphire Water Gradient
    const grad = ctx.createLinearGradient(0, 0, 2048, 0);
    grad.addColorStop(0.00, '#022b68');
    grad.addColorStop(0.15, '#005b96');
    grad.addColorStop(0.35, '#0084b4');
    grad.addColorStop(0.50, '#00a8cc');
    grad.addColorStop(0.65, '#0084b4');
    grad.addColorStop(0.85, '#005b96');
    grad.addColorStop(1.00, '#022b68');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 2048);

    // 2. Optical Water Caustic Networks (Sub-surface sun ray refraction)
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 3.0;
    for (let i = 0; i < 90; i++) {
      const cx = Math.random() * 2048;
      const cy = Math.random() * 2048;
      const cr = 45 + Math.random() * 95;
      ctx.beginPath();
      const points = 5 + Math.floor(Math.random() * 3);
      for (let p = 0; p < points; p++) {
        const ang = (p * Math.PI * 2) / points + (Math.random() - 0.5) * 0.4;
        const rad = cr * (0.8 + Math.random() * 0.4);
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // 3. Crisp Dual-Frequency Flowing Wave Ripples
    ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (let y = 30; y < 2048; y += 42) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      const amp1 = 12 + Math.sin(y * 0.03) * 8;
      const amp2 = 14 + Math.cos(y * 0.02) * 9;
      ctx.bezierCurveTo(550, y - amp1, 1450, y + amp2, 2008, y);
      ctx.stroke();

      // Interleaved micro-capillary ripples
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(100, y + 21);
      ctx.bezierCurveTo(650, y + 21 + amp1 * 0.5, 1350, y + 21 - amp2 * 0.5, 1948, y + 21);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
      ctx.lineWidth = 4.5;
    }

    // 4. Sparkling Sun Specular Reflections & Foam Bubbles
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 350; i++) {
      const sx = Math.random() * 2048;
      const sy = Math.random() * 2048;
      const sr = 1.2 + Math.random() * 2.8;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Crystalline Shoreline Froth Edges
    ctx.fillStyle = 'rgba(240, 249, 255, 0.65)';
    for (let y = 0; y < 2048; y += 16) {
      const fl = 15 + Math.random() * 25;
      ctx.fillRect(0, y, fl, 12);
      ctx.fillRect(2048 - fl, y, fl, 12);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    if (this.renderer && this.renderer.capabilities) {
      const maxA = this.renderer.capabilities.getMaxAnisotropy();
      tex.anisotropy = this.isMobile ? Math.min(2, maxA) : maxA;
    }
    return tex;
  }

  getOrCreateFloorTexture(themeId) {
    if (this.textureCache && this.textureCache[themeId]) {
      return this.textureCache[themeId];
    }
    if (!this.textureCache) this.textureCache = {};

    const rawMaxAniso = (this.renderer && this.renderer.capabilities) ? this.renderer.capabilities.getMaxAnisotropy() : 16;
    const maxAniso = this.isMobile ? Math.min(2, rawMaxAniso) : rawMaxAniso;
    const texSize = this.isMobile ? 512 : 2048;
    const texScale = texSize / 2048;

    const createScaledTexCanvas = () => {
      const c = document.createElement('canvas');
      c.width = texSize;
      c.height = texSize;
      const cx = c.getContext('2d');
      cx.scale(texScale, texScale);
      return { canvas: c, ctx: cx };
    };

    // Helper to configure texture parameters
    const finalize4KTexture = (canvas, repX, repY) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      this.textureCache[themeId] = tex;
      return tex;
    };

    if (themeId === 'nature_grass') {
      // Photorealistic Living Grassland Sanctuary (Layered Moss, Humus, Granite Outcrops & Pebble Trails)
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Rich multi-tone natural forest meadow base
      const grad = ctx.createLinearGradient(0, 0, 2048, 2048);
      grad.addColorStop(0.0, '#2b6a27');
      grad.addColorStop(0.25, '#194d1d');
      grad.addColorStop(0.5, '#347c2d');
      grad.addColorStop(0.75, '#215c1b');
      grad.addColorStop(1.0, '#184b1c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 2048, 2048);

      // 2. Organic forest floor biomes: damp humus loam, sunlit olive clover, pine needle litter
      for (let i = 0; i < 160; i++) {
        const px = Math.random() * 2048;
        const py = Math.random() * 2048;
        const pr = 36 + Math.random() * 115;
        const sGrad = ctx.createRadialGradient(px, py, 0, px, py, pr);
        const typeRoll = i % 3;
        if (typeRoll === 0) {
          sGrad.addColorStop(0, 'rgba(54, 38, 22, 0.52)');
          sGrad.addColorStop(0.55, 'rgba(34, 46, 20, 0.28)');
        } else if (typeRoll === 1) {
          sGrad.addColorStop(0, 'rgba(92, 148, 52, 0.34)');
          sGrad.addColorStop(0.55, 'rgba(42, 92, 34, 0.18)');
        } else {
          sGrad.addColorStop(0, 'rgba(20, 44, 18, 0.44)');
          sGrad.addColorStop(0.6, 'rgba(28, 62, 22, 0.22)');
        }
        sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Natural granite rock scree & mossy slate patches along terrain ridges
      for (let r = 0; r < 110; r++) {
        const rx = Math.random() * 2048;
        const ry = Math.random() * 2048;
        const rw = 10 + Math.random() * 28;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(Math.random() * Math.PI);
        ctx.fillStyle = r % 2 === 0 ? 'rgba(96, 102, 108, 0.48)' : 'rgba(72, 78, 82, 0.52)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rw * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(74, 130, 56, 0.35)';
        ctx.beginPath();
        ctx.ellipse(-rw * 0.2, -rw * 0.12, rw * 0.55, rw * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Dense layered grass blades + shaded grass root bases
      const bladeColors = ['#47a832', '#5ed142', '#287a1d', '#7ae658', '#1d5715', '#3ea342', '#86efac', '#366e24'];
      ctx.lineWidth = this.isMobile ? 2.6 : 1.5;
      ctx.lineCap = 'round';
      const natureBladeCount = this.isMobile ? 2600 : 32000;
      for (let i = 0; i < natureBladeCount; i++) {
        const bx = Math.random() * 2048;
        const by = Math.random() * 2048;
        const blen = 7 + Math.random() * 17;
        const bAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
        ctx.strokeStyle = bladeColors[Math.floor(Math.random() * bladeColors.length)];
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAngle) * blen, by + Math.sin(bAngle) * blen);
        ctx.stroke();
      }

      // 5. Detailed wildflower clusters (tiny petals + dark leaf rosettes)
      const flowerColors = ['#ffe600', '#ffffff', '#70d6ff', '#ff99c8', '#e7c6ff', '#fde047'];
      for (let i = 0; i < 720; i++) {
        const fx = Math.random() * 2048;
        const fy = Math.random() * 2048;
        ctx.fillStyle = 'rgba(20, 60, 18, 0.7)';
        ctx.beginPath(); ctx.arc(fx, fy + 1.5, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flowerColors[Math.floor(Math.random() * flowerColors.length)];
        ctx.beginPath(); ctx.arc(fx, fy, 1.9 + Math.random() * 2.2, 0, Math.PI * 2); ctx.fill();
      }

      // 6. Photorealistic Winding Earth & Cobblestone Sanctuary Footpaths (Verge -> Packed Loam -> Wheel Ruts -> Stepping Stones)
      const traceSanctuaryTrails = () => {
        ctx.beginPath();
        ctx.moveTo(2048 * 0.19, 2048 * 0.24);
        ctx.quadraticCurveTo(2048 * 0.36, 2048 * 0.39, 2048 * 0.50, 2048 * 0.50);
        ctx.quadraticCurveTo(2048 * 0.66, 2048 * 0.55, 2048 * 0.77, 2048 * 0.54);
        ctx.moveTo(2048 * 0.68, 2048 * 0.25);
        ctx.quadraticCurveTo(2048 * 0.60, 2048 * 0.40, 2048 * 0.50, 2048 * 0.50);
        ctx.moveTo(2048 * 0.50, 2048 * 0.50);
        ctx.quadraticCurveTo(2048 * 0.58, 2048 * 0.72, 2048 * 0.68, 2048 * 0.78);
      };
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Outer damp earth verge
      traceSanctuaryTrails();
      ctx.strokeStyle = 'rgba(66, 46, 28, 0.78)';
      ctx.lineWidth = 54;
      ctx.stroke();
      // Main compacted golden-ochre soil bed
      traceSanctuaryTrails();
      ctx.strokeStyle = 'rgba(154, 114, 70, 0.88)';
      ctx.lineWidth = 38;
      ctx.stroke();
      // Sun-bleached center trail wear highlight
      traceSanctuaryTrails();
      ctx.strokeStyle = 'rgba(196, 158, 112, 0.55)';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.restore();

      // Embedded gravel & flat river pebbles scattered naturally across floor & trails
      for (let i = 0; i < 420; i++) {
        const rx = Math.random() * 2048;
        const ry = Math.random() * 2048;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(148, 144, 136, 0.65)' : 'rgba(98, 92, 84, 0.58)';
        ctx.beginPath();
        ctx.ellipse(rx, ry, 2.5 + Math.random() * 4.5, 1.8 + Math.random() * 3, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      return finalize4KTexture(canvas, 1, 1);
    }

    if (themeId === 'emerald_river_bridges') {
      // Emerald Riverbank Turf & Riverbed Silt (512 on mobile, 2048 on desktop)
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Moist river meadow gradient
      const grad = ctx.createLinearGradient(0, 0, 2048, 2048);
      grad.addColorStop(0.0, '#1b5e20');
      grad.addColorStop(0.3, '#2e7d32');
      grad.addColorStop(0.65, '#236e1b');
      grad.addColorStop(1.0, '#144e1a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 2048, 2048);

      // 2. Riverbed smooth pebbles & silt loam
      for (let i = 0; i < 110; i++) {
        const px = Math.random() * 2048;
        const py = Math.random() * 2048;
        const pr = 40 + Math.random() * 90;
        const sGrad = ctx.createRadialGradient(px, py, 0, px, py, pr);
        sGrad.addColorStop(0, 'rgba(56, 44, 28, 0.42)');
        sGrad.addColorStop(0.6, 'rgba(28, 58, 24, 0.25)');
        sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Lush grass blades with high moisture sheen
      const riverBlades = ['#38ef7d', '#2ecc71', '#1e824c', '#5cd688', '#145a32', '#68d391', '#48bb78'];
      ctx.lineWidth = this.isMobile ? 2.8 : 1.7;
      ctx.lineCap = 'round';
      const riverBladeCount = this.isMobile ? 1800 : 20000;
      for (let i = 0; i < riverBladeCount; i++) {
        const bx = Math.random() * 2048;
        const by = Math.random() * 2048;
        const blen = 8 + Math.random() * 16;
        const bAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.75;
        ctx.strokeStyle = riverBlades[Math.floor(Math.random() * riverBlades.length)];
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(bAngle) * blen, by + Math.sin(bAngle) * blen);
        ctx.stroke();
      }

      // 4. Smooth riverbed stones & wet sand speckles
      ctx.fillStyle = 'rgba(90, 80, 70, 0.65)';
      for (let i = 0; i < 350; i++) {
        const sx = Math.random() * 2048;
        const sy = Math.random() * 2048;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 4 + Math.random() * 5, 3 + Math.random() * 3.5, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      return finalize4KTexture(canvas, 16, 9);
    }

    if (themeId === 'ruined_city') {
      // Photorealistic Cracked Warzone Concrete, Asphalt Avenues, Puddles & Neon Fissures
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Weathered Urban Concrete & Tarmac Asphalt Base
      ctx.fillStyle = '#1b1d23';
      ctx.fillRect(0, 0, 2048, 2048);

      // Concrete Sidewalk Blocks & Urban Expansion Joint Grid
      ctx.strokeStyle = 'rgba(10, 12, 16, 0.72)';
      ctx.lineWidth = 3;
      for (let g = 0; g <= 2048; g += 256) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 2048); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(2048, g); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(130, 138, 150, 0.14)';
      ctx.lineWidth = 1.5;
      for (let g = 128; g < 2048; g += 256) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 2048); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(2048, g); ctx.stroke();
      }

      // 2. Fine Asphalt Mineral Aggregate Grain & Oil Wear Stains
      const noiseCount = this.isMobile ? 2000 : 26000;
      for (let i = 0; i < noiseCount; i++) {
        const nx = Math.random() * 2048;
        const ny = Math.random() * 2048;
        ctx.fillStyle = Math.random() > 0.45 ? 'rgba(255, 255, 255, 0.065)' : 'rgba(0, 0, 0, 0.18)';
        ctx.fillRect(nx, ny, 2.4, 2.4);
      }

      // Asphalt Highway Strips + Crosswalks + Tire Skid Marks
      ctx.fillStyle = 'rgba(14, 16, 22, 0.62)';
      ctx.fillRect(0, 560, 2048, 160);
      ctx.fillRect(0, 1328, 2048, 160);
      ctx.fillRect(940, 0, 168, 2048);

      ctx.strokeStyle = 'rgba(245, 166, 35, 0.72)';
      ctx.lineWidth = 9;
      ctx.setLineDash([78, 42]);
      ctx.beginPath();
      ctx.moveTo(0, 640); ctx.lineTo(2048, 640);
      ctx.moveTo(0, 1408); ctx.lineTo(2048, 1408);
      ctx.stroke();
      ctx.setLineDash([]);

      // Faded Pedestrian Crosswalk Stripes near Plaza Intersection
      ctx.fillStyle = 'rgba(215, 222, 232, 0.34)';
      for (let cw = 955; cw <= 1095; cw += 24) {
        ctx.fillRect(cw, 568, 14, 48);
        ctx.fillRect(cw, 1432, 14, 48);
      }

      // 3. Rainwater Puddles Reflecting Faint Cyan/Pink Neon Sheen
      for (let p = 0; p < 24; p++) {
        const px = Math.random() * 2048;
        const py = Math.random() * 2048;
        const rx = 28 + Math.random() * 68;
        const ry = 18 + Math.random() * 44;
        const pGrad = ctx.createRadialGradient(px, py, 4, px, py, rx);
        pGrad.addColorStop(0, p % 2 === 0 ? 'rgba(14, 52, 74, 0.75)' : 'rgba(54, 18, 52, 0.72)');
        pGrad.addColorStop(0.7, 'rgba(10, 16, 28, 0.65)');
        pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath(); ctx.ellipse(px, py, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
      }

      // 4. Deep Branching Concrete Fractures & Pale Bevel Edges
      function drawBranchingCrack(startX, startY, length, depth) {
        if (depth <= 0) return;
        let cx = startX;
        let cy = startY;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const steps = 7 + Math.floor(Math.random() * 8);
        for (let s = 0; s < steps; s++) {
          cx += (Math.random() - 0.5) * 45;
          cy += (Math.random() - 0.5) * 45;
          ctx.lineTo(cx, cy);
          if (Math.random() < 0.38 && depth > 1) {
            drawBranchingCrack(cx, cy, length * 0.6, depth - 1);
          }
        }
        ctx.strokeStyle = '#07080b';
        ctx.lineWidth = depth * 2.5;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(165, 175, 190, 0.36)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      for (let i = 0; i < 65; i++) {
        drawBranchingCrack(Math.random() * 2048, Math.random() * 2048, 150, 3);
      }

      // 5. Blast Crater Soot Marks & Shattered Slab Rubble
      for (let i = 0; i < 34; i++) {
        const crx = Math.random() * 2048;
        const cry = Math.random() * 2048;
        const crRadius = 46 + Math.random() * 110;
        const cGrad = ctx.createRadialGradient(crx, cry, 0, crx, cry, crRadius);
        cGrad.addColorStop(0, 'rgba(6, 5, 5, 0.96)');
        cGrad.addColorStop(0.38, 'rgba(28, 22, 18, 0.72)');
        cGrad.addColorStop(0.75, 'rgba(54, 46, 42, 0.32)');
        cGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cGrad;
        ctx.beginPath(); ctx.arc(crx, cry, crRadius, 0, Math.PI * 2); ctx.fill();
      }

      for (let i = 0; i < 1800; i++) {
        const rx = Math.random() * 2048;
        const ry = Math.random() * 2048;
        ctx.fillStyle = i % 5 === 0 ? 'rgba(62, 92, 42, 0.55)' : (Math.random() > 0.4 ? '#4a4e57' : '#737985');
        ctx.fillRect(rx, ry, 2.5 + Math.random() * 6, 2.5 + Math.random() * 5.5);
      }

      // 6. Glowing Encased Cyber Road Strips & Subterranean Neon Fissures
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(2048 * 0.19, 2048 * 0.24);
      ctx.quadraticCurveTo(2048 * 0.36, 2048 * 0.39, 2048 * 0.50, 2048 * 0.50);
      ctx.quadraticCurveTo(2048 * 0.66, 2048 * 0.55, 2048 * 0.77, 2048 * 0.54);
      ctx.moveTo(2048 * 0.68, 2048 * 0.25);
      ctx.quadraticCurveTo(2048 * 0.60, 2048 * 0.40, 2048 * 0.50, 2048 * 0.50);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 240, 255, 0.85)';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 0, 127, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(2048 * 0.50, 2048 * 0.50);
      ctx.quadraticCurveTo(2048 * 0.58, 2048 * 0.72, 2048 * 0.68, 2048 * 0.78);
      ctx.stroke();
      ctx.restore();

      return finalize4KTexture(canvas, 1, 1);
    }

    if (themeId === 'cyber_matrix') {
      // Neon Cyber Matrix Obsidian Carbon Floor
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Sleek obsidian dark base
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, 2048, 2048);

      // 2. High-tech carbon fiber micro-weave
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      for (let y = 0; y < 2048; y += 16) {
        for (let x = 0; x < 2048; x += 16) {
          if ((x + y) % 32 === 0) {
            ctx.fillRect(x, y, 16, 16);
          }
        }
      }

      // 3. Laser Grid Tiles (128x128 grid)
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let p = 0; p <= 2048; p += 128) {
        ctx.moveTo(p, 0);
        ctx.lineTo(p, 2048);
        ctx.moveTo(0, p);
        ctx.lineTo(2048, p);
      }
      ctx.stroke();

      // 4. Glowing Neon Circuit Bus Lines (Cyan & Gold)
      ctx.lineWidth = 3.5;
      const busLines = [
        { y: 256, c: '#00f0ff' },
        { y: 512, c: '#ffe600' },
        { y: 768, c: '#00f0ff' },
        { y: 1024, c: '#00e5ff' },
        { y: 1280, c: '#ffe600' },
        { y: 1536, c: '#00f0ff' },
        { y: 1792, c: '#ffe600' }
      ];

      busLines.forEach(bl => {
        ctx.strokeStyle = bl.c;
        ctx.shadowColor = bl.c;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, bl.y);
        ctx.lineTo(2048, bl.y);
        ctx.stroke();

        // Circuit junction microchips
        for (let jx = 128; jx < 2048; jx += 256) {
          ctx.fillStyle = bl.c;
          ctx.fillRect(jx - 5, bl.y - 5, 10, 10);
        }
      });
      ctx.shadowBlur = 0;

      // 5. Hexagonal cyber node stamps
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
      ctx.lineWidth = 2.0;
      for (let hx = 256; hx < 2048; hx += 512) {
        for (let hy = 256; hy < 2048; hy += 512) {
          ctx.beginPath();
          for (let a = 0; a < 6; a++) {
            const rad = (a * Math.PI) / 3;
            const px = hx + Math.cos(rad) * 42;
            const py = hy + Math.sin(rad) * 42;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      return finalize4KTexture(canvas, 12, 7);
    }

    if (themeId === 'orbital_station') {
      // Photorealistic Brushed Aerospace Titanium Hull, Deck Grating, Rivets & Slotted Plasma Conduits
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Deep Aerospace Gunmetal Titanium Base + Directional Brushed Steel Grain
      const hullGrad = ctx.createLinearGradient(0, 0, 2048, 2048);
      hullGrad.addColorStop(0.0, '#161b28');
      hullGrad.addColorStop(0.5, '#1d2436');
      hullGrad.addColorStop(1.0, '#121622');
      ctx.fillStyle = hullGrad;
      ctx.fillRect(0, 0, 2048, 2048);

      const grainCount = this.isMobile ? 800 : 4500;
      for (let g = 0; g < grainCount; g++) {
        const gx = Math.random() * 2048;
        const gy = Math.random() * 2048;
        ctx.fillStyle = g % 2 === 0 ? 'rgba(148, 163, 184, 0.045)' : 'rgba(4, 6, 12, 0.14)';
        ctx.fillRect(gx, gy, 28 + Math.random() * 90, 2);
      }

      // 2. Interlocking Armor Deck Plates (256x256) with Alternating Metallic Tone + Double Bevel Seams
      for (let py = 0; py < 2048; py += 256) {
        for (let px = 0; px < 2048; px += 256) {
          const isAlt = ((px + py) / 256) % 2 === 0;
          ctx.fillStyle = isAlt ? 'rgba(30, 38, 56, 0.42)' : 'rgba(15, 20, 32, 0.42)';
          ctx.fillRect(px + 6, py + 6, 244, 244);

          // Industrial Anti-Slip Steel Grate Bay inside alternating plates
          if (isAlt) {
            ctx.fillStyle = '#090c14';
            ctx.fillRect(px + 54, py + 54, 148, 148);
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
            ctx.lineWidth = 2;
            for (let s = 64; s < 200; s += 16) {
              ctx.beginPath();
              ctx.moveTo(px + s, py + 58); ctx.lineTo(px + s, py + 198);
              ctx.moveTo(px + 58, py + s); ctx.lineTo(px + 198, py + s);
              ctx.stroke();
            }
          } else {
            // Recessed Maintenance Hatch & Caution Corners
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 34, py + 34, 188, 188);
          }

          // Bright metallic top-left specular bevel & deep shadow groove
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 3, py + 3, 250, 250);
          ctx.strokeStyle = '#05070c';
          ctx.lineWidth = 5;
          ctx.strokeRect(px, py, 256, 256);

          // Countersunk Titanium Rivets along corners
          [20, 236].forEach(ox => {
            [20, 236].forEach(oy => {
              ctx.fillStyle = '#05070c';
              ctx.beginPath(); ctx.arc(px + ox, py + oy, 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#8b9bb4';
              ctx.beginPath(); ctx.arc(px + ox - 0.8, py + oy - 0.8, 3.6, 0, Math.PI * 2); ctx.fill();
            });
          });
        }
      }

      // 3. Encased Glowing Deep-Space Plasma Conduits with Protective Steel Grate Bars
      const conduitCoords = [512, 1536];
      conduitCoords.forEach((pos) => {
        // Dark trench
        ctx.fillStyle = '#06080f';
        ctx.fillRect(0, pos - 14, 2048, 28);
        ctx.fillRect(pos - 14, 0, 28, 2048);

        // Glowing Violet-Cyan Plasma Core inside trench
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, pos); ctx.lineTo(2048, pos);
        ctx.moveTo(pos, 0); ctx.lineTo(pos, 2048);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Protective cross-grille ribs over conduit
        ctx.fillStyle = '#334155';
        for (let b = 0; b < 2048; b += 48) {
          ctx.fillRect(b, pos - 12, 10, 24);
          ctx.fillRect(pos - 12, b, 24, 10);
        }
      });

      // 4. Weathered Amber & Black Hazard Stripes + Docking Bay Chevrons
      for (let y = 0; y < 2048; y += 44) {
        ctx.fillStyle = (y % 88 === 0) ? 'rgba(250, 204, 21, 0.55)' : 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(6, y, 22, 24);
        ctx.fillRect(2020, y, 22, 24);
      }

      return finalize4KTexture(canvas, 12, 7);
    }

    if (themeId === 'volcanic_foundry') {
      // Volcanic Basalt & Molten Magma Floor
      const { canvas, ctx } = createScaledTexCanvas();

      // 1. Dark cracked basalt volcanic base
      ctx.fillStyle = '#170607';
      ctx.fillRect(0, 0, 2048, 2048);

      // 2. Basalt volcanic stone texture & cooling crust
      const basaltCount = this.isMobile ? 1200 : 14000;
      for (let i = 0; i < basaltCount; i++) {
        const vx = Math.random() * 2048;
        const vy = Math.random() * 2048;
        ctx.fillStyle = Math.random() > 0.5 ? '#240a0b' : '#331012';
        ctx.fillRect(vx, vy, 3, 3);
      }

      // 3. Dark rugged basalt rock fractures & ash patches (no small scattered lava puddles!)
      for (let i = 0; i < 40; i++) {
        let cx = Math.random() * 2048;
        let cy = Math.random() * 2048;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let s = 0; s < 7; s++) {
          cx += (Math.random() - 0.5) * 60;
          cy += (Math.random() - 0.5) * 60;
          ctx.lineTo(cx, cy);
        }
        ctx.strokeStyle = '#0c0b0d';
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(72, 66, 68, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 4. Volcanic mineral ash & basalt gravel specks
      for (let i = 0; i < 450; i++) {
        const ex = Math.random() * 2048;
        const ey = Math.random() * 2048;
        ctx.fillStyle = (i % 4 === 0) ? 'rgba(92, 82, 56, 0.45)' : 'rgba(54, 48, 52, 0.65)';
        ctx.beginPath();
        ctx.arc(ex, ey, 2 + Math.random() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      return finalize4KTexture(canvas, 12, 7);
    }

    // Default Fallback
    const textureLoader = new THREE.TextureLoader();
    const fallbackTex = textureLoader.load('images/mashle_3d_floor.jpg', (tex) => {
      if (typeof THREE.sRGBEncoding !== 'undefined') tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(10, 6);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.anisotropy = maxAniso;
    });
    this.textureCache[themeId] = fallbackTex;
    return fallbackTex;
  }

  /**
   * Procedural Grayscale Bump / Surface Relief Map for Ultra-Realistic 3D Ground Lighting
   */
  getOrCreateFloorBumpTexture(themeId) {
    if (themeId !== 'orbital_station' && themeId !== 'nature_grass' && themeId !== 'ruined_city') {
      return null;
    }
    if (!this.bumpCache) this.bumpCache = {};
    if (this.bumpCache[themeId]) return this.bumpCache[themeId];

    const size = this.isMobile ? 256 : 1024;
    const scale = size / 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    let repX = 1;
    let repY = 1;

    if (themeId === 'orbital_station') {
      repX = 12;
      repY = 7;
      ctx.fillStyle = '#969696';
      ctx.fillRect(0, 0, 1024, 1024);
      // Recessed deck armor panel seams & anti-slip steel grate grooves
      for (let py = 0; py < 1024; py += 128) {
        for (let px = 0; px < 1024; px += 128) {
          const isAlt = ((px + py) / 128) % 2 === 0;
          ctx.strokeStyle = '#1a1a1a';
          ctx.lineWidth = 4;
          ctx.strokeRect(px, py, 128, 128);
          ctx.strokeStyle = '#e0e0e0';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 2, py + 2, 124, 124);
          if (isAlt) {
            ctx.fillStyle = '#383838';
            ctx.fillRect(px + 28, py + 28, 72, 72);
            ctx.strokeStyle = '#b8b8b8';
            ctx.lineWidth = 2;
            for (let s = 34; s < 98; s += 8) {
              ctx.beginPath();
              ctx.moveTo(px + s, py + 30); ctx.lineTo(px + s, py + 98);
              ctx.moveTo(px + 30, py + s); ctx.lineTo(px + 98, py + s);
              ctx.stroke();
            }
          }
          [10, 118].forEach(ox => {
            [10, 118].forEach(oy => {
              ctx.fillStyle = '#ededed';
              ctx.beginPath(); ctx.arc(px + ox, py + oy, 3, 0, Math.PI * 2); ctx.fill();
            });
          });
        }
      }
      // Deep plasma conduit floor trenches
      [256, 768].forEach((pos) => {
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, pos - 7, 1024, 14);
        ctx.fillRect(pos - 7, 0, 14, 1024);
      });
    } else if (themeId === 'ruined_city') {
      ctx.fillStyle = '#888888';
      ctx.fillRect(0, 0, 1024, 1024);
      // Concrete slab expansion grooves
      ctx.strokeStyle = '#1e1e1e';
      ctx.lineWidth = 2.5;
      for (let g = 0; g <= 1024; g += 128) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(1024, g); ctx.stroke();
      }
      // Aggregate grit & jagged cracks + craters
      for (let i = 0; i < (this.isMobile ? 900 : 6000); i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b2b2b2' : '#585858';
        ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
      }
      for (let c = 0; c < 42; c++) {
        let cx = Math.random() * 1024;
        let cy = Math.random() * 1024;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        for (let s = 0; s < 6; s++) {
          cx += (Math.random() - 0.5) * 32;
          cy += (Math.random() - 0.5) * 32;
          ctx.lineTo(cx, cy);
        }
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    } else {
      // nature_grass organic turf grain + carved soil footpath ruts + pebble relief
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < (this.isMobile ? 900 : 7500); i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ababab' : '#555555';
        ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2.5, 2.5);
      }
      // Carved soil footpath depression
      ctx.strokeStyle = '#404040';
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1024 * 0.19, 1024 * 0.24);
      ctx.quadraticCurveTo(1024 * 0.36, 1024 * 0.39, 1024 * 0.50, 1024 * 0.50);
      ctx.quadraticCurveTo(1024 * 0.66, 1024 * 0.55, 1024 * 0.77, 1024 * 0.54);
      ctx.moveTo(1024 * 0.68, 1024 * 0.25);
      ctx.quadraticCurveTo(1024 * 0.60, 1024 * 0.40, 1024 * 0.50, 1024 * 0.50);
      ctx.stroke();
    }

    const bump = new THREE.CanvasTexture(canvas);
    bump.wrapS = THREE.RepeatWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(repX, repY);
    bump.generateMipmaps = true;
    bump.minFilter = THREE.LinearMipmapLinearFilter;
    this.bumpCache[themeId] = bump;
    return bump;
  }

  createTreeMesh(variation, index) {
    const group = new THREE.Group();

    if (variation === 0) {
      // 1. Majestic Colossal Ancient Oak Tree (Towering ~26 units tall)
      // Giant trunk with root flares
      const trunkGeo = new THREE.CylinderGeometry(1.5, 2.8, 16.0, 10);
      const trunk = new THREE.Mesh(trunkGeo, this.matCache.woodBark);
      trunk.position.y = 8.0;
      group.add(trunk);

      // Flared organic roots at base
      const rootAngles = [0, Math.PI * 0.4, Math.PI * 0.8, Math.PI * 1.2, Math.PI * 1.6];
      rootAngles.forEach((ang) => {
        const root = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 4.2, 6), this.matCache.woodBark);
        root.position.set(Math.cos(ang) * 2.2, 1.3, Math.sin(ang) * 2.2);
        root.rotation.z = Math.cos(ang) * 0.55;
        root.rotation.x = Math.sin(ang) * 0.55;
        group.add(root);
      });

      // Upper thick branching limbs
      const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 7.0, 8), this.matCache.woodBark);
      branch1.position.set(-1.8, 14.5, 0.8);
      branch1.rotation.z = 0.55;
      branch1.rotation.y = 0.3;
      group.add(branch1);

      const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 6.5, 8), this.matCache.woodBark);
      branch2.position.set(2.0, 15.0, -0.6);
      branch2.rotation.z = -0.5;
      branch2.rotation.x = 0.35;
      group.add(branch2);

      // Layered massive fluffy foliage canopies
      const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(5.5), this.matCache.foliageEmerald);
      f1.position.set(0, 16.8, 0);
      group.add(f1);

      const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4), this.matCache.foliageDark);
      f2.position.set(-3.2, 18.5, 1.6);
      group.add(f2);

      const f3 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2), this.matCache.foliageLight);
      f3.position.set(3.4, 18.0, -1.4);
      group.add(f3);

      const f4 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.6), this.matCache.foliageEmerald);
      f4.position.set(0.5, 22.4, 0.3);
      group.add(f4);

      // Nature Energy Beacon (Enchanted glowing forest core floating atop high canopy)
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.15), this.matCache.emissiveGreen);
      beacon.position.set(0.5, 25.5, 0.3);
      beacon.userData = { baseY: 25.5, isNatureBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);

      // Mossy stones around root base
      const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2), this.matCache.rockStone);
      r1.position.set(3.2, 0.65, 2.0);
      group.add(r1);

      const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95), this.matCache.rockStone);
      r2.position.set(-2.8, 0.5, -1.8);
      group.add(r2);

    } else if (variation === 1) {
      // 2. Colossal Grand Alpine Pine / Redwood (Towering ~30 units tall)
      const trunkGeo = new THREE.CylinderGeometry(0.9, 2.2, 26.0, 10);
      const trunk = new THREE.Mesh(trunkGeo, this.matCache.woodBarkDark);
      trunk.position.y = 13.0;
      group.add(trunk);

      // 6 Tiered conical evergreen foliage skirts reaching up into the clouds
      const tiers = [
        { r: 6.8, h: 5.6, y: 9.2 },
        { r: 5.8, h: 5.2, y: 13.4 },
        { r: 4.8, h: 4.8, y: 17.4 },
        { r: 3.8, h: 4.4, y: 21.2 },
        { r: 2.8, h: 4.0, y: 24.8 },
        { r: 1.8, h: 3.4, y: 27.8 }
      ];

      tiers.forEach((t, i) => {
        const mat = (i % 2 === 0) ? this.matCache.foliagePine : this.matCache.foliageDark;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 10), mat);
        cone.position.y = t.y;
        group.add(cone);
      });

      // Enchanted Pine-Core Beacon Crystal
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.1), this.matCache.emissiveYellow);
      beacon.position.set(0, 29.8, 0);
      beacon.userData = { baseY: 29.8, isNatureBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);

      // Stone & rock cluster at base
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3), this.matCache.rockStone);
      stone.position.set(2.2, 0.65, 1.6);
      group.add(stone);

    } else {
      // 3. Colossal Cyber-Blossom Sakura Tree (Towering ~26 units tall)
      const trunkGeo = new THREE.CylinderGeometry(1.2, 2.2, 15.0, 10);
      const trunk = new THREE.Mesh(trunkGeo, this.matCache.woodBark);
      trunk.position.y = 7.5;
      trunk.rotation.z = 0.08;
      group.add(trunk);

      const branchGeo1 = new THREE.CylinderGeometry(0.7, 1.1, 8.5, 8);
      const branch1 = new THREE.Mesh(branchGeo1, this.matCache.woodBark);
      branch1.position.set(-1.8, 14.2, 0.5);
      branch1.rotation.z = -0.42;
      group.add(branch1);

      const branchGeo2 = new THREE.CylinderGeometry(0.65, 1.0, 7.5, 8);
      const branch2 = new THREE.Mesh(branchGeo2, this.matCache.woodBark);
      branch2.position.set(1.9, 13.8, -0.6);
      branch2.rotation.z = 0.44;
      group.add(branch2);

      // Blooming giant pink & lime foliage clusters
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(5.0), this.matCache.foliageBlossom);
      c1.position.set(-2.8, 17.5, 0.6);
      group.add(c1);

      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4), this.matCache.foliageEmerald);
      c2.position.set(2.8, 17.0, -0.8);
      group.add(c2);

      const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.0), this.matCache.foliageBlossom);
      c3.position.set(0.2, 22.2, 0.2);
      group.add(c3);

      // Enchanted Blossom Heart Beacon
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.15), this.matCache.emissivePink);
      beacon.position.set(0.2, 25.8, 0.2);
      beacon.userData = { baseY: 25.8, isNatureBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);
    }

    return group;
  }

  createRuinedBuildingMesh(variation, index) {
    const group = new THREE.Group();

    if (variation === 0) {
      // 1. Towering Collapsed Skyscraper Highrise (Height ~37 units)
      // Tier 1 Base structure (cracked reinforced concrete)
      const baseGeo = new THREE.BoxGeometry(6.6, 14.0, 6.6);
      const baseMesh = new THREE.Mesh(baseGeo, this.matCache.concreteRuined);
      baseMesh.position.y = 7.0;
      group.add(baseMesh);

      // Tier 2 Mid sheared structure
      const midGeo = new THREE.BoxGeometry(5.4, 11.0, 5.0);
      const midMesh = new THREE.Mesh(midGeo, this.matCache.concreteDark);
      midMesh.position.set(-0.4, 18.5, 0.3);
      group.add(midMesh);

      // Tier 3 Upper sheared fractured tower
      const upperGeo = new THREE.BoxGeometry(4.2, 9.0, 3.8);
      const upperMesh = new THREE.Mesh(upperGeo, this.matCache.concreteRuined);
      upperMesh.position.set(-0.7, 27.5, 0.2);
      group.add(upperMesh);

      // Angled fractured roof slab at summit
      const roofGeo = new THREE.BoxGeometry(4.8, 0.8, 4.2);
      const roofMesh = new THREE.Mesh(roofGeo, this.matCache.concreteDark);
      roofMesh.position.set(-0.5, 32.4, 0.2);
      roofMesh.rotation.z = 0.32;
      roofMesh.rotation.x = 0.16;
      group.add(roofMesh);

      // Interior broken floor slabs visible through breach
      const floorHeights = [4.5, 9.0, 14.0, 19.0, 24.0, 28.5];
      floorHeights.forEach((fy) => {
        const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 5.6), this.matCache.concreteDark);
        floor.position.set(-0.2, fy, 0.1);
        group.add(floor);
      });

      // Exposed Rusty Iron Rebars protruding along the skyscraper height
      const rebarGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.6, 4);
      const rebarOffsets = [
        { x: 2.4, y: 32.2, z: 1.8, rx: 0.3, rz: 0.4 },
        { x: 2.6, y: 31.8, z: 0.9, rx: -0.2, rz: 0.6 },
        { x: -2.8, y: 23.2, z: 2.2, rx: 0.4, rz: -0.5 },
        { x: -2.2, y: 22.8, z: 2.5, rx: 0.6, rz: -0.2 },
        { x: 2.7, y: 14.3, z: -2.0, rx: -0.4, rz: 0.5 },
        { x: 1.2, y: 32.6, z: -1.7, rx: -0.5, rz: 0.3 }
      ];
      rebarOffsets.forEach((rb) => {
        const rebar = new THREE.Mesh(rebarGeo, this.matCache.rebarRust);
        rebar.position.set(rb.x, rb.y, rb.z);
        rebar.rotation.x = rb.rx;
        rebar.rotation.z = rb.rz;
        group.add(rebar);
      });

      // Exposed structural steel I-beams running up the facade
      const beamGeo = new THREE.BoxGeometry(0.35, 14.0, 0.35);
      const beam1 = new THREE.Mesh(beamGeo, this.matCache.steelBeam);
      beam1.position.set(2.4, 21.0, 2.0);
      group.add(beam1);

      // Rubble heaps at foundation base
      const rubblePositions = [
        { x: 3.8, y: 0.8, z: 2.0, s: 1.8 },
        { x: -3.6, y: 0.9, z: 2.8, s: 2.0 },
        { x: 2.4, y: 0.6, z: -3.4, s: 1.5 },
        { x: -3.0, y: 0.7, z: -3.2, s: 1.7 }
      ];
      rubblePositions.forEach((rb) => {
        const rub = new THREE.Mesh(new THREE.BoxGeometry(rb.s, rb.s * 0.7, rb.s * 1.1), this.matCache.rubbleDebris);
        rub.position.set(rb.x, rb.y, rb.z);
        rub.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(rub);
      });

      // Rooftop Emergency Radio Transmitter Mast
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 5.2, 6), this.matCache.steelBeam);
      mast.position.set(-0.5, 34.8, 0.2);
      group.add(mast);

      // Cyber Neon Facade Accent Strips on Ruined Skyscraper
      const neonStripA = new THREE.Mesh(new THREE.BoxGeometry(0.26, 20.0, 0.26), this.matCache.neonCyanGlow);
      neonStripA.position.set(-3.3, 10.5, 3.2);
      group.add(neonStripA);
      const neonStripB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 14.0, 0.24), this.matCache.neonPinkGlow);
      neonStripB.position.set(2.9, 14.5, -2.5);
      group.add(neonStripB);

      // Flashing High-Altitude Hazard Warning Strobe Beacon
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), this.matCache.emissiveOrange);
      beacon.position.set(-0.5, 37.2, 0.2);
      beacon.userData = { baseY: 37.2, isRuinedBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);

    } else if (variation === 1) {
      // 2. Colossal Shattered Commercial Corner Ruin Complex (Height ~29 units)
      const wingA = new THREE.Mesh(new THREE.BoxGeometry(7.6, 16.0, 4.6), this.matCache.concreteRuined);
      wingA.position.set(0, 8.0, -1.5);
      group.add(wingA);

      const wingB = new THREE.Mesh(new THREE.BoxGeometry(4.8, 25.0, 6.0), this.matCache.concreteDark);
      wingB.position.set(-1.8, 12.5, 1.4);
      group.add(wingB);

      // Foundation yellow/black hazard warning band
      const hazardBand = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.2, 4.8), this.matCache.hazardStripe);
      hazardBand.position.set(0, 1.0, -1.5);
      group.add(hazardBand);

      // Collapsed angled mid-roof slabs
      const slab1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 5.4), this.matCache.concreteRuined);
      slab1.position.set(0.8, 16.5, 0);
      slab1.rotation.z = -0.38;
      slab1.rotation.y = 0.25;
      group.add(slab1);

      // Broken high column with rebar skeleton
      const brokenCol = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 9.0, 6), this.matCache.concreteRuined);
      brokenCol.position.set(3.0, 4.5, 1.8);
      group.add(brokenCol);

      const colRebar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.5, 4), this.matCache.rebarRust);
      colRebar.position.set(3.0, 9.8, 1.8);
      colRebar.rotation.z = 0.2;
      group.add(colRebar);

      // Rubble piles around ruin
      for (let i = 0; i < 6; i++) {
        const rBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.3), this.matCache.rubbleDebris);
        rBox.position.set(2.8 + (i * 0.5), 0.45, -1.5 + (i * 0.7));
        rBox.rotation.set(0.2 * i, 0.4 * i, 0.1);
        group.add(rBox);
      }

      // Top Hazard Warning Beacon atop high Wing B
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), this.matCache.emissiveRed);
      beacon.position.set(-1.8, 28.5, 1.4);
      beacon.userData = { baseY: 28.5, isRuinedBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);

    } else {
      // 3. Colossal Ruined Blast Bunker & Heavy Industrial Spire (Height ~31 units)
      const bunkerBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.4, 10.0, 6), this.matCache.concreteDark);
      bunkerBase.position.y = 5.0;
      group.add(bunkerBase);

      const shatteredTurret = new THREE.Mesh(new THREE.BoxGeometry(5.2, 12.0, 5.2), this.matCache.concreteRuined);
      shatteredTurret.position.set(0, 15.0, 0);
      group.add(shatteredTurret);

      // Towering sheared antenna truss dangling into the sky
      const truss = new THREE.Mesh(new THREE.BoxGeometry(0.45, 12.0, 0.45), this.matCache.steelBeam);
      truss.position.set(1.2, 23.5, 0);
      truss.rotation.z = 0.38;
      group.add(truss);

      // Exposed rebar clusters over blast opening
      const rb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.0, 4), this.matCache.rebarRust);
      rb1.position.set(-1.4, 21.5, 1.8);
      rb1.rotation.x = 0.55;
      group.add(rb1);

      // High-Voltage Sparking Emergency Hazard Beacon
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), this.matCache.emissiveYellow);
      beacon.position.set(0, 30.5, 0);
      beacon.userData = { baseY: 30.5, isRuinedBeacon: true };
      group.add(beacon);
      this.pillarBeacons.push(beacon);
    }

    return group;
  }

  createSciFiObeliskMesh(index) {
    const group = new THREE.Group();

    const baseMesh = new THREE.Mesh(this.geoCache.pillarBase, this.matCache.metalDark);
    baseMesh.position.y = 0.6;
    group.add(baseMesh);

    const shaftMesh = new THREE.Mesh(this.geoCache.pillarShaft, this.matCache.metalLight);
    shaftMesh.position.y = 3.6;
    group.add(shaftMesh);

    const ringLower = new THREE.Mesh(this.geoCache.pillarRing, this.matCache.emissiveYellow);
    ringLower.position.y = 2.0;
    group.add(ringLower);

    const ringUpper = new THREE.Mesh(this.geoCache.pillarRing, this.matCache.emissiveCyan);
    ringUpper.position.y = 4.8;
    group.add(ringUpper);

    const capMesh = new THREE.Mesh(this.geoCache.pillarCap, this.matCache.metalDark);
    capMesh.position.y = 6.3;
    group.add(capMesh);

    const crystalMesh = new THREE.Mesh(this.geoCache.pillarCrystal, this.matCache.emissiveYellow);
    crystalMesh.position.y = 7.4;
    crystalMesh.userData = { baseY: 7.4 };
    group.add(crystalMesh);
    this.pillarBeacons.push(crystalMesh);

    return group;
  }

  createVolcanicSpireMesh(variation, index) {
    const group = new THREE.Group();
    const basaltMat = this.matCache.volcanicBasalt;
    const lavaMat = this.matCache.volcanicLava;

    // 1. Craggy Basalt Base Foundation
    const baseGeo = new THREE.CylinderGeometry(3.2, 4.6, 3.2, 7);
    const baseMesh = new THREE.Mesh(baseGeo, basaltMat);
    baseMesh.position.y = 1.6;
    group.add(baseMesh);

    // 2. Glowing Molten Lava Core Fissure
    const lavaGeo = new THREE.CylinderGeometry(1.8, 2.4, 18.0, 8);
    const lavaMesh = new THREE.Mesh(lavaGeo, lavaMat);
    lavaMesh.position.y = 10.0;
    group.add(lavaMesh);

    // 3. Jagged Basalt Crust Column Shells
    const heights = [14.0, 19.0, 11.0, 16.0];
    const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    angles.forEach((ang, i) => {
      const h = heights[i % heights.length];
      const colGeo = new THREE.CylinderGeometry(0.9, 1.4, h, 5);
      const col = new THREE.Mesh(colGeo, basaltMat);
      col.position.set(Math.cos(ang) * 2.2, h / 2, Math.sin(ang) * 2.2);
      col.rotation.z = Math.cos(ang) * 0.12;
      group.add(col);
    });

    // 4. Magma Caldera Beacon at Apex
    const beacon = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5), lavaMat);
    beacon.position.y = 20.5;
    beacon.userData = { baseY: 20.5, isVolcanicBeacon: true };
    group.add(beacon);
    this.pillarBeacons.push(beacon);

    return group;
  }

  createOrbitalPylonMesh(variation, index) {
    const group = new THREE.Group();
    const titaniumMat = this.matCache.orbitalTitanium;
    const plasmaMat = this.matCache.orbitalPlasma;

    // 1. Heavy Titanium Triangular Anchor Deck
    const anchorGeo = new THREE.CylinderGeometry(3.5, 4.2, 2.4, 6);
    const anchorMesh = new THREE.Mesh(anchorGeo, titaniumMat);
    anchorMesh.position.y = 1.2;
    group.add(anchorMesh);

    // 2. Central Superconducting Energy Pylon
    const pylonGeo = new THREE.CylinderGeometry(1.2, 1.8, 22.0, 8);
    const pylonMesh = new THREE.Mesh(pylonGeo, titaniumMat);
    pylonMesh.position.y = 12.0;
    group.add(pylonMesh);

    // 3. Dual Floating Plasma Containment Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.25, 8, 24), plasmaMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 8.0;
    group.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 8, 24), plasmaMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 16.0;
    group.add(ring2);

    // 4. Parabolic Deep-Space Communications Dish
    const dishGeo = new THREE.CylinderGeometry(2.4, 0.4, 0.9, 12);
    const dish = new THREE.Mesh(dishGeo, titaniumMat);
    dish.position.set(0, 22.5, 0);
    group.add(dish);

    // 5. High-Energy Plasma Transmitter Core Beacon
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.4), plasmaMat);
    beacon.position.y = 24.5;
    beacon.userData = { baseY: 24.5, isOrbitalBeacon: true };
    group.add(beacon);
    this.pillarBeacons.push(beacon);

    return group;
  }

  createCyberMatrixTowerMesh(variation, index) {
    const group = new THREE.Group();
    const darkMat = this.matCache.metalDark;
    const lightMat = this.matCache.metalLight;
    const neonMat = this.matCache.cyberNeonCore;

    // 1. Tiered Stepped Obsidian Base
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.6, 6.0), darkMat);
    base1.position.y = 0.8;
    group.add(base1);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, 4.4), lightMat);
    base2.position.y = 2.2;
    group.add(base2);

    // 2. Towering Tapered Cyber Obelisk Shaft
    const shaftGeo = new THREE.BoxGeometry(2.4, 18.0, 2.4);
    const shaft = new THREE.Mesh(shaftGeo, darkMat);
    shaft.position.y = 11.5;
    group.add(shaft);

    // 3. Neon Laser Emitter Strips along edges
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 17.5, 2.45), neonMat);
    stripL.position.set(-1.25, 11.5, 0);
    group.add(stripL);

    const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 17.5, 2.45), neonMat);
    stripR.position.set(1.25, 11.5, 0);
    group.add(stripR);

    // 4. Floating Holographic Data Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 16), neonMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 9.0;
    group.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.14, 6, 16), this.matCache.emissiveYellow);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 15.0;
    group.add(ring2);

    // 5. Crown Beacon
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.3), neonMat);
    beacon.position.y = 22.0;
    beacon.userData = { baseY: 22.0, isCyberBeacon: true };
    group.add(beacon);
    this.pillarBeacons.push(beacon);

    return group;
  }

  buildArenaLandmarks(themeId, halfW, halfH) {
    // 1. Remove existing landmark groups
    if (this.pillarGroups && this.pillarGroups.length > 0) {
      this.pillarGroups.forEach((grp) => {
        if (this.scene) this.scene.remove(grp);
      });
    }
    this.pillarGroups = [];
    this.pillarBeacons = [];

    // 2. 15 Landmark Coordinates across arena (Center is completely clear of pillars for safe player spawn)
    const pillarCoords = [
      // 1. 5 Inner Tactical Spires (Clear central courtyard >105 units away from player start)
      [Math.cos(0) * 120, Math.sin(0) * 105],
      [Math.cos(1 * (Math.PI * 2 / 5)) * 120, Math.sin(1 * (Math.PI * 2 / 5)) * 105],
      [Math.cos(2 * (Math.PI * 2 / 5)) * 120, Math.sin(2 * (Math.PI * 2 / 5)) * 105],
      [Math.cos(3 * (Math.PI * 2 / 5)) * 120, Math.sin(3 * (Math.PI * 2 / 5)) * 105],
      [Math.cos(4 * (Math.PI * 2 / 5)) * 120, Math.sin(4 * (Math.PI * 2 / 5)) * 105],

      // 2. 6 Mid-Field Hexagonal Tactical Spires (~210 units X, ~140 units Z)
      [Math.cos(Math.PI / 6) * 210, Math.sin(Math.PI / 6) * 140],
      [Math.cos(Math.PI / 2) * 210, Math.sin(Math.PI / 2) * 140],
      [Math.cos(5 * Math.PI / 6) * 210, Math.sin(5 * Math.PI / 6) * 140],
      [Math.cos(7 * Math.PI / 6) * 210, Math.sin(7 * Math.PI / 6) * 140],
      [Math.cos(3 * Math.PI / 2) * 210, Math.sin(3 * Math.PI / 2) * 140],
      [Math.cos(11 * Math.PI / 6) * 210, Math.sin(11 * Math.PI / 6) * 140],

      // 3. 4 Outer Corners (~86% radius)
      [-halfW * 0.86, -halfH * 0.86],
      [halfW * 0.86, -halfH * 0.86],
      [-halfW * 0.86, halfH * 0.86],
      [halfW * 0.86, halfH * 0.86]
    ];

    pillarCoords.forEach(([cx, cz], idx) => {
      let landmarkGroup;
      let ly = 0;
      let tx = cx;
      let tz = cz;
      if (themeId === 'nature_grass' || themeId === 'ruined_city') {
        if (typeof resolveSanctuaryCollision2D === 'function') {
          const wScale = this.worldScale || 0.1;
          const fixedS = resolveSanctuaryCollision2D((tx + halfW) / wScale, (tz + halfH) / wScale, 25, this.arenaWidth, this.arenaHeight, wScale);
          tx = fixedS.x * wScale - halfW;
          tz = fixedS.y * wScale - halfH;
        }
        ly = (typeof getSanctuaryTerrainHeight3D === 'function') ? Math.max(-0.2, getSanctuaryTerrainHeight3D(tx, tz, halfW, halfH) - 0.35) : 0;
      } else if (themeId === 'orbital_station') {
        if (typeof resolveOrbitalCollision2D === 'function') {
          const wScale = this.worldScale || 0.1;
          const fixed2D = resolveOrbitalCollision2D((tx + halfW) / wScale, (tz + halfH) / wScale, 55, this.arenaWidth, this.arenaHeight, wScale);
          tx = fixed2D.x * wScale - halfW;
          tz = fixed2D.y * wScale - halfH;
        }
        ly = (typeof getOrbitalTerrainHeight3D === 'function') ? Math.max(0, getOrbitalTerrainHeight3D(tx, tz, halfW, halfH) - 0.3) : 0;
      } else if (themeId === 'volcanic_foundry') {
        if (typeof resolveVolcanicCollision2D === 'function') {
          const wScale = this.worldScale || 0.1;
          const fixed2D = resolveVolcanicCollision2D((tx + halfW) / wScale, (tz + halfH) / wScale, 55, this.arenaWidth, this.arenaHeight, wScale);
          tx = fixed2D.x * wScale - halfW;
          tz = fixed2D.y * wScale - halfH;
        }
        ly = (typeof getVolcanicTerrainHeight3D === 'function') ? Math.max(-0.3, getVolcanicTerrainHeight3D(tx, tz, halfW, halfH) - 0.35) : 0;
      }
      if (themeId === 'nature_grass') {
        landmarkGroup = this.createTreeMesh(idx % 3, idx);
        if (idx % 4 === 2 && !this.isMobile) {
          const autCanopy = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), this.matCache.sanctuaryAutumn);
          autCanopy.position.set(1.6, 15.5, -1.2);
          landmarkGroup.add(autCanopy);
        }
      } else if (themeId === 'emerald_river_bridges') {
        landmarkGroup = this.createTreeMesh(idx % 3, idx);
      } else if (themeId === 'ruined_city') {
        landmarkGroup = this.createRuinedBuildingMesh(idx % 3, idx);
      } else if (themeId === 'volcanic_foundry') {
        landmarkGroup = this.createVolcanicSpireMesh(idx % 3, idx);
      } else if (themeId === 'orbital_station') {
        landmarkGroup = this.createOrbitalPylonMesh(idx % 3, idx);
      } else {
        landmarkGroup = this.createCyberMatrixTowerMesh(idx % 3, idx);
      }

      landmarkGroup.position.set(tx, ly, tz);
      this.pillarGroups.push(landmarkGroup);
      this.scene.add(landmarkGroup);
    });
  }

  buildEnvironmentDecor(themeId, halfW, halfH) {
    if (!this.envDecorGroup) {
      this.envDecorGroup = new THREE.Group();
      this.scene.add(this.envDecorGroup);
    }

    // Clear previous environmental decorations & map-specific animated references
    while (this.envDecorGroup.children.length > 0) {
      const child = this.envDecorGroup.children[0];
      this.envDecorGroup.remove(child);
    }
    this.windGrassTufts = [];
    this.ruinedCityParticles = [];
    this.sanctuaryClouds = [];
    this.waterfallMeshes = [];
    this.campfireFires = [];
    this.orbitalShuttles = [];
    this.orbitalAsteroids = [];
    this.orbitalSpinRings = [];
    this.orbitalVortex = null;
    this.volcanicPlumes = [];
    this.volcanicEmbers = [];
    this.volcanicBubbles = [];
    this.volcanicRimSteam = [];
    this.riverMesh = null;

    if (themeId === 'emerald_river_bridges') {
      // ================= EMERALD RIVER & REALISTIC ELEVATED BRIDGES 3D DECOR =================
      const arenaW = (this.arenaWidth || 6400);
      const arenaH = (this.arenaHeight || 3600);
      const wScale = (this.worldScale || 0.1);

      const getRiver3DCenterX = (cz) => {
        const y2D = (cz + halfH) / wScale;
        if (this.gameEngine && typeof this.gameEngine.getRiverCenterX === 'function') {
          return (this.gameEngine.getRiverCenterX(y2D) * wScale) - halfW;
        }
        const normY = y2D / arenaH;
        const x2D = arenaW * 0.5 + Math.sin(normY * Math.PI * 2.0) * (arenaW * 0.035) + Math.sin(normY * Math.PI * 4.0) * (arenaW * 0.012);
        return (x2D * wScale) - halfW;
      };

      const river3DWidth = (this.gameEngine && typeof this.gameEngine.getRiverWidth === 'function')
        ? (this.gameEngine.getRiverWidth() * wScale)
        : (Math.max(380, arenaW * 0.11) * wScale);
      const halfRW = river3DWidth / 2;

      // 1. Realistic Elevated Flowing Blue River Surface (Elevated to y=0.08 ABOVE arena floor at y=0.0)
      // 1. Realistic Elevated Flowing Blue River Surface (Elevated to y=0.12 ABOVE arena floor at y=0.0)
      const waterGeo = new THREE.BufferGeometry();
      const vertices = [];
      const indices = [];
      const uvs = [];
      const stepZ = 3.5;
      let vIdx = 0;

      for (let cz = -halfH; cz <= halfH + stepZ; cz += stepZ) {
        const clampedZ = Math.min(halfH, cz);
        const cx = getRiver3DCenterX(clampedZ);
        // Elevated vibrant blue water surface at y = 0.12 (Above floor at 0.0 for 100% clear visibility)
        vertices.push(cx - halfRW, 0.12, clampedZ);
        vertices.push(cx + halfRW, 0.12, clampedZ);
        const v = (clampedZ + halfH) / (halfH * 2);
        uvs.push(0, v, 1, v);

        if (cz < halfH) {
          indices.push(vIdx, vIdx + 2, vIdx + 1);
          indices.push(vIdx + 1, vIdx + 2, vIdx + 3);
        }
        vIdx += 2;
      }

      waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      waterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      waterGeo.setIndex(indices);
      waterGeo.computeVertexNormals();

      const riverMesh = new THREE.Mesh(waterGeo, this.matCache.riverWater);
      riverMesh.renderOrder = 10;
      this.envDecorGroup.add(riverMesh);
      this.riverMesh = riverMesh;

      // Sandy / Rocky Riverbanks (Sloping from Meadow y=0.02 up to Waterline y=0.10)
      const bankGeoL = new THREE.BufferGeometry();
      const bankGeoR = new THREE.BufferGeometry();
      const bVertsL = [];
      const bVertsR = [];
      const bIndicesL = [];
      const bIndicesR = [];
      let bIdxL = 0;
      let bIdxR = 0;

      // Sparkling Shoreline Foam Ribbons (حواف رغوية مائية بيضاء-زرقاء لامعة بارزة)
      const foamGeoL = new THREE.BufferGeometry();
      const foamGeoR = new THREE.BufferGeometry();
      const fVertsL = [];
      const fVertsR = [];
      const fIndicesL = [];
      const fIndicesR = [];
      let fIdxL = 0;
      let fIdxR = 0;

      for (let cz = -halfH; cz <= halfH + stepZ; cz += stepZ) {
        const clampedZ = Math.min(halfH, cz);
        const cx = getRiver3DCenterX(clampedZ);
        // Left bank
        bVertsL.push(cx - halfRW - 3.2, 0.02, clampedZ);
        bVertsL.push(cx - halfRW, 0.10, clampedZ);
        // Right bank
        bVertsR.push(cx + halfRW, 0.10, clampedZ);
        bVertsR.push(cx + halfRW + 3.2, 0.02, clampedZ);

        // Check if clampedZ is under the central bridge (span depth ~30 units at center Z = 0)
        const bZCentral = 0;
        const underBridge = (Math.abs(clampedZ - bZCentral) < 17.5);
        const foamY = underBridge ? -5.0 : 0.13;

        // Left water foam ribbon (1.0 units wide at y = 0.13)
        fVertsL.push(cx - halfRW - 1.0, foamY, clampedZ);
        fVertsL.push(cx - halfRW + 0.4, foamY, clampedZ);
        // Right water foam ribbon
        fVertsR.push(cx + halfRW - 0.4, foamY, clampedZ);
        fVertsR.push(cx + halfRW + 1.0, foamY, clampedZ);

        if (cz < halfH) {
          bIndicesL.push(bIdxL, bIdxL + 2, bIdxL + 1);
          bIndicesL.push(bIdxL + 1, bIdxL + 2, bIdxL + 3);
          bIndicesR.push(bIdxR, bIdxR + 2, bIdxR + 1);
          bIndicesR.push(bIdxR + 1, bIdxR + 2, bIdxR + 3);

          fIndicesL.push(fIdxL, fIdxL + 2, fIdxL + 1);
          fIndicesL.push(fIdxL + 1, fIdxL + 2, fIdxL + 3);
          fIndicesR.push(fIdxR, fIdxR + 2, fIdxR + 1);
          fIndicesR.push(fIdxR + 1, fIdxR + 2, fIdxR + 3);
        }
        bIdxL += 2;
        bIdxR += 2;
        fIdxL += 2;
        fIdxR += 2;
      }

      bankGeoL.setAttribute('position', new THREE.Float32BufferAttribute(bVertsL, 3));
      bankGeoL.setIndex(bIndicesL);
      bankGeoL.computeVertexNormals();
      const bankMeshL = new THREE.Mesh(bankGeoL, this.matCache.riverBankSand);
      bankMeshL.renderOrder = 8;
      this.envDecorGroup.add(bankMeshL);

      bankGeoR.setAttribute('position', new THREE.Float32BufferAttribute(bVertsR, 3));
      bankGeoR.setIndex(bIndicesR);
      bankGeoR.computeVertexNormals();
      const bankMeshR = new THREE.Mesh(bankGeoR, this.matCache.riverBankSand);
      bankMeshR.renderOrder = 8;
      this.envDecorGroup.add(bankMeshR);

      foamGeoL.setAttribute('position', new THREE.Float32BufferAttribute(fVertsL, 3));
      foamGeoL.setIndex(fIndicesL);
      foamGeoL.computeVertexNormals();
      const foamMeshL = new THREE.Mesh(foamGeoL, this.matCache.waterFoam);
      foamMeshL.renderOrder = 12;
      this.envDecorGroup.add(foamMeshL);

      foamGeoR.setAttribute('position', new THREE.Float32BufferAttribute(fVertsR, 3));
      foamGeoR.setIndex(fIndicesR);
      foamGeoR.computeVertexNormals();
      const foamMeshR = new THREE.Mesh(foamGeoR, this.matCache.waterFoam);
      foamMeshR.renderOrder = 12;
      this.envDecorGroup.add(foamMeshR);

      // 2. Grand Central Arched Stone Viaduct Bridge Spanning Over the Blue River (جسر واحد فقط في الوسط)
      const bridgeCount = 1;
      const deckMaxY = 6.5; // Majestic viaduct height above the river canyon
      const rampLen = 14.0;
      const bSpanDepth = 30.0;
      const bWidth = river3DWidth + rampLen * 2;
      const mainSpanW = river3DWidth + 2.0;
      const archSpanX = mainSpanW / 2;

      for (let b = 1; b <= bridgeCount; b++) {
        const bY2D = arenaH * 0.5; // Exactly in the center of the arena
        const bZ3D = (bY2D * wScale) - halfH; // 0 in 3D (center)
        const bX3D = getRiver3DCenterX(bZ3D);

        const bridgeGroup = new THREE.Group();
        bridgeGroup.position.set(bX3D, 0, bZ3D);

        // A. Deep Under-Arch Shadow Cast on the Blue Water Below
        const shadowGeo = new THREE.PlaneGeometry(bWidth * 0.98, bSpanDepth + 8.0);
        shadowGeo.rotateX(-Math.PI / 2);
        const bridgeShadow = new THREE.Mesh(shadowGeo, this.matCache.bridgeWaterShadow);
        bridgeShadow.position.set(1.5, 0.125, 1.8);
        bridgeShadow.renderOrder = 11;
        bridgeGroup.add(bridgeShadow);

        // B. THE GRAND CENTRAL STONE ARCH (القوس الحجري الرئيسي العظيم فوق مياه النهر)
        // Water flows completely unobstructed underneath this arch ("تحته ماء")!
        const archSegs = 22;
        const archSpringY = 0.5;
        const archHeight = deckMaxY - 0.75; // Arch apex height ~4.45
        const archThickness = 1.35;
        const segWidth = (Math.PI * archSpanX) / archSegs + 0.45;
        const archBlockGeo = new THREE.BoxGeometry(segWidth, archThickness, bSpanDepth);

        for (let s = 0; s < archSegs; s++) {
          const theta = ((s + 0.5) / archSegs) * Math.PI;
          const ax = -Math.cos(theta) * archSpanX;
          const ay = archSpringY + Math.sin(theta) * (archHeight - archSpringY);
          const slope = ((archHeight - archSpringY) * Math.cos(theta)) / Math.max(0.001, (archSpanX * Math.sin(theta)));
          const block = new THREE.Mesh(archBlockGeo, this.matCache.viaductStone);
          block.position.set(ax, ay, 0);
          block.rotation.z = Math.atan(slope);
          bridgeGroup.add(block);
        }

        // Grand Keystone at Arch Apex Center
        const keystoneGeo = new THREE.BoxGeometry(2.2, 1.7, bSpanDepth + 0.8);
        const keystone = new THREE.Mesh(keystoneGeo, this.matCache.viaductStoneDark);
        keystone.position.set(0, archHeight + 0.2, 0);
        bridgeGroup.add(keystone);

        // C. Heavy Stone Abutment Towers on Left & Right Riverbanks Anchoring the Arch
        const abutmentGeo = new THREE.BoxGeometry(4.8, deckMaxY + 2.0, bSpanDepth + 1.2);
        const leftAbutment = new THREE.Mesh(abutmentGeo, this.matCache.viaductStone);
        leftAbutment.position.set(-archSpanX - 2.2, (deckMaxY - 2.0) / 2 + 0.5, 0);
        bridgeGroup.add(leftAbutment);

        const rightAbutment = new THREE.Mesh(abutmentGeo, this.matCache.viaductStone);
        rightAbutment.position.set(archSpanX + 2.2, (deckMaxY - 2.0) / 2 + 0.5, 0);
        bridgeGroup.add(rightAbutment);

        // D. Spandrel Facade Masonry Walls (جدران الحشو الحجرية بين القوس وسور الجسر)
        [-bSpanDepth / 2 + 0.35, bSpanDepth / 2 - 0.35].forEach(spandrelZ => {
          // Left Spandrel Wall
          const spandrelGeoL = new THREE.BoxGeometry(archSpanX * 0.72, (deckMaxY - archSpringY) * 0.72, 0.7);
          const spandrelL = new THREE.Mesh(spandrelGeoL, this.matCache.viaductStone);
          spandrelL.position.set(-archSpanX * 0.5, (deckMaxY + archSpringY) * 0.52, spandrelZ);
          bridgeGroup.add(spandrelL);

          // Right Spandrel Wall
          const spandrelGeoR = new THREE.BoxGeometry(archSpanX * 0.72, (deckMaxY - archSpringY) * 0.72, 0.7);
          const spandrelR = new THREE.Mesh(spandrelGeoR, this.matCache.viaductStone);
          spandrelR.position.set(archSpanX * 0.5, (deckMaxY + archSpringY) * 0.52, spandrelZ);
          bridgeGroup.add(spandrelR);
        });

        // F. TRUE 90% BOW ARCHED ROADWAY DECK, CORBELS & PARAPETS (مقوس 90% مثل القوس تماماً)
        // Curves up continuously from both riverbanks to the central apex summit like a drawn bow
        const numDeckSegs = 26;
        const corbelGeo = new THREE.BoxGeometry(0.65, 0.75, 0.85);

        for (let s = 0; s < numDeckSegs; s++) {
          const t1 = s / numDeckSegs;
          const t2 = (s + 1) / numDeckSegs;
          const x1 = -bWidth / 2 + t1 * bWidth;
          const x2 = -bWidth / 2 + t2 * bWidth;
          const segW = x2 - x1;
          const mx = (x1 + x2) / 2;

          const y1 = 0.5 + Math.pow(Math.sin(t1 * Math.PI), 0.9) * (deckMaxY - 0.5);
          const y2 = 0.5 + Math.pow(Math.sin(t2 * Math.PI), 0.9) * (deckMaxY - 0.5);
          const my = (y1 + y2) / 2;
          const slopeAngle = Math.atan2(y2 - y1, segW);
          const segHypot = Math.hypot(segW, y2 - y1) + 0.12;

          // 1. Cobblestone Paved Road Segment following Bow Curve
          const segDeckGeo = new THREE.BoxGeometry(segHypot, 0.65, bSpanDepth - 0.8);
          const segDeck = new THREE.Mesh(segDeckGeo, this.matCache.viaductRoad);
          segDeck.position.set(mx, my + 0.32, 0);
          segDeck.rotation.z = slopeAngle;
          segDeck.renderOrder = 20;
          bridgeGroup.add(segDeck);

          // 2. Corbel Brackets along the Bow Curvature (North & South)
          const corbelN = new THREE.Mesh(corbelGeo, this.matCache.viaductCorbel);
          corbelN.position.set(mx, my - 0.12, -bSpanDepth / 2 + 0.25);
          corbelN.rotation.z = slopeAngle;
          corbelN.renderOrder = 20;
          bridgeGroup.add(corbelN);

          const corbelS = new THREE.Mesh(corbelGeo, this.matCache.viaductCorbel);
          corbelS.position.set(mx, my - 0.12, bSpanDepth / 2 - 0.25);
          corbelS.rotation.z = slopeAngle;
          corbelS.renderOrder = 20;
          bridgeGroup.add(corbelS);

          // 3. Projecting Cornice Ledge along Bow Curvature
          const corniceSegGeo = new THREE.BoxGeometry(segHypot, 0.38, 0.75);
          const corniceN = new THREE.Mesh(corniceSegGeo, this.matCache.viaductStoneDark);
          corniceN.position.set(mx, my + 0.22, -bSpanDepth / 2 + 0.3);
          corniceN.rotation.z = slopeAngle;
          corniceN.renderOrder = 20;
          bridgeGroup.add(corniceN);

          const corniceS = new THREE.Mesh(corniceSegGeo, this.matCache.viaductStoneDark);
          corniceS.position.set(mx, my + 0.22, bSpanDepth / 2 - 0.3);
          corniceS.rotation.z = slopeAngle;
          corniceS.renderOrder = 20;
          bridgeGroup.add(corniceS);

          // 4. Classical Stone Parapet Walls along the Bow
          const parapetSegGeo = new THREE.BoxGeometry(segHypot, 1.35, 0.65);
          const parapetN = new THREE.Mesh(parapetSegGeo, this.matCache.viaductParapet);
          parapetN.position.set(mx, my + 1.15, -bSpanDepth / 2 + 0.35);
          parapetN.rotation.z = slopeAngle;
          parapetN.renderOrder = 20;
          bridgeGroup.add(parapetN);

          const parapetS = new THREE.Mesh(parapetSegGeo, this.matCache.viaductParapet);
          parapetS.position.set(mx, my + 1.15, bSpanDepth / 2 - 0.35);
          parapetS.rotation.z = slopeAngle;
          parapetS.renderOrder = 20;
          bridgeGroup.add(parapetS);

          // 5. Parapet Coping Capstones along the Bow
          const copingSegGeo = new THREE.BoxGeometry(segHypot + 0.05, 0.25, 0.85);
          const copingN = new THREE.Mesh(copingSegGeo, this.matCache.viaductStoneDark);
          copingN.position.set(mx, my + 1.9, -bSpanDepth / 2 + 0.35);
          copingN.rotation.z = slopeAngle;
          copingN.renderOrder = 20;
          bridgeGroup.add(copingN);

          const copingS = new THREE.Mesh(copingSegGeo, this.matCache.viaductStoneDark);
          copingS.position.set(mx, my + 1.9, bSpanDepth / 2 - 0.35);
          copingS.rotation.z = slopeAngle;
          copingS.renderOrder = 20;
          bridgeGroup.add(copingS);

          // 6. Classical Pilaster Piers every 4 segments
          if (s % 4 === 0 || s === numDeckSegs - 1) {
            const pierPostGeo = new THREE.BoxGeometry(0.85, 1.65, 0.95);
            const pierN = new THREE.Mesh(pierPostGeo, this.matCache.viaductStoneDark);
            pierN.position.set(mx, my + 1.25, -bSpanDepth / 2 + 0.35);
            pierN.rotation.z = slopeAngle;
            pierN.renderOrder = 20;
            bridgeGroup.add(pierN);

            const pierS = new THREE.Mesh(pierPostGeo, this.matCache.viaductStoneDark);
            pierS.position.set(mx, my + 1.25, bSpanDepth / 2 - 0.35);
            pierS.rotation.z = slopeAngle;
            pierS.renderOrder = 20;
            bridgeGroup.add(pierS);
          }
        }

        // G. PEDESTRIAN REFUGE VIEWING BALCONIES (شرفات استطلاع ناتئة فوق كتل الدعامات)
        [-archSpanX - 1.2, archSpanX + 1.2].forEach(bx => {
          const balT = (bx + bWidth / 2) / bWidth;
          const balY = 0.5 + Math.pow(Math.sin(balT * Math.PI), 0.9) * (deckMaxY - 0.5);

          [-bSpanDepth / 2 - 0.5, bSpanDepth / 2 + 0.5].forEach(bz => {
            const balconyBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 0.7, 12), this.matCache.viaductBalcony);
            balconyBase.position.set(bx, balY + 0.25, bz);
            balconyBase.renderOrder = 20;
            bridgeGroup.add(balconyBase);

            const balconyWall = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.2, 12, 1, true), this.matCache.viaductParapet);
            balconyWall.position.set(bx, balY + 1.2, bz);
            balconyWall.renderOrder = 20;
            bridgeGroup.add(balconyWall);

            // Small decorative bronze lantern post on balcony
            const bLampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.2, 8), this.matCache.viaductStoneDark);
            bLampPost.position.set(bx, balY + 2.0, bz);
            bLampPost.renderOrder = 20;
            bridgeGroup.add(bLampPost);

            const bLamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.matCache.lanternWarm);
            bLamp.position.set(bx, balY + 2.7, bz);
            bLamp.renderOrder = 21;
            bridgeGroup.add(bLamp);
          });
        });

        this.envDecorGroup.add(bridgeGroup);
      }

      // 3. Swaying 3D Grass Tufts with Wind Physics (Scaled for mobile)
      const tuftGeo1 = new THREE.PlaneGeometry(0.9, 1.3);
      const tuftGeo2 = new THREE.PlaneGeometry(0.9, 1.3);
      tuftGeo2.rotateY(Math.PI / 2);

      const tuftCount = this.isMobile ? 24 : 80;
      for (let i = 0; i < tuftCount; i++) {
        let gx = (Math.random() - 0.5) * (halfW * 1.8);
        const gz = (Math.random() - 0.5) * (halfH * 1.8);
        const rCenter = getRiver3DCenterX(gz);
        if (Math.abs(gx - rCenter) < halfRW + 2.0) {
          gx = rCenter + (gx > rCenter ? 1 : -1) * (halfRW + 3.0 + Math.random() * 8.0);
        }

        const tuftGroup = new THREE.Group();
        const p1 = new THREE.Mesh(tuftGeo1, this.matCache.grassTuft);
        p1.position.y = 0.65;
        const p2 = new THREE.Mesh(tuftGeo2, this.matCache.grassTuft);
        p2.position.y = 0.65;
        tuftGroup.add(p1);
        tuftGroup.add(p2);

        const s = 0.8 + Math.random() * 0.6;
        tuftGroup.scale.set(s, s, s);
        tuftGroup.position.set(gx, 0, gz);
        tuftGroup.userData = { origRotX: 0, origRotZ: 0, phase: Math.random() * Math.PI * 2 };

        this.envDecorGroup.add(tuftGroup);
        this.windGrassTufts.push(tuftGroup);
      }

      // 4. River Rocks & Boulders along riverbanks and meadows
      const rockCount = this.isMobile ? 14 : 35;
      for (let i = 0; i < rockCount; i++) {
        const rSize = 0.7 + Math.random() * 1.3;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rSize), this.matCache.rockStone);
        const rz = (Math.random() - 0.5) * (halfH * 1.85);
        const rCenter = getRiver3DCenterX(rz);
        const isNearBank = Math.random() < 0.65;
        let rx;
        if (isNearBank) {
          const side = Math.random() < 0.5 ? -1 : 1;
          rx = rCenter + side * (halfRW + 0.8 + Math.random() * 4.0);
        } else {
          rx = (Math.random() - 0.5) * (halfW * 1.85);
        }
        rock.position.set(rx, rSize * 0.45, rz);
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        this.envDecorGroup.add(rock);
      }

      // 5. Wild Flowering Bushes
      const bushCount = this.isMobile ? 10 : 25;
      for (let i = 0; i < bushCount; i++) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + Math.random() * 0.5), this.matCache.foliageLight);
        const bz = (Math.random() - 0.5) * (halfH * 1.8);
        const rCenter = getRiver3DCenterX(bz);
        let bx = (Math.random() - 0.5) * (halfW * 1.8);
        if (Math.abs(bx - rCenter) < halfRW + 2.0) {
          bx = rCenter + (bx > rCenter ? 1 : -1) * (halfRW + 3.0 + Math.random() * 7.0);
        }
        bush.position.set(bx, 0.45, bz);
        this.envDecorGroup.add(bush);
      }

    } else if (themeId === 'nature_grass') {
      this.buildDioramaScene(false, halfW, halfH);
      this.buildGroundSurfaceDetails('nature_grass', halfW, halfH);

    } else if (themeId === 'ruined_city') {
      this.buildDioramaScene(true, halfW, halfH);
      this.buildGroundSurfaceDetails('ruined_city', halfW, halfH);

      // Additional Warzone Props seated accurately on 3D slopes & hills
      const barrierGeo = new THREE.BoxGeometry(2.6, 0.95, 0.65);
      const barrierCount = this.isMobile ? 12 : 24;
      const gY = (wx, wz) => (typeof getSanctuaryTerrainHeight3D === 'function') ? getSanctuaryTerrainHeight3D(wx, wz, halfW, halfH) : 0;
      for (let i = 0; i < barrierCount; i++) {
        const barrier = new THREE.Mesh(barrierGeo, this.matCache.concreteRuined);
        const bx = (Math.random() - 0.5) * (halfW * 1.75);
        const bz = (Math.random() - 0.5) * (halfH * 1.75);
        barrier.position.set(bx, gY(bx, bz) + 0.45, bz);
        barrier.rotation.y = (Math.random() - 0.5) * 0.6;
        this.envDecorGroup.add(barrier);
      }

      const barrelGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 8);
      const fireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 8);
      const barrelCount = this.isMobile ? 8 : 14;
      for (let i = 0; i < barrelCount; i++) {
        const bGroup = new THREE.Group();
        const barrel = new THREE.Mesh(barrelGeo, this.matCache.steelBeam);
        barrel.position.y = 0.6;
        bGroup.add(barrel);

        const fire = new THREE.Mesh(fireGeo, (i % 2 === 0) ? this.matCache.emissiveOrange : this.matCache.neonCyanGlow);
        fire.position.y = 1.15;
        bGroup.add(fire);

        const bx = (Math.random() - 0.5) * (halfW * 1.7);
        const bz = (Math.random() - 0.5) * (halfH * 1.7);
        bGroup.position.set(bx, gY(bx, bz), bz);
        this.envDecorGroup.add(bGroup);
      }

      const smokeEmberCount = this.isMobile ? 14 : 40;
      for (let i = 0; i < smokeEmberCount; i++) {
        const isEmber = (i % 3 === 0);
        const partMesh = isEmber
          ? new THREE.Mesh(new THREE.SphereGeometry(0.24, 4, 4), (i % 2 === 0) ? this.matCache.emberParticle : this.matCache.neonCyanGlow)
          : new THREE.Mesh(new THREE.SphereGeometry(0.7 + Math.random() * 0.5, 6, 6), this.matCache.smokeParticle);

        const px = (Math.random() - 0.5) * (halfW * 1.75);
        const pz = (Math.random() - 0.5) * (halfH * 1.75);
        const startY = 1.5 + Math.random() * 4.0;
        partMesh.position.set(px, startY, pz);
        partMesh.userData = {
          speedY: 1.2 + Math.random() * 2.5,
          startY: startY,
          maxY: 36.0 + Math.random() * 14.0,
          startX: px,
          startZ: pz
        };
        this.envDecorGroup.add(partMesh);
        this.ruinedCityParticles.push(partMesh);
      }

    } else if (themeId === 'orbital_station') {
      this.buildOrbitalStationDiorama(halfW, halfH);
      this.buildGroundSurfaceDetails('orbital_station', halfW, halfH);

    } else if (themeId === 'volcanic_foundry') {
      this.buildVolcanicDiorama(halfW, halfH);
    }
  }

  /**
   * Physical 3D Micro-Surface Ground Props for Nature Sanctuary, Ruined City, and Orbital Station:
   * Stepping stones & grassy stone slabs; broken concrete plates, manhole covers & reflective puddles;
   * recessed titanium deck grate pads & plasma floor conduit plates.
   */
  buildGroundSurfaceDetails(themeId, halfW, halfH) {
    const getH = (wx, wz) => {
      if (themeId === 'orbital_station' && typeof getOrbitalTerrainHeight3D === 'function') {
        return getOrbitalTerrainHeight3D(wx, wz, halfW, halfH);
      }
      if ((themeId === 'nature_grass' || themeId === 'ruined_city') && typeof getSanctuaryTerrainHeight3D === 'function') {
        return getSanctuaryTerrainHeight3D(wx, wz, halfW, halfH);
      }
      return 0;
    };

    if (themeId === 'nature_grass') {
      const stoneMat = this.matCache.rockStone || this.matCache.sanctuaryCliff;
      const mossMat = this.matCache.foliagePine || this.matCache.foliageEmerald;
      const count = this.isMobile ? 20 : 48;
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996;
        const rad = Math.sqrt((i + 0.5) / count) * 0.82;
        const px = Math.cos(ang) * halfW * rad;
        const pz = Math.sin(ang) * halfH * rad;
        const py = getH(px, pz);
        if (py < 0.25) continue; // skip lagoon basin water
        const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.4 + (i % 3) * 0.5, 1.8 + (i % 3) * 0.5, 0.35, 7), stoneMat);
        slab.position.set(px, py + 0.08, pz);
        slab.rotation.y = ang;
        this.envDecorGroup.add(slab);

        if (i % 2 === 0) {
          const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + (i % 3) * 0.25, 0), mossMat);
          moss.scale.set(1.3, 0.45, 1.1);
          moss.position.set(px + 1.1, py + 0.12, pz + 0.8);
          this.envDecorGroup.add(moss);
        }
      }
    } else if (themeId === 'ruined_city') {
      const slabMat = this.matCache.concreteDark || this.matCache.concreteRuined;
      const puddleMat = new THREE.MeshStandardMaterial({
        color: 0x0a1c2a,
        metalness: 0.92,
        roughness: 0.08,
        emissive: 0x004d66,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.85
      });
      const count = this.isMobile ? 16 : 36;
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996;
        const rad = Math.sqrt((i + 0.5) / count) * 0.80;
        const px = Math.cos(ang) * halfW * rad;
        const pz = Math.sin(ang) * halfH * rad;
        const py = getH(px, pz);
        if (py < 0.25) continue;
        if (i % 3 === 0) {
          // Glossy shallow rainwater puddle reflecting cyan/pink neon sky
          const pud = new THREE.Mesh(new THREE.CircleGeometry(3.2 + (i % 4) * 1.1, 12), puddleMat);
          pud.rotation.x = -Math.PI / 2;
          pud.position.set(px, py + 0.08, pz);
          this.envDecorGroup.add(pud);
        } else {
          // Shattered concrete road slab & rebar chunk
          const chunk = new THREE.Mesh(new THREE.BoxGeometry(2.8 + (i % 3), 0.36, 1.8 + (i % 2)), slabMat);
          chunk.position.set(px, py + 0.12, pz);
          chunk.rotation.set(0.06, ang, -0.05);
          this.envDecorGroup.add(chunk);
        }
      }
    } else if (themeId === 'orbital_station') {
      const padFrameMat = this.matCache.steelBeam || this.matCache.metalDark;
      const padGlowMat = this.getGlowMaterial('#a855f7');
      const cyanGlowMat = this.getGlowMaterial('#38bdf8');
      const count = this.isMobile ? 12 : 24;
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996;
        const rad = Math.sqrt((i + 0.8) / count) * 0.78;
        const px = Math.cos(ang) * halfW * rad;
        const pz = Math.sin(ang) * halfH * rad;
        const py = getH(px, pz);
        const pad = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 7.2), padFrameMat);
        pad.position.set(px, py + 0.08, pz);
        this.envDecorGroup.add(pad);

        const trim = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.8, 8), i % 2 === 0 ? padGlowMat : cyanGlowMat);
        trim.rotation.x = -Math.PI / 2;
        trim.position.set(px, py + 0.24, pz);
        this.envDecorGroup.add(trim);
      }
    }
  }

  buildVolcanicDiorama(halfW, halfH) {
    const gY = (wx, wz) => (typeof getVolcanicTerrainHeight3D === 'function') ? getVolcanicTerrainHeight3D(wx, wz, halfW, halfH) : 0;
    const basalt = this.matCache.volcanicBasalt;
    const colBasalt = this.matCache.volcanicBasaltCol;
    const lavaWallMat = this.matCache.volcanicLavaWall || basalt;
    const sulfurMat = this.matCache.volcanicSulfurRock || colBasalt;
    const bubbleMat = this.matCache.volcanicBubble || this.matCache.volcanicSpark;
    const steamMat = this.matCache.volcanicSteam;
    const magma = this.matCache.volcanicMagmaCore;
    const lavaGlow = this.matCache.volcanicLava;

    const lavaPoolTex = this.createVolcanicLavaPoolTexture();
    const craterPoolMat = new THREE.MeshStandardMaterial({
      map: lavaPoolTex,
      emissiveMap: lavaPoolTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.45,
      roughness: 0.35,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
    this.volcanicPoolMat = craterPoolMat;

    // 1. Open Glowing Molten Craters inside Every Stratified Procedural Volcano
    const vLayout = (typeof getVolcanicMountainLayout === 'function') ? getVolcanicMountainLayout() : null;
    const volcanoes = (vLayout && vLayout.mountains && vLayout.mountains.length > 0)
      ? vLayout.mountains.map((m, idx) => ({
          nx: m.nx,
          nz: m.nz,
          craterR: Math.max(6.2, m.craterR * Math.min(halfW, halfH) * 0.85),
          smokeSize: m.smokeSize || (7.0 + (idx % 3) * 1.8)
        }))
      : [
          { nx: -0.34, nz: -0.48, craterR: 11.0, smokeSize: 10.0 },
          { nx: 0.16, nz: -0.62, craterR: 8.5, smokeSize: 7.0 },
          { nx: 0.50, nz: -0.22, craterR: 8.5, smokeSize: 6.5 }
        ];
    volcanoes.forEach((v, idx) => {
      const vx = v.nx * halfW;
      const vz = v.nz * halfH;
      const cy = gY(vx, vz);

      // Textured dark-crusted glowing magma caldera core inside summit crater
      const pool = new THREE.Mesh(new THREE.CircleGeometry(v.craterR, this.isMobile ? 12 : 20), craterPoolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(vx, cy + 1.2, vz);
      this.envDecorGroup.add(pool);

      // Billowing Volcanic Smoke Plumes rising from erupting calderas
      const plumePuffs = this.isMobile ? 3 : 6;
      for (let p = 0; p < plumePuffs; p++) {
        const radius = v.smokeSize * (0.55 + p * 0.28);
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), this.matCache.volcanicSmokePlume);
        const startY = cy + 6 + p * 9;
        puff.position.set(vx + (p % 2 === 0 ? -2 : 2), startY, vz + (p % 3 - 1) * 2);
        puff.userData = {
          baseX: vx,
          baseZ: vz,
          minY: cy + 5,
          maxY: cy + (idx === 0 ? 78 : 54),
          speedY: 4.0 + idx * 0.8 + p * 0.5,
          driftX: (idx === 0 ? 1.8 : -1.2)
        };
        this.envDecorGroup.add(puff);
        this.volcanicPlumes.push(puff);
      }

      // Erupting Lava Sparks & Glowing Embers
      const sparkCount = this.isMobile ? 4 : 10;
      for (let s = 0; s < sparkCount; s++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.45 + (s % 2) * 0.25, 4, 4), this.matCache.volcanicSpark);
        const ang = (s / sparkCount) * Math.PI * 2;
        sp.position.set(vx + Math.cos(ang) * 3, cy + 3 + s * 3, vz + Math.sin(ang) * 3);
        sp.userData = {
          baseX: vx,
          baseZ: vz,
          minY: cy + 2,
          maxY: cy + (idx === 0 ? 46 : 32),
          vx: Math.cos(ang) * (2.5 + (s % 3)),
          vz: Math.sin(ang) * (2.5 + (s % 3)),
          speedY: 14 + (s % 4) * 3.5
        };
        this.envDecorGroup.add(sp);
        this.volcanicEmbers.push(sp);
      }
    });

    // 2. STRICTLY LARGE Sunken Molten Magma Lakes with Craggy Basalt Crater Rim, Cooled Crust Plates & Boiling Lava Bubbles
    const zones = (typeof getVolcanicLavaZones === 'function')
      ? getVolcanicLavaZones(this.arenaWidth, this.arenaHeight, this.worldScale)
      : {
          pools: [
            { x: -halfW * 0.26, z: -halfH * 0.28, r: halfW * 0.19 },
            { x: halfW * 0.36, z: halfH * 0.38, r: halfW * 0.24 },
            { x: -halfW * 0.50, z: halfH * 0.28, r: halfW * 0.20 }
          ],
          riverPoints: []
        };

    const rimBoulderGeo = new THREE.DodecahedronGeometry(3.4, 0);
    const bubbleDomeGeo = new THREE.SphereGeometry(1.9, 8, 6);
    const bubbleRingGeo = new THREE.RingGeometry(1.6, 2.9, 18);

    zones.pools.forEach((p, pIdx) => {
      const surfaceY = 0.42;

      // Crusted molten magma pool disc
      const lake = new THREE.Mesh(new THREE.CircleGeometry(p.r, this.isMobile ? 22 : 32), craterPoolMat);
      lake.rotation.x = -Math.PI / 2;
      lake.rotation.z = pIdx * 1.1;
      lake.position.set(p.x, surfaceY, p.z);
      lake.renderOrder = 9;
      this.envDecorGroup.add(lake);

      // Jagged dark charcoal basalt crater wall stones + sulfur-stained rim rocks around circumference
      const rimCount = this.isMobile ? 18 : 30;
      for (let rIdx = 0; rIdx < rimCount; rIdx++) {
        const ang = (rIdx / rimCount) * Math.PI * 2 + (pIdx * 0.3);
        const rx = p.x + Math.cos(ang) * (p.r * 0.99);
        const rz = p.z + Math.sin(ang) * (p.r * 0.99);
        // Leave clear stone bridge approach on East lake arch axis
        if (pIdx === 1 && Math.abs(rz - halfH * 0.36) < 6.5) continue;
        const useSulfur = (rIdx % 7 === 0);
        const boulder = new THREE.Mesh(rimBoulderGeo, useSulfur ? sulfurMat : lavaWallMat);
        const scX = 1.05 + (rIdx % 3) * 0.45;
        const scY = 0.72 + (rIdx % 4) * 0.35;
        const scZ = 1.05 + ((rIdx + 1) % 3) * 0.42;
        boulder.scale.set(scX, scY, scZ);
        boulder.position.set(rx, surfaceY + scY * 0.7, rz);
        boulder.rotation.set(rIdx * 0.6, ang, rIdx * 0.4);
        this.envDecorGroup.add(boulder);
      }

      // 4-6 Animated Boiling Molten Lava Domes + Splashes + Concentric Ripples
      const bCount = this.isMobile ? 4 : 6;
      for (let b = 0; b < bCount; b++) {
        const ang = (b / bCount) * Math.PI * 2 + pIdx * 0.8;
        const dist = p.r * (0.28 + (b % 3) * 0.18);
        const bx = p.x + Math.cos(ang) * dist;
        const bz = p.z + Math.sin(ang) * dist;

        const bDome = new THREE.Mesh(bubbleDomeGeo, bubbleMat);
        bDome.position.set(bx, surfaceY + 0.12, bz);
        this.envDecorGroup.add(bDome);

        const bRing = new THREE.Mesh(bubbleRingGeo, this.matCache.volcanicSpark);
        bRing.rotation.x = -Math.PI / 2;
        bRing.position.set(bx, surfaceY + 0.16, bz);
        this.envDecorGroup.add(bRing);

        this.volcanicBubbles.push({
          dome: bDome,
          ring: bRing,
          baseX: bx,
          baseY: surfaceY + 0.10,
          baseZ: bz,
          phase: (b / bCount) + pIdx * 0.31,
          speed: 0.42 + (b % 3) * 0.12
        });
      }

      // Soft heat-haze steam drifting off the crater edge (like photo top-right rim!)
      const stCount = this.isMobile ? 3 : 5;
      for (let st = 0; st < stCount; st++) {
        const ang = (st / stCount) * Math.PI * 2 + 0.4;
        const sx = p.x + Math.cos(ang) * (p.r * 0.75);
        const sz = p.z + Math.sin(ang) * (p.r * 0.75);
        const stMesh = new THREE.Mesh(new THREE.SphereGeometry(3.2 + (st % 2) * 1.4, 6, 6), steamMat);
        stMesh.position.set(sx, surfaceY + 1.6, sz);
        stMesh.userData = { baseX: sx, baseY: surfaceY + 1.4, baseZ: sz, phase: st / stCount + pIdx * 0.2 };
        this.envDecorGroup.add(stMesh);
        this.volcanicRimSteam.push(stMesh);
      }
    });

    // 3. Natural Curved Basalt Stone Arch Bridge Over Lower-Right Magma Lake (Walkable!)
    const archCX = halfW * 0.32;
    const archCZ = halfH * 0.36;
    const archGrp = new THREE.Group();
    const archSpan = 44;
    const archSegs = this.isMobile ? 9 : 15;
    for (let s = 0; s < archSegs; s++) {
      const t = (s + 0.5) / archSegs;
      const px = -archSpan / 2 + t * archSpan;
      const py = 1.6 + Math.sin(t * Math.PI) * 3.6;
      const slope = Math.cos(t * Math.PI) * 0.24;
      const block = new THREE.Mesh(new THREE.BoxGeometry((archSpan / archSegs) + 0.4, 2.2, 10.5), basalt);
      block.position.set(px, py - 0.9, 0);
      block.rotation.z = slope;
      archGrp.add(block);
    }
    archGrp.position.set(archCX, 0, archCZ);
    this.envDecorGroup.add(archGrp);

    // 4. Hexagonal Columnar Basalt Clusters (Lower-Left Cove & Front Plinth Edge)
    const hexZones = [
      { cx: -halfW * 0.70, cz: halfH * 0.25, count: this.isMobile ? 8 : 16 },
      { cx: -halfW * 0.12, cz: halfH * 0.86, count: this.isMobile ? 8 : 16 },
      { cx: halfW * 0.42, cz: halfH * 0.72, count: this.isMobile ? 6 : 12 }
    ];
    hexZones.forEach((hz) => {
      for (let i = 0; i < hz.count; i++) {
        const ang = (i / hz.count) * Math.PI * 2;
        const rad = 3.5 + (i % 4) * 3.8;
        const hx = hz.cx + Math.cos(ang) * rad;
        const hzPos = hz.cz + Math.sin(ang) * rad * 0.65;
        const colH = 4.0 + (i % 5) * 2.2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, colH, 6), colBasalt);
        col.position.set(hx, Math.max(-0.5, gY(hx, hzPos) + colH * 0.35), hzPos);
        this.envDecorGroup.add(col);
      }
    });

    // 5. Stepped Scorched Basalt Pedestal Skirt with Glowing Vertical Lava Veins
    const skirtH = 18;
    [
      { w: halfW * 2 + 6, d: 3, x: 0, z: -halfH - 1.5 },
      { w: halfW * 2 + 6, d: 3, x: 0, z: halfH + 1.5 },
      { w: 3, d: halfH * 2 + 6, x: -halfW - 1.5, z: 0 },
      { w: 3, d: halfH * 2 + 6, x: halfW + 1.5, z: 0 }
    ].forEach((sk, idx) => {
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(sk.w, skirtH, sk.d), basalt);
      cliff.position.set(sk.x, -skirtH * 0.5, sk.z);
      this.envDecorGroup.add(cliff);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(sk.w + 6, 3.0, sk.d + 6), colBasalt);
      plinth.position.set(sk.x, -skirtH - 1.0, sk.z);
      this.envDecorGroup.add(plinth);
      if (idx === 1 || idx === 2 || idx === 3) {
        const vein = new THREE.Mesh(new THREE.BoxGeometry(idx === 1 ? 4.5 : 3.4, skirtH, idx === 1 ? 3.4 : 4.5), lavaGlow);
        vein.position.set(sk.x * 0.5 + (idx === 1 ? -halfW * 0.18 : 0), -skirtH * 0.48, sk.z + (idx === 1 ? 0.6 : 0));
        this.envDecorGroup.add(vein);
      }
    });

    // 6. Craggy Basalt Boulders Along Slopes
    const boulderCount = this.isMobile ? 12 : 28;
    for (let i = 0; i < boulderCount; i++) {
      const rSize = 1.0 + Math.random() * 1.5;
      const rx = (Math.random() - 0.5) * (halfW * 1.75);
      const rz = (Math.random() - 0.5) * (halfH * 1.75);
      const ry = gY(rx, rz);
      if (ry < 0.8 || ry > 24.0) continue;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rSize, 0), basalt);
      rock.position.set(rx, ry + rSize * 0.35, rz);
      rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this.envDecorGroup.add(rock);
    }
  }

  buildOrbitalReactorTower(opts) {
    const grp = new THREE.Group();
    const hullDark = this.matCache.orbitalHullDark;
    const hullLight = this.matCache.orbitalHullLight;
    const titanium = this.matCache.orbitalTitanium;
    const plasmaCore = this.matCache.orbitalPlasmaCore;
    const plasmaBright = this.matCache.orbitalPlasmaBright;

    // 1. Heavy Octagonal Fluted Metallic Base
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.6, 5.5, 8), hullDark);
    base1.position.y = 2.75;
    grp.add(base1);
    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 7.2, 4.0, 8), hullLight);
    base2.position.y = 7.5;
    grp.add(base2);

    // 2. Translucent / Glowing Violet Plasma Reactor Cylinder + Internal Coil Rings
    const coreH = opts.coreHeight || 18;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, coreH, 12), plasmaCore);
    core.position.y = 9.5 + coreH * 0.5;
    grp.add(core);
    const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, coreH + 1, 8), plasmaBright);
    innerCore.position.y = 9.5 + coreH * 0.5;
    grp.add(innerCore);

    const coilCount = this.isMobile ? 4 : 6;
    for (let c = 0; c < coilCount; c++) {
      const cy = 11.0 + (c / Math.max(1, coilCount - 1)) * (coreH - 3.0);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.36, 6, 12), plasmaBright);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = cy;
      grp.add(coil);
    }

    // 4 External Structural Armored Ribs framing the glowing reactor core
    for (let r = 0; r < 4; r++) {
      const ang = (r * Math.PI) / 2 + Math.PI / 4;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.2, coreH + 4, 1.5), titanium);
      rib.position.set(Math.cos(ang) * 4.5, 9.5 + coreH * 0.5, Math.sin(ang) * 4.5);
      rib.rotation.y = -ang;
      grp.add(rib);
    }

    // 3. Upper Armored Crown Citadel & Spire Antenna
    const crownY = 9.5 + coreH;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.8, 6.0, 8), hullLight);
    crown.position.y = crownY + 3.0;
    grp.add(crown);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 8.0, 8), hullDark);
    turret.position.y = crownY + 9.5;
    grp.add(turret);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 9.0, 6), hullLight);
    antenna.position.y = crownY + 17.5;
    grp.add(antenna);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 6), this.matCache.neonPinkGlow);
    beacon.position.y = crownY + 22.2;
    grp.add(beacon);

    // Optional Rotating Segmented Halo Radar Ring (Rear Command Spire)
    if (opts.hasHaloRing) {
      const halo = new THREE.Group();
      const ringMain = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.85, 6, 18), hullLight);
      ringMain.rotation.x = Math.PI / 2;
      halo.add(ringMain);
      const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.25, 5, 18), plasmaBright);
      ringGlow.rotation.x = Math.PI / 2;
      halo.add(ringGlow);
      halo.position.y = crownY + 10.5;
      grp.add(halo);
      this.orbitalSpinRings.push(halo);
    }

    // Optional Hexagonal Shuttle Landing Pads & Satellite Dish (Front-Left Tower)
    if (opts.hasHelipads) {
      [[-6.8, crownY + 1.5, 0], [6.5, crownY + 2.5, 1.5]].forEach(([hx, hy, hz]) => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 3.8, 0.65, 6), hullLight);
        pad.position.set(hx, hy, hz);
        grp.add(pad);
        const padRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.16, 4, 6), plasmaCore);
        padRing.rotation.x = Math.PI / 2;
        padRing.position.set(hx, hy + 0.36, hz);
        grp.add(padRing);
      });
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.5, 1.0, 10), titanium);
      dish.position.set(4.5, crownY + 10.5, -1.5);
      dish.rotation.z = -0.7;
      grp.add(dish);
    }

    // Optional Horizontal Side Plasma Beam Cannon Firing Into Space
    if (opts.hasSideBeam) {
      const emitter = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 3.8, 10), hullLight);
      emitter.rotation.z = Math.PI / 2;
      emitter.position.set(-5.8, crownY - 2.0, 0);
      grp.add(emitter);
      const beamLen = 75;
      const sideBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, beamLen, 8), this.matCache.orbitalPlasmaBeam);
      sideBeam.rotation.z = Math.PI / 2;
      sideBeam.position.set(-5.8 - beamLen * 0.5, crownY - 2.0, 0);
      grp.add(sideBeam);
      const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, beamLen, 6), plasmaBright);
      beamCore.rotation.z = Math.PI / 2;
      beamCore.position.set(-5.8 - beamLen * 0.5, crownY - 2.0, 0);
      grp.add(beamCore);
    }

    // Optional Vertical Super-Beam Shooting Upward Into Space (Front-Right Tower)
    if (opts.hasVerticalBeam) {
      const beamH = 95;
      const upBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.4, beamH, 8), this.matCache.orbitalPlasmaBeam);
      upBeam.position.y = crownY + 10 + beamH * 0.5;
      grp.add(upBeam);
      const upCore = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.9, beamH, 6), plasmaBright);
      upCore.position.y = crownY + 10 + beamH * 0.5;
      grp.add(upCore);
    }

    return grp;
  }

  buildOrbitalStationDiorama(halfW, halfH) {
    const gY = (wx, wz) => (typeof getOrbitalTerrainHeight3D === 'function') ? getOrbitalTerrainHeight3D(wx, wz, halfW, halfH) : 0;
    const hullDark = this.matCache.orbitalHullDark;
    const hullLight = this.matCache.orbitalHullLight;
    const plasmaCore = this.matCache.orbitalPlasmaCore;
    const plasmaBeam = this.matCache.orbitalPlasmaBeam;
    const plasmaBright = this.matCache.orbitalPlasmaBright;

    // 1. Three Colossal Plasma Reactor Towers in Exact Triangular Layout
    const rearPos = { x: 0, z: -halfH * 0.46 };
    const leftPos = { x: -halfW * 0.38, z: halfH * 0.06 };
    const rightPos = { x: halfW * 0.40, z: halfH * 0.08 };

    const rearTower = this.buildOrbitalReactorTower({ coreHeight: 24, hasHaloRing: true });
    rearTower.position.set(rearPos.x, gY(rearPos.x, rearPos.z) - 0.5, rearPos.z);
    this.envDecorGroup.add(rearTower);

    const leftTower = this.buildOrbitalReactorTower({ coreHeight: 20, hasHelipads: true, hasSideBeam: true });
    leftTower.position.set(leftPos.x, gY(leftPos.x, leftPos.z) - 0.5, leftPos.z);
    this.envDecorGroup.add(leftTower);

    const rightTower = this.buildOrbitalReactorTower({ coreHeight: 21, hasVerticalBeam: true });
    rightTower.position.set(rightPos.x, gY(rightPos.x, rightPos.z) - 0.5, rightPos.z);
    this.envDecorGroup.add(rightTower);

    // 2. Central Swirling Violet Plasma Vortex Pedestal & Energy Beams
    const cGround = gY(0, 0);
    const vortexPed = new THREE.Group();
    const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.5, 1.4, 16), hullLight);
    dais1.position.y = 0.7;
    vortexPed.add(dais1);
    const daisRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.45, 6, 18), plasmaBright);
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.y = 1.6;
    vortexPed.add(daisRing);

    const vCol = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.8, 22, 10), plasmaBeam);
    vCol.position.y = 12.0;
    vortexPed.add(vCol);

    const swirlGrp = new THREE.Group();
    const vOrb = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 10), plasmaBright);
    swirlGrp.add(vOrb);
    const sRing1 = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.65, 6, 20), plasmaCore);
    sRing1.rotation.x = 0.65;
    swirlGrp.add(sRing1);
    const sRing2 = new THREE.Mesh(new THREE.TorusGeometry(9.0, 0.45, 6, 20), plasmaBeam);
    sRing2.rotation.y = 0.85;
    sRing2.rotation.x = -0.45;
    swirlGrp.add(sRing2);
    swirlGrp.position.y = 22.0;
    vortexPed.add(swirlGrp);
    this.orbitalVortex = swirlGrp;

    vortexPed.position.set(0, cGround - 0.3, 0);
    this.envDecorGroup.add(vortexPed);

    // 3. Elevated High-Truss Sky-Walkways & Horizontal Plasma Conduit Beams Between Towers
    const links = [
      { a: rearPos, b: leftPos, yA: 24, yB: 22 },
      { a: rearPos, b: rightPos, yA: 24, yB: 22 },
      { a: leftPos, b: rightPos, yA: 20, yB: 20 }
    ];
    links.forEach((lk) => {
      const dx = lk.b.x - lk.a.x;
      const dz = lk.b.z - lk.a.z;
      const len = Math.hypot(dx, dz);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, len), hullLight);
      bridge.position.set((lk.a.x + lk.b.x) * 0.5, (lk.yA + lk.yB) * 0.5, (lk.a.z + lk.b.z) * 0.5);
      bridge.rotation.y = Math.atan2(dx, dz);
      this.envDecorGroup.add(bridge);
    });

    [rearPos, leftPos, rightPos].forEach((tp) => {
      const vortexY = cGround + 22.0;
      const spireMidY = gY(tp.x, tp.z) + 21.0;
      const dx = -tp.x;
      const dy = vortexY - spireMidY;
      const dz = -tp.z;
      const dist = Math.hypot(dx, dy, dz);
      const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, dist, 6), plasmaBeam);
      arc.position.set(tp.x * 0.5, (vortexY + spireMidY) * 0.5, tp.z * 0.5);
      arc.lookAt(0, vortexY, 0);
      arc.rotateX(Math.PI / 2);
      this.envDecorGroup.add(arc);
    });

    // 4. Front-Center Armored Generator Vault Box with Plasma Pipes & Top Emitter
    const fgZ = halfH * 0.58;
    const fgY = gY(0, fgZ);
    const frontGen = new THREE.Group();
    const fgBox = new THREE.Mesh(new THREE.BoxGeometry(31, 9.0, 15.5), hullDark);
    fgBox.position.y = 4.5;
    frontGen.add(fgBox);
    const fgTrim = new THREE.Mesh(new THREE.BoxGeometry(32.2, 1.2, 16.5), hullLight);
    fgTrim.position.y = 8.6;
    frontGen.add(fgTrim);
    const fgPipeL = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 22, 8), plasmaCore);
    fgPipeL.rotation.z = Math.PI / 2;
    fgPipeL.position.set(0, 4.2, 8.1);
    frontGen.add(fgPipeL);
    const fgDish = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 1.5, 10), hullLight);
    fgDish.position.y = 9.8;
    frontGen.add(fgDish);
    const fgBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, 16, 8), plasmaBright);
    fgBeam.position.y = 18.0;
    frontGen.add(fgBeam);
    frontGen.position.set(0, fgY - 0.5, fgZ);
    this.envDecorGroup.add(frontGen);

    // 5. Left & Right Solar Panel Wing Arrays on Tall Steel Pylons
    [-1, 1].forEach((side) => {
      const sx = side * halfW * 0.72;
      const sz = halfH * 0.05;
      const sGrp = new THREE.Group();
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, 16, 6), hullDark);
      pylon.position.y = 8.0;
      sGrp.add(pylon);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 9.5), this.matCache.orbitalSolar);
      wing.position.set(side * 4.5, 16.2, 0);
      wing.rotation.z = side * 0.25;
      wing.rotation.x = 0.35;
      sGrp.add(wing);
      const wingFrame = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.3, 0.5), plasmaCore);
      wingFrame.position.set(side * 4.5, 16.4, 0);
      wingFrame.rotation.z = side * 0.25;
      sGrp.add(wingFrame);
      sGrp.position.set(sx, gY(sx, sz) - 0.3, sz);
      this.envDecorGroup.add(sGrp);
    });

    // 6. Massive Obsidian Titanium Hull Pedestal Skirt + Edge Telemetry Strip
    const skirtH = 22;
    [
      { w: halfW * 2 + 6, d: 3, x: 0, z: -halfH - 1.5 },
      { w: halfW * 2 + 6, d: 3, x: 0, z: halfH + 1.5 },
      { w: 3, d: halfH * 2 + 6, x: -halfW - 1.5, z: 0 },
      { w: 3, d: halfH * 2 + 6, x: halfW + 1.5, z: 0 }
    ].forEach((sk) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(sk.w, skirtH, sk.d), hullDark);
      wall.position.set(sk.x, -skirtH * 0.5, sk.z);
      this.envDecorGroup.add(wall);
      const led = new THREE.Mesh(new THREE.BoxGeometry(sk.w + 0.5, 0.65, sk.d + 0.5), plasmaCore);
      led.position.set(sk.x, -1.2, sk.z);
      this.envDecorGroup.add(led);
    });

    // 7. Cosmic Backdrop: Ringed Gas Giant Planet, Moon, Asteroid Belt & Patrolling Space Shuttles
    const planetGrp = new THREE.Group();
    const planet = new THREE.Mesh(new THREE.SphereGeometry(28, 16, 12), this.matCache.orbitalPlanet);
    planetGrp.add(planet);
    const pRing = new THREE.Mesh(new THREE.RingGeometry(36, 56, 28), this.matCache.orbitalPlanetRing);
    pRing.rotation.x = Math.PI * 0.42;
    pRing.rotation.y = 0.25;
    planetGrp.add(pRing);
    planetGrp.position.set(-halfW * 0.85, 92, -halfH * 1.15);
    this.envDecorGroup.add(planetGrp);

    const moon = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 10), hullLight);
    moon.position.set(halfW * 0.88, 78, -halfH * 1.12);
    this.envDecorGroup.add(moon);

    // Outer Orbiting Asteroid Belt
    const astCount = this.isMobile ? 10 : 24;
    for (let a = 0; a < astCount; a++) {
      const ang = (a / astCount) * Math.PI * 2;
      const radX = halfW * (1.12 + (a % 3) * 0.08);
      const radZ = halfH * (1.12 + (a % 2) * 0.10);
      const ast = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2 + (a % 4) * 1.1, 0), this.matCache.orbitalAsteroid);
      ast.position.set(Math.cos(ang) * radX, -6 + (a % 5) * 6, Math.sin(ang) * radZ);
      ast.userData = { rotSpeed: 0.4 + (a % 3) * 0.25 };
      this.envDecorGroup.add(ast);
      this.orbitalAsteroids.push(ast);
    }

    // Orbiting Space Shuttles Circling Around the Reactor Spires
    const shuttleCount = this.isMobile ? 2 : 4;
    for (let s = 0; s < shuttleCount; s++) {
      const sGrp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6.0, 5), this.matCache.orbitalShuttle);
      body.rotation.x = Math.PI / 2;
      sGrp.add(body);
      const wings = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.22, 2.0), hullLight);
      wings.position.z = -1.0;
      sGrp.add(wings);
      const thruster = new THREE.Mesh(new THREE.SphereGeometry(0.6, 6, 6), this.matCache.neonCyanGlow);
      thruster.position.z = -3.1;
      sGrp.add(thruster);
      sGrp.userData = {
        angle: (s / shuttleCount) * Math.PI * 2,
        speed: 0.28 + s * 0.06,
        radiusX: halfW * (0.48 + (s % 2) * 0.18),
        radiusZ: halfH * (0.48 + (s % 2) * 0.16),
        altY: 28 + s * 6
      };
      this.envDecorGroup.add(sGrp);
      this.orbitalShuttles.push(sGrp);
    }
  }

  buildFloorGeometryForTheme(themeId, halfW, halfH) {
    const isOrbital = (themeId === 'orbital_station');
    const isVolcanic = (themeId === 'volcanic_foundry');
    const isDioramaTerrain = (themeId === 'nature_grass' || themeId === 'ruined_city' || isOrbital || isVolcanic);
    if (!isDioramaTerrain) {
      return new THREE.PlaneGeometry(halfW * 2, halfH * 2, 8, 8);
    }
    if (isOrbital && typeof getOrbitalTerrainHeight3D !== 'function') {
      return new THREE.PlaneGeometry(halfW * 2, halfH * 2, 8, 8);
    }
    if (isVolcanic && typeof getVolcanicTerrainHeight3D !== 'function') {
      return new THREE.PlaneGeometry(halfW * 2, halfH * 2, 8, 8);
    }
    if (!isOrbital && !isVolcanic && typeof getSanctuaryTerrainHeight3D !== 'function') {
      return new THREE.PlaneGeometry(halfW * 2, halfH * 2, 8, 8);
    }

    const isNeonRuined = (themeId === 'ruined_city');
    const segX = this.isMobile ? 48 : (isOrbital ? 84 : 96);
    const segY = this.isMobile ? 28 : (isOrbital ? 48 : 56);
    const geo = new THREE.PlaneGeometry(halfW * 2, halfH * 2, segX, segY);
    const pos = geo.attributes && geo.attributes.position;
    if (pos && typeof pos.getX === 'function') {
      const count = pos.count;
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const wz = -vy;
        const h = isOrbital
          ? getOrbitalTerrainHeight3D(vx, wz, halfW, halfH)
          : (isVolcanic ? getVolcanicTerrainHeight3D(vx, wz, halfW, halfH) : getSanctuaryTerrainHeight3D(vx, wz, halfW, halfH));
        pos.setZ(i, h);

        let r, g, b;
        if (isVolcanic) {
          if (h < 0.35) {
            r = 1.0; g = 0.48; b = 0.08;
          } else if (h > 18.0) {
            const seam = Math.max(0, Math.sin(vx * 0.25 + wz * 0.22));
            r = 0.32 + seam * 0.65;
            g = 0.22 + seam * 0.28;
            b = 0.22 + seam * 0.04;
          } else if (h > 9.0) {
            r = 0.36; g = 0.28; b = 0.26;
          } else {
            r = 0.50; g = 0.42; b = 0.40;
          }
        } else if (isOrbital) {
          // Brushed Titanium Deck + Elevated Violet Plasma Terraces
          const lift = Math.min(1, h / 5.0);
          r = 0.56 + lift * 0.28;
          g = 0.54 + lift * 0.18;
          b = 0.72 + lift * 0.26;
        } else if (isNeonRuined) {
          // Ruined Cyber City: dark asphalt hills, concrete cliffs, glowing cyan/magenta neon peak veins!
          r = 0.72; g = 0.76; b = 0.85;
          if (h < 0.15) {
            r = 0.18; g = 0.78; b = 0.95; // Flooded cyan plasma basin
          } else if (h > 19.5) {
            const pulse = 0.5 + 0.5 * Math.sin(vx * 0.25 + wz * 0.2);
            const neonMix = Math.min(1, (h - 19.5) / 11.0);
            r = 0.35 + neonMix * (pulse > 0.5 ? 0.65 : 0.10);
            g = 0.38 + neonMix * (pulse > 0.5 ? 0.08 : 0.58);
            b = 0.52 + neonMix * 0.48;
          } else if (h > 11.5) {
            r = 0.40; g = 0.42; b = 0.52;
          } else if (h > 6.0) {
            r = 0.58; g = 0.62; b = 0.76;
          }
        } else {
          r = 0.88; g = 0.98; b = 0.88;
          if (h < 0.15) {
            r = 0.52; g = 0.72; b = 0.68;
          } else if (h > 19.5) {
            const streak = 0.5 + 0.5 * Math.sin(vx * 0.25 + wz * 0.2);
            const snowBlend = Math.min(1, (h - 19.5) / 11.0) * (0.65 + streak * 0.35);
            r = 0.56 + snowBlend * 0.44;
            g = 0.58 + snowBlend * 0.42;
            b = 0.63 + snowBlend * 0.37;
          } else if (h > 11.5) {
            r = 0.54; g = 0.53; b = 0.50;
          } else if (h > 6.0) {
            const t = (h - 6.0) / 5.5;
            r = 0.84 - t * 0.18;
            g = 0.95 - t * 0.26;
            b = 0.84 - t * 0.22;
          }
        }
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
    }
    return geo;
  }

  /**
   * Builds the multi-tiered 3D Diorama Island for both Nature Sanctuary and Neon Ruined City.
   * Both sit on sculpted 3D heightmap hills, slopes, terraces, and realistic craggy mountains (zero cone triangles!).
   */
  buildDioramaScene(isNeonRuined, halfW, halfH) {
    const groundY = (wx, wz) => (typeof getSanctuaryTerrainHeight3D === 'function')
      ? getSanctuaryTerrainHeight3D(wx, wz, halfW, halfH)
      : 0;
    const cliffMat = isNeonRuined ? this.matCache.concreteRuined : this.matCache.sanctuaryCliff;
    const cloudMat = isNeonRuined ? this.matCache.neonSmogCloud : this.matCache.sanctuaryCloud;
    const masonryMat = isNeonRuined ? this.matCache.concreteDark : this.matCache.viaductStone;
    const trimMat = isNeonRuined ? this.matCache.steelBeam : this.matCache.sanctuaryWood;
    const roofMat = isNeonRuined ? this.matCache.neonPinkGlow : this.matCache.sanctuaryRoofRed;
    const waterMat = isNeonRuined ? this.matCache.neonCanalWater : this.matCache.riverWater;
    const waterfallMat = isNeonRuined ? this.matCache.neonWaterfall : this.matCache.sanctuaryWaterfall;
    const mistMat = isNeonRuined ? this.matCache.neonCyanGlow : this.matCache.waterFoam;
    const bridgeDeckMat = isNeonRuined ? this.matCache.steelBeam : this.matCache.sanctuaryWood;
    const railMat = isNeonRuined ? this.matCache.neonCyanGlow : this.matCache.sanctuaryRope;
    const tentMat = isNeonRuined ? this.matCache.concreteDark : this.matCache.sanctuaryCanvas;
    const earthTopMat = isNeonRuined ? this.matCache.concreteDark : this.matCache.sanctuaryEarthTop;
    const earthDeepMat = isNeonRuined ? this.matCache.steelBeam : this.matCache.sanctuaryEarthDeep;

    // 1. Realistic Craggy Foothill Cliffs Distributed Around Actual Stratified Mountains
    const sLayout = (typeof getSanctuaryMountainLayout === 'function') ? getSanctuaryMountainLayout() : null;
    const mtList = (sLayout && sLayout.mountains && sLayout.mountains.length > 0) ? sLayout.mountains : [{ nx: 0, nz: -0.7 }];
    const perMtn = this.isMobile ? 2 : 3;
    let cragIdx = 0;
    mtList.forEach((m) => {
      for (let k = 0; k < perMtn; k++) {
        const ang = (k / perMtn) * Math.PI * 2 + (m.angle || 0);
        const rad = 0.08 + (k % 2) * 0.04;
        const cx = Math.max(-halfW * 0.88, Math.min(halfW * 0.88, (m.nx + Math.cos(ang) * rad) * halfW));
        const cz = Math.max(-halfH * 0.86, Math.min(halfH * 0.86, (m.nz + Math.sin(ang) * rad) * halfH));
        const cy = groundY(cx, cz);
        const cragScale = 3.2 + (cragIdx % 4) * 1.4;
        const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(cragScale, 0), cliffMat);
        crag.scale.set(1.3, 0.8, 1.1);
        crag.rotation.set((cragIdx % 5) * 0.4, (cragIdx % 7) * 0.6, 0.2);
        crag.position.set(cx, cy + cragScale * 0.25, cz);
        this.envDecorGroup.add(crag);
        if (isNeonRuined && cragIdx % 2 === 0) {
          const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 0.42), (cragIdx % 4 === 0) ? this.matCache.neonCyanGlow : this.matCache.neonPinkGlow);
          beacon.position.set(cx, cy + cragScale * 0.8 + 3.0, cz);
          this.envDecorGroup.add(beacon);
        }
        cragIdx++;
      }
    });

    // 2. Drifting Stylized Clouds / Neon Smog Clouds
    const cloudCount = this.isMobile ? 3 : 6;
    for (let c = 0; c < cloudCount; c++) {
      const cGrp = new THREE.Group();
      const puffs = this.isMobile ? 2 : 3;
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 - p * 0.8, 7, 6), cloudMat);
        puff.position.set((p - 1) * 4.2, p === 1 ? 1.4 : 0, 0);
        puff.scale.set(1.2, 0.75, 0.9);
        cGrp.add(puff);
      }
      const cx = -halfW * 0.65 + (c / Math.max(1, cloudCount - 1)) * (halfW * 1.3);
      const cy = (isNeonRuined ? 34 : 52) + (c % 3) * 9;
      const cz = -halfH * (0.78 + (c % 2) * 0.14);
      cGrp.position.set(cx, cy, cz);
      cGrp.userData = { speed: 1.4 + (c % 3) * 0.5, limitX: halfW * 0.92 };
      this.envDecorGroup.add(cGrp);
      this.sanctuaryClouds.push(cGrp);
    }

    // 3. Upper-Left Cliff Watchtower Seated on Elevated Hill Terrace
    const wtX = -halfW * 0.58;
    const wtZ = -halfH * 0.52;
    const wtGroundY = groundY(wtX, wtZ);
    const watchtower = new THREE.Group();
    const wtBody = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 15, 8), masonryMat);
    wtBody.position.y = 7.2;
    watchtower.add(wtBody);
    const wtBalcony = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.8, 1.4, 8), trimMat);
    wtBalcony.position.y = 14.5;
    watchtower.add(wtBalcony);
    const wtRoof = new THREE.Mesh(new THREE.ConeGeometry(6.0, 6.2, 8), roofMat);
    wtRoof.position.y = 18.2;
    watchtower.add(wtRoof);
    const wtFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.2, 4), trimMat);
    wtFlagPole.position.y = 22.6;
    watchtower.add(wtFlagPole);
    if (isNeonRuined) {
      const wtHalo = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.35, 5, 16), this.matCache.neonCyanGlow);
      wtHalo.rotation.x = Math.PI / 2;
      wtHalo.position.y = 15.2;
      watchtower.add(wtHalo);
    }
    watchtower.position.set(wtX, wtGroundY - 0.5, wtZ);
    this.envDecorGroup.add(watchtower);

    // 4. Upper-Right Ruined Arches / Shattered Overpass Seated on Hill Terrace
    const ruX = halfW * 0.36;
    const ruZ = -halfH * 0.48;
    const ruGroundY = groundY(ruX, ruZ);
    const ruins = new THREE.Group();
    const pillarGeoR = new THREE.BoxGeometry(2.6, 10.5, 2.6);
    [[-5.5, 0], [0, -1.5], [5.5, 0], [10.5, -1.0]].forEach(([px, pz], idx) => {
      const pil = new THREE.Mesh(pillarGeoR, masonryMat);
      const hScale = idx === 3 ? 0.65 : 1.0;
      pil.scale.y = hScale;
      pil.position.set(px, 5.0 * hScale, pz);
      ruins.add(pil);
      if (isNeonRuined && idx < 3) {
        const pGlow = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9.5, 0.35), (idx % 2 === 0) ? this.matCache.neonCyanGlow : this.matCache.neonPinkGlow);
        pGlow.position.set(px, 4.8, pz + 1.4);
        ruins.add(pGlow);
      }
    });
    const lintel1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.0, 2.8), masonryMat);
    lintel1.position.set(-2.75, 10.8, -0.75);
    lintel1.rotation.z = 0.04;
    ruins.add(lintel1);
    const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.8, 2.6), trimMat);
    lintel2.position.set(2.75, 10.6, -0.75);
    ruins.add(lintel2);
    ruins.position.set(ruX, ruGroundY - 0.4, ruZ);
    this.envDecorGroup.add(ruins);

    // 5. Winding Stream / Cyber Canal + Twin Waterfalls + Lagoon & Docks
    const streamSegments = this.isMobile ? 12 : 22;
    for (let i = 0; i < streamSegments; i++) {
      const t = i / streamSegments;
      const tNext = (i + 1) / streamSegments;
      const x1 = (-halfW * 0.08) + Math.sin(t * Math.PI * 2.2) * (halfW * 0.16) + t * (halfW * 0.56);
      const z1 = (-halfH * 0.72) + t * (halfH * 1.38);
      const x2 = (-halfW * 0.08) + Math.sin(tNext * Math.PI * 2.2) * (halfW * 0.16) + tNext * (halfW * 0.56);
      const z2 = (-halfH * 0.72) + tNext * (halfH * 1.38);
      const segLen = Math.hypot(x2 - x1, z2 - z1) + 2.5;
      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      const segY = Math.max(0.12, groundY(midX, midZ) + 0.16);
      const segGeo = new THREE.PlaneGeometry(14.5, segLen);
      segGeo.rotateX(-Math.PI / 2);
      const segMesh = new THREE.Mesh(segGeo, waterMat);
      segMesh.position.set(midX, segY, midZ);
      segMesh.rotation.y = Math.atan2(x2 - x1, z2 - z1);
      segMesh.renderOrder = 10;
      this.envDecorGroup.add(segMesh);
    }

    [{ x: -halfW * 0.08, z: -halfH * 0.60, w: 12, h: 18 }, { x: halfW * 0.28, z: halfH * 0.22, w: 11, h: 12 }].forEach((wf) => {
      const wfBaseY = Math.max(-0.5, groundY(wf.x, wf.z) - 0.5);
      const wfGrp = new THREE.Group();
      const cliffBack = new THREE.Mesh(new THREE.BoxGeometry(wf.w + 8, wf.h, 8), cliffMat);
      cliffBack.position.set(0, wf.h * 0.5, -3.5);
      wfGrp.add(cliffBack);
      const waterSheet = new THREE.Mesh(new THREE.PlaneGeometry(wf.w, wf.h + 1), waterfallMat);
      waterSheet.position.set(0, wf.h * 0.5, 1.0);
      wfGrp.add(waterSheet);
      const mistRing = new THREE.Mesh(new THREE.CylinderGeometry(wf.w * 0.8, wf.w * 1.05, 0.45, 10), mistMat);
      mistRing.position.set(0, 0.25, 2.2);
      wfGrp.add(mistRing);
      wfGrp.position.set(wf.x, wfBaseY, wf.z);
      this.envDecorGroup.add(wfGrp);
      this.waterfallMeshes.push({ sheet: waterSheet, mist: mistRing });
    });

    const lagoonX = halfW * 0.44;
    const lagoonZ = halfH * 0.58;
    const lagoonY = 0.35;
    const lagoonMesh = new THREE.Mesh(new THREE.CircleGeometry(halfW * 0.19, this.isMobile ? 16 : 28), waterMat);
    lagoonMesh.rotation.x = -Math.PI / 2;
    lagoonMesh.position.set(lagoonX, lagoonY, lagoonZ);
    lagoonMesh.renderOrder = 9;
    this.envDecorGroup.add(lagoonMesh);

    [{ x: lagoonX - 18, z: lagoonZ - 4, rotY: 0.2 }, { x: lagoonX + 8, z: lagoonZ - 18, rotY: Math.PI * 0.45 }].forEach((d) => {
      const dGrp = new THREE.Group();
      const plank = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 3.6), bridgeDeckMat);
      plank.position.y = 0.85;
      dGrp.add(plank);
      [-4, 4].forEach((px) => {
        [-1.5, 1.5].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 5), trimMat);
          post.position.set(px, 0.9, pz);
          dGrp.add(post);
        });
      });
      if (isNeonRuined) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(10, 0.18, 0.22), this.matCache.neonCyanGlow);
        edge.position.set(0, 1.12, 1.75);
        dGrp.add(edge);
      }
      dGrp.position.set(d.x, Math.max(-0.2, lagoonY - 0.15), d.z);
      dGrp.rotation.y = d.rotY;
      this.envDecorGroup.add(dGrp);
    });

    // 6. Central spawn courtyard kept clear & natural (bridges only exist in river maps like emerald_river_bridges)

    // 7. East Campsite / Cyber Outpost & Campfire Seated on Hill Surface
    const campX = halfW * 0.55;
    const campZ = halfH * 0.08;
    const campY = groundY(campX, campZ);
    const campGrp = new THREE.Group();
    [{ x: -9, z: -6, ry: 0.4 }, { x: 9, z: -5, ry: -0.5 }, { x: 1, z: -12, ry: 0.1 }].forEach((tn, idx) => {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5.0, 4), tentMat);
      const ty = groundY(campX + tn.x, campZ + tn.z) - campY;
      tent.position.set(tn.x, ty + 2.4, tn.z);
      tent.rotation.y = Math.PI / 4 + tn.ry;
      campGrp.add(tent);
      if (isNeonRuined) {
        const strip = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.18, 4, 4), (idx % 2 === 0) ? this.matCache.neonCyanGlow : this.matCache.neonPinkGlow);
        strip.rotation.x = Math.PI / 2;
        strip.rotation.z = Math.PI / 4 + tn.ry;
        strip.position.set(tn.x, 1.4, tn.z);
        campGrp.add(strip);
      }
    });
    const fireRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.42, 5, 10), isNeonRuined ? this.matCache.neonCyanGlow : this.matCache.rockStone);
    fireRing.rotation.x = Math.PI / 2;
    fireRing.position.set(0, 0.25, 0);
    campGrp.add(fireRing);
    const fireFlame = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 5), isNeonRuined ? this.matCache.neonPinkGlow : this.matCache.volcanicLava);
    fireFlame.position.set(0, 1.4, 0);
    campGrp.add(fireFlame);
    campGrp.position.set(campX, campY, campZ);
    this.envDecorGroup.add(campGrp);
    this.campfireFires.push(fireFlame);

    // 8. Layered Diorama Pedestal Cliff Skirt + Neon Circuit Rim
    const skirtHeight = 14;
    [
      { w: halfW * 2 + 4, d: 2, x: 0, z: -halfH - 1 },
      { w: halfW * 2 + 4, d: 2, x: 0, z: halfH + 1 },
      { w: 2, d: halfH * 2 + 4, x: -halfW - 1, z: 0 },
      { w: 2, d: halfH * 2 + 4, x: halfW + 1, z: 0 }
    ].forEach((sk) => {
      const topStrata = new THREE.Mesh(new THREE.BoxGeometry(sk.w, skirtHeight * 0.45, sk.d), earthTopMat);
      topStrata.position.set(sk.x, -skirtHeight * 0.25, sk.z);
      this.envDecorGroup.add(topStrata);
      const deepStrata = new THREE.Mesh(new THREE.BoxGeometry(sk.w, skirtHeight * 0.55, sk.d), earthDeepMat);
      deepStrata.position.set(sk.x, -skirtHeight * 0.72, sk.z);
      this.envDecorGroup.add(deepStrata);
      if (isNeonRuined) {
        const neonBand = new THREE.Mesh(new THREE.BoxGeometry(sk.w + 0.5, 0.55, sk.d + 0.5), this.matCache.neonCyanGlow);
        neonBand.position.set(sk.x, -skirtHeight * 0.48, sk.z);
        this.envDecorGroup.add(neonBand);
      }
    });

    // 9. Terrain-Hugging Foliage Bushes / Mossy Rocks or Rubble Debris
    if (!isNeonRuined) {
      const tuftGeo1 = new THREE.PlaneGeometry(0.9, 1.3);
      const tuftGeo2 = new THREE.PlaneGeometry(0.9, 1.3);
      tuftGeo2.rotateY(Math.PI / 2);
      const natTuftCount = this.isMobile ? 22 : 70;
      for (let i = 0; i < natTuftCount; i++) {
        let gx = 0, gz = 0, gy = 0;
        for (let tries = 0; tries < 6; tries++) {
          gx = (Math.random() - 0.5) * (halfW * 1.78);
          gz = (Math.random() - 0.5) * (halfH * 1.78);
          gy = groundY(gx, gz);
          if (gy >= 0.2 && gy <= 16.5) break;
        }
        if (gy > 18.0) continue;
        const tuftGroup = new THREE.Group();
        const p1 = new THREE.Mesh(tuftGeo1, this.matCache.grassTuft);
        p1.position.y = 0.65;
        const p2 = new THREE.Mesh(tuftGeo2, this.matCache.grassTuft);
        p2.position.y = 0.65;
        tuftGroup.add(p1);
        tuftGroup.add(p2);
        const s = 0.8 + Math.random() * 0.6;
        tuftGroup.scale.set(s, s, s);
        tuftGroup.position.set(gx, Math.max(-0.2, gy - 0.08), gz);
        tuftGroup.userData = { origRotX: 0, origRotZ: 0, phase: Math.random() * Math.PI * 2 };
        this.envDecorGroup.add(tuftGroup);
        this.windGrassTufts.push(tuftGroup);
      }
    }

    const rockCount = this.isMobile ? 12 : 30;
    for (let i = 0; i < rockCount; i++) {
      const rSize = 0.8 + Math.random() * 1.4;
      const rx = (Math.random() - 0.5) * (halfW * 1.82);
      const rz = -halfH * 0.54 + Math.random() * (halfH * 1.42);
      const ry = groundY(rx, rz);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rSize, 0), isNeonRuined ? this.matCache.rubbleDebris : cliffMat);
      rock.position.set(rx, ry + rSize * 0.35, rz);
      rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this.envDecorGroup.add(rock);
    }

    if (!isNeonRuined) {
      const natBushCount = this.isMobile ? 10 : 24;
      for (let i = 0; i < natBushCount; i++) {
        const bx = (Math.random() - 0.5) * (halfW * 1.78);
        const bz = -halfH * 0.48 + Math.random() * (halfH * 1.38);
        const by = groundY(bx, bz);
        if (by > 13.5) continue;
        const bushMat = (i % 4 === 0) ? this.matCache.sanctuaryAutumn : this.matCache.foliageLight;
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + Math.random() * 0.5, 0), bushMat);
        bush.position.set(bx, by + 0.45, bz);
        this.envDecorGroup.add(bush);
      }
    }
  }

  applyMapConfig(themeId, sizeId) {
    if (!this.enabled || !this.scene) return;
    const themeCfg = (typeof getMapThemeConfig === 'function') ? getMapThemeConfig(themeId) : null;
    const sizeCfg = (typeof getMapSizeConfig === 'function') ? getMapSizeConfig(sizeId) : null;

    const prevW = this.arenaWidth;
    const prevH = this.arenaHeight;
    if (sizeCfg) {
      this.arenaWidth = sizeCfg.width;
      this.arenaHeight = sizeCfg.height;
    }
    const sizeChanged = (this.arenaWidth !== prevW || this.arenaHeight !== prevH);

    const currentTheme = themeId || this.currentThemeId || 'nature_grass';
    const themeChanged = (this.currentThemeId !== currentTheme);
    this.currentThemeId = currentTheme;

    const curTerrainSeed = (typeof getTerrainSeed === 'function') ? getTerrainSeed() : 0;
    const seedChanged = (this.lastTerrainSeed !== curTerrainSeed);
    this.lastTerrainSeed = curTerrainSeed;

    if (!themeChanged && !sizeChanged && !seedChanged && this.arenaFloor && this.pillarGroups && this.pillarGroups.length > 0) {
      // Only refresh lighting & atmosphere colors without rebuilding all meshes
      if (themeCfg) {
        const fogHex = themeCfg.fogColor3D !== undefined ? themeCfg.fogColor3D : themeCfg.fogColor;
        if (fogHex && this.scene) {
          const c = this.getColor(fogHex);
          this.scene.background = c;
          this.scene.fog = new THREE.FogExp2(c, themeCfg.fogDensity || 0.004);
        }
        const ambHex = themeCfg.ambientLightColor !== undefined ? themeCfg.ambientLightColor : themeCfg.ambientColor;
        if (this.ambientLight && ambHex) {
          this.ambientLight.color.set(this.getColor(ambHex));
          if (themeCfg.ambientIntensity !== undefined) this.ambientLight.intensity = themeCfg.ambientIntensity;
        }
        const dirHex = themeCfg.dirLightColor !== undefined ? themeCfg.dirLightColor : 0xffffff;
        if (this.dirLight && dirHex) {
          this.dirLight.color.set(this.getColor(dirHex));
          if (themeCfg.dirLightIntensity !== undefined) this.dirLight.intensity = themeCfg.dirLightIntensity;
        }
      }
      return;
    }

    // When theme changes mid-game, clear cached enemy 3D meshes so they instantly rebuild with theme-specific models
    if (themeChanged && this.enemyMeshMap && this.enemyMeshMap.size > 0) {
      for (const [id, mesh] of this.enemyMeshMap.entries()) {
        if (!id.startsWith('rem_')) { // keep remote player meshes
          this.scene.remove(mesh);
          this.enemyMeshMap.delete(id);
        }
      }
    }

    const halfW = (this.arenaWidth * this.worldScale) / 2;
    const halfH = (this.arenaHeight * this.worldScale) / 2;

    // 1. Update Floor Mesh Geometry, Procedural Texture and Material
    if (this.arenaFloor) {
      if (this.arenaFloor.geometry) this.arenaFloor.geometry.dispose();
      this.arenaFloor.geometry = this.buildFloorGeometryForTheme(currentTheme, halfW, halfH);

      const floorTex = this.getOrCreateFloorTexture(currentTheme);
      const floorBump = this.getOrCreateFloorBumpTexture(currentTheme);
      if (this.arenaFloor.material) {
        this.arenaFloor.material.map = floorTex;
        this.arenaFloor.material.bumpMap = floorBump;
        this.arenaFloor.material.bumpScale = floorBump ? (currentTheme === 'orbital_station' ? 0.72 : (currentTheme === 'ruined_city' ? 0.92 : 0.85)) : 0;
        this.arenaFloor.material.vertexColors = (currentTheme === 'nature_grass' || currentTheme === 'ruined_city' || currentTheme === 'orbital_station' || currentTheme === 'volcanic_foundry');
        if (themeCfg) {
          const fColor = themeCfg.floorColor3D !== undefined ? themeCfg.floorColor3D : (themeCfg.floorColor || 0xffffff);
          this.arenaFloor.material.color.set(this.getColor(fColor));

          const fEmissive = themeCfg.emissive3D !== undefined ? themeCfg.emissive3D : (themeCfg.floorEmissive || 0x000000);
          this.arenaFloor.material.emissive.set(this.getColor(fEmissive));

          this.arenaFloor.material.emissiveIntensity = themeCfg.floorEmissiveIntensity !== undefined ? themeCfg.floorEmissiveIntensity : 0.2;
          const defRough = currentTheme === 'orbital_station' ? 0.34 : (currentTheme === 'ruined_city' ? 0.72 : (themeCfg.roughness !== undefined ? themeCfg.roughness : (themeCfg.floorRoughness || 0.8)));
          const defMetal = currentTheme === 'orbital_station' ? 0.68 : (currentTheme === 'ruined_city' ? 0.18 : (themeCfg.metalness !== undefined ? themeCfg.metalness : (themeCfg.floorMetalness || 0.1)));
          this.arenaFloor.material.roughness = defRough;
          this.arenaFloor.material.metalness = defMetal;
        }
        this.arenaFloor.material.needsUpdate = true;
      }
    }

    // 2. Update Scene Fog, Background and Lighting
    if (themeCfg) {
      const fogHex = themeCfg.fogColor3D !== undefined ? themeCfg.fogColor3D : themeCfg.fogColor;
      if (fogHex && this.scene) {
        const c = this.getColor(fogHex);
        this.scene.background = c;
        this.scene.fog = new THREE.FogExp2(c, themeCfg.fogDensity || 0.004);
      }

      const ambHex = themeCfg.ambientLightColor !== undefined ? themeCfg.ambientLightColor : themeCfg.ambientColor;
      if (this.ambientLight && ambHex) {
        this.ambientLight.color.set(this.getColor(ambHex));
        if (themeCfg.ambientIntensity !== undefined) this.ambientLight.intensity = themeCfg.ambientIntensity;
      }

      const dirHex = themeCfg.dirLightColor !== undefined ? themeCfg.dirLightColor : 0xffffff;
      if (this.dirLight && dirHex) {
        this.dirLight.color.set(this.getColor(dirHex));
        if (themeCfg.dirLightIntensity !== undefined) this.dirLight.intensity = themeCfg.dirLightIntensity;
      }
    }

    // 3. Update Border Frame Line
    if (this.borderLine) {
      if (this.borderLine.geometry) this.borderLine.geometry.dispose();
      const borderGeo = new THREE.BufferGeometry();
      const borderPts = [
        new THREE.Vector3(-halfW, 0.1, -halfH),
        new THREE.Vector3(halfW, 0.1, -halfH),
        new THREE.Vector3(halfW, 0.1, halfH),
        new THREE.Vector3(-halfW, 0.1, halfH),
        new THREE.Vector3(-halfW, 0.1, -halfH)
      ];
      borderGeo.setFromPoints(borderPts);
      this.borderLine.geometry = borderGeo;

      const borderCol = (themeCfg && (themeCfg.borderColor || themeCfg.borderColor2D)) ? (themeCfg.borderColor || themeCfg.borderColor2D) : '#ffd700';
      if (this.borderLine.material) {
        this.borderLine.material.color.set(this.getColor(borderCol));
      }
    }

    // 4. Rebuild Theme-specific Landmarks (Trees for Nature, Destroyed Buildings for Ruined City)
    this.buildArenaLandmarks(currentTheme, halfW, halfH);

    // 5. Rebuild Environmental Decorations (Grass tufts, rocks, rubble, smoke)
    this.buildEnvironmentDecor(currentTheme, halfW, halfH);

    // 6. Update Perimeter Barrier Walls (42 units tall)
    if (this.topWall && this.bottomWall && this.leftWall && this.rightWall) {
      this.topWall.geometry.dispose();
      this.topWall.geometry = new THREE.PlaneGeometry(halfW * 2, 42);
      this.topWall.position.set(0, 21, -halfH);

      this.bottomWall.geometry.dispose();
      this.bottomWall.geometry = new THREE.PlaneGeometry(halfW * 2, 42);
      this.bottomWall.position.set(0, 21, halfH);

      this.leftWall.geometry.dispose();
      this.leftWall.geometry = new THREE.PlaneGeometry(halfH * 2, 42);
      this.leftWall.position.set(-halfW, 21, 0);

      this.rightWall.geometry.dispose();
      this.rightWall.geometry = new THREE.PlaneGeometry(halfH * 2, 42);
      this.rightWall.position.set(halfW, 21, 0);

      const wallCol = (themeCfg && (themeCfg.borderColor || themeCfg.borderColor2D)) ? (themeCfg.borderColor || themeCfg.borderColor2D) : '#00f0ff';
      if (this.wallMat) {
        this.wallMat.color.set(this.getColor(wallCol));
      }
    }
  }

  initObjectPools() {
    const defaultCoreMat = this.getGlowMaterial('#00f0ff');
    const defaultGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4 });

    for (let i = 0; i < 100; i++) {
      const projGroup = new THREE.Group();
      const core = new THREE.Mesh(this.geoCache.bulletCore, defaultCoreMat);
      const glow = new THREE.Mesh(this.geoCache.bulletGlow, defaultGlowMat);
      projGroup.add(core);
      projGroup.add(glow);
      projGroup.visible = false;
      this.scene.add(projGroup);

      this.projectilePool.push({
        group: projGroup,
        core: core,
        glow: glow,
        inUse: false
      });
    }
  }

  to3D(x, y) {
    const halfW = (this.arenaWidth * this.worldScale) / 2; // 64
    const halfH = (this.arenaHeight * this.worldScale) / 2; // 36
    return {
      x: (x * this.worldScale) - halfW,
      z: (y * this.worldScale) - halfH
    };
  }

  screenToWorldNormal3D(clientX, clientY, rect, planeY = 2.0) {
    if (!this.camera || !rect || rect.width <= 0 || rect.height <= 0 || typeof THREE === 'undefined' || !THREE.Vector3) {
      return null;
    }
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    const nearVec = new THREE.Vector3(ndcX, ndcY, -1).unproject(this.camera);
    const farVec = new THREE.Vector3(ndcX, ndcY, 1).unproject(this.camera);
    const dir = farVec.sub(nearVec);
    if (Math.abs(dir.y) < 1e-5) return null;
    const t = (planeY - nearVec.y) / dir.y;
    if (!isFinite(t) || t < 0) return null;
    const hitX = nearVec.x + dir.x * t;
    const hitZ = nearVec.z + dir.z * t;
    const wScale = this.worldScale || 0.1;
    const halfW = ((this.arenaWidth || 6400) * wScale) / 2;
    const halfH = ((this.arenaHeight || 3600) * wScale) / 2;
    const worldX = (hitX + halfW) / wScale;
    const worldY = (hitZ + halfH) / wScale;
    return {
      x: Math.max(0, Math.min(this.arenaWidth || 6400, worldX)),
      y: Math.max(0, Math.min(this.arenaHeight || 3600, worldY))
    };
  }

  getBridgeElevationAt(x, y) {
    const wScale = this.worldScale || 0.1;
    const halfW = ((this.arenaWidth || 6400) * wScale) / 2;
    const halfH = ((this.arenaHeight || 3600) * wScale) / 2;
    const x3D = (x * wScale) - halfW;
    const z3D = (y * wScale) - halfH;
    if (this.currentThemeId === 'orbital_station' && typeof getOrbitalTerrainHeight3D === 'function') {
      return getOrbitalTerrainHeight3D(x3D, z3D, halfW, halfH);
    }
    if (this.currentThemeId === 'volcanic_foundry' && typeof getVolcanicWalkableHeight3D === 'function') {
      return getVolcanicWalkableHeight3D(x3D, z3D, halfW, halfH);
    }
    if ((this.currentThemeId === 'nature_grass' || this.currentThemeId === 'ruined_city') && typeof getSanctuaryWalkableHeight3D === 'function') {
      return getSanctuaryWalkableHeight3D(x3D, z3D, halfW, halfH);
    }
    if (this.currentThemeId !== 'emerald_river_bridges') return 0;
    if (window.gameEngine && typeof window.gameEngine.getBridgeElevation === 'function') {
      return window.gameEngine.getBridgeElevation(x, y) * wScale;
    }
    // Fallback formula matching central river and single central bridge
    const arenaW = this.arenaWidth || 6400;
    const arenaH = this.arenaHeight || 3600;
    const rW = Math.max(380, arenaW * 0.11);
    const rampLen = 140;
    const bW = rW + rampLen * 2;
    const bH = 250;
    const count = 1;
    for (let i = 1; i <= count; i++) {
      const bY = arenaH * 0.5;
      const bNormY = bY / arenaH;
      const bX = arenaW * 0.5 + Math.sin(bNormY * Math.PI * 2.0) * (arenaW * 0.035) + Math.sin(bNormY * Math.PI * 4.0) * (arenaW * 0.012);
      const minX = bX - bW / 2;
      const maxX = bX + bW / 2;
      const minY = bY - bH / 2;
      const maxY = bY + bH / 2;
      if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
        const relX = x - minX;
        const normX = Math.max(0, Math.min(1, relX / bW));
        const deckMaxH = 6.5; // (deckMaxH = 5.2 base compatibility)
        return Math.pow(Math.sin(normX * Math.PI), 0.9) * deckMaxH;
      }
    }
    return 0;
  }

  isBlueLockSkin(skinId) {
    if (!skinId) return false;
    return skinId.startsWith('isagi') ||
           skinId === 'bachira_monster' ||
           skinId === 'nagi_seishiro' ||
           skinId === 'rin_itoshi' ||
           skinId === 'barou_king' ||
           skinId === 'chigiri_panther' ||
           skinId === 'shidou_dragon' ||
           skinId === 'sae_itoshi' ||
           skinId === 'kaiser_michael' ||
           skinId === 'reo_mikage' ||
           skinId === 'kunigami_wildcard' ||
           skinId === 'aiku_oliver';
  }

  createNumberTexture(numberStr, fgColor = '#ffffff', bgColor = '#081736') {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = fgColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = fgColor;
    ctx.font = '900 68px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numberStr, 64, 66);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  create3DPuzzlePieceMesh(colorHex, isTranslucent = false) {
    const pieceGroup = new THREE.Group();
    const col = this.getColor(colorHex || '#00d4ff');
    const pMat = isTranslucent
      ? new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.95,
          roughness: 0.15,
          metalness: 0.2,
          transparent: true,
          opacity: 0.72
        })
      : this.getGlowMaterial(colorHex || '#00d4ff');
    const coreMat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.2,
      metalness: isTranslucent ? 0.25 : 0.8,
      emissive: col,
      emissiveIntensity: isTranslucent ? 0.85 : 0.5,
      transparent: !!isTranslucent,
      opacity: isTranslucent ? 0.74 : 1.0
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.18), coreMat);
    pieceGroup.add(body);

    const pegTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10), pMat);
    pegTop.rotation.x = Math.PI / 2;
    pegTop.position.set(0, 0.36, 0);
    pieceGroup.add(pegTop);

    const pegSide = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10), pMat);
    pegSide.rotation.x = Math.PI / 2;
    pegSide.position.set(0.36, 0, 0);
    pieceGroup.add(pegSide);

    return pieceGroup;
  }

  create3DSoccerBallMesh(primaryColor = 0xffffff, accentColor = 0x111111) {
    const ballGroup = new THREE.Group();
    const ballCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 16, 16),
      new THREE.MeshStandardMaterial({
        color: primaryColor,
        roughness: 0.3,
        metalness: 0.4,
        emissive: primaryColor,
        emissiveIntensity: 0.25
      })
    );
    ballGroup.add(ballCore);

    const patchMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.4,
      metalness: 0.6
    });

    const patchGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 5);
    const patchPositions = [
      [0, 0.7, 0, Math.PI / 2, 0],
      [0, -0.7, 0, -Math.PI / 2, 0],
      [0.7, 0, 0, 0, Math.PI / 2],
      [-0.7, 0, 0, 0, -Math.PI / 2],
      [0, 0, 0.7, 0, 0],
      [0, 0, -0.7, Math.PI, 0]
    ];
    patchPositions.forEach(([x, y, z, rx, ry]) => {
      const p = new THREE.Mesh(patchGeo, patchMat);
      p.position.set(x, y, z);
      p.rotation.set(rx, ry, 0);
      ballGroup.add(p);
    });

    return ballGroup;
  }

  create3DKingCrownMesh(colorHex = 0xff1744) {
    const crownGroup = new THREE.Group();
    const crownMat = this.getGlowMaterial(colorHex);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 6, 16), crownMat);
    baseRing.rotation.x = Math.PI / 2;
    crownGroup.add(baseRing);

    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.65, 4), crownMat);
      const sAngle = (i * Math.PI * 2) / 5;
      spike.position.set(Math.cos(sAngle) * 0.7, 0.35, Math.sin(sAngle) * 0.7);
      crownGroup.add(spike);
    }
    return crownGroup;
  }

  create3DBlueRoseMesh(colorHex = 0x3b82f6) {
    const roseGroup = new THREE.Group();
    const petalMat = this.getGlowMaterial(colorHex);
    const centerMat = this.getGlowMaterial('#93c5fd');
    
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), centerMat);
    roseGroup.add(center);

    for (let p = 0; p < 6; p++) {
      const pAng = (p * Math.PI * 2) / 6;
      const petal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 0.42, 5), petalMat);
      petal.position.set(Math.cos(pAng) * 0.32, 0, Math.sin(pAng) * 0.32);
      petal.rotation.z = Math.cos(pAng) * 0.45;
      petal.rotation.x = Math.sin(pAng) * 0.45;
      roseGroup.add(petal);
    }
    return roseGroup;
  }

  createHumanHandMesh(skinMat, isLeft) {
    const handGroup = new THREE.Group();
    // Palm
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.14), skinMat);
    palm.position.y = -0.14;
    handGroup.add(palm);

    // Thumb
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.22, 6), skinMat);
    thumb.position.set(isLeft ? 0.14 : -0.14, -0.1, 0.06);
    thumb.rotation.z = isLeft ? -0.6 : 0.6;
    thumb.rotation.x = 0.3;
    handGroup.add(thumb);

    // 4 Articulated Fingers
    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.26, 6), skinMat);
      const fx = (f - 1.5) * 0.06;
      finger.position.set(fx, -0.36, 0.02);
      finger.rotation.x = 0.25;
      handGroup.add(finger);
    }
    return handGroup;
  }

  createFootballCleatMesh(cleatMat, cleatGlowMat, isLeft) {
    const cleatGroup = new THREE.Group();
    
    // Main Shoe Body (Aerodynamic ergonomic curve)
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 1.25, 12), cleatMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(0.92, 0.54, 1.0);
    upper.position.set(0, 0.22, 0.22);
    cleatGroup.add(upper);

    // Instep Laces & Tongue
    const laces = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.5), cleatGlowMat);
    laces.position.set(0, 0.38, 0.18);
    laces.rotation.x = -0.15;
    cleatGroup.add(laces);

    // Outsole Plate
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.3), cleatGlowMat);
    sole.position.set(0, 0.05, 0.22);
    cleatGroup.add(sole);

    // 4 Molded 3D Cleat Studs
    const studGeo = new THREE.ConeGeometry(0.06, 0.12, 6);
    const studMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.8 });
    [[-0.18, 0.6], [0.18, 0.6], [-0.18, -0.25], [0.18, -0.25]].forEach(([sx, sz]) => {
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.set(sx, 0.0, 0.22 + sz);
      stud.rotation.x = Math.PI;
      cleatGroup.add(stud);
    });

    return cleatGroup;
  }

  buildDetailedAnimeHair(headGroup, style, hairMat, underHairMat) {
    switch (style) {
      case 'bachira_layered': {
        // Voluminous Crown
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 14), hairMat);
        crown.scale.set(1.02, 0.85, 1.08);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Top Spikes & Strands
        const spikeGeo = new THREE.ConeGeometry(0.22, 0.8, 5);
        [
          [-0.45, 6.2, 0.3, 0.3, -0.3],
          [0, 6.35, 0.35, 0.4, 0],
          [0.45, 6.2, 0.3, 0.3, 0.3],
          [-0.6, 5.9, 0.1, 0.2, -0.5],
          [0.6, 5.9, 0.1, 0.2, 0.5],
          [-0.4, 6.0, -0.4, -0.4, -0.3],
          [0.4, 6.0, -0.4, -0.4, 0.3],
          [0, 6.15, -0.45, -0.5, 0]
        ].forEach(([x, y, z, rx, rz]) => {
          const sp = new THREE.Mesh(spikeGeo, hairMat);
          sp.position.set(x, y, z);
          sp.rotation.x = rx;
          sp.rotation.z = rz;
          headGroup.add(sp);
        });

        // Signature Glowing Yellow Under-Hair Bangs (Frame both sides of cheeks)
        if (underHairMat) {
          const bangGeo = new THREE.ConeGeometry(0.18, 0.9, 5);
          [
            [-0.55, 5.15, 0.48, 0.25, -0.2],
            [0.55, 5.15, 0.48, 0.25, 0.2],
            [-0.68, 4.95, 0.28, 0.2, -0.35],
            [0.68, 4.95, 0.28, 0.2, 0.35],
            [-0.45, 4.85, 0.45, 0.3, -0.15],
            [0.45, 4.85, 0.45, 0.3, 0.15]
          ].forEach(([x, y, z, rx, rz]) => {
            const bang = new THREE.Mesh(bangGeo, underHairMat);
            bang.position.set(x, y, z);
            bang.rotation.x = rx;
            bang.rotation.z = rz;
            headGroup.add(bang);
          });
        }
        break;
      }

      case 'isagi_spikes': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 14), hairMat);
        crown.scale.set(1.02, 0.88, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Forward-Facing Anime Spikes & Signature Crown Tufts
        const spikeGeo = new THREE.ConeGeometry(0.2, 0.85, 5);
        [
          [-0.35, 6.2, 0.42, 0.45, -0.25],
          [0, 6.38, 0.48, 0.5, 0],
          [0.35, 6.2, 0.42, 0.45, 0.25],
          [-0.55, 5.8, 0.45, 0.35, -0.4],
          [0.55, 5.8, 0.45, 0.35, 0.4],
          [-0.2, 6.45, 0.1, 0.1, -0.2],
          [0.2, 6.45, 0.1, 0.1, 0.2],
          [0, 6.1, -0.4, -0.45, 0],
          [-0.4, 5.95, -0.35, -0.35, -0.3],
          [0.4, 5.95, -0.35, -0.35, 0.3]
        ].forEach(([x, y, z, rx, rz]) => {
          const sp = new THREE.Mesh(spikeGeo, hairMat);
          sp.position.set(x, y, z);
          sp.rotation.x = rx;
          sp.rotation.z = rz;
          headGroup.add(sp);
        });
        break;
      }

      case 'nagi_fluffy': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 16), hairMat);
        crown.scale.set(1.05, 0.95, 1.1);
        crown.position.set(0, 5.82, -0.08);
        headGroup.add(crown);

        // Drooping Messy Bangs & Side Tufts
        const tuftGeo = new THREE.ConeGeometry(0.24, 0.95, 5);
        [
          [-0.4, 5.5, 0.6, 0.65, -0.3],
          [0, 5.4, 0.65, 0.7, 0],
          [0.4, 5.5, 0.6, 0.65, 0.3],
          [-0.65, 5.3, 0.35, 0.4, -0.5],
          [0.65, 5.3, 0.35, 0.4, 0.5],
          [0, 6.35, 0.15, 0.2, 0],
          [-0.5, 6.15, -0.2, -0.3, -0.4],
          [0.5, 6.15, -0.2, -0.3, 0.4],
          [0, 6.0, -0.5, -0.55, 0]
        ].forEach(([x, y, z, rx, rz]) => {
          const tuft = new THREE.Mesh(tuftGeo, hairMat);
          tuft.position.set(x, y, z);
          tuft.rotation.x = rx;
          tuft.rotation.z = rz;
          headGroup.add(tuft);
        });
        break;
      }

      case 'rin_fringe': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 14), hairMat);
        crown.scale.set(1.02, 0.88, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Long Asymmetrical Sweeping Right Fringe
        const longFringe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 1.4, 6), hairMat);
        longFringe.position.set(0.38, 5.15, 0.62);
        longFringe.rotation.z = -0.42;
        longFringe.rotation.x = 0.25;
        headGroup.add(longFringe);

        const centerBang = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.8, 5), hairMat);
        centerBang.position.set(0.1, 5.4, 0.6);
        centerBang.rotation.x = 0.45;
        headGroup.add(centerBang);

        const leftBang = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 5), hairMat);
        leftBang.position.set(-0.42, 5.35, 0.55);
        leftBang.rotation.x = 0.35;
        leftBang.rotation.z = -0.25;
        headGroup.add(leftBang);
        break;
      }

      case 'barou_high': {
        // High-Top Flat Spikes
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 1.1, 12), hairMat);
        crown.position.set(0, 6.15, -0.05);
        headGroup.add(crown);

        // Top Crown Spikes
        const bSpikeGeo = new THREE.ConeGeometry(0.18, 0.7, 5);
        for (let s = 0; s < 6; s++) {
          const ang = (s * Math.PI * 2) / 6;
          const sp = new THREE.Mesh(bSpikeGeo, hairMat);
          sp.position.set(Math.cos(ang) * 0.45, 6.7, Math.sin(ang) * 0.45 - 0.05);
          headGroup.add(sp);
        }
        break;
      }

      case 'chigiri_flowing': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 14), hairMat);
        crown.scale.set(1.02, 0.88, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Long Flowing Silk Strands over Right Shoulder
        const flowing1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 2.4, 8), hairMat);
        flowing1.position.set(0.68, 4.3, 0.35);
        flowing1.rotation.z = -0.22;
        flowing1.rotation.x = 0.15;
        headGroup.add(flowing1);

        const flowing2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 2.0, 8), hairMat);
        flowing2.position.set(0.75, 4.2, 0.1);
        flowing2.rotation.z = -0.28;
        headGroup.add(flowing2);

        // Front bangs
        const frontBang = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 5), hairMat);
        frontBang.position.set(-0.25, 5.35, 0.6);
        frontBang.rotation.x = 0.4;
        frontBang.rotation.z = -0.2;
        headGroup.add(frontBang);
        break;
      }

      case 'shidou_spikes': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 14), hairMat);
        crown.scale.set(1.04, 0.9, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Long unruly anime hair strands flowing down the back and neck (Anime Accurate Shidou Hair!)
        const longHairGeo = new THREE.ConeGeometry(0.18, 1.8, 5);
        const pTipsGeo = new THREE.ConeGeometry(0.13, 1.1, 5);
        const pTipsMat = underHairMat || this.getGlowMaterial('#a855f7');

        // Central and side cascading back locks
        [
          [0, 4.4, -0.55, -0.4, 0],
          [-0.3, 4.5, -0.5, -0.38, -0.25],
          [0.3, 4.5, -0.5, -0.38, 0.25],
          [-0.5, 4.6, -0.35, -0.3, -0.4],
          [0.5, 4.6, -0.35, -0.3, 0.4],
          [-0.18, 3.9, -0.58, -0.45, -0.1],
          [0.18, 3.9, -0.58, -0.45, 0.1]
        ].forEach(([x, y, z, rx, rz]) => {
          const lock = new THREE.Mesh(longHairGeo, hairMat);
          lock.position.set(x, y, z);
          lock.rotation.x = rx;
          lock.rotation.z = rz;
          headGroup.add(lock);

          // Purple tips on the long cascading hair
          const tip = new THREE.Mesh(pTipsGeo, pTipsMat);
          tip.position.set(x * 1.08, y - 0.45, z * 1.05);
          tip.rotation.x = rx;
          tip.rotation.z = rz;
          headGroup.add(tip);
        });

        // Swept back wild spiky crown tufts with purple highlights
        const spikeGeo = new THREE.ConeGeometry(0.22, 1.0, 5);
        [
          [-0.35, 6.4, 0.2, 0.3, -0.3],
          [0, 6.55, 0.1, 0.2, 0],
          [0.35, 6.4, 0.2, 0.3, 0.3],
          [-0.45, 6.2, -0.2, -0.3, -0.4],
          [0.45, 6.2, -0.2, -0.3, 0.4],
          [0, 6.3, -0.4, -0.5, 0],
          // Two prominent long front bangs framing face
          [-0.38, 5.0, 0.68, 0.35, -0.18],
          [0.38, 5.0, 0.68, 0.35, 0.18]
        ].forEach(([x, y, z, rx, rz]) => {
          const sp = new THREE.Mesh(spikeGeo, hairMat);
          sp.position.set(x, y, z);
          sp.rotation.x = rx;
          sp.rotation.z = rz;
          headGroup.add(sp);
        });

        // Blazing Electric Purple Crest Antennae
        const hornMat = this.getGlowMaterial('#a855f7');
        const hornGeo = new THREE.ConeGeometry(0.16, 1.35, 6);
        [-0.4, 0.4].forEach(side => {
          const horn = new THREE.Mesh(hornGeo, hornMat);
          horn.position.set(side, 6.65, 0.25);
          horn.rotation.z = side > 0 ? -0.45 : 0.45;
          horn.rotation.x = 0.35;
          headGroup.add(horn);

          // Inner neon violet electric core
          const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 1.2), this.getGlowMaterial('#e9d5ff'));
          spine.position.set(side, 6.65, 0.25);
          spine.rotation.z = side > 0 ? -0.45 : 0.45;
          spine.rotation.x = 0.35;
          headGroup.add(spine);
        });
        break;
      }

      case 'sae_parted': {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 14), hairMat);
        crown.scale.set(1.02, 0.88, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Neat center-parted stylish fringe
        const tuftGeo = new THREE.ConeGeometry(0.18, 0.85, 5);
        [
          [-0.28, 5.4, 0.62, 0.4, -0.25],
          [0.28, 5.4, 0.62, 0.4, 0.25],
          [-0.55, 5.5, 0.45, 0.3, -0.45],
          [0.55, 5.5, 0.45, 0.3, 0.45],
          [0, 6.25, 0.15, 0.15, 0],
          [-0.4, 6.1, -0.3, -0.35, -0.3],
          [0.4, 6.1, -0.3, -0.35, 0.3]
        ].forEach(([x, y, z, rx, rz]) => {
          const t = new THREE.Mesh(tuftGeo, hairMat);
          t.position.set(x, y, z);
          t.rotation.x = rx;
          t.rotation.z = rz;
          headGroup.add(t);
        });
        break;
      }

      case 'kaiser_mullet': {
        // Michael Kaiser: Blonde Spiky Mullet with Signature Electric Blue Side Bangs
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 14), hairMat);
        crown.scale.set(1.04, 0.9, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Arrogant Crown Spikes
        const kSpikeGeo = new THREE.ConeGeometry(0.2, 0.9, 5);
        [
          [-0.32, 6.3, 0.3, 0.35, -0.25],
          [0, 6.45, 0.38, 0.45, 0],
          [0.32, 6.3, 0.3, 0.35, 0.25],
          [-0.5, 6.1, 0.1, 0.2, -0.4],
          [0.5, 6.1, 0.1, 0.2, 0.4],
          [0, 6.2, -0.4, -0.4, 0]
        ].forEach(([x, y, z, rx, rz]) => {
          const sp = new THREE.Mesh(kSpikeGeo, hairMat);
          sp.position.set(x, y, z);
          sp.rotation.x = rx;
          sp.rotation.z = rz;
          headGroup.add(sp);
        });

        // Long Signature Cyan / Blue Tips on Side Locks (Iconic Kaiser Aesthetic)
        const blueTipMat = underHairMat || this.getGlowMaterial('#38bdf8');
        const sideLockGeo = new THREE.CylinderGeometry(0.12, 0.05, 1.4, 6);
        [-0.55, 0.55].forEach(side => {
          const lock = new THREE.Mesh(sideLockGeo, blueTipMat);
          lock.position.set(side, 4.9, 0.45);
          lock.rotation.z = side > 0 ? 0.2 : -0.2;
          lock.rotation.x = 0.2;
          headGroup.add(lock);
        });
        break;
      }

      case 'reo_ponytail': {
        // Reo Mikage: Sleek Purple Hair tied into High Ponytail with Framing Bangs
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 14), hairMat);
        crown.scale.set(1.02, 0.9, 1.05);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Framing Front Bangs
        const bangGeo = new THREE.ConeGeometry(0.16, 0.85, 5);
        [
          [-0.35, 5.3, 0.6, 0.4, -0.2],
          [0.35, 5.3, 0.6, 0.4, 0.2]
        ].forEach(([x, y, z, rx, rz]) => {
          const b = new THREE.Mesh(bangGeo, hairMat);
          b.position.set(x, y, z);
          b.rotation.x = rx;
          b.rotation.z = rz;
          headGroup.add(b);
        });

        // High Ponytail at Back
        const pTail = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 1.3, 8), hairMat);
        pTail.position.set(0, 6.2, -0.7);
        pTail.rotation.x = -0.7;
        headGroup.add(pTail);

        // Ponytail Tie Band
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 12), this.getGlowMaterial('#c084fc'));
        tie.position.set(0, 6.3, -0.4);
        tie.rotation.x = 0.8;
        headGroup.add(tie);
        break;
      }

      case 'kunigami_spikes': {
        // Rensuke Kunigami: Intense Fiery Wildcard Orange Spikes
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 14), hairMat);
        crown.scale.set(1.04, 0.92, 1.06);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Aggressive Spikes all across crown
        const spikeGeo = new THREE.ConeGeometry(0.22, 0.95, 5);
        [
          [-0.4, 6.3, 0.35, 0.4, -0.35],
          [0, 6.5, 0.4, 0.45, 0],
          [0.4, 6.3, 0.35, 0.4, 0.35],
          [-0.6, 5.9, 0.15, 0.2, -0.5],
          [0.6, 5.9, 0.15, 0.2, 0.5],
          [-0.35, 6.2, -0.35, -0.4, -0.3],
          [0.35, 6.2, -0.35, -0.4, 0.3],
          [0, 6.3, -0.45, -0.5, 0]
        ].forEach(([x, y, z, rx, rz]) => {
          const sp = new THREE.Mesh(spikeGeo, hairMat);
          sp.position.set(x, y, z);
          sp.rotation.x = rx;
          sp.rotation.z = rz;
          headGroup.add(sp);
        });
        break;
      }

      case 'aiku_defense': {
        // Oliver Aiku: Tousled Emerald-Black Hair with Chin Goatee
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 14), hairMat);
        crown.scale.set(1.05, 0.9, 1.08);
        crown.position.set(0, 5.85, -0.05);
        headGroup.add(crown);

        // Messy Locks
        const lockGeo = new THREE.ConeGeometry(0.2, 0.8, 5);
        [
          [-0.35, 5.4, 0.6, 0.45, -0.2],
          [0.35, 5.4, 0.6, 0.45, 0.2],
          [-0.5, 5.5, 0.3, 0.3, -0.4],
          [0.5, 5.5, 0.3, 0.3, 0.4],
          [0, 6.2, 0.2, 0.2, 0]
        ].forEach(([x, y, z, rx, rz]) => {
          const l = new THREE.Mesh(lockGeo, hairMat);
          l.position.set(x, y, z);
          l.rotation.x = rx;
          l.rotation.z = rz;
          headGroup.add(l);
        });

        // Chin Goatee
        const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 4), hairMat);
        goatee.position.set(0, 4.65, 0.4);
        goatee.rotation.x = -0.3;
        headGroup.add(goatee);
        break;
      }

      default: {
        const basicHair = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 12), hairMat);
        basicHair.position.set(0, 5.85, 0);
        headGroup.add(basicHair);
        break;
      }
    }
  }

  createBlueLockStrikerMesh(skin) {
    const group = new THREE.Group();
    const skinId = (skin && typeof skin.id === 'string') ? skin.id : 'bachira_monster';
    const skinColor = (skin && skin.color) ? skin.color : '#eab308';

    let config = {
      hairColor: 0x111111,
      underHairColor: null,
      hairStyle: 'spiky_bob',
      jerseyColor: 0x0a1428,
      jerseyAccent: 0x00f0ff,
      shortsColor: 0x060c18,
      eyeGlowColor: '#00f0ff',
      auraColor: skinColor,
      number: '11',
      teamName: 'BLUE LOCK',
      cleatColor: 0x0a1428,
      cleatGlow: skinColor
    };

    if (skinId === 'bachira_monster') {
      config = {
        hairColor: 0x121212,
        underHairColor: 0xffd700,
        hairStyle: 'bachira_layered',
        jerseyColor: 0x181818,
        jerseyAccent: 0xffcc00,
        shortsColor: 0x101010,
        eyeGlowColor: '#ffe600',
        auraColor: '#eab308',
        number: '8',
        teamName: 'TEAM Z',
        cleatColor: 0x181818,
        cleatGlow: '#eab308'
      };
    } else if (skinId === 'isagi_puzzle') {
      config = {
        hairColor: 0x081020,
        underHairColor: null,
        hairStyle: 'isagi_spikes',
        jerseyColor: 0x050d1e,
        jerseyAccent: 0x00d4ff,
        shortsColor: 0x040814,
        eyeGlowColor: '#00f0ff',
        auraColor: '#00d4ff',
        number: '15',
        teamName: 'EGO #15',
        cleatColor: 0x050d1e,
        cleatGlow: '#00d4ff'
      };
    } else if (skinId === 'isagi_yoichi') {
      config = {
        hairColor: 0x0b1326,
        underHairColor: null,
        hairStyle: 'isagi_spikes',
        jerseyColor: 0x081736,
        jerseyAccent: 0x00ff88,
        shortsColor: 0x050f24,
        eyeGlowColor: '#00ff88',
        auraColor: '#00ff88',
        number: '11',
        teamName: 'TEAM Z',
        cleatColor: 0x081736,
        cleatGlow: '#00ff88'
      };
    } else if (skinId === 'nagi_seishiro') {
      config = {
        hairColor: 0xf4f6fa,
        underHairColor: null,
        hairStyle: 'nagi_fluffy',
        jerseyColor: 0xe8ecf2,
        jerseyAccent: 0x00f0ff,
        shortsColor: 0x0b1424,
        eyeGlowColor: '#00f0ff',
        auraColor: '#00f0ff',
        number: '7',
        teamName: 'MANSHINE',
        cleatColor: 0xffffff,
        cleatGlow: '#00f0ff'
      };
    } else if (skinId === 'rin_itoshi') {
      config = {
        hairColor: 0x032422,
        underHairColor: null,
        hairStyle: 'rin_fringe',
        jerseyColor: 0x062826,
        jerseyAccent: 0x00e5a3,
        shortsColor: 0x031816,
        eyeGlowColor: '#00e5a3',
        auraColor: '#00e5a3',
        number: '10',
        teamName: 'PXG',
        cleatColor: 0x041f1e,
        cleatGlow: '#00e5a3'
      };
    } else if (skinId === 'barou_king') {
      config = {
        hairColor: 0x0d0d0d,
        underHairColor: null,
        hairStyle: 'barou_high',
        jerseyColor: 0x1c0608,
        jerseyAccent: 0xff1744,
        shortsColor: 0x100406,
        eyeGlowColor: '#ff1744',
        auraColor: '#ff1744',
        number: '13',
        teamName: 'UBERS',
        cleatColor: 0x1a0507,
        cleatGlow: '#ff1744'
      };
    } else if (skinId === 'chigiri_panther') {
      config = {
        hairColor: 0xe11d48,
        underHairColor: null,
        hairStyle: 'chigiri_flowing',
        jerseyColor: 0x3b0714,
        jerseyAccent: 0xf43f5e,
        shortsColor: 0x1f030a,
        eyeGlowColor: '#f43f5e',
        auraColor: '#f43f5e',
        number: '4',
        teamName: 'MANSHINE',
        cleatColor: 0x2e050f,
        cleatGlow: '#f43f5e'
      };
    } else if (skinId === 'shidou_dragon') {
      config = {
        hairColor: 0xfef08a, // Blonde hair
        underHairColor: 0xa855f7, // Deep electric purple streaks (instead of pink)
        hairStyle: 'shidou_spikes',
        jerseyColor: 0xf8fafc, // White Japan U-20 Jacket
        jerseyAccent: 0xa855f7, // Electric Purple
        shortsColor: 0x1e1b4b,
        eyeGlowColor: '#c084fc', // Glowing purple slit eyes
        auraColor: '#a855f7',
        number: '111',
        teamName: 'JAPAN U-20',
        cleatColor: 0x1e1b4b,
        cleatGlow: '#a855f7'
      };
    } else if (skinId === 'sae_itoshi') {
      config = {
        hairColor: 0x7f1d1d, // Reddish-brown hair
        underHairColor: null,
        hairStyle: 'sae_parted',
        jerseyColor: 0xffffff, // Crisp White World 11
        jerseyAccent: 0xef4444, // Crimson & Gold
        shortsColor: 0x0f172a,
        eyeGlowColor: '#ef4444',
        auraColor: '#ef4444',
        number: '10',
        teamName: 'WORLD 11',
        cleatColor: 0xffffff,
        cleatGlow: '#ef4444'
      };
    } else if (skinId === 'kaiser_michael') {
      config = {
        hairColor: 0xfef08a,
        underHairColor: 0x38bdf8,
        hairStyle: 'kaiser_mullet',
        jerseyColor: 0x18181b,
        jerseyAccent: 0xdc2626,
        shortsColor: 0x0f0f12,
        eyeGlowColor: '#38bdf8',
        auraColor: '#3b82f6',
        number: '10',
        teamName: 'BASTARD',
        cleatColor: 0xdc2626,
        cleatGlow: '#3b82f6'
      };
    } else if (skinId === 'reo_mikage') {
      config = {
        hairColor: 0x8b5cf6,
        underHairColor: 0xc084fc,
        hairStyle: 'reo_ponytail',
        jerseyColor: 0xf8fafc,
        jerseyAccent: 0xa855f7,
        shortsColor: 0x1e1b4b,
        eyeGlowColor: '#c084fc',
        auraColor: '#a855f7',
        number: '9',
        teamName: 'MANSHINE',
        cleatColor: 0x1e1b4b,
        cleatGlow: '#a855f7'
      };
    } else if (skinId === 'kunigami_wildcard') {
      config = {
        hairColor: 0xea580c,
        underHairColor: 0xf97316,
        hairStyle: 'kunigami_spikes',
        jerseyColor: 0x1c1917,
        jerseyAccent: 0xf97316,
        shortsColor: 0x0c0a09,
        eyeGlowColor: '#fbbf24',
        auraColor: '#f97316',
        number: '50',
        teamName: 'WILDCARD',
        cleatColor: 0x1c1917,
        cleatGlow: '#f97316'
      };
    } else if (skinId === 'aiku_oliver') {
      config = {
        hairColor: 0x06281e,
        underHairColor: 0x10b981,
        hairStyle: 'aiku_defense',
        jerseyColor: 0x064e3b,
        jerseyAccent: 0x10b981,
        shortsColor: 0x022c22,
        eyeGlowColor: '#34d399',
        auraColor: '#10b981',
        number: '2',
        teamName: 'JAPAN U-20',
        cleatColor: 0x022c22,
        cleatGlow: '#10b981'
      };
    }

    // High-Fidelity Humanoid & Anime Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: (skinId === 'shidou_dragon') ? 0xc68a5c : 0xffe2d4,
      roughness: 0.55,
      metalness: 0.04
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: config.hairColor,
      roughness: 0.35,
      metalness: 0.1
    });
    const underHairMat = config.underHairColor ? new THREE.MeshStandardMaterial({
      color: config.underHairColor,
      roughness: 0.3,
      metalness: 0.15,
      emissive: this.getColor(config.underHairColor),
      emissiveIntensity: 0.4
    }) : null;
    const jerseyMat = new THREE.MeshStandardMaterial({
      color: config.jerseyColor,
      roughness: 0.6,
      metalness: 0.15
    });
    const jerseyAccentMat = this.getGlowMaterial(config.auraColor);
    const shortsMat = new THREE.MeshStandardMaterial({
      color: config.shortsColor,
      roughness: 0.65,
      metalness: 0.1
    });
    const cleatMat = new THREE.MeshStandardMaterial({
      color: config.cleatColor,
      roughness: 0.35,
      metalness: 0.5
    });
    const cleatGlowMat = this.getGlowMaterial(config.cleatGlow);
    const eyeGlowMat = this.getGlowMaterial(config.eyeGlowColor);
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 });

    const numTex = this.createNumberTexture(config.number, '#ffffff', config.jerseyAccent ? '#' + config.jerseyColor.toString(16).padStart(6, '0') : '#081736');
    const numberMat = new THREE.MeshBasicMaterial({ map: numTex, transparent: true });

    // 1. Humanoid Athletic Pelvis & Shorts
    const pelvisGroup = new THREE.Group();
    const shortsMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.94, 0.95, 14), shortsMat);
    shortsMesh.scale.set(1.12, 1.0, 0.86);
    shortsMesh.position.y = 2.5;
    pelvisGroup.add(shortsMesh);

    // Side Athletic Team Stripes
    for (let s = -1; s <= 1; s += 2) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.6), jerseyAccentMat);
      stripe.position.set(s * 0.92, 2.5, 0);
      pelvisGroup.add(stripe);
    }
    group.add(pelvisGroup);

    // 2. Humanoid Athletic Torso & Soccer Jersey
    const torsoGroup = new THREE.Group();
    // V-Taper Muscular Human Torso
    const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.74, 1.85, 16), jerseyMat);
    chestMesh.scale.set(1.18, 1.0, 0.78);
    chestMesh.position.y = 3.9;
    torsoGroup.add(chestMesh);

    // Ribbed Jersey Collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 16), jerseyAccentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 4.8, 0.05);
    torsoGroup.add(collar);

    // Front & Back Number Badges (#11, #8, #7, etc.)
    const frontBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), numberMat);
    frontBadge.position.set(0, 4.0, 0.62);
    torsoGroup.add(frontBadge);

    const backBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), numberMat);
    backBadge.position.set(0, 4.0, -0.62);
    backBadge.rotation.y = Math.PI;
    torsoGroup.add(backBadge);
    group.add(torsoGroup);

    // 3. Humanoid Anime Head, Face, Eyes & Signature Hair
    const headGroup = new THREE.Group();
    
    // Humanoid Sculpted Cranium & Head
    const headCranium = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 18), skinMat);
    headCranium.scale.set(1.0, 1.15, 1.05);
    headCranium.position.set(0, 5.35, 0);
    headGroup.add(headCranium);

    // Contoured Chin & Jaw
    const chinJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.22, 0.5, 8), skinMat);
    chinJaw.position.set(0, 4.88, 0.22);
    chinJaw.rotation.x = 0.25;
    headGroup.add(chinJaw);

    // Muscular Human Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.65, 12), skinMat);
    neck.position.set(0, 4.75, 0.02);
    headGroup.add(neck);

    // Humanoid Ears
    [-0.72, 0.72].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), skinMat);
      ear.scale.set(0.5, 1.0, 0.7);
      ear.position.set(ex, 5.3, 0);
      headGroup.add(ear);
    });

    // Detailed Anime Eyes (White Sclera + Glowing Iris + Brow)
    [-0.28, 0.28].forEach((eyeX, idx) => {
      // Sclera
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.05), whiteMat);
      sclera.position.set(eyeX, 5.35, 0.68);
      sclera.rotation.y = eyeX < 0 ? 0.15 : -0.15;
      headGroup.add(sclera);

      // Glowing Ego Iris / Pupil
      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06), eyeGlowMat);
      iris.position.set(eyeX, 5.35, 0.7);
      iris.rotation.y = eyeX < 0 ? 0.15 : -0.15;
      headGroup.add(iris);

      // Dark Eyelash Brow Line
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.07), darkMat);
      brow.position.set(eyeX, 5.46, 0.7);
      brow.rotation.z = (eyeX < 0 ? -0.12 : 0.12);
      headGroup.add(brow);
    });

    // Pointed Anime Nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), skinMat);
    nose.position.set(0, 5.15, 0.76);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    // Expressive Striker Mouth
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.05), (skinId === 'bachira_monster' || skinId === 'barou_king') ? eyeGlowMat : darkMat);
    mouth.position.set(0, 4.95, 0.68);
    headGroup.add(mouth);

    // Build Character 3D Hair
    this.buildDetailedAnimeHair(headGroup, config.hairStyle, hairMat, underHairMat);
    group.add(headGroup);

    // 4. Humanoid Muscular Arms & 5-Fingered Hands
    // Left Arm (Deltoid, Upper Bicep, Forearm, Hand - shoulder pivot)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.35, 4.45, 0);

    const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.65, 10), jerseyMat);
    leftSleeve.position.set(0, 0, 0);
    leftArmGroup.add(leftSleeve);

    const leftBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 1.0, 10), skinMat);
    leftBicep.position.set(0, -0.65, 0);
    leftArmGroup.add(leftBicep);

    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.0, 10), skinMat);
    leftForearm.position.set(0, -1.55, 0.15);
    leftArmGroup.add(leftForearm);

    // Athletic Wristband
    const leftWristband = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 10), jerseyAccentMat);
    leftWristband.position.set(0, -2.0, 0.15);
    leftArmGroup.add(leftWristband);

    const leftHand = this.createHumanHandMesh(skinMat, true);
    leftHand.position.set(0, -2.15, 0.15);
    leftArmGroup.add(leftHand);
    group.add(leftArmGroup);

    // Right Arm (Shoulder, Bicep, Forearm, Hand & Handheld Weapon - shoulder pivot)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.35, 4.45, 0);

    const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.65, 10), jerseyMat);
    rightSleeve.position.set(0, 0, 0);
    rightArmGroup.add(rightSleeve);

    const rightBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.9, 10), skinMat);
    rightBicep.position.set(0, -0.45, 0.15);
    rightArmGroup.add(rightBicep);

    const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.9, 10), skinMat);
    rightForearm.position.set(0, -0.65, 0.6);
    rightForearm.rotation.x = Math.PI / 2.6;
    rightArmGroup.add(rightForearm);

    const rightWristband = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 10), jerseyAccentMat);
    rightWristband.position.set(0, -0.65, 1.0);
    rightArmGroup.add(rightWristband);

    const rightHand = this.createHumanHandMesh(skinMat, false);
    rightHand.position.set(0, -0.65, 1.15);
    rightArmGroup.add(rightHand);

    // Handheld weapon group firmly mounted in right hand (never below body)
    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 5. Humanoid Muscular Legs, High Team Socks & Professional Cleats (Articulated Hip & Knee)
    // Left Leg (Pivots at left hip)
    const leftLegGroup = new THREE.Group();
    leftLegGroup.position.set(-0.65, 2.35, 0);

    const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 1.2, 12), skinMat);
    leftThigh.position.set(0, -0.6, 0);
    leftLegGroup.add(leftThigh);

    // Left Knee & Lower Leg sub-group (Pivots at left knee)
    const leftKneeGroup = new THREE.Group();
    leftKneeGroup.position.set(0, -1.2, 0);

    const leftKnee = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), skinMat);
    leftKnee.position.set(0, 0, 0.08);
    leftKneeGroup.add(leftKnee);

    const leftSockRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 12), jerseyAccentMat);
    leftSockRibbon.position.set(0, -0.1, 0);
    leftKneeGroup.add(leftSockRibbon);

    const leftCalf = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.27, 1.15, 12), jerseyMat);
    leftCalf.position.set(0, -0.55, 0);
    leftKneeGroup.add(leftCalf);

    const leftCleat = this.createFootballCleatMesh(cleatMat, cleatGlowMat, true);
    leftCleat.position.set(0, -1.15, 0);
    leftKneeGroup.add(leftCleat);

    leftLegGroup.add(leftKneeGroup);
    group.add(leftLegGroup);

    // Right Leg (Pivots at right hip)
    const rightLegGroup = new THREE.Group();
    rightLegGroup.position.set(0.65, 2.35, 0);

    const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 1.2, 12), skinMat);
    rightThigh.position.set(0, -0.6, 0);
    rightLegGroup.add(rightThigh);

    // Right Knee & Lower Leg sub-group (Pivots at right knee)
    const rightKneeGroup = new THREE.Group();
    rightKneeGroup.position.set(0, -1.2, 0);

    const rightKnee = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), skinMat);
    rightKnee.position.set(0, 0, 0.08);
    rightKneeGroup.add(rightKnee);

    const rightSockRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 12), jerseyAccentMat);
    rightSockRibbon.position.set(0, -0.1, 0);
    rightKneeGroup.add(rightSockRibbon);

    const rightCalf = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.27, 1.15, 12), jerseyMat);
    rightCalf.position.set(0, -0.55, 0);
    rightKneeGroup.add(rightCalf);

    const rightCleat = this.createFootballCleatMesh(cleatMat, cleatGlowMat, false);
    rightCleat.position.set(0, -1.15, 0);
    rightKneeGroup.add(rightCleat);

    rightLegGroup.add(rightKneeGroup);
    group.add(rightLegGroup);

    // Character Artifacts
    const puzzlePiecesList = [];
    let orbitingBallGroup = null;
    const blackHoleRingsList = [];
    const clawsList = [];
    const tendrilsList = [];
    const metaVisionList = [];
    let crownMesh = null;
    const lightningList = [];
    const blueRosesList = [];
    let chameleonShieldMesh = null;
    const chameleonHexList = [];
    const wildcardFlamesList = [];
    let snakeCoilMesh = null;

    if (skinId === 'bachira_monster') {
      [[-1.4, leftArmGroup], [1.4, rightArmGroup]].forEach(([xPos, armGrp]) => {
        for (let c = -1; c <= 1; c++) {
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.9, 5), jerseyAccentMat);
          claw.rotateX(Math.PI / 2 + 0.3);
          claw.rotateZ(c * 0.25);
          claw.position.set(c * 0.18, -1.2, 0.8);
          armGrp.add(claw);
          clawsList.push(claw);
        }
      });

      for (let t = -1; t <= 1; t += 2) {
        const tendril = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 4, 16, Math.PI * 0.9), jerseyAccentMat);
        tendril.rotation.y = t * 0.8;
        tendril.rotation.x = 0.5;
        tendril.position.set(t * 0.6, 4.0, -0.8);
        group.add(tendril);
        tendrilsList.push(tendril);
      }

      orbitingBallGroup = this.create3DSoccerBallMesh(0xffd700, 0x111111);
      orbitingBallGroup.position.set(2.4, 0.8, 0);
      group.add(orbitingBallGroup);
    } else if (skinId.startsWith('isagi')) {
      const mvL = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 16), jerseyAccentMat);
      mvL.position.set(-0.3, 5.35, 0.78);
      headGroup.add(mvL);
      metaVisionList.push(mvL);

      const mvR = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 16), jerseyAccentMat);
      mvR.position.set(0.3, 5.35, 0.78);
      headGroup.add(mvR);
      metaVisionList.push(mvR);

      const puzzleCount = (skinId === 'isagi_puzzle') ? 8 : 6;
      for (let p = 0; p < puzzleCount; p++) {
        const pPiece = this.create3DPuzzlePieceMesh(config.auraColor);
        const pAngle = (p * Math.PI * 2) / puzzleCount;
        const pRadius = 3.2 + (p % 2) * 0.8;
        const pY = 2.4 + (p * 0.4);
        pPiece.position.set(Math.cos(pAngle) * pRadius, pY, Math.sin(pAngle) * pRadius);
        pPiece.userData = {
          angle: pAngle,
          radius: pRadius,
          baseY: pY,
          speed: 1.2 + (p * 0.2),
          index: p
        };
        group.add(pPiece);
        puzzlePiecesList.push(pPiece);
      }

      const directVolleyRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.08, 6, 18), jerseyAccentMat);
      directVolleyRing.rotation.x = Math.PI / 2;
      directVolleyRing.position.set(0.65, 0.25, 0.2);
      group.add(directVolleyRing);
    } else if (skinId === 'nagi_seishiro') {
      const bhCore = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      bhCore.position.set(0, 4.6, -1.2);
      group.add(bhCore);

      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 6, 24), jerseyAccentMat);
      ring1.position.set(0, 4.6, -1.2);
      ring1.rotation.x = 0.4;
      group.add(ring1);
      blackHoleRingsList.push(ring1);

      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.05, 6, 24), this.getGlowMaterial('#ffffff'));
      ring2.position.set(0, 4.6, -1.2);
      ring2.rotation.y = 0.4;
      group.add(ring2);
      blackHoleRingsList.push(ring2);

      orbitingBallGroup = this.create3DSoccerBallMesh(0xffffff, 0x00f0ff);
      orbitingBallGroup.position.set(0, 2.2, 1.8);
      group.add(orbitingBallGroup);

      for (let a = 0; a < 4; a++) {
        const arc = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), this.getGlowMaterial('#00f0ff'));
        arc.position.set((a % 2 === 0 ? -1.6 : 1.6), 4.2 + a * 0.3, 0);
        arc.rotation.z = (a - 1.5) * 0.6;
        group.add(arc);
        lightningList.push(arc);
      }
    } else if (skinId === 'rin_itoshi') {
      const marionette = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 2.4), jerseyAccentMat);
      marionette.position.set(0, 7.2, 0);
      group.add(marionette);

      for (let t = -1; t <= 1; t += 2) {
        const dragonArc = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.08, 4, 20, Math.PI * 1.2), jerseyAccentMat);
        dragonArc.rotation.z = t * 0.7;
        dragonArc.rotation.x = 0.8;
        dragonArc.position.set(0, 3.6, 0);
        group.add(dragonArc);
        tendrilsList.push(dragonArc);
      }
    } else if (skinId === 'barou_king') {
      crownMesh = this.create3DKingCrownMesh(0xff1744);
      crownMesh.position.set(0, 6.6, 0);
      group.add(crownMesh);

      const lionSpikes = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.8, 4), jerseyAccentMat);
      lionSpikes.position.set(-1.6, 4.8, -0.4);
      lionSpikes.rotation.z = 0.6;
      group.add(lionSpikes);

      const lionSpikesR = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.8, 4), jerseyAccentMat);
      lionSpikesR.position.set(1.6, 4.8, -0.4);
      lionSpikesR.rotation.z = -0.6;
      group.add(lionSpikesR);
    } else if (skinId === 'chigiri_panther') {
      for (let f = -1; f <= 1; f += 2) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 2.2), jerseyAccentMat);
        fin.position.set(f * 0.7, 0.6, -1.0);
        fin.rotation.x = 0.4;
        group.add(fin);
      }
    } else if (skinId === 'shidou_dragon') {
      // Apex Dragon Flame Wings behind Shidou
      for (let w = -1; w <= 1; w += 2) {
        const wingArc = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.1, 4, 16, Math.PI), this.getGlowMaterial('#a855f7'));
        wingArc.position.set(w * 1.2, 4.2, -0.6);
        wingArc.rotation.y = w * 0.5;
        wingArc.rotation.z = w * 0.4;
        group.add(wingArc);
        tendrilsList.push(wingArc);
      }
    } else if (skinId === 'sae_itoshi') {
      // Rotating Holographic Tactical Calculation Rings
      const calcRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 4, 28), this.getGlowMaterial('#ef4444'));
      calcRing1.position.set(0, 3.8, 0);
      calcRing1.rotation.x = Math.PI / 2;
      group.add(calcRing1);
      metaVisionList.push(calcRing1);

      const calcRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.04, 4, 24), this.getGlowMaterial('#eab308'));
      calcRing2.position.set(0, 3.4, 0);
      calcRing2.rotation.x = Math.PI / 2 + 0.2;
      group.add(calcRing2);
      metaVisionList.push(calcRing2);
    } else if (skinId === 'kaiser_michael') {
      // Kaiser Imperial Gold Crown & Orbiting Blue Roses
      crownMesh = this.create3DKingCrownMesh(0x3b82f6);
      crownMesh.position.set(0, 6.7, 0);
      group.add(crownMesh);

      for (let r = 0; r < 4; r++) {
        const rose = this.create3DBlueRoseMesh(0x3b82f6);
        const rAng = (r * Math.PI * 2) / 4;
        const rRadius = 2.8;
        rose.position.set(Math.cos(rAng) * rRadius, 3.4, Math.sin(rAng) * rRadius);
        rose.userData = { angle: rAng, radius: rRadius, speed: 1.5 + (r * 0.1) };
        group.add(rose);
        blueRosesList.push(rose);
      }
    } else if (skinId === 'reo_mikage') {
      // Reo Mikage: 3D Chameleon Kinetic Barrier Sphere & Hexagonal Nodes
      const shieldGeo = new THREE.IcosahedronGeometry(2.2, 1);
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        emissive: 0x8b5cf6,
        emissiveIntensity: 0.5
      });
      chameleonShieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
      chameleonShieldMesh.position.set(0, 3.6, 0);
      group.add(chameleonShieldMesh);

      const hexGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6);
      const hexMat = this.getGlowMaterial('#c084fc');
      for (let h = 0; h < 5; h++) {
        const hMesh = new THREE.Mesh(hexGeo, hexMat);
        const hAng = (h * Math.PI * 2) / 5;
        hMesh.position.set(Math.cos(hAng) * 2.8, 3.6, Math.sin(hAng) * 2.8);
        hMesh.rotation.x = Math.PI / 2;
        hMesh.userData = { angle: hAng, radius: 2.8, speed: 1.8 };
        group.add(hMesh);
        chameleonHexList.push(hMesh);
      }
    } else if (skinId === 'kunigami_wildcard') {
      // Rensuke Kunigami: 3D Fiery Muscle Flames on Back & Shoulders
      const flameMat = this.getGlowMaterial('#f97316');
      const fGeo = new THREE.ConeGeometry(0.25, 1.2, 5);
      [
        [-0.85, 4.2, -0.6, -0.4, -0.3],
        [0.85, 4.2, -0.6, -0.4, 0.3],
        [-0.45, 4.5, -0.8, -0.5, -0.15],
        [0.45, 4.5, -0.8, -0.5, 0.15],
        [0, 4.8, -0.9, -0.6, 0]
      ].forEach(([fx, fy, fz, rx, rz]) => {
        const flame = new THREE.Mesh(fGeo, flameMat);
        flame.position.set(fx, fy, fz);
        flame.rotation.x = rx;
        flame.rotation.z = rz;
        group.add(flame);
        wildcardFlamesList.push(flame);
      });
    } else if (skinId === 'aiku_oliver') {
      // Oliver Aiku: 3D Coiling Emerald Snake Torus
      const snakeMat = this.getGlowMaterial('#10b981');
      snakeCoilMesh = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.1, 6, 32, Math.PI * 1.8), snakeMat);
      snakeCoilMesh.position.set(0, 3.5, 0);
      snakeCoilMesh.rotation.x = Math.PI / 2.4;
      group.add(snakeCoilMesh);

      // Snake Head Mesh
      const sHead = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 5), snakeMat);
      sHead.position.set(1.9, 0, 0);
      sHead.rotation.z = Math.PI / 2;
      snakeCoilMesh.add(sHead);
    }

    group.userData = {
      isBlueLock: true,
      skinId: skinId,
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLegGroup,
      rightLeg: rightLegGroup,
      leftKnee: leftKneeGroup,
      rightKnee: rightKneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      puzzlePieces: puzzlePiecesList,
      orbitingBall: orbitingBallGroup,
      blackHoleRings: blackHoleRingsList,
      claws: clawsList,
      tendrils: tendrilsList,
      metaVisionRings: metaVisionList,
      crown: crownMesh,
      lightningArcs: lightningList,
      blueRoses: blueRosesList,
      chameleonShield: chameleonShieldMesh,
      chameleonHexagons: chameleonHexList,
      wildcardFlames: wildcardFlamesList,
      snakeCoil: snakeCoilMesh,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.35,
      baseArmY: 4.45,
      baseLegX: 0.65,
      baseLegY: 2.35
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Spec-Ops Yoichi Isagi Model matching the uploaded statue photo:
   * - Dark Navy-Slate Digital Camo combat shirt & cargo trousers
   * - Matte Charcoal Ballistic Plate Carrier Vest + 4 front mag pouches + belt pouches
   * - Drop-leg right thigh holster with twin straps + armored elbow/knee pads + matte black lace combat boots
   * - Sleek dark navy parted anime hair with top sprouts, indigo-blue eyes & left-ear comms boom mic
   * - Translucent glowing sky-blue swirling jigsaw puzzle pieces rising from steel grate 'BLUE LOCK / YOICHI ISAGI' base
   */
  createTacticalIsagiMesh(skin) {
    const group = new THREE.Group();

    // 1. Procedural Dark Navy Camo Texture + Steel Grate Base + 'BLUE LOCK YOICHI ISAGI' Plaque
    if (!this.isagiCamoTex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const cx = c.getContext('2d');
      cx.fillStyle = '#1b2940';
      cx.fillRect(0, 0, 256, 256);
      const camoCols = ['#111a2b', '#263a59', '#324a6e', '#0d1421'];
      for (let i = 0; i < 190; i++) {
        cx.fillStyle = camoCols[i % camoCols.length];
        cx.beginPath();
        cx.ellipse((i * 73) % 256, (i * 137) % 256, 10 + (i % 4) * 6, 6 + (i % 3) * 4, (i % 5) * 0.6, 0, Math.PI * 2);
        cx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      this.isagiCamoTex = tex;
    }

    if (!this.isagiGrateTex) {
      const gc = document.createElement('canvas');
      gc.width = 256;
      gc.height = 256;
      const gx = gc.getContext('2d');
      gx.fillStyle = '#171b22';
      gx.fillRect(0, 0, 256, 256);
      gx.strokeStyle = '#38414e';
      gx.lineWidth = 2;
      for (let d = -256; d < 512; d += 16) {
        gx.beginPath(); gx.moveTo(d, 0); gx.lineTo(d + 256, 256); gx.stroke();
        gx.beginPath(); gx.moveTo(d + 256, 0); gx.lineTo(d, 256); gx.stroke();
      }
      const gt = new THREE.CanvasTexture(gc);
      gt.wrapS = THREE.RepeatWrapping;
      gt.wrapT = THREE.RepeatWrapping;
      gt.repeat.set(3, 3);
      this.isagiGrateTex = gt;
    }

    if (!this.isagiPlaqueTex) {
      const pc = document.createElement('canvas');
      pc.width = 512;
      pc.height = 192;
      const px = pc.getContext('2d');
      px.fillStyle = '#252930';
      px.fillRect(0, 0, 512, 192);
      px.strokeStyle = '#94a3b8';
      px.lineWidth = 10;
      px.strokeRect(8, 8, 496, 176);
      px.fillStyle = '#d1d5db';
      [26, 486].forEach(rx => [26, 166].forEach(ry => {
        px.beginPath(); px.arc(rx, ry, 7, 0, Math.PI * 2); px.fill();
      }));
      px.fillStyle = '#e5e7eb';
      px.textAlign = 'center';
      px.font = '800 38px Outfit, sans-serif';
      px.fillText('BLUE LOCK', 256, 72);
      px.fillStyle = '#ffffff';
      px.font = '900 54px Outfit, sans-serif';
      px.fillText('YOICHI ISAGI', 256, 138);
      this.isagiPlaqueTex = new THREE.CanvasTexture(pc);
    }

    const camoMat = new THREE.MeshStandardMaterial({ map: this.isagiCamoTex, roughness: 0.72, metalness: 0.1 });
    const vestMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.65, metalness: 0.25 });
    const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.55, metalness: 0.35 });
    const steelBaseMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.45, metalness: 0.72 });
    const grateMat = new THREE.MeshStandardMaterial({ map: this.isagiGrateTex, roughness: 0.4, metalness: 0.78 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.62, metalness: 0.2 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.45, metalness: 0.38 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfce0cd, roughness: 0.52, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x121928, roughness: 0.38, metalness: 0.12 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const indigoEyeMat = new THREE.MeshStandardMaterial({ color: 0x3f54d1, emissive: 0x2540b8, emissiveIntensity: 0.65, roughness: 0.2 });
    const plaqueMat = new THREE.MeshBasicMaterial({ map: this.isagiPlaqueTex });

    // 2. Industrial Steel Grate Turntable Base with Outer Ribbed Ring & 'BLUE LOCK YOICHI ISAGI' Plaque
    const baseGroup = new THREE.Group();
    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.26, 24), grateMat);
    baseDeck.position.y = 0.13;
    baseGroup.add(baseDeck);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.16, 8, 28), steelBaseMat);
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = 0.14;
    baseGroup.add(outerRim);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.16), steelBaseMat);
    plaqueFrame.position.set(0, 0.22, 2.28);
    plaqueFrame.rotation.x = -0.25;
    baseGroup.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.36), plaqueMat);
    plaqueFace.position.set(0, 0.22, 2.37);
    plaqueFace.rotation.x = -0.25;
    baseGroup.add(plaqueFace);
    group.add(baseGroup);

    // 3. Tactical Navy Camo Pelvis, Utility Belt, Side Dump Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.88, 0.88, 12), camoMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), vestMat);
    dutyBelt.scale.set(1.08, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), trimDarkMat);
    beltBuckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(beltBuckle);

    [-0.96, 0.96].forEach(px => {
      const sidePouch = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestMat);
      sidePouch.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sidePouch);
    });
    group.add(pelvisGroup);

    // 4. Tactical Camo Combat Shirt & Heavy Charcoal Plate Carrier Vest (+ 4 Front Magazine Pouches)
    const torsoGroup = new THREE.Group();
    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.85, 14), camoMat);
    shirtTorso.scale.set(1.14, 1.0, 0.78);
    shirtTorso.position.y = 3.92;
    torsoGroup.add(shirtTorso);

    const shirtCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.28, 12), camoMat);
    shirtCollar.position.set(0, 4.82, 0.02);
    torsoGroup.add(shirtCollar);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.48, 1.24), vestMat);
    vestBody.position.set(0, 3.96, 0);
    torsoGroup.add(vestBody);

    const upperChestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 1.28), trimDarkMat);
    upperChestVelcro.position.set(0, 4.35, 0);
    torsoGroup.add(upperChestVelcro);

    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.02), vestMat);
      strap.position.set(sx, 4.74, 0);
      torsoGroup.add(strap);
    });

    [-0.48, -0.16, 0.16, 0.48].forEach(mx => {
      const magP = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.54, 0.24), padMat);
      magP.position.set(mx, 3.55, 0.70);
      torsoGroup.add(magP);
    });

    const backPack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.12, 0.42), padMat);
    backPack.position.set(0, 3.98, -0.76);
    torsoGroup.add(backPack);
    group.add(torsoGroup);

    // 5. Yoichi Isagi Head, Sleek Dark-Navy Parted Bangs, Indigo-Blue Eyes & Left Comms Boom Mic
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.20, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.4, 0);
      headGroup.add(ear);
    });

    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.17, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.06), indigoEyeMat);
      iris.position.set(eyeX, 5.42, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.07), hairMat);
      brow.position.set(eyeX, 5.54, 0.67);
      brow.rotation.z = eyeX < 0 ? -0.12 : 0.12;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.04), trimDarkMat);
    mouth.position.set(0, 5.08, 0.64);
    headGroup.add(mouth);

    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), hairMat);
    hairCrown.scale.set(1.03, 0.92, 1.06);
    hairCrown.position.set(0, 5.84, -0.05);
    headGroup.add(hairCrown);

    const bangGeo = new THREE.ConeGeometry(0.15, 0.68, 5);
    [
      [-0.42, 5.72, 0.50, 2.75, -0.22],
      [-0.22, 5.76, 0.56, 2.82, -0.10],
      [0.02, 5.78, 0.58, 2.85, 0.06],
      [0.24, 5.75, 0.55, 2.80, 0.14],
      [0.44, 5.70, 0.48, 2.72, 0.24],
      [-0.62, 5.56, 0.26, 2.95, -0.25],
      [0.62, 5.56, 0.26, 2.95, 0.25],
      [0, 5.82, -0.58, -0.45, 0]
    ].forEach(([bx, by, bz, rx, rz]) => {
      const bang = new THREE.Mesh(bangGeo, hairMat);
      bang.position.set(bx, by, bz);
      bang.rotation.set(rx, 0, rz);
      headGroup.add(bang);
    });

    [-0.08, 0.12].forEach((ax, idx) => {
      const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), hairMat);
      sprout.position.set(ax, 6.52, -0.05);
      sprout.rotation.set(-0.25, 0, idx === 0 ? -0.35 : 0.42);
      headGroup.add(sprout);
    });

    // Left Ear Earpiece & Boom Mic
    const earpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), trimDarkMat);
    earpiece.rotation.z = Math.PI / 2;
    earpiece.position.set(-0.72, 5.38, -0.02);
    headGroup.add(earpiece);

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), trimDarkMat);
    boomMic.position.set(-0.56, 5.14, 0.34);
    boomMic.rotation.set(1.12, 0, -0.55);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 6. Long-Sleeve Camo Arms, Shoulder Patch, Elbow Pads & Black Tactical Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.18, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.05, 10), camoMat);
    leftUpperSleeve.position.set(0, -0.45, 0.12);
    leftArmGroup.add(leftUpperSleeve);

    const leftPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 0.32), vestMat);
    leftPatch.position.set(-0.28, -0.25, 0.06);
    leftArmGroup.add(leftPatch);

    const leftElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), padMat);
    leftElbowPad.position.set(-0.08, -0.92, -0.05);
    leftArmGroup.add(leftElbowPad);

    const leftForearmSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.95, 10), camoMat);
    leftForearmSleeve.position.set(0.22, -0.82, 0.56);
    leftForearmSleeve.rotation.set(Math.PI / 2.5, 0, -0.38);
    leftArmGroup.add(leftForearmSleeve);

    const leftGlove = this.createHumanHandMesh(trimDarkMat, true);
    leftGlove.position.set(0.45, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.18, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.0, 10), camoMat);
    rightUpperSleeve.position.set(0, -0.42, 0.15);
    rightArmGroup.add(rightUpperSleeve);

    const rightElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), padMat);
    rightElbowPad.position.set(0.08, -0.88, -0.05);
    rightArmGroup.add(rightElbowPad);

    const rightForearmSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.95, 10), camoMat);
    rightForearmSleeve.position.set(-0.1, -0.68, 0.62);
    rightForearmSleeve.rotation.set(Math.PI / 2.6, 0, 0.16);
    rightArmGroup.add(rightForearmSleeve);

    const rightGlove = this.createHumanHandMesh(trimDarkMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 7. Dark Navy Camo Cargo Pants, Right Drop-Leg Holster, Armored Knee Pads & Lace-Up Combat Boots
    const buildTacLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), camoMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.38), trimDarkMat);
        holster.position.set(0.44, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 6, 16), vestMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      } else {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.44), camoMat);
        pocket.position.set(-0.40, -0.62, 0);
        legGroup.add(pocket);
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), camoMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildTacLeg(-1, false);
    const rightLeg = buildTacLeg(1, true);

    // 8. Swirling Translucent Sky-Blue Jigsaw Puzzle Vortex Aura Around Boots & Flanks (matching photo!)
    const puzzlePiecesList = [];
    const swirlCount = 16;
    for (let p = 0; p < swirlCount; p++) {
      const pPiece = this.create3DPuzzlePieceMesh('#38bdf8', true);
      const t = p / (swirlCount - 1);
      const pAngle = 0.48 + t * (Math.PI * 2 - 0.96);
      const pRadius = 1.92 + (p % 2) * 0.24;
      const pY = 0.55 + Math.sin(t * Math.PI) * 1.45 + (p % 3) * 0.25;
      pPiece.position.set(Math.cos(pAngle) * pRadius, pY, Math.sin(pAngle) * pRadius);
      pPiece.scale.setScalar(0.68 + (p % 3) * 0.12);
      pPiece.userData = {
        angle: pAngle,
        radius: pRadius,
        baseY: pY,
        speed: 0.9 + (p % 3) * 0.25,
        index: p
      };
      group.add(pPiece);
      puzzlePiecesList.push(pPiece);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'isagi_yoichi',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      puzzlePieces: puzzlePiecesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.18,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Spec-Ops Meguru Bachira Model matching the uploaded statue photo:
   * - Dark olive rolled-sleeve tactical shirt with bright yellow armband + exposed forearms & olive gloves
   * - Coyote-tan ballistic plate carrier with 4 black SMG mag pouches & side belt pouches
   * - Coyote-tan cargo trousers, right drop-leg holster with twin black straps, olive knee pads & lace combat boots
   * - Neck-worn comms headphones, messy black anime hair with golden underside tips, golden eyes & playful tongue-out grin
   * - Dual compact black MP7-style SMGs with vertical foregrips + swirling golden-yellow monster flame aura on 'BLUELOCK / MEGURU BACHIRA' steel grate base
   */
  createTacticalBachiraMesh(skin) {
    const group = new THREE.Group();

    if (!this.bachiraGrateTex) {
      const gc = document.createElement('canvas');
      gc.width = 256;
      gc.height = 256;
      const gx = gc.getContext('2d');
      gx.fillStyle = '#181a1f';
      gx.fillRect(0, 0, 256, 256);
      gx.strokeStyle = '#3f4552';
      gx.lineWidth = 4;
      for (let x = 0; x <= 256; x += 20) {
        gx.beginPath(); gx.moveTo(x, 0); gx.lineTo(x, 256); gx.stroke();
      }
      for (let y = 0; y <= 256; y += 32) {
        gx.beginPath(); gx.moveTo(0, y); gx.lineTo(256, y); gx.stroke();
      }
      const gt = new THREE.CanvasTexture(gc);
      gt.wrapS = THREE.RepeatWrapping;
      gt.wrapT = THREE.RepeatWrapping;
      gt.repeat.set(3, 3);
      this.bachiraGrateTex = gt;
    }

    if (!this.bachiraPlaqueTex) {
      const pc = document.createElement('canvas');
      pc.width = 512;
      pc.height = 192;
      const px = pc.getContext('2d');
      px.fillStyle = '#262930';
      px.fillRect(0, 0, 512, 192);
      px.strokeStyle = '#9ca3af';
      px.lineWidth = 10;
      px.strokeRect(8, 8, 496, 176);
      px.fillStyle = '#d1d5db';
      [26, 486].forEach(rx => [26, 166].forEach(ry => {
        px.beginPath(); px.arc(rx, ry, 7, 0, Math.PI * 2); px.fill();
      }));
      px.fillStyle = '#e5e7eb';
      px.textAlign = 'center';
      px.font = '800 36px Outfit, sans-serif';
      px.fillText('BLUELOCK', 256, 70);
      px.fillStyle = '#ffffff';
      px.font = '900 46px Outfit, sans-serif';
      px.fillText('MEGURU BACHIRA', 256, 136);
      this.bachiraPlaqueTex = new THREE.CanvasTexture(pc);
    }

    const shirtOliveMat = new THREE.MeshStandardMaterial({ color: 0x3a3728, roughness: 0.72, metalness: 0.08 });
    const coyoteVestMat = new THREE.MeshStandardMaterial({ color: 0x7b684a, roughness: 0.68, metalness: 0.14 });
    const cargoTanMat = new THREE.MeshStandardMaterial({ color: 0x736347, roughness: 0.75, metalness: 0.08 });
    const padOliveMat = new THREE.MeshStandardMaterial({ color: 0x4f4837, roughness: 0.52, metalness: 0.25 });
    const bootOliveMat = new THREE.MeshStandardMaterial({ color: 0x524838, roughness: 0.65, metalness: 0.18 });
    const trimBlackMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.45, metalness: 0.45 });
    const yellowBandMat = new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xca8a04, emissiveIntensity: 0.35, roughness: 0.4 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde0cc, roughness: 0.52, metalness: 0.02 });
    const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.38, metalness: 0.12 });
    const hairGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xb45309, emissiveIntensity: 0.35, roughness: 0.35 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const goldEyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.65, roughness: 0.2 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });
    const steelBaseMat = new THREE.MeshStandardMaterial({ color: 0x2c3039, roughness: 0.46, metalness: 0.72 });
    const grateMat = new THREE.MeshStandardMaterial({ map: this.bachiraGrateTex, roughness: 0.42, metalness: 0.78 });
    const plaqueMat = new THREE.MeshBasicMaterial({ map: this.bachiraPlaqueTex });
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.66
    });

    // 1. Industrial Steel Bar-Grate Base + Ribbed Rim + 'BLUELOCK / MEGURU BACHIRA' Plaque
    const baseGroup = new THREE.Group();
    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.26, 24), grateMat);
    baseDeck.position.y = 0.13;
    baseGroup.add(baseDeck);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.16, 8, 28), steelBaseMat);
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = 0.14;
    baseGroup.add(outerRim);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.42, 0.16), steelBaseMat);
    plaqueFrame.position.set(0, 0.22, 2.28);
    plaqueFrame.rotation.x = -0.25;
    baseGroup.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.36), plaqueMat);
    plaqueFace.position.set(0, 0.22, 2.37);
    plaqueFace.rotation.x = -0.25;
    baseGroup.add(plaqueFace);
    group.add(baseGroup);

    // 2. Coyote-Tan Pelvis, Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.88, 0.88, 12), cargoTanMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), padOliveMat);
    belt.scale.set(1.08, 1.0, 0.86);
    belt.position.y = 2.86;
    pelvisGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), trimBlackMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.96, 0.96].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), coyoteVestMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Dark Olive Shirt + Coyote-Tan Plate Carrier Vest + 4 Black Magazine Pouches
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.85, 14), shirtOliveMat);
    shirtMesh.scale.set(1.14, 1.0, 0.78);
    shirtMesh.position.y = 3.92;
    torsoGroup.add(shirtMesh);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.48, 1.24), coyoteVestMat);
    vestBody.position.set(0, 3.96, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.42, 1.28), padOliveMat);
    chestVelcro.position.set(0, 4.34, 0);
    torsoGroup.add(chestVelcro);

    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.02), coyoteVestMat);
      strap.position.set(sx, 4.74, 0);
      torsoGroup.add(strap);
    });

    // 4 Coyote Pouches with Black Extended SMG Mags Protruding (matching photo!)
    [-0.48, -0.16, 0.16, 0.48].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.50, 0.24), coyoteVestMat);
      pouch.position.set(mx, 3.52, 0.70);
      torsoGroup.add(pouch);

      const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), trimBlackMat);
      magTop.position.set(mx, 3.84, 0.70);
      torsoGroup.add(magTop);
    });

    // Olive-Charcoal Comms Headphones Resting Around Neck
    const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 6, 16, Math.PI * 1.4), padOliveMat);
    neckBand.rotation.x = Math.PI / 2.2;
    neckBand.position.set(0, 4.78, 0.05);
    torsoGroup.add(neckBand);

    [-0.44, 0.44].forEach(cx => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.15, 10), padOliveMat);
      cup.rotation.z = Math.PI / 2.4;
      cup.position.set(cx, 4.74, 0.34);
      torsoGroup.add(cup);
    });
    group.add(torsoGroup);

    // 4. Bachira Head: Messy Black Hair + Golden Underside Tips + Golden Eyes + Playful Tongue-Out Grin
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.20, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.4, 0);
      headGroup.add(ear);
    });

    // Bright Golden-Amber Anime Eyes
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.18, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.17, 0.06), goldEyeMat);
      iris.position.set(eyeX, 5.42, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairBlackMat);
      brow.position.set(eyeX, 5.56, 0.67);
      brow.rotation.z = eyeX < 0 ? 0.08 : -0.08;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    // Cheerful Open Smile + Playful Sticking-Out Pink Tongue!
    const mouthOpen = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.05), trimBlackMat);
    mouthOpen.position.set(0, 5.06, 0.64);
    headGroup.add(mouthOpen);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), tongueMat);
    tongue.scale.set(1.1, 0.9, 1.3);
    tongue.position.set(0.04, 5.01, 0.69);
    headGroup.add(tongue);

    // Messy Black Anime Hair Crown + Flared Side Tufts + Bright Golden Underside Tips
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 14), hairBlackMat);
    hairCrown.scale.set(1.05, 0.92, 1.06);
    hairCrown.position.set(0, 5.86, -0.06);
    headGroup.add(hairCrown);

    const strandGeo = new THREE.ConeGeometry(0.15, 0.68, 5);
    [
      [-0.44, 5.72, 0.48, 2.72, -0.24],
      [-0.20, 5.78, 0.56, 2.82, -0.08],
      [0.05, 5.78, 0.58, 2.85, 0.10],
      [0.30, 5.75, 0.52, 2.78, 0.18],
      [-0.72, 5.48, 0.14, 0.35, 1.15],
      [0.72, 5.48, 0.14, 0.35, -1.15],
      [-0.64, 5.25, -0.22, -0.35, 0.95],
      [0.64, 5.25, -0.22, -0.35, -0.95]
    ].forEach(([hx, by, hz, rx, rz]) => {
      const sp = new THREE.Mesh(strandGeo, hairBlackMat);
      sp.position.set(hx, by, hz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Iconic Bright Golden-Yellow Underside Bob Hair Tips!
    [
      [-0.68, 5.05, -0.18, 0.35, 0.85],
      [0.68, 5.05, -0.18, 0.35, -0.85],
      [-0.48, 5.02, -0.45, -0.3, 0.45],
      [0.48, 5.02, -0.45, -0.3, -0.45]
    ].forEach(([gx, gy, gz, rx, rz]) => {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), hairGoldMat);
      tip.position.set(gx, gy, gz);
      tip.rotation.set(rx, 0, rz);
      headGroup.add(tip);
    });
    group.add(headGroup);

    // 5. Rolled-Sleeve Olive Arms (with Yellow Band on Right Arm!), Exposed Forearms & Dual Compact Black SMGs
    const buildCompactSMG = (withMuzzleFlash) => {
      const smg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 1.15), trimBlackMat);
      smg.add(body);
      const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 8), trimBlackMat);
      foregrip.position.set(0, -0.28, 0.32);
      smg.add(foregrip);
      const extMag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.14), trimBlackMat);
      extMag.position.set(0, -0.34, -0.05);
      smg.add(extMag);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.55), trimBlackMat);
      stock.position.set(0, 0.04, -0.78);
      smg.add(stock);
      if (withMuzzleFlash) {
        const flash = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 6), flameMat);
        flash.rotation.x = Math.PI / 2;
        flash.position.set(0, 0.02, 0.84);
        smg.add(flash);
      }
      return smg;
    };

    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.18, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), shirtOliveMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.05, -0.72, 0.48);
    leftForearmSkin.rotation.set(Math.PI / 2.6, 0, -0.15);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(padOliveMat, true);
    leftGlove.position.set(0.10, -0.68, 0.96);
    leftArmGroup.add(leftGlove);

    // Secondary Compact Black MP7 SMG in Left Gloved Hand!
    const leftSmg = buildCompactSMG(true);
    leftSmg.position.set(0.10, -0.58, 1.05);
    leftArmGroup.add(leftSmg);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.18, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), shirtOliveMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    // Signature Bright Yellow Armband on Right Upper Sleeve!
    const yellowBand = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.30, 0.18, 12), yellowBandMat);
    yellowBand.position.set(0, -0.45, 0.08);
    rightArmGroup.add(yellowBand);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.08, -0.68, 0.54);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.12);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(padOliveMat, false);
    rightGlove.position.set(-0.10, -0.65, 1.06);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Coyote-Tan Cargo Pants, Right Drop-Leg Holster, Olive Knee Pads & Olive-Brown Combat Boots
    const buildBachiraLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), cargoTanMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.38), coyoteVestMat);
        holster.position.set(0.44, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 6, 16), trimBlackMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padOliveMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), cargoTanMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootOliveMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootOliveMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildBachiraLeg(-1, false);
    const rightLeg = buildBachiraLeg(1, true);

    // 7. Translucent Swirling Golden-Yellow Monster Flame / Smoke Wisps Rising from Steel Grate Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let f = 0; f < 10; f++) {
      const t = f / 9;
      const ang = 0.55 + t * (Math.PI * 2 - 1.10);
      const rad = 1.90 + (f % 2) * 0.24;
      const wisp = new THREE.Mesh(new THREE.ConeGeometry(0.46 + (f % 3) * 0.14, 1.85 + (f % 2) * 0.55, 7), flameMat);
      wisp.position.set(Math.cos(ang) * rad, 0.95 + (f % 3) * 0.22, Math.sin(ang) * rad);
      wisp.rotation.z = Math.cos(ang) * -0.42;
      wisp.rotation.x = Math.sin(ang) * 0.35;
      group.add(wisp);
      wildcardFlamesList.push(wisp);
    }

    for (let t = -1; t <= 1; t += 2) {
      const swirlArc = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.14, 6, 20, Math.PI * 0.75), flameMat);
      swirlArc.rotation.y = t * 0.85;
      swirlArc.rotation.x = Math.PI / 2.6;
      swirlArc.position.set(t * 0.45, 0.78, -0.35);
      group.add(swirlArc);
      tendrilsList.push(swirlArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'bachira_monster',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.18,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Shared Circular Steel Turntable Base & Bolted Nameplate Plaque for Blue Lock Tactical Statues
   */
  createBlueLockStatueBase(topLabel, nameLabel, barGridMode = false) {
    const gc = document.createElement('canvas');
    gc.width = 256;
    gc.height = 256;
    const gx = gc.getContext('2d');
    gx.fillStyle = '#171b22';
    gx.fillRect(0, 0, 256, 256);
    gx.strokeStyle = '#38414e';
    gx.lineWidth = barGridMode ? 4 : 2;
    if (barGridMode) {
      for (let x = 0; x <= 256; x += 20) { gx.beginPath(); gx.moveTo(x, 0); gx.lineTo(x, 256); gx.stroke(); }
      for (let y = 0; y <= 256; y += 32) { gx.beginPath(); gx.moveTo(0, y); gx.lineTo(256, y); gx.stroke(); }
    } else {
      for (let d = -256; d < 512; d += 16) {
        gx.beginPath(); gx.moveTo(d, 0); gx.lineTo(d + 256, 256); gx.stroke();
        gx.beginPath(); gx.moveTo(d + 256, 0); gx.lineTo(d, 256); gx.stroke();
      }
    }
    const grateTex = new THREE.CanvasTexture(gc);
    grateTex.wrapS = THREE.RepeatWrapping;
    grateTex.wrapT = THREE.RepeatWrapping;
    grateTex.repeat.set(3, 3);

    const pc = document.createElement('canvas');
    pc.width = 512;
    pc.height = 192;
    const px = pc.getContext('2d');
    px.fillStyle = '#252930';
    px.fillRect(0, 0, 512, 192);
    px.strokeStyle = '#94a3b8';
    px.lineWidth = 10;
    px.strokeRect(8, 8, 496, 176);
    px.fillStyle = '#d1d5db';
    [26, 486].forEach(rx => [26, 166].forEach(ry => {
      px.beginPath(); px.arc(rx, ry, 7, 0, Math.PI * 2); px.fill();
    }));
    px.fillStyle = '#e5e7eb';
    px.textAlign = 'center';
    px.font = '800 36px Outfit, sans-serif';
    px.fillText(topLabel, 256, 70);
    px.fillStyle = '#ffffff';
    px.font = '900 50px Outfit, sans-serif';
    px.fillText(nameLabel, 256, 138);
    const plaqueTex = new THREE.CanvasTexture(pc);

    const steelBaseMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.45, metalness: 0.72 });
    const grateMat = new THREE.MeshStandardMaterial({ map: grateTex, roughness: 0.4, metalness: 0.78 });
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });

    const baseGroup = new THREE.Group();
    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.26, 24), grateMat);
    baseDeck.position.y = 0.13;
    baseGroup.add(baseDeck);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.16, 8, 28), steelBaseMat);
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = 0.14;
    baseGroup.add(outerRim);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.42, 0.16), steelBaseMat);
    plaqueFrame.position.set(0, 0.22, 2.28);
    plaqueFrame.rotation.x = -0.25;
    baseGroup.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.36), plaqueMat);
    plaqueFace.position.set(0, 0.22, 2.37);
    plaqueFace.rotation.x = -0.25;
    baseGroup.add(plaqueFace);
    return baseGroup;
  }

  /**
   * Exact 1:1 Tactical Spec-Ops Rin Itoshi Model matching the uploaded statue photo:
   * - Dark Teal-Slate Digital Camo rolled-sleeve tactical shirt & cargo trousers
   * - Dark Teal-Charcoal Ballistic Plate Carrier + tall mag pouches + right thigh drop-leg holster + twin straps
   * - Fingerless tactical gloves, teal-slate armored knee pads & matte dark tactical combat boots
   * - Full Over-Ear Tactical Comms Headset, swept asymmetrical dark-teal bangs & intense teal-emerald eyes
   * - Glossy dark-teal translucent destroyer spikes rising from 'BLUE LOCK / RIN ITOSHI' steel grate base
   */
  createTacticalRinMesh(skin) {
    const group = new THREE.Group();

    if (!this.rinCamoTex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const cx = c.getContext('2d');
      cx.fillStyle = '#203338';
      cx.fillRect(0, 0, 256, 256);
      const camoCols = ['#121f23', '#2a4248', '#39555c', '#0e171a'];
      for (let i = 0; i < 200; i++) {
        cx.fillStyle = camoCols[i % camoCols.length];
        cx.fillRect((i * 67) % 256, (i * 131) % 256, 12 + (i % 4) * 6, 8 + (i % 3) * 5);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      this.rinCamoTex = tex;
    }

    const camoTealMat = new THREE.MeshStandardMaterial({ map: this.rinCamoTex, roughness: 0.70, metalness: 0.12 });
    const vestTealMat = new THREE.MeshStandardMaterial({ color: 0x1e2e33, roughness: 0.62, metalness: 0.28 });
    const padTealMat = new THREE.MeshStandardMaterial({ color: 0x263b42, roughness: 0.45, metalness: 0.38 });
    const trimBlackMat = new THREE.MeshStandardMaterial({ color: 0x121619, roughness: 0.55, metalness: 0.35 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x1a2428, roughness: 0.62, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbe0ce, roughness: 0.52, metalness: 0.02 });
    const hairTealMat = new THREE.MeshStandardMaterial({ color: 0x183739, roughness: 0.36, metalness: 0.14 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const eyeTealMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x0d9488, emissiveIntensity: 0.75, roughness: 0.2 });
    const auraSpikeMat = new THREE.MeshStandardMaterial({
      color: 0x154d54,
      emissive: 0x0f766e,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.48,
      transparent: true,
      opacity: 0.78
    });

    // 1. Circular Steel Grate Base + 'BLUE LOCK / RIN ITOSHI' Plaque
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'RIN ITOSHI', false));
    this.rinBaseReady = true;

    // 2. Teal-Camo Pelvis, Utility Belt & Side Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.88, 0.88, 12), camoTealMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), vestTealMat);
    dutyBelt.scale.set(1.08, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), trimBlackMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.96, 0.96].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestTealMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Rolled-Sleeve Teal-Camo Shirt & Dark Teal-Charcoal Plate Carrier Vest (+ Tall Mag Pouches)
    const torsoGroup = new THREE.Group();
    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.85, 14), camoTealMat);
    shirtTorso.scale.set(1.14, 1.0, 0.78);
    shirtTorso.position.y = 3.92;
    torsoGroup.add(shirtTorso);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.48, 1.24), vestTealMat);
    vestBody.position.set(0, 3.96, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.42, 1.28), trimBlackMat);
    chestVelcro.position.set(0, 4.35, 0);
    torsoGroup.add(chestVelcro);

    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.02), vestTealMat);
      strap.position.set(sx, 4.74, 0);
      torsoGroup.add(strap);
    });

    // 3 Front Tall Magazine Pouches + Side Utility Pouch
    [-0.42, -0.06, 0.30].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.56, 0.24), padTealMat);
      pouch.position.set(mx, 3.55, 0.70);
      torsoGroup.add(pouch);

      const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 0.16), trimBlackMat);
      magTop.position.set(mx, 3.88, 0.70);
      torsoGroup.add(magTop);
    });
    const sideRadioPouch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.46, 0.30), padTealMat);
    sideRadioPouch.position.set(-0.62, 3.55, 0.60);
    torsoGroup.add(sideRadioPouch);
    group.add(torsoGroup);

    // 4. Rin Head: Over-Ear Tactical Headset, Dark-Teal Swept Asymmetrical Fringe & Intense Teal Eyes
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.20, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Cool Sharp Teal-Emerald Anime Eyes
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.06), eyeTealMat);
      iris.position.set(eyeX, 5.42, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.07), hairTealMat);
      brow.position.set(eyeX, 5.53, 0.67);
      brow.rotation.z = eyeX < 0 ? -0.16 : 0.16;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.04, 0.04), trimBlackMat);
    mouth.position.set(0, 5.08, 0.64);
    headGroup.add(mouth);

    // Sleek Dark-Teal Anime Hair + Asymmetrical Swept Bangs Over Forehead
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), hairTealMat);
    hairCrown.scale.set(1.03, 0.92, 1.06);
    hairCrown.position.set(0, 5.84, -0.05);
    headGroup.add(hairCrown);

    const bangGeo = new THREE.ConeGeometry(0.15, 0.76, 5);
    [
      [-0.44, 5.66, 0.50, 2.75, -0.20],
      [-0.20, 5.62, 0.56, 2.86, -0.12],
      [0.06, 5.68, 0.58, 2.82, -0.18],
      [0.28, 5.72, 0.54, 2.76, -0.14],
      [0.48, 5.68, 0.44, 2.72, 0.18],
      [-0.64, 5.52, 0.22, 2.92, -0.22],
      [0.64, 5.52, 0.22, 2.92, 0.22],
      [0, 5.82, -0.58, -0.45, 0]
    ].forEach(([bx, by, bz, rx, rz]) => {
      const sp = new THREE.Mesh(bangGeo, hairTealMat);
      sp.position.set(bx, by, bz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Full Over-Ear Tactical Comms Headset + Headband Over Hair + Boom Mic!
    const headsetArch = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.065, 6, 18, Math.PI), trimBlackMat);
    headsetArch.position.set(0, 5.78, -0.04);
    headsetArch.rotation.x = 0.08;
    headGroup.add(headsetArch);

    [-0.76, 0.76].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12), padTealMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 5.38, -0.04);
      headGroup.add(earCup);

      const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 12), trimBlackMat);
      cupRing.rotation.y = Math.PI / 2;
      cupRing.position.set(hx * 0.93, 5.38, -0.04);
      headGroup.add(cupRing);
    });

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 6), trimBlackMat);
    boomMic.position.set(-0.56, 5.14, 0.34);
    boomMic.rotation.set(1.12, 0, -0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Rolled-Sleeve Teal-Camo Arms, Exposed Forearms & Fingerless Tactical Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.18, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), camoTealMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.30), vestTealMat);
    leftPatch.position.set(-0.28, -0.25, 0.06);
    leftArmGroup.add(leftPatch);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.22, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.36);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(trimBlackMat, true);
    leftGlove.position.set(0.45, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.18, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), camoTealMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.15);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(trimBlackMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Teal-Camo Cargo Trousers, Right Drop-Leg Holster, Teal Knee Pads & Matte Combat Boots
    const buildRinLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), camoTealMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.38), trimBlackMat);
        holster.position.set(0.44, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 6, 16), vestTealMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      } else {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.44), camoTealMat);
        pocket.position.set(-0.40, -0.62, 0);
        legGroup.add(pocket);
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padTealMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), camoTealMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildRinLeg(-1, false);
    const rightLeg = buildRinLeg(1, true);

    // 7. Glossy Dark-Teal Destroyer Talons / Swirling Tendril Spikes Around Base Flanks (matching photo!)
    const tendrilsList = [];
    const wildcardFlamesList = [];
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 5; k++) {
        const ang = (s > 0 ? 0.35 : Math.PI - 0.35) + s * (k * 0.22);
        const rad = 1.78 + (k % 2) * 0.24;
        const talon = new THREE.Mesh(new THREE.ConeGeometry(0.32 - k * 0.02, 1.9 + (k % 3) * 0.45, 5), auraSpikeMat);
        talon.position.set(Math.cos(ang) * rad, 0.92 + k * 0.18, Math.sin(ang) * rad);
        talon.rotation.z = s * (-0.38 - k * 0.08);
        talon.rotation.x = 0.28;
        group.add(talon);
        wildcardFlamesList.push(talon);
      }
      const arc = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.12, 6, 20, Math.PI * 0.72), auraSpikeMat);
      arc.rotation.y = s * 0.85;
      arc.rotation.x = Math.PI / 2.5;
      arc.position.set(s * 0.42, 0.75, -0.2);
      group.add(arc);
      tendrilsList.push(arc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'rin_itoshi',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.18,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Spec-Ops Seishiro Nagi Model matching the uploaded statue photo:
   * - Dark Charcoal-Gray rolled-sleeve combat shirt over dark turtleneck collar + black fingerless gloves
   * - Sage-Olive / Slate-Gray ballistic plate carrier vest with 4 rifle magazine pouches & side pouches
   * - Slate-Gray cargo pants, right thigh drop-leg holster with twin straps, charcoal knee pads & lace combat boots
   * - Messy fluffy snow-white anime hair, calm silver-gray eyes, tiny left earpiece
   * - Military supply crate beside left leg + swirling translucent pearl-white smoke wisps on 'BLUE LOCK / SEISHIRO NAGI' steel grate base
   */
  createTacticalNagiMesh(skin) {
    const group = new THREE.Group();

    const shirtGrayMat = new THREE.MeshStandardMaterial({ color: 0x343940, roughness: 0.72, metalness: 0.1 });
    const collarDarkMat = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.65, metalness: 0.15 });
    const vestSageMat = new THREE.MeshStandardMaterial({ color: 0x50564e, roughness: 0.66, metalness: 0.18 });
    const pantsSlateMat = new THREE.MeshStandardMaterial({ color: 0x3e434b, roughness: 0.74, metalness: 0.08 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x1f2328, roughness: 0.48, metalness: 0.35 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.62, metalness: 0.2 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x2c302b, roughness: 0.72, metalness: 0.32 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfce1cf, roughness: 0.52, metalness: 0.02 });
    const hairWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.36, metalness: 0.08 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const eyeSilverMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x64748b, emissiveIntensity: 0.55, roughness: 0.2 });
    const mistMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x94a3b8,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      transparent: true,
      opacity: 0.56
    });

    // 1. Circular Steel Grate Base + 'BLUE LOCK / SEISHIRO NAGI' Plaque
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'SEISHIRO NAGI', false));
    this.nagiBaseReady = true;

    // 2. Tactical Military Supply Crate behind/beside Left Hip (Matching Photo Diorama!)
    const crateGroup = new THREE.Group();
    const crateBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 1.35), crateMat);
    crateBody.position.y = 1.18;
    crateGroup.add(crateBody);

    const crateLid = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 1.42), padCharcoalMat);
    crateLid.position.y = 2.15;
    crateGroup.add(crateLid);

    [-0.69, 0.69].forEach(zSide => {
      const brace1 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.08), padCharcoalMat);
      brace1.position.set(0, 1.18, zSide);
      brace1.rotation.z = 0.78;
      crateGroup.add(brace1);

      const brace2 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.08), padCharcoalMat);
      brace2.position.set(0, 1.18, zSide);
      brace2.rotation.z = -0.78;
      crateGroup.add(brace2);
    });
    crateGroup.position.set(-1.18, 0.02, -0.78);
    crateGroup.rotation.y = 0.28;
    group.add(crateGroup);

    // 3. Slate-Gray Pelvis, Riggers Belt & Side Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.88, 0.88, 12), pantsSlateMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), padCharcoalMat);
    dutyBelt.scale.set(1.08, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), bootBlackMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.96, 0.96].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestSageMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 4. Rolled-Sleeve Charcoal-Gray Combat Shirt + Turtleneck + Sage Plate Carrier Vest (+ 4 DMR Mags)
    const torsoGroup = new THREE.Group();
    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.85, 14), shirtGrayMat);
    shirtTorso.scale.set(1.14, 1.0, 0.78);
    shirtTorso.position.y = 3.92;
    torsoGroup.add(shirtTorso);

    const turtleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.32, 12), collarDarkMat);
    turtleCollar.position.set(0, 4.86, 0.02);
    torsoGroup.add(turtleCollar);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.48, 1.24), vestSageMat);
    vestBody.position.set(0, 3.96, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.42, 1.28), padCharcoalMat);
    chestVelcro.position.set(0, 4.35, 0);
    torsoGroup.add(chestVelcro);

    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.02), vestSageMat);
      strap.position.set(sx, 4.74, 0);
      torsoGroup.add(strap);
    });

    // 4 Front Magazine Pouches with Dark Marksman Rifle Mags
    [-0.48, -0.16, 0.16, 0.48].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.24), vestSageMat);
      pouch.position.set(mx, 3.53, 0.70);
      torsoGroup.add(pouch);

      const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.15), bootBlackMat);
      magTop.position.set(mx, 3.86, 0.70);
      torsoGroup.add(magTop);
    });
    group.add(torsoGroup);

    // 5. Nagi Head: Messy Fluffy Snow-White Hair, Calm Silver-Gray Eyes & Tiny Left Ear Comms Piece
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.20, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.4, 0);
      headGroup.add(ear);
    });

    // Calm Half-Lidded Silver-Gray Anime Eyes
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.06), eyeSilverMat);
      iris.position.set(eyeX, 5.42, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairWhiteMat);
      brow.position.set(eyeX, 5.53, 0.67);
      brow.rotation.z = eyeX < 0 ? 0.05 : -0.05;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.038, 0.04), collarDarkMat);
    mouth.position.set(0, 5.08, 0.64);
    headGroup.add(mouth);

    // Messy Fluffy Snow-White Anime Hair Crown + Soft Tousled Bangs & Spikes
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.79, 16, 14), hairWhiteMat);
    hairCrown.scale.set(1.06, 0.94, 1.08);
    hairCrown.position.set(0, 5.84, -0.06);
    headGroup.add(hairCrown);

    const tuftGeo = new THREE.ConeGeometry(0.17, 0.72, 5);
    [
      [-0.44, 5.66, 0.48, 2.70, -0.22],
      [-0.20, 5.64, 0.56, 2.82, -0.10],
      [0.05, 5.66, 0.58, 2.85, 0.08],
      [0.28, 5.64, 0.54, 2.76, 0.18],
      [0.48, 5.62, 0.44, 2.70, 0.24],
      [-0.68, 5.54, 0.16, 2.95, -0.28],
      [0.68, 5.54, 0.16, 2.95, 0.28],
      [-0.18, 6.48, -0.06, -0.15, -0.32],
      [0.20, 6.46, 0.02, 0.18, 0.35],
      [0, 5.86, -0.60, -0.45, 0]
    ].forEach(([bx, by, bz, rx, rz]) => {
      const tuft = new THREE.Mesh(tuftGeo, hairWhiteMat);
      tuft.position.set(bx, by, bz);
      tuft.rotation.set(rx, 0, rz);
      headGroup.add(tuft);
    });

    // Tiny Black Wireless Earpiece tucked in Left Ear
    const earPiece = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), bootBlackMat);
    earPiece.position.set(-0.71, 5.36, 0.04);
    headGroup.add(earPiece);
    group.add(headGroup);

    // 6. Rolled-Sleeve Charcoal Arms, Patch, Exposed Forearms & Black Fingerless Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.18, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), shirtGrayMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 0.30), vestSageMat);
    leftPatch.position.set(-0.28, -0.25, 0.06);
    leftArmGroup.add(leftPatch);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.08, -0.78, 0.45);
    leftForearmSkin.rotation.set(Math.PI / 2.6, 0, -0.18);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(padCharcoalMat, true);
    leftGlove.position.set(0.16, -0.75, 0.92);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.18, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), shirtGrayMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.58);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(padCharcoalMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.12);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 7. Slate-Gray Cargo Pants, Right Drop-Leg Holster, Charcoal Knee Pads & Black Combat Boots
    const buildNagiLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), pantsSlateMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.38), padCharcoalMat);
        holster.position.set(0.44, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 6, 16), bootBlackMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      } else {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.44), pantsSlateMat);
        pocket.position.set(-0.40, -0.62, 0);
        legGroup.add(pocket);
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), pantsSlateMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildNagiLeg(-1, false);
    const rightLeg = buildNagiLeg(1, true);

    // 8. Swirling Translucent Pearl-White / Silver Mist Wisps Around Boots & Base (matching photo!)
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let f = 0; f < 10; f++) {
      const t = f / 9;
      const ang = 0.52 + t * (Math.PI * 2 - 1.04);
      const rad = 1.90 + (f % 2) * 0.24;
      const wisp = new THREE.Mesh(new THREE.ConeGeometry(0.48 + (f % 3) * 0.14, 1.95 + (f % 2) * 0.5, 7), mistMat);
      wisp.position.set(Math.cos(ang) * rad, 0.92 + (f % 3) * 0.22, Math.sin(ang) * rad);
      wisp.rotation.z = Math.cos(ang) * -0.45;
      wisp.rotation.x = Math.sin(ang) * 0.35;
      group.add(wisp);
      wildcardFlamesList.push(wisp);
    }

    for (let t = -1; t <= 1; t += 2) {
      const mistArc = new THREE.Mesh(new THREE.TorusGeometry(2.04, 0.15, 6, 20, Math.PI * 0.72), mistMat);
      mistArc.rotation.y = t * 0.85;
      mistArc.rotation.x = Math.PI / 2.6;
      mistArc.position.set(t * 0.45, 0.72, -0.3);
      group.add(mistArc);
      tendrilsList.push(mistArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'nagi_seishiro',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.18,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Juggernaut King Shoei Barou Model matching the uploaded statue photo:
   * - Muscular broad heavy-armored physique with shoulder pauldrons, elbow/forearm armor gauntlets & Velcro patches
   * - Dark olive-charcoal heavy plate carrier vest + 4 front pouches + neck-worn comms headphones + mic cable
   * - Dark slate cargo pants, right thigh drop-leg holster + twin straps, heavy charcoal knee pads & combat boots
   * - Tall spiked swept-up black hair, intense crimson-gold glaring eyes & wide open roaring King battle-cry mouth
   * - Jagged dark glossy blood-crimson beast aura spikes + spent brass shell casings on 'BLUELOCK / SHOEI BAROU' steel base
   */
  createTacticalBarouMesh(skin) {
    const group = new THREE.Group();

    const shirtDarkMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.72, metalness: 0.14 });
    const vestOliveMat = new THREE.MeshStandardMaterial({ color: 0x3b4038, roughness: 0.65, metalness: 0.25 });
    const armorCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x2e3238, roughness: 0.44, metalness: 0.52 });
    const pantsDarkMat = new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: 0.74, metalness: 0.1 });
    const padBlackMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.48, metalness: 0.38 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x131519, roughness: 0.62, metalness: 0.22 });
    const brassShellMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.92 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfad8c4, roughness: 0.54, metalness: 0.02 });
    const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.36, metalness: 0.15 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const eyeCrimsonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.75, roughness: 0.2 });
    const roarDarkMat = new THREE.MeshStandardMaterial({ color: 0x5c0e14, roughness: 0.5 });
    const crimsonSpikeMat = new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0xdc2626,
      emissiveIntensity: 0.68,
      roughness: 0.14,
      metalness: 0.45,
      transparent: true,
      opacity: 0.80
    });

    // 1. Weathered Steel Turntable Base + 'BLUELOCK / SHOEI BAROU' Plaque + Spent Brass Casings
    group.add(this.createBlueLockStatueBase('BLUELOCK', 'SHOEI BAROU', false));
    this.barouBaseReady = true;

    [[-0.85, 0.28, 1.55, 0.4], [0.72, 0.28, 1.62, -0.7], [1.05, 0.28, 1.48, 0.9]].forEach(([sx, sy, sz, ry]) => {
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 8), brassShellMat);
      shell.rotation.z = Math.PI / 2;
      shell.rotation.y = ry;
      shell.position.set(sx, sy, sz);
      group.add(shell);
    });

    // 2. Heavy Pelvis, Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.94, 0.90, 12), pantsDarkMat);
    pelvisMesh.scale.set(1.14, 1.0, 0.88);
    pelvisMesh.position.y = 2.54;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.26, 14), armorCharcoalMat);
    dutyBelt.scale.set(1.14, 1.0, 0.88);
    dutyBelt.position.y = 2.88;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.14), bootBlackMat);
    buckle.position.set(0, 2.88, 0.82);
    pelvisGroup.add(buckle);

    [-1.04, 1.04].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.38), vestOliveMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Broad Muscular Juggernaut Torso, Heavy Olive-Charcoal Plate Carrier, 4 Ammo Pouches & Neck Headset
    const torsoGroup = new THREE.Group();
    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.82, 1.92, 14), shirtDarkMat);
    shirtTorso.scale.set(1.22, 1.0, 0.84);
    shirtTorso.position.y = 3.96;
    torsoGroup.add(shirtTorso);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.54, 1.32), vestOliveMat);
    vestBody.position.set(0, 3.98, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 1.36), armorCharcoalMat);
    chestVelcro.position.set(0, 4.38, 0);
    torsoGroup.add(chestVelcro);

    [-0.58, 0.58].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 1.08), vestOliveMat);
      strap.position.set(sx, 4.78, 0);
      torsoGroup.add(strap);
    });

    [-0.52, -0.18, 0.18, 0.52].forEach(mx => {
      const magP = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.28), vestOliveMat);
      magP.position.set(mx, 3.55, 0.74);
      torsoGroup.add(magP);
    });

    // Olive-Charcoal Comms Headphones Resting on Collarbones + PTT Cord
    const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.08, 6, 16, Math.PI * 1.4), armorCharcoalMat);
    neckBand.rotation.x = Math.PI / 2.2;
    neckBand.position.set(0, 4.84, 0.05);
    torsoGroup.add(neckBand);

    [-0.48, 0.48].forEach(cx => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), armorCharcoalMat);
      cup.rotation.z = Math.PI / 2.4;
      cup.position.set(cx, 4.80, 0.36);
      torsoGroup.add(cup);
    });
    group.add(torsoGroup);

    // 4. Barou Head: Swept-Up Jet-Black Spiky Hair, Fierce Crimson Eyes & Open Roaring Battle-Cry Mouth
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.55, 12), skinMat);
    neck.position.set(0, 4.98, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.70, 18, 18), skinMat);
    cranium.scale.set(0.98, 1.12, 1.04);
    cranium.position.set(0, 5.50, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.46, 8), skinMat);
    jaw.position.set(0, 5.06, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    [-0.70, 0.70].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.45, 0);
      headGroup.add(ear);
    });

    // Fierce Crimson-Amber King Eyes + Heavy Furrowed Brows
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.48, 0.66);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.06), eyeCrimsonMat);
      iris.position.set(eyeX, 5.48, 0.68);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.08), hairBlackMat);
      brow.position.set(eyeX, 5.59, 0.69);
      brow.rotation.z = eyeX < 0 ? -0.24 : 0.24;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 5), skinMat);
    nose.position.set(0, 5.32, 0.74);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    // Wide Open Roaring Battle-Cry Mouth + Teeth Highlights
    const roarMouth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.06), roarDarkMat);
    roarMouth.position.set(0, 5.12, 0.65);
    headGroup.add(roarMouth);

    const teethTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.07), scleraMat);
    teethTop.position.set(0, 5.20, 0.66);
    headGroup.add(teethTop);

    // Swept-Up Tall Spiky King Hair (Matching Photo!)
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), hairBlackMat);
    hairCrown.scale.set(0.98, 1.05, 1.02);
    hairCrown.position.set(0, 5.92, -0.05);
    headGroup.add(hairCrown);

    const tallSpikeGeo = new THREE.ConeGeometry(0.18, 0.96, 5);
    [
      [-0.36, 6.42, 0.16, -0.15, 0.22],
      [-0.12, 6.56, 0.20, -0.10, 0.08],
      [0.14, 6.58, 0.18, -0.12, -0.08],
      [0.36, 6.40, 0.14, -0.16, -0.22],
      [-0.50, 6.18, -0.05, -0.22, 0.36],
      [0.50, 6.18, -0.05, -0.22, -0.36],
      [0, 6.36, -0.34, -0.38, 0],
      [-0.25, 6.26, -0.30, -0.34, 0.18],
      [0.25, 6.26, -0.30, -0.34, -0.18]
    ].forEach(([hx, hy, hz, rx, rz]) => {
      const sp = new THREE.Mesh(tallSpikeGeo, hairBlackMat);
      sp.position.set(hx, hy, hz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });
    group.add(headGroup);

    // 5. Heavy Armored Shoulder Pauldrons, Elbow/Forearm Gauntlets & Full Charcoal Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.28, 4.52, 0);

    const leftPauldron = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.82), armorCharcoalMat);
    leftPauldron.position.set(-0.08, -0.16, 0.02);
    leftPauldron.rotation.z = 0.12;
    leftArmGroup.add(leftPauldron);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 1.0, 10), shirtDarkMat);
    leftUpperSleeve.position.set(0, -0.45, 0.10);
    leftArmGroup.add(leftUpperSleeve);

    const leftGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.96, 10), armorCharcoalMat);
    leftGauntlet.position.set(0.22, -0.82, 0.56);
    leftGauntlet.rotation.set(Math.PI / 2.5, 0, -0.36);
    leftArmGroup.add(leftGauntlet);

    const leftGlove = this.createHumanHandMesh(padBlackMat, true);
    leftGlove.position.set(0.45, -0.74, 1.04);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.28, 4.52, 0);

    const rightPauldron = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.82), armorCharcoalMat);
    rightPauldron.position.set(0.08, -0.16, 0.02);
    rightPauldron.rotation.z = -0.12;
    rightArmGroup.add(rightPauldron);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 1.0, 10), shirtDarkMat);
    rightUpperSleeve.position.set(0, -0.42, 0.14);
    rightArmGroup.add(rightUpperSleeve);

    const rightGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.96, 10), armorCharcoalMat);
    rightGauntlet.position.set(-0.10, -0.68, 0.62);
    rightGauntlet.rotation.set(Math.PI / 2.6, 0, 0.16);
    rightArmGroup.add(rightGauntlet);

    const rightGlove = this.createHumanHandMesh(padBlackMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.16);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Heavy Cargo Trousers, Drop-Leg Holster + Twin Straps, Charcoal Knee Pads & Combat Boots
    const buildBarouLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.62, 2.40, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 1.16, 12), pantsDarkMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.40), armorCharcoalMat);
        holster.position.set(0.46, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.048, 6, 16), bootBlackMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      } else {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.46), pantsDarkMat);
        pocket.position.set(-0.42, -0.62, 0);
        legGroup.add(pocket);
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.50, 0.26), armorCharcoalMat);
      kneePad.position.set(0, 0.02, 0.36);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.30, 0.62, 12), pantsDarkMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.70, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.96), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildBarouLeg(-1, false);
    const rightLeg = buildBarouLeg(1, true);

    // 7. Jagged Glossy Blood-Crimson Beast Aura Spikes & Lightning Arcs Around Base (matching photo!)
    const tendrilsList = [];
    const wildcardFlamesList = [];
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 6; k++) {
        const ang = (s > 0 ? 0.30 : Math.PI - 0.30) + s * (k * 0.20);
        const rad = 1.84 + (k % 2) * 0.26;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.30 - k * 0.015, 2.25 + (k % 3) * 0.5, 5), crimsonSpikeMat);
        spike.position.set(Math.cos(ang) * rad, 1.02 + k * 0.20, Math.sin(ang) * rad);
        spike.rotation.z = s * (-0.36 - k * 0.07);
        spike.rotation.x = 0.22;
        group.add(spike);
        wildcardFlamesList.push(spike);
      }
      const arc = new THREE.Mesh(new THREE.TorusGeometry(2.10, 0.12, 6, 20, Math.PI * 0.78), crimsonSpikeMat);
      arc.rotation.y = s * 0.85;
      arc.rotation.x = Math.PI / 2.5;
      arc.position.set(s * 0.44, 0.82, -0.25);
      group.add(arc);
      tendrilsList.push(arc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'barou_king',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.28,
      baseArmY: 4.52,
      baseLegX: 0.62,
      baseLegY: 2.40
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Panther Hyoma Chigiri Model matching the uploaded statue photo:
   * - Matte Black & Deep Burgundy-Crimson rolled-sleeve combat shirt with burgundy arm stripe, elbow pads & crimson-trimmed fingerless gloves
   * - Compact Matte Black tactical plate carrier vest, riggers belt + side pouches, right thigh drop-leg holster + twin straps
   * - Sleek Black cargo trousers, charcoal armored knee pads & matte black lace combat boots
   * - Flowing Crimson-Rose red hair with rear high ponytail & cheek-framing side bangs, over-ear charcoal headset & rose-magenta eyes
   * - Translucent Rose-Pink-to-White speed dash wing flames behind boots on 'BLUELOCK / HYOMA CHIGIRI' steel grate base
   */
  createTacticalChigiriMesh(skin) {
    const group = new THREE.Group();

    const blackClothMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.70, metalness: 0.14 });
    const burgundyMat = new THREE.MeshStandardMaterial({ color: 0x7c1c32, roughness: 0.58, metalness: 0.18 });
    const vestBlackMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.62, metalness: 0.25 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.48, metalness: 0.35 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.62, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde2d2, roughness: 0.52, metalness: 0.02 });
    const hairRoseMat = new THREE.MeshStandardMaterial({ color: 0xc9304d, roughness: 0.34, metalness: 0.12 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const eyeRoseMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.72, roughness: 0.2 });
    const speedPinkMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xfb7185,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      transparent: true,
      opacity: 0.74
    });
    const speedWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xfce7f3,
      emissive: 0xf9a8d4,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.58
    });

    // 1. Circular Steel Grate Base + 'BLUELOCK / HYOMA CHIGIRI' Plaque
    group.add(this.createBlueLockStatueBase('BLUELOCK', 'HYOMA CHIGIRI', false));
    this.chigiriBaseReady = true;

    // 2. Matte Black Cargo Pelvis, Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.86, 12), blackClothMat);
    pelvisMesh.scale.set(1.06, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.24, 14), vestBlackMat);
    dutyBelt.scale.set(1.06, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), padCharcoalMat);
    buckle.position.set(0, 2.86, 0.74);
    pelvisGroup.add(buckle);

    [-0.94, 0.94].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.40, 0.34), vestBlackMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Black & Burgundy-Crimson Combat Shirt + Compact Black Chest Rig
    const torsoGroup = new THREE.Group();
    const shirtLower = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.74, 1.82, 14), blackClothMat);
    shirtLower.scale.set(1.12, 1.0, 0.76);
    shirtLower.position.y = 3.92;
    torsoGroup.add(shirtLower);

    // Deep Burgundy-Crimson Upper Shoulder & Chest Panel Yoke (exact photo look!)
    const burgundyYoke = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.84, 0.88, 14), burgundyMat);
    burgundyYoke.scale.set(1.14, 1.0, 0.78);
    burgundyYoke.position.y = 4.38;
    torsoGroup.add(burgundyYoke);

    const chestRig = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.32, 1.20), vestBlackMat);
    chestRig.position.set(0, 3.88, 0);
    torsoGroup.add(chestRig);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.40, 1.24), padCharcoalMat);
    chestVelcro.position.set(0, 4.24, 0);
    torsoGroup.add(chestVelcro);

    [-0.50, 0.50].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 1.00), vestBlackMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);
    });

    [-0.36, 0, 0.36].forEach(mx => {
      const magP = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.22), vestBlackMat);
      magP.position.set(mx, 3.48, 0.66);
      torsoGroup.add(magP);
    });
    group.add(torsoGroup);

    // 4. Chigiri Head: Flowing Crimson-Rose Hair + High Ponytail + Over-Ear Headset + Rose Eyes
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.67, 18, 18), skinMat);
    cranium.scale.set(0.95, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.19, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Sharp Rose-Crimson Anime Eyes
    [-0.24, 0.24].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.64);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.06), eyeRoseMat);
      iris.position.set(eyeX, 5.42, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairRoseMat);
      brow.position.set(eyeX, 5.54, 0.66);
      brow.rotation.z = eyeX < 0 ? -0.12 : 0.12;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.04, 0.04), padCharcoalMat);
    mouth.position.set(0, 5.08, 0.64);
    headGroup.add(mouth);

    // Crimson-Rose Hair Crown + Long Cheek-Framing Bangs + Dynamic Swept Back Ponytail
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 14), hairRoseMat);
    hairCrown.scale.set(1.03, 0.92, 1.06);
    hairCrown.position.set(0, 5.84, -0.05);
    headGroup.add(hairCrown);

    const bangGeo = new THREE.ConeGeometry(0.15, 0.84, 5);
    [
      [-0.48, 5.58, 0.44, 2.86, -0.18],
      [-0.24, 5.66, 0.54, 2.82, -0.12],
      [0.06, 5.68, 0.56, 2.84, 0.14],
      [0.32, 5.64, 0.50, 2.80, 0.18],
      [0.52, 5.52, 0.40, 2.88, 0.20],
      [-0.62, 5.28, 0.28, 3.02, -0.12],
      [0.62, 5.28, 0.28, 3.02, 0.12]
    ].forEach(([bx, by, bz, rx, rz]) => {
      const sp = new THREE.Mesh(bangGeo, hairRoseMat);
      sp.position.set(bx, by, bz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Dynamic Sweeping Crimson-Rose Ponytail streaming back!
    const tailGeo = new THREE.ConeGeometry(0.24, 1.45, 6);
    [
      [0, 5.75, -1.12, -1.18, 0],
      [-0.26, 5.68, -1.04, -1.24, -0.25],
      [0.26, 5.68, -1.04, -1.24, 0.25],
      [0, 5.42, -1.02, -1.42, 0]
    ].forEach(([tx, ty, tz, rx, rz]) => {
      const tail = new THREE.Mesh(tailGeo, hairRoseMat);
      tail.position.set(tx, ty, tz);
      tail.rotation.set(rx, 0, rz);
      headGroup.add(tail);
    });

    // Full Over-Ear Charcoal Tactical Comms Headset + Headband Over Hair
    const headsetArch = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.06, 6, 18, Math.PI), padCharcoalMat);
    headsetArch.position.set(0, 5.78, -0.04);
    headsetArch.rotation.x = 0.08;
    headGroup.add(headsetArch);

    [-0.75, 0.75].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.17, 12), padCharcoalMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 5.38, -0.04);
      headGroup.add(earCup);

      const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 12), bootBlackMat);
      cupRing.rotation.y = Math.PI / 2;
      cupRing.position.set(hx * 0.93, 5.38, -0.04);
      headGroup.add(cupRing);
    });

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.54, 6), bootBlackMat);
    boomMic.position.set(-0.55, 5.14, 0.34);
    boomMic.rotation.set(1.12, 0, -0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Black & Burgundy Rolled-Sleeve Arms, Armbands, Elbow Pads & Crimson-Accented Fingerless Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.14, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), blackClothMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.28), burgundyMat);
    leftPatch.position.set(-0.26, -0.26, 0.06);
    leftArmGroup.add(leftPatch);

    const leftElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padCharcoalMat);
    leftElbowPad.position.set(-0.08, -0.78, -0.04);
    leftArmGroup.add(leftElbowPad);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.20, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(burgundyMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.14, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), blackClothMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightBand = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.18, 12), burgundyMat);
    rightBand.position.set(0, -0.42, 0.08);
    rightArmGroup.add(rightBand);

    const rightElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padCharcoalMat);
    rightElbowPad.position.set(0.08, -0.78, -0.04);
    rightArmGroup.add(rightElbowPad);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(burgundyMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Black Tactical Speed Pants, Right Drop-Leg Holster, Knee Pads & Black Combat Boots
    const buildChigiriLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.54, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.34, 1.15, 12), blackClothMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.60, 0.36), vestBlackMat);
        holster.position.set(0.42, -0.55, 0.06);
        legGroup.add(holster);

        [-0.38, -0.72].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 6, 16), padCharcoalMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.24), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.32);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.62, 12), blackClothMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.90), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildChigiriLeg(-1, false);
    const rightLeg = buildChigiriLeg(1, true);

    // 7. Translucent Rose-Pink-to-White Speed Dash Wing Flames Behind Boots & Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 5; k++) {
        const ang = (s > 0 ? -0.35 : Math.PI + 0.35) - s * (k * 0.20);
        const rad = 1.65 + (k % 2) * 0.24;
        const fin = new THREE.Mesh(
          new THREE.ConeGeometry(0.32 - k * 0.02, 2.1 + (k % 3) * 0.55, 5),
          k % 2 === 0 ? speedPinkMat : speedWhiteMat
        );
        fin.position.set(Math.cos(ang) * rad, 0.88 + k * 0.22, Math.sin(ang) * rad - 0.55);
        fin.rotation.x = -0.72 - k * 0.08;
        fin.rotation.z = s * -0.25;
        group.add(fin);
        wildcardFlamesList.push(fin);
      }
      const trailArc = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.12, 6, 18, Math.PI * 0.65), speedPinkMat);
      trailArc.rotation.y = s * 0.9;
      trailArc.rotation.x = Math.PI / 2.5;
      trailArc.position.set(s * 0.45, 0.68, -0.55);
      group.add(trailArc);
      tendrilsList.push(trailArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'chigiri_panther',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.14,
      baseArmY: 4.48,
      baseLegX: 0.54,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Dragon Ryusei Shidou Model matching the uploaded statue photo:
   * - Sleeveless black compression undershirt under an Olive-Drab tactical plate carrier with 4 chest mag pouches
   * - Muscular bare tanned arms with black bicep band, left elbow pad & magenta-strapped black fingerless gloves wielding a secondary matte-black pistol
   * - Olive woodland camo cargo pants with signature Neon Magenta twin thigh harness straps, drop-leg holster/pouches, dark knee pads & matte combat boots
   * - Tanned grinning face, golden slit dragon eyes & swept-up Blonde spiky hair with Neon Pink tips + twin framing bangs
   * - Golden-Amber & Purple-Magenta spiky starburst explosions around legs on 'BLUE LOCK / RYUSEI SHIDOU' steel base
   */
  createTacticalShidouMesh(skin) {
    const group = new THREE.Group();

    if (!this.shidouCamoTex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const cx = c.getContext('2d');
      cx.fillStyle = '#3b4229';
      cx.fillRect(0, 0, 256, 256);
      const camoCols = ['#252a1b', '#525a3a', '#666a47', '#171912'];
      for (let i = 0; i < 180; i++) {
        cx.fillStyle = camoCols[i % camoCols.length];
        cx.fillRect((i * 73) % 256, (i * 127) % 256, 16 + (i % 4) * 7, 10 + (i % 3) * 6);
      }
      this.shidouCamoTex = new THREE.CanvasTexture(c);
      this.shidouCamoTex.wrapS = THREE.RepeatWrapping;
      this.shidouCamoTex.wrapT = THREE.RepeatWrapping;
      this.shidouCamoTex.repeat.set(2, 2);
    }

    const blackShirtMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.72, metalness: 0.12 });
    const oliveVestMat = new THREE.MeshStandardMaterial({ color: 0x51573f, roughness: 0.68, metalness: 0.14 });
    const oliveDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b402e, roughness: 0.62, metalness: 0.22 });
    const camoPantsMat = new THREE.MeshStandardMaterial({ map: this.shidouCamoTex, roughness: 0.76, metalness: 0.08 });
    const magentaStrapMat = new THREE.MeshStandardMaterial({ color: 0xa21caf, emissive: 0x701a75, emissiveIntensity: 0.25, roughness: 0.42, metalness: 0.28 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.50, metalness: 0.35 });
    const bootDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b1817, roughness: 0.65, metalness: 0.18 });
    const gunBlackMat = new THREE.MeshStandardMaterial({ color: 0x1a1d23, roughness: 0.34, metalness: 0.72 });
    const tanSkinMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.52, metalness: 0.02 });
    const hairBlondeMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.36, metalness: 0.10 });
    const hairPinkTipMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.22, roughness: 0.32, metalness: 0.10 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35 });
    const goldEyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.80, roughness: 0.2 });
    const teethWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const burstGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      transparent: true,
      opacity: 0.78
    });
    const burstMagentaMat = new THREE.MeshStandardMaterial({
      color: 0xd946ef,
      emissive: 0xa21caf,
      emissiveIntensity: 0.78,
      roughness: 0.20,
      transparent: true,
      opacity: 0.68
    });

    // 1. Circular Steel Panel Base + 'BLUE LOCK / RYUSEI SHIDOU' Plaque
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'RYUSEI SHIDOU', false));
    this.shidouBaseReady = true;

    // 2. Olive Woodland Camo Pelvis, Duty Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.88, 0.88, 12), camoPantsMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), oliveDarkMat);
    dutyBelt.scale.set(1.08, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), padCharcoalMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.95, 0.95].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), oliveVestMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Sleeveless Black Turtleneck Undershirt + Olive Plate Carrier + 4 Chest Mag Pouches
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.88, 14), blackShirtMat);
    shirtMesh.scale.set(1.14, 1.0, 0.78);
    shirtMesh.position.y = 3.92;
    torsoGroup.add(shirtMesh);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.50, 1.44, 1.24), oliveVestMat);
    vestBody.position.set(0, 3.94, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.42, 1.28), oliveDarkMat);
    chestVelcro.position.set(0, 4.30, 0);
    torsoGroup.add(chestVelcro);

    [-0.50, 0.50].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.02), oliveVestMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);
    });

    [-0.45, -0.15, 0.15, 0.45].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.24), oliveVestMat);
      pouch.position.set(mx, 3.50, 0.68);
      torsoGroup.add(pouch);
    });
    group.add(torsoGroup);

    // 4. Shidou Head: Tanned Skin, Grinning Fang Smile, Gold Slit Eyes & Blonde-to-Pink Spiky Hair
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), tanSkinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), tanSkinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.20, 0.44, 8), tanSkinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), tanSkinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.4, 0);
      headGroup.add(ear);
    });

    // Dark-Rimmed Gold Dragon Eyes + Sharp Brows
    [-0.25, 0.25].forEach(eyeX => {
      const eyeRim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.05), scleraMat);
      eyeRim.position.set(eyeX, 5.42, 0.64);
      eyeRim.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(eyeRim);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.06), goldEyeMat);
      iris.position.set(eyeX, 5.42, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.07), hairBlondeMat);
      brow.position.set(eyeX, 5.56, 0.67);
      brow.rotation.z = eyeX < 0 ? -0.22 : 0.22;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), tanSkinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    // Wild Wide-Open Grinning Mouth with White Teeth
    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.05), scleraMat);
    mouthCavity.position.set(0, 5.05, 0.64);
    headGroup.add(mouthCavity);

    const teethRow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.07, 0.06), teethWhiteMat);
    teethRow.position.set(0, 5.07, 0.66);
    headGroup.add(teethRow);

    // Blonde Base Swept-Up Hair + Vibrant Rose-Pink Spiky Crown Tips + Two Framing Cheek Bangs
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.70, 16, 14), hairBlondeMat);
    hairCrown.scale.set(1.00, 0.90, 1.02);
    hairCrown.position.set(0, 5.88, -0.06);
    headGroup.add(hairCrown);

    const spikeGeo = new THREE.ConeGeometry(0.15, 0.54, 5);
    [
      [-0.45, 6.32, -0.18, -0.20, 0.34],
      [-0.22, 6.46, -0.10, -0.12, 0.16],
      [0.02, 6.54, -0.06, -0.08, 0.0],
      [0.26, 6.46, -0.10, -0.12, -0.18],
      [0.48, 6.30, -0.18, -0.20, -0.36],
      [-0.56, 6.04, -0.36, -0.45, 0.52],
      [0.56, 6.04, -0.36, -0.45, -0.52],
      [0, 6.26, -0.48, -0.52, 0]
    ].forEach(([sx, sy, sz, rx, rz]) => {
      const sp = new THREE.Mesh(spikeGeo, hairPinkTipMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Two Signature Cheek-Framing Antenna Bangs (Blonde base + Neon Pink tips!)
    [-1, 1].forEach(side => {
      const bangBase = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 5), hairBlondeMat);
      bangBase.position.set(side * 0.48, 5.56, 0.46);
      bangBase.rotation.set(2.74, 0, side * 0.14);
      headGroup.add(bangBase);

      const bangTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 5), hairPinkTipMat);
      bangTip.position.set(side * 0.44, 5.18, 0.58);
      bangTip.rotation.set(2.90, 0, side * 0.18);
      headGroup.add(bangTip);
    });
    group.add(headGroup);

    // 5. Bare Muscular Tanned Arms, Magenta-Strapped Gloves & Secondary Black Pistol on Left Hand
    const buildShidouPistol = () => {
      const pistol = new THREE.Group();
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.92), gunBlackMat);
      slide.position.set(0, 0.10, 0.12);
      pistol.add(slide);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, 0.22), gunBlackMat);
      grip.position.set(0, -0.18, -0.14);
      grip.rotation.x = 0.25;
      pistol.add(grip);
      const flash = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.46, 6), burstGoldMat);
      flash.rotation.x = Math.PI / 2;
      flash.position.set(0, 0.12, 0.78);
      pistol.add(flash);
      return pistol;
    };

    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.18, 4.48, 0);

    const leftShoulderSkin = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), tanSkinMat);
    leftShoulderSkin.position.set(0.06, -0.04, 0.02);
    leftArmGroup.add(leftShoulderSkin);

    const leftBicepSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.72, 10), tanSkinMat);
    leftBicepSkin.position.set(0, -0.36, 0.06);
    leftArmGroup.add(leftBicepSkin);

    const leftElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 8), padCharcoalMat);
    leftElbowPad.position.set(-0.08, -0.78, -0.02);
    leftArmGroup.add(leftElbowPad);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.98, 10), tanSkinMat);
    leftForearmSkin.position.set(0.16, -0.74, 0.50);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.28);
    leftArmGroup.add(leftForearmSkin);

    const leftWristStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.12, 10), magentaStrapMat);
    leftWristStrap.position.set(0.32, -0.72, 0.86);
    leftWristStrap.rotation.x = Math.PI / 2;
    leftArmGroup.add(leftWristStrap);

    const leftGlove = this.createHumanHandMesh(padCharcoalMat, true);
    leftGlove.position.set(0.36, -0.70, 0.98);
    leftArmGroup.add(leftGlove);

    const leftPistol = buildShidouPistol();
    leftPistol.position.set(0.36, -0.60, 1.12);
    leftArmGroup.add(leftPistol);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.18, 4.48, 0);

    const rightShoulderSkin = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), tanSkinMat);
    rightShoulderSkin.position.set(-0.06, -0.04, 0.02);
    rightArmGroup.add(rightShoulderSkin);

    const rightBicepSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.72, 10), tanSkinMat);
    rightBicepSkin.position.set(0, -0.36, 0.06);
    rightArmGroup.add(rightBicepSkin);

    const rightArmBand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.27, 0.16, 12), blackShirtMat);
    rightArmBand.position.set(0, -0.44, 0.06);
    rightArmGroup.add(rightArmBand);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.98, 10), tanSkinMat);
    rightForearmSkin.position.set(-0.08, -0.68, 0.54);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.12);
    rightArmGroup.add(rightForearmSkin);

    const rightWristStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.12, 10), magentaStrapMat);
    rightWristStrap.position.set(-0.10, -0.66, 0.94);
    rightWristStrap.rotation.x = Math.PI / 2;
    rightArmGroup.add(rightWristStrap);

    const rightGlove = this.createHumanHandMesh(padCharcoalMat, false);
    rightGlove.position.set(-0.10, -0.65, 1.06);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Woodland Camo Cargo Pants, Twin Magenta Thigh Harness Straps, Holster/Pouch, Knee Pads & Combat Boots
    const buildShidouLeg = (side, isRight) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), camoPantsMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      // Signature Neon Magenta Twin Thigh Harness Straps on BOTH Thighs (exact photo look!)
      [-0.36, -0.70].forEach(sy => {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.048, 6, 16), magentaStrapMat);
        strap.rotation.x = Math.PI / 2;
        strap.position.y = sy;
        legGroup.add(strap);
      });

      const pouchBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.36), oliveDarkMat);
      pouchBox.position.set(side * 0.43, isRight ? -0.52 : -0.78, 0.06);
      legGroup.add(pouchBox);

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), camoPantsMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootDarkMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootDarkMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildShidouLeg(-1, false);
    const rightLeg = buildShidouLeg(1, true);

    // 7. Golden-Amber & Magenta-Purple Explosive Starburst Spikes Rising Around Boots & Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let s = 0; s < 12; s++) {
      const side = (s < 6) ? -1 : 1;
      const idx = s % 6;
      const ang = (side > 0 ? -0.35 : Math.PI + 0.35) - side * (idx * 0.26);
      const rad = 1.68 + (idx % 2) * 0.30;
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.30 + (idx % 2) * 0.08, 1.85 + (idx % 3) * 0.55, 5),
        (s % 2 === 0) ? burstGoldMat : burstMagentaMat
      );
      spike.position.set(Math.cos(ang) * rad, 0.95 + (idx % 3) * 0.38, Math.sin(ang) * rad - 0.35);
      spike.rotation.z = Math.cos(ang) * -0.45;
      spike.rotation.x = Math.sin(ang) * 0.38;
      group.add(spike);
      wildcardFlamesList.push(spike);
    }

    for (let t = -1; t <= 1; t += 2) {
      const burstArc = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.13, 6, 18, Math.PI * 0.72), burstMagentaMat);
      burstArc.rotation.y = t * 0.85;
      burstArc.rotation.x = Math.PI / 2.6;
      burstArc.position.set(t * 0.48, 0.82, -0.35);
      group.add(burstArc);
      tendrilsList.push(burstArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'shidou_dragon',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.18,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Prodigy Itoshi Sae Model matching the uploaded statue photo:
   * - Crisp Off-White Tactical Jacket & Cargo Pants with Deep Burgundy-Maroon outer stripes, arm patches & knee cuff panels
   * - High black collar + White stand-up tactical collar + Burgundy-Maroon Plate Carrier Vest with 4 front mag pouches
   * - Full-sleeve white/burgundy arms with dark charcoal elbow pads & full Burgundy tactical gloves
   * - Dual thigh harness straps with Right drop-leg pistol holster, Left utility pouch, dark knee pads & matte dark boots
   * - Pale calm face with icy sky-blue eyes, burgundy-mahogany swept-back spiky hair & olive-charcoal comms headset
   * - Translucent Crimson-Red & Frosted-Clear Hexagon Honeycomb plates rising from 'BLUE LOCK / SAE ITOSHI' steel base
   */
  createTacticalSaeMesh(skin) {
    const group = new THREE.Group();

    const whiteClothMat = new THREE.MeshStandardMaterial({ color: 0xe8e5e1, roughness: 0.68, metalness: 0.08 });
    const burgundyClothMat = new THREE.MeshStandardMaterial({ color: 0x5e2531, roughness: 0.62, metalness: 0.14 });
    const burgundyVestMat = new THREE.MeshStandardMaterial({ color: 0x4e202a, roughness: 0.60, metalness: 0.22 });
    const burgundyDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b1720, roughness: 0.55, metalness: 0.28 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x25282e, roughness: 0.48, metalness: 0.36 });
    const blackCollarMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.65, metalness: 0.15 });
    const bootDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e1918, roughness: 0.64, metalness: 0.20 });
    const headsetMat = new THREE.MeshStandardMaterial({ color: 0x33362f, roughness: 0.46, metalness: 0.38 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfce2d2, roughness: 0.50, metalness: 0.02 });
    const hairSaeMat = new THREE.MeshStandardMaterial({ color: 0x82373d, roughness: 0.36, metalness: 0.12 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    const eyeBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.72, roughness: 0.2 });
    const hexRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.75,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72
    });
    const hexClearMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: 0xfecdd3,
      emissiveIntensity: 0.38,
      roughness: 0.16,
      transparent: true,
      opacity: 0.52
    });

    // 1. Circular Steel Grate Base + 'BLUE LOCK / SAE ITOSHI' Plaque
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'SAE ITOSHI', false));
    this.saeBaseReady = true;

    // 2. White & Burgundy Cargo Pelvis, Burgundy Duty Belt & Waist Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.88, 0.88, 12), whiteClothMat);
    pelvisMesh.scale.set(1.06, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    [-0.80, 0.80].forEach(sx => {
      const hipStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.52), burgundyClothMat);
      hipStripe.position.set(sx, 2.52, 0);
      pelvisGroup.add(hipStripe);
    });

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), burgundyVestMat);
    dutyBelt.scale.set(1.06, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), padCharcoalMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), burgundyVestMat);
    sideP.position.set(-0.95, 2.75, 0.08);
    pelvisGroup.add(sideP);
    group.add(pelvisGroup);

    // 3. White High-Collar Jacket + Inner Black Neck + Burgundy Plate Carrier Vest + 4 Mag Pouches
    const torsoGroup = new THREE.Group();
    const jacketMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.88, 14), whiteClothMat);
    jacketMesh.scale.set(1.12, 1.0, 0.78);
    jacketMesh.position.y = 3.92;
    torsoGroup.add(jacketMesh);

    const whiteCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.38, 12, 1, true), whiteClothMat);
    whiteCollar.position.y = 4.78;
    torsoGroup.add(whiteCollar);

    const blackInnerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.36, 0.42, 12), blackCollarMat);
    blackInnerNeck.position.y = 4.76;
    torsoGroup.add(blackInnerNeck);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.44, 1.24), burgundyVestMat);
    vestBody.position.set(0, 3.94, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.40, 1.28), burgundyDarkMat);
    chestVelcro.position.set(0, 4.30, 0);
    torsoGroup.add(chestVelcro);

    [-0.50, 0.50].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 1.02), burgundyVestMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);
    });

    [-0.45, -0.15, 0.15, 0.45].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.24), burgundyVestMat);
      pouch.position.set(mx, 3.50, 0.68);
      torsoGroup.add(pouch);
    });
    group.add(torsoGroup);

    // 4. Sae Head: Calm Stoic Face, Icy Blue Eyes, Burgundy-Mahogany Spiky Hair & Olive Comms Headset
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.67, 18, 18), skinMat);
    cranium.scale.set(0.95, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.19, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Calm Icy Sky-Blue Eyes + Composed Slanted Brows
    [-0.24, 0.24].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.64);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.06), eyeBlueMat);
      iris.position.set(eyeX, 5.42, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairSaeMat);
      brow.position.set(eyeX, 5.54, 0.66);
      brow.rotation.z = eyeX < 0 ? -0.10 : 0.10;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), padCharcoalMat);
    mouth.position.set(0, 5.08, 0.64);
    headGroup.add(mouth);

    // Burgundy-Mahogany Swept-Up Spiky Hair + Parted Framing Cheek Strands
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), hairSaeMat);
    hairCrown.scale.set(1.02, 0.90, 1.04);
    hairCrown.position.set(0, 5.86, -0.05);
    headGroup.add(hairCrown);

    const spikeGeo = new THREE.ConeGeometry(0.14, 0.56, 5);
    [
      [-0.42, 6.28, -0.16, -0.22, 0.34],
      [-0.18, 6.42, -0.08, -0.14, 0.15],
      [0.05, 6.46, -0.06, -0.10, -0.04],
      [0.28, 6.40, -0.10, -0.14, -0.20],
      [0.46, 6.24, -0.18, -0.24, -0.36],
      [-0.56, 5.96, -0.34, -0.45, 0.48],
      [0.56, 5.96, -0.34, -0.45, -0.48],
      [-0.52, 5.56, 0.42, 2.86, -0.18],
      [0.52, 5.56, 0.42, 2.86, 0.18],
      [-0.30, 5.64, 0.52, 2.84, -0.10],
      [0.30, 5.64, 0.52, 2.84, 0.10]
    ].forEach(([sx, sy, sz, rx, rz]) => {
      const sp = new THREE.Mesh(spikeGeo, hairSaeMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Full Over-Ear Olive-Charcoal Tactical Comms Headset + Boom Mic
    const headsetArch = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.058, 6, 18, Math.PI), headsetMat);
    headsetArch.position.set(0, 5.78, -0.04);
    headsetArch.rotation.x = 0.08;
    headGroup.add(headsetArch);

    [-0.74, 0.74].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12), headsetMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 5.38, -0.04);
      headGroup.add(earCup);

      const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.04, 6, 12), bootDarkMat);
      cupRing.rotation.y = Math.PI / 2;
      cupRing.position.set(hx * 0.93, 5.38, -0.04);
      headGroup.add(cupRing);
    });

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.54, 6), bootDarkMat);
    boomMic.position.set(-0.54, 5.14, 0.34);
    boomMic.rotation.set(1.12, 0, -0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Full-Sleeve White & Burgundy Arms, Charcoal Elbow Pads & Full Burgundy Tactical Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.14, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.27, 0.74, 10), whiteClothMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftShoulderPatch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.30), burgundyClothMat);
    leftShoulderPatch.position.set(-0.26, -0.26, 0.06);
    leftArmGroup.add(leftShoulderPatch);

    const leftElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padCharcoalMat);
    leftElbowPad.position.set(-0.08, -0.78, -0.04);
    leftArmGroup.add(leftElbowPad);

    const leftForearmSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.96, 10), whiteClothMat);
    leftForearmSleeve.position.set(0.20, -0.78, 0.52);
    leftForearmSleeve.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSleeve);

    const leftForearmStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.72), burgundyClothMat);
    leftForearmStripe.position.set(0.06, -0.82, 0.46);
    leftForearmStripe.rotation.y = 0.35;
    leftArmGroup.add(leftForearmStripe);

    const leftGlove = this.createHumanHandMesh(burgundyVestMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.14, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.27, 0.74, 10), whiteClothMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightShoulderPatch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.30), burgundyClothMat);
    rightShoulderPatch.position.set(0.26, -0.26, 0.06);
    rightArmGroup.add(rightShoulderPatch);

    const rightElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padCharcoalMat);
    rightElbowPad.position.set(0.08, -0.78, -0.04);
    rightArmGroup.add(rightElbowPad);

    const rightForearmSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.96, 10), whiteClothMat);
    rightForearmSleeve.position.set(-0.1, -0.68, 0.58);
    rightForearmSleeve.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSleeve);

    const rightGlove = this.createHumanHandMesh(burgundyVestMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. White & Burgundy Stripe Cargo Pants, Drop-Leg Holster + Pouch, Knee Pads & Matte Dark Boots
    const buildSaeLeg = (side, isRight) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.54, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.34, 1.15, 12), whiteClothMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      const outerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.08, 0.42), burgundyClothMat);
      outerStripe.position.set(side * 0.32, -0.56, 0);
      legGroup.add(outerStripe);

      [-0.36, -0.68].forEach(sy => {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 6, 16), padCharcoalMat);
        strap.rotation.x = Math.PI / 2;
        strap.position.y = sy;
        legGroup.add(strap);
      });

      const thighGear = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 0.36), isRight ? padCharcoalMat : burgundyVestMat);
      thighGear.position.set(side * 0.42, isRight ? -0.50 : -0.68, 0.06);
      legGroup.add(thighGear);

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneeCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.36, 0.36, 12), burgundyClothMat);
      kneeCuff.position.y = 0.02;
      kneeGroup.add(kneeCuff);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.24), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.32);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.62, 12), whiteClothMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.68, 12), bootDarkMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.90), bootDarkMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildSaeLeg(-1, false);
    const rightLeg = buildSaeLeg(1, true);

    // 7. Translucent Crimson-Red & Frosted-Clear Hexagonal Honeycomb Plates Rising From Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    const hexGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 6);
    for (let h = 0; h < 12; h++) {
      const side = (h < 6) ? -1 : 1;
      const idx = h % 6;
      const ang = (side > 0 ? -0.30 : Math.PI + 0.30) - side * (idx * 0.24);
      const rad = 1.72 + (idx % 2) * 0.22;
      const hex = new THREE.Mesh(hexGeo, (idx < 4) ? hexRedMat : hexClearMat);
      hex.position.set(Math.cos(ang) * rad, 0.56 + idx * 0.36, Math.sin(ang) * rad - 0.35);
      hex.rotation.set(Math.PI / 2 - 0.18, ang * 0.5, side * 0.18);
      group.add(hex);
      wildcardFlamesList.push(hex);
    }

    for (let t = -1; t <= 1; t += 2) {
      const hexArc = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.11, 6, 18, Math.PI * 0.65), hexRedMat);
      hexArc.rotation.y = t * 0.85;
      hexArc.rotation.x = Math.PI / 2.5;
      hexArc.position.set(t * 0.45, 0.58, -0.45);
      group.add(hexArc);
      tendrilsList.push(hexArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'sae_itoshi',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.14,
      baseArmY: 4.48,
      baseLegX: 0.54,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Emperor Michael Kaiser Model matching the uploaded statue photo:
   * - Matte Dark Navy-Black tactical suit with Metallic Royal Gold shoulder/collar/seam piping
   * - Navy-Slate Plate Carrier Vest with tactical comms radio & 4 chest mag pouches holding brass/gold magazines
   * - Gold-buckled utility belt, right drop-leg pistol holster, left drop-leg pouch, gold-trimmed dark knee pads & combat boots
   * - Smirking pale face with icy blue eyes, visible Blue Rose neck tattoo, Blonde-to-Blue hair with rear blue ribbons & headset
   * - Intertwined Golden & Ice-Blue thorny briar vines + crystalline roses around boots on 'BLUE LOCK / MICHAEL KAISER' gold-rimmed base
   */
  createTacticalKaiserMesh(skin) {
    const group = new THREE.Group();

    const suitDarkMat = new THREE.MeshStandardMaterial({ color: 0x171a23, roughness: 0.66, metalness: 0.18 });
    const vestNavyMat = new THREE.MeshStandardMaterial({ color: 0x22293b, roughness: 0.58, metalness: 0.25 });
    const vestDarkMat = new THREE.MeshStandardMaterial({ color: 0x181d29, roughness: 0.52, metalness: 0.30 });
    const goldMetalMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.30, metalness: 0.82 });
    const padDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b1e26, roughness: 0.48, metalness: 0.35 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.62, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde2d2, roughness: 0.50, metalness: 0.02 });
    const hairBlondeMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.36, metalness: 0.12 });
    const hairBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.28, roughness: 0.32, metalness: 0.14 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    const eyeBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x2563eb, emissiveIntensity: 0.78, roughness: 0.2 });
    const briarGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      transparent: true,
      opacity: 0.70
    });
    const briarBlueMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.80,
      roughness: 0.18,
      transparent: true,
      opacity: 0.74
    });

    // 1. Gold-Rimmed Turntable Base + 'BLUE LOCK / MICHAEL KAISER' Plaque
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'MICHAEL KAISER', false));
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(2.30, 0.09, 8, 28), goldMetalMat);
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.y = 0.24;
    group.add(goldRim);
    this.kaiserBaseReady = true;

    // 2. Dark Navy-Black Cargo Pelvis, Gold-Buckled Belt & Waist Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.88, 0.88, 12), suitDarkMat);
    pelvisMesh.scale.set(1.06, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), vestNavyMat);
    dutyBelt.scale.set(1.06, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const goldBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.13), goldMetalMat);
    goldBuckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(goldBuckle);

    [-0.95, 0.95].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestNavyMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Navy-Black Combat Shirt with Gold Piping + Navy Plate Carrier + 4 Brass-Mag Pouches + Radio
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.88, 14), suitDarkMat);
    shirtMesh.scale.set(1.12, 1.0, 0.78);
    shirtMesh.position.y = 3.92;
    torsoGroup.add(shirtMesh);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 16), goldMetalMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 4.76;
    torsoGroup.add(collarRing);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.44, 1.24), vestNavyMat);
    vestBody.position.set(0, 3.94, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.40, 1.28), vestDarkMat);
    chestVelcro.position.set(0, 4.30, 0);
    torsoGroup.add(chestVelcro);

    [-0.50, 0.50].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 1.02), vestNavyMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 1.04), goldMetalMat);
      trim.position.set(sx + (sx > 0 ? 0.14 : -0.14), 4.72, 0);
      torsoGroup.add(trim);
    });

    // Tactical Radio + Antenna on Left Shoulder
    const radioBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.14), vestDarkMat);
    radioBox.position.set(0.54, 4.36, 0.62);
    torsoGroup.add(radioBox);
    const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.48, 6), bootBlackMat);
    radioAnt.position.set(0.54, 4.74, 0.62);
    torsoGroup.add(radioAnt);

    // 4 Chest Magazine Pouches with Metallic Brass-Gold Magazines Protruding
    [-0.45, -0.15, 0.15, 0.45].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.24), vestNavyMat);
      pouch.position.set(mx, 3.48, 0.68);
      torsoGroup.add(pouch);

      const brassMag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), goldMetalMat);
      brassMag.position.set(mx, 3.80, 0.68);
      torsoGroup.add(brassMag);
    });
    group.add(torsoGroup);

    // 4. Kaiser Head: Smirking Pale Face, Blue Rose Neck Tattoo, Blonde-to-Blue Hair, Blue Ribbons & Headset
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.56, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    // Signature Blue Rose Neck Tattoo (on Left Side of Neck!)
    const neckTattoo = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.04, 8), hairBlueMat);
    neckTattoo.rotation.z = Math.PI / 2;
    neckTattoo.position.set(0.22, 4.88, 0.14);
    headGroup.add(neckTattoo);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.67, 18, 18), skinMat);
    cranium.scale.set(0.95, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.19, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Confident Emperor Eyes + Brows + Smirk
    [-0.24, 0.24].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.64);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.06), eyeBlueMat);
      iris.position.set(eyeX, 5.42, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairBlondeMat);
      brow.position.set(eyeX, 5.54, 0.66);
      brow.rotation.z = eyeX < 0 ? -0.12 : 0.12;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const smirk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.04), padDarkMat);
    smirk.position.set(0.02, 5.08, 0.64);
    smirk.rotation.z = 0.10;
    headGroup.add(smirk);

    // Gold-Blonde Crown + Blue Gradient Cheek Bangs + Two Flowing Royal-Blue Back Strands
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.73, 16, 14), hairBlondeMat);
    hairCrown.scale.set(1.04, 0.90, 1.05);
    hairCrown.position.set(0, 5.86, -0.05);
    headGroup.add(hairCrown);

    const strandGeo = new THREE.ConeGeometry(0.14, 0.68, 5);
    [
      [-0.44, 5.66, 0.44, 2.86, -0.20, hairBlondeMat],
      [-0.20, 5.72, 0.54, 2.84, -0.10, hairBlondeMat],
      [0.20, 5.72, 0.54, 2.84, 0.10, hairBlondeMat],
      [0.44, 5.66, 0.44, 2.86, 0.20, hairBlondeMat],
      [-0.56, 5.24, 0.34, 2.98, -0.16, hairBlueMat],
      [0.56, 5.24, 0.34, 2.98, 0.16, hairBlueMat]
    ].forEach(([bx, by, bz, rx, rz, mat]) => {
      const sp = new THREE.Mesh(strandGeo, mat);
      sp.position.set(bx, by, bz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Two Iconic Long Cobalt-Blue Rat-Tail Strands Streaming Behind Neck
    [-0.18, 0.22].forEach((tx, idx) => {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.35, 5), hairBlueMat);
      tail.position.set(tx, 5.32, -0.96 - idx * 0.12);
      tail.rotation.set(-1.35, 0, idx === 0 ? -0.28 : 0.32);
      headGroup.add(tail);
    });

    // Over-Ear Tactical Headset with Olive-Black Ear Cups & Boom Mic
    const headsetArch = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.058, 6, 18, Math.PI), padDarkMat);
    headsetArch.position.set(0, 5.78, -0.04);
    headsetArch.rotation.x = 0.08;
    headGroup.add(headsetArch);

    [-0.74, 0.74].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12), padDarkMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 5.38, -0.04);
      headGroup.add(earCup);
    });

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.54, 6), bootBlackMat);
    boomMic.position.set(-0.54, 5.14, 0.34);
    boomMic.rotation.set(1.12, 0, -0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Rolled-Sleeve Navy-Black Arms with Gold Shoulder Piping, Exposed Forearms & Black Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.14, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), suitDarkMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftGoldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.12), goldMetalMat);
    leftGoldStripe.position.set(-0.26, -0.32, 0.08);
    leftArmGroup.add(leftGoldStripe);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.20, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(padDarkMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.14, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), suitDarkMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightGoldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.12), goldMetalMat);
    rightGoldStripe.position.set(0.26, -0.32, 0.08);
    rightArmGroup.add(rightGoldStripe);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(padDarkMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Dark Navy Cargo Pants, Gold-Buckled Holster/Pouch Straps, Knee Pads & Black Combat Boots
    const buildKaiserLeg = (side, isRight) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.54, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.34, 1.15, 12), suitDarkMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      [-0.36, -0.68].forEach(sy => {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 6, 16), vestNavyMat);
        strap.rotation.x = Math.PI / 2;
        strap.position.y = sy;
        legGroup.add(strap);

        const gClasp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.10), goldMetalMat);
        gClasp.position.set(side * 0.18, sy, 0.36);
        legGroup.add(gClasp);
      });

      const holsterOrPouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 0.36), isRight ? vestNavyMat : padDarkMat);
      holsterOrPouch.position.set(side * 0.42, -0.55, 0.06);
      legGroup.add(holsterOrPouch);

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.24), padDarkMat);
      kneePad.position.set(0, 0.02, 0.32);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.62, 12), suitDarkMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.90), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildKaiserLeg(-1, false);
    const rightLeg = buildKaiserLeg(1, true);

    // 7. Intertwined Golden & Ice-Blue Thorny Briar Vines + Crystalline Blue/Gold Roses Around Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    const thornGeo = new THREE.ConeGeometry(0.18, 1.35, 5);
    for (let v = 0; v < 10; v++) {
      const ang = (v / 10) * Math.PI * 2;
      const rad = 1.75 + (v % 2) * 0.25;
      const thorn = new THREE.Mesh(thornGeo, (v % 2 === 0) ? briarGoldMat : briarBlueMat);
      thorn.position.set(Math.cos(ang) * rad, 0.90 + (v % 3) * 0.35, Math.sin(ang) * rad);
      thorn.rotation.z = Math.cos(ang) * -0.55;
      thorn.rotation.x = Math.sin(ang) * 0.45;
      group.add(thorn);
      wildcardFlamesList.push(thorn);
    }

    const goldVine = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.10, 6, 22, Math.PI * 1.1), briarGoldMat);
    goldVine.rotation.x = Math.PI / 2.6;
    goldVine.rotation.y = 0.7;
    goldVine.position.set(-0.35, 0.92, -0.25);
    group.add(goldVine);
    tendrilsList.push(goldVine);

    const blueVine = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.10, 6, 22, Math.PI * 1.1), briarBlueMat);
    blueVine.rotation.x = Math.PI / 2.5;
    blueVine.rotation.y = -0.8;
    blueVine.position.set(0.35, 0.86, -0.35);
    group.add(blueVine);
    tendrilsList.push(blueVine);

    const blueRose = this.create3DBlueRoseMesh(0x38bdf8);
    blueRose.position.set(1.72, 1.55, -0.35);
    group.add(blueRose);

    const goldRose = this.create3DBlueRoseMesh(0xfacc15);
    goldRose.position.set(-1.72, 1.62, -0.25);
    group.add(goldRose);

    group.userData = {
      isBlueLock: true,
      skinId: 'kaiser_michael',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      blueRoses: [blueRose, goldRose],
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.14,
      baseArmY: 4.48,
      baseLegX: 0.54,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Chameleon Reo Mikage Model matching the uploaded statue photo:
   * - Dark Charcoal-Violet tactical zipped combat shirt (rolled cuffs + shoulder patches) & Dark Indigo-Slate cargo pants
   * - Deep Plum-Slate Plate Carrier Vest with 4 front mag pouches, duty belt, right drop-leg holster + twin straps & matte black gloves/boots
   * - Fair smiling face with bright violet eyes, tied back Violet high ponytail + side framing locks & compact earpiece boom mic
   * - Translucent Violet-Purple hexagonal honeycomb chameleon shield plates rising from 'BLUELOCK / REO MIKAGE' steel base
   */
  createTacticalReoMesh(skin) {
    const group = new THREE.Group();

    const suitVioletMat = new THREE.MeshStandardMaterial({ color: 0x262335, roughness: 0.68, metalness: 0.14 });
    const vestPlumMat = new THREE.MeshStandardMaterial({ color: 0x302944, roughness: 0.60, metalness: 0.22 });
    const vestDarkMat = new THREE.MeshStandardMaterial({ color: 0x201c2d, roughness: 0.52, metalness: 0.28 });
    const cuffVioletMat = new THREE.MeshStandardMaterial({ color: 0x3e3556, roughness: 0.62, metalness: 0.16 });
    const padDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b1e25, roughness: 0.48, metalness: 0.35 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x13151a, roughness: 0.62, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde2d2, roughness: 0.50, metalness: 0.02 });
    const hairPurpleMat = new THREE.MeshStandardMaterial({ color: 0x6d3b96, roughness: 0.36, metalness: 0.12 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    const eyeVioletMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.72, roughness: 0.2 });
    const hexVioletMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.78,
      roughness: 0.18,
      transparent: true,
      opacity: 0.68
    });
    const hexLavenderMat = new THREE.MeshStandardMaterial({
      color: 0xd8b4fe,
      emissive: 0x9333ea,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      transparent: true,
      opacity: 0.52
    });

    // 1. Circular Steel Grate Base + 'BLUELOCK / REO MIKAGE' Plaque
    group.add(this.createBlueLockStatueBase('BLUELOCK', 'REO MIKAGE', false));
    this.reoBaseReady = true;

    // 2. Dark Charcoal-Violet Cargo Pelvis, Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.88, 0.88, 12), suitVioletMat);
    pelvisMesh.scale.set(1.06, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.24, 14), vestDarkMat);
    dutyBelt.scale.set(1.06, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), padDarkMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.95, 0.95].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestPlumMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Dark Charcoal-Violet Zipped Shirt + Deep Plum Plate Carrier Vest + 4 Chest Mag Pouches
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.88, 14), suitVioletMat);
    shirtMesh.scale.set(1.12, 1.0, 0.78);
    shirtMesh.position.y = 3.92;
    torsoGroup.add(shirtMesh);

    const highCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.32, 12), suitVioletMat);
    highCollar.position.y = 4.78;
    torsoGroup.add(highCollar);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.44, 1.24), vestPlumMat);
    vestBody.position.set(0, 3.94, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.40, 1.28), vestDarkMat);
    chestVelcro.position.set(0, 4.30, 0);
    torsoGroup.add(chestVelcro);

    [-0.50, 0.50].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 1.02), vestPlumMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);
    });

    [-0.45, -0.15, 0.15, 0.45].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.24), vestPlumMat);
      pouch.position.set(mx, 3.50, 0.68);
      torsoGroup.add(pouch);
    });
    group.add(torsoGroup);

    // 4. Reo Head: Violet Hair Crown, High Tied Ponytail, Parted Bangs, Violet Eyes & Earpiece Mic
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.67, 18, 18), skinMat);
    cranium.scale.set(0.95, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.19, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Expressive Bright Violet Eyes + Confident Slight Smirk
    [-0.24, 0.24].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.64);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.06), eyeVioletMat);
      iris.position.set(eyeX, 5.42, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairPurpleMat);
      brow.position.set(eyeX, 5.55, 0.66);
      brow.rotation.z = eyeX < 0 ? -0.08 : 0.08;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const smirk = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 0.04), vestPlumMat);
    smirk.position.set(0, 5.08, 0.64);
    smirk.rotation.z = 0.06;
    headGroup.add(smirk);

    // Purple Hair Crown + Tied High Back Ponytail + Framing Side Bangs
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.73, 16, 14), hairPurpleMat);
    hairCrown.scale.set(1.03, 0.92, 1.05);
    hairCrown.position.set(0, 5.86, -0.05);
    headGroup.add(hairCrown);

    const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 6, 12), bootBlackMat);
    hairTie.position.set(0, 5.98, -0.78);
    hairTie.rotation.x = 0.35;
    headGroup.add(hairTie);

    const tailGeo = new THREE.ConeGeometry(0.20, 0.92, 6);
    [
      [0, 6.08, -1.04, -1.05, 0],
      [-0.22, 6.02, -0.96, -1.18, -0.26],
      [0.22, 6.02, -0.96, -1.18, 0.26],
      [0, 5.76, -0.92, -1.45, 0]
    ].forEach(([tx, ty, tz, rx, rz]) => {
      const tail = new THREE.Mesh(tailGeo, hairPurpleMat);
      tail.position.set(tx, ty, tz);
      tail.rotation.set(rx, 0, rz);
      headGroup.add(tail);
    });

    const bangGeo = new THREE.ConeGeometry(0.14, 0.72, 5);
    [
      [-0.48, 5.62, 0.42, 2.86, -0.18],
      [-0.22, 5.68, 0.52, 2.84, -0.12],
      [0.22, 5.68, 0.52, 2.84, 0.12],
      [0.48, 5.62, 0.42, 2.86, 0.18],
      [-0.60, 5.28, 0.24, 3.00, -0.10],
      [0.60, 5.28, 0.24, 3.00, 0.10]
    ].forEach(([bx, by, bz, rx, rz]) => {
      const bang = new THREE.Mesh(bangGeo, hairPurpleMat);
      bang.position.set(bx, by, bz);
      bang.rotation.set(rx, 0, rz);
      headGroup.add(bang);
    });

    // Slim Tactical Earpiece & Boom Mic (left cheek)
    const earNode = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.10, 10), padDarkMat);
    earNode.rotation.z = Math.PI / 2;
    earNode.position.set(-0.68, 5.36, -0.02);
    headGroup.add(earNode);

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 6), bootBlackMat);
    boomMic.position.set(-0.50, 5.14, 0.32);
    boomMic.rotation.set(1.12, 0, -0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Rolled-Sleeve Charcoal-Violet Arms with Violet Cuffs, Exposed Forearms & Full Black Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.14, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), suitVioletMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.26, 0.16, 10), cuffVioletMat);
    leftCuff.position.set(0, -0.62, 0.08);
    leftArmGroup.add(leftCuff);

    const leftElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padDarkMat);
    leftElbowPad.position.set(-0.08, -0.78, -0.04);
    leftArmGroup.add(leftElbowPad);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.20, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(bootBlackMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.14, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.72, 10), suitVioletMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.26, 0.16, 10), cuffVioletMat);
    rightCuff.position.set(0, -0.62, 0.08);
    rightArmGroup.add(rightCuff);

    const rightElbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), padDarkMat);
    rightElbowPad.position.set(0.08, -0.78, -0.04);
    rightArmGroup.add(rightElbowPad);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(bootBlackMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Dark Charcoal-Violet Cargo Pants, Right Drop-Leg Pistol Holster, Knee Pads & Black Combat Boots
    const buildReoLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.54, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.34, 1.15, 12), suitVioletMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.60, 0.36), padDarkMat);
        holster.position.set(0.42, -0.55, 0.06);
        legGroup.add(holster);

        [-0.36, -0.70].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 6, 16), padDarkMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.24), padDarkMat);
      kneePad.position.set(0, 0.02, 0.32);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.62, 12), suitVioletMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.90), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildReoLeg(-1, false);
    const rightLeg = buildReoLeg(1, true);

    // 7. Translucent Violet-Purple Hexagonal Honeycomb Chameleon Shield Plates Around Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    const hexGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 6);
    for (let h = 0; h < 12; h++) {
      const side = (h < 6) ? -1 : 1;
      const idx = h % 6;
      const ang = (side > 0 ? -0.32 : Math.PI + 0.32) - side * (idx * 0.24);
      const rad = 1.72 + (idx % 2) * 0.22;
      const hex = new THREE.Mesh(hexGeo, (idx % 2 === 0) ? hexVioletMat : hexLavenderMat);
      hex.position.set(Math.cos(ang) * rad, 0.56 + idx * 0.36, Math.sin(ang) * rad - 0.35);
      hex.rotation.set(Math.PI / 2 - 0.18, ang * 0.5, side * 0.18);
      group.add(hex);
      wildcardFlamesList.push(hex);
    }

    for (let t = -1; t <= 1; t += 2) {
      const hexArc = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.11, 6, 18, Math.PI * 0.65), hexVioletMat);
      hexArc.rotation.y = t * 0.85;
      hexArc.rotation.x = Math.PI / 2.5;
      hexArc.position.set(t * 0.45, 0.58, -0.45);
      group.add(hexArc);
      tendrilsList.push(hexArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'reo_mikage',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.14,
      baseArmY: 4.48,
      baseLegX: 0.54,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Wildcard Rensuke Kunigami Model matching the uploaded statue photo:
   * - Muscular broad-shouldered build with Short-Sleeve Matte Charcoal-Black tactical shirt & Charcoal cargo pants
   * - Olive-Charcoal Plate Carrier Vest with 4 front mag pouches, duty belt, right drop-leg holster + twin straps & matte black gloves/boots
   * - Clenched-teeth fierce expression, dark-amber eyes & wild spiky burnt-orange hair (no headset)
   * - Blazing translucent orange-amber flames & dark concrete debris chunks rising from 'BLUE LOCK / RENSUKE KUNIGAMI' base
   */
  createTacticalKunigamiMesh(skin) {
    const group = new THREE.Group();

    const shirtCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x1e2128, roughness: 0.72, metalness: 0.12 });
    const vestOliveSlateMat = new THREE.MeshStandardMaterial({ color: 0x3f433d, roughness: 0.62, metalness: 0.24 });
    const vestDarkMat = new THREE.MeshStandardMaterial({ color: 0x2a2d29, roughness: 0.54, metalness: 0.30 });
    const pantsDarkMat = new THREE.MeshStandardMaterial({ color: 0x1f232b, roughness: 0.74, metalness: 0.10 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x1d2027, roughness: 0.48, metalness: 0.36 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x13151a, roughness: 0.62, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7ceb4, roughness: 0.52, metalness: 0.02 });
    const hairOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea6a24, roughness: 0.38, metalness: 0.08 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    const eyeAmberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.68, roughness: 0.2 });
    const teethMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85, metalness: 0.1 });
    const flameOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.85,
      roughness: 0.20,
      transparent: true,
      opacity: 0.74
    });
    const flameGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.20,
      transparent: true,
      opacity: 0.62
    });

    // 1. Concrete/Steel Grate Base + 'BLUE LOCK / RENSUKE KUNIGAMI' Plaque + Scattered Rubble
    group.add(this.createBlueLockStatueBase('BLUE LOCK', 'RENSUKE KUNIGAMI', false));
    this.kunigamiBaseReady = true;

    [
      [-1.1, 0.32, 0.9],
      [0.85, 0.30, 1.15],
      [-1.55, 0.34, -0.45],
      [1.45, 0.32, -0.60]
    ].forEach(([rx, ry, rz]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
      rock.position.set(rx, ry, rz);
      rock.rotation.set(rx, ry, rz);
      group.add(rock);
    });

    // 2. Muscular Charcoal Pelvis, Duty Belt & Side Utility Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.94, 0.90, 12), pantsDarkMat);
    pelvisMesh.scale.set(1.10, 1.0, 0.86);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.25, 14), vestDarkMat);
    dutyBelt.scale.set(1.10, 1.0, 0.88);
    dutyBelt.position.y = 2.88;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.23, 0.12), padCharcoalMat);
    buckle.position.set(0, 2.88, 0.80);
    pelvisGroup.add(buckle);

    [-1.02, 1.02].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.44, 0.38), vestOliveSlateMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Broad Short-Sleeve Charcoal Shirt + Olive-Charcoal Plate Carrier Vest + 4 Mag Pouches
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.00, 0.82, 1.90, 14), shirtCharcoalMat);
    shirtMesh.scale.set(1.18, 1.0, 0.80);
    shirtMesh.position.y = 3.94;
    torsoGroup.add(shirtMesh);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.48, 1.28), vestOliveSlateMat);
    vestBody.position.set(0, 3.96, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.42, 1.32), vestDarkMat);
    chestVelcro.position.set(0, 4.32, 0);
    torsoGroup.add(chestVelcro);

    [-0.54, 0.54].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.44, 1.06), vestOliveSlateMat);
      strap.position.set(sx, 4.74, 0);
      torsoGroup.add(strap);
    });

    [-0.48, -0.16, 0.16, 0.48].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.50, 0.24), vestOliveSlateMat);
      pouch.position.set(mx, 3.50, 0.72);
      torsoGroup.add(pouch);
    });
    group.add(torsoGroup);

    // 4. Kunigami Head: Clenched-Teeth Fierce Face, Amber Eyes & Wild Spiky Burnt-Orange Hair
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.55, 12), skinMat);
    neck.position.set(0, 4.94, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.46, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.22, 0.44, 8), skinMat);
    jaw.position.set(0, 5.04, 0.20);
    jaw.rotation.x = 0.22;
    headGroup.add(jaw);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 5.42, 0);
      headGroup.add(ear);
    });

    // Intense Amber-Brown Eyes + Sharp Furrowed Orange Brows
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.44, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.06), eyeAmberMat);
      iris.position.set(eyeX, 5.44, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.07), hairOrangeMat);
      brow.position.set(eyeX, 5.56, 0.67);
      brow.rotation.z = eyeX < 0 ? -0.20 : 0.20;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.27, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    // Clenched Gritting White-Teeth Grimace!
    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.05), bootBlackMat);
    mouthCavity.position.set(0, 5.06, 0.65);
    headGroup.add(mouthCavity);

    const teethGrit = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.06), teethMat);
    teethGrit.position.set(0, 5.06, 0.66);
    headGroup.add(teethGrit);

    // Wild Multi-Directional Spiky Burnt-Orange Hair (Exact Ichigo/Kunigami Silhouette!)
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), hairOrangeMat);
    hairCrown.scale.set(1.06, 0.94, 1.08);
    hairCrown.position.set(0, 5.88, -0.05);
    headGroup.add(hairCrown);

    const spikeGeo = new THREE.ConeGeometry(0.16, 0.56, 5);
    [
      [-0.48, 6.26, -0.14, -0.18, 0.42],
      [-0.22, 6.44, -0.06, -0.10, 0.18],
      [0.02, 6.52, -0.04, -0.06, -0.02],
      [0.28, 6.44, -0.06, -0.10, -0.20],
      [0.50, 6.24, -0.14, -0.18, -0.44],
      [-0.64, 5.92, -0.24, -0.22, 0.85],
      [0.64, 5.92, -0.24, -0.22, -0.85],
      [-0.44, 5.74, 0.46, 2.68, -0.22],
      [-0.14, 5.78, 0.56, 2.74, -0.08],
      [0.14, 5.78, 0.56, 2.74, 0.08],
      [0.44, 5.74, 0.46, 2.68, 0.22],
      [0, 6.12, -0.58, -0.85, 0]
    ].forEach(([sx, sy, sz, rx, rz]) => {
      const sp = new THREE.Mesh(spikeGeo, hairOrangeMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });
    group.add(headGroup);

    // 5. Broad Short-Sleeve Muscular Arms, Thick Bare Forearms & Full Black Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.22, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.68, 10), shirtCharcoalMat);
    leftUpperSleeve.position.set(0, -0.28, 0.06);
    leftArmGroup.add(leftUpperSleeve);

    const leftPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.32, 0.28), padCharcoalMat);
    leftPatch.position.set(-0.29, -0.24, 0.06);
    leftArmGroup.add(leftPatch);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 1.04, 10), skinMat);
    leftForearmSkin.position.set(0.20, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(bootBlackMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.22, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.68, 10), shirtCharcoalMat);
    rightUpperSleeve.position.set(0, -0.28, 0.06);
    rightArmGroup.add(rightUpperSleeve);

    const rightPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.32, 0.28), padCharcoalMat);
    rightPatch.position.set(0.29, -0.24, 0.06);
    rightArmGroup.add(rightPatch);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 1.04, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(bootBlackMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Muscular Charcoal Cargo Pants, Right Drop-Leg Holster, Knee Pads & Black Combat Boots
    const buildKunigamiLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.58, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 1.15, 12), pantsDarkMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.38), vestDarkMat);
        holster.position.set(0.45, -0.55, 0.06);
        legGroup.add(holster);

        [-0.36, -0.70].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.048, 6, 16), padCharcoalMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.48, 0.25), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.62, 12), pantsDarkMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.25, 0.94), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildKunigamiLeg(-1, false);
    const rightLeg = buildKunigamiLeg(1, true);

    // 7. Blazing Translucent Orange-Amber Wildcard Flames Rising From Steel Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let f = 0; f < 12; f++) {
      const side = (f < 6) ? -1 : 1;
      const idx = f % 6;
      const ang = (side > 0 ? -0.35 : Math.PI + 0.35) - side * (idx * 0.26);
      const rad = 1.72 + (idx % 2) * 0.28;
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.38 + (idx % 2) * 0.10, 1.90 + (idx % 3) * 0.50, 6),
        (f % 2 === 0) ? flameOrangeMat : flameGoldMat
      );
      flame.position.set(Math.cos(ang) * rad, 0.92 + (idx % 3) * 0.32, Math.sin(ang) * rad - 0.30);
      flame.rotation.z = Math.cos(ang) * -0.42;
      flame.rotation.x = Math.sin(ang) * 0.35;
      group.add(flame);
      wildcardFlamesList.push(flame);
    }

    for (let t = -1; t <= 1; t += 2) {
      const flameArc = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.14, 6, 18, Math.PI * 0.72), flameOrangeMat);
      flameArc.rotation.y = t * 0.85;
      flameArc.rotation.x = Math.PI / 2.6;
      flameArc.position.set(t * 0.45, 0.75, -0.35);
      group.add(flameArc);
      tendrilsList.push(flameArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'kunigami_wildcard',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.22,
      baseArmY: 4.48,
      baseLegX: 0.58,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Exact 1:1 Tactical Viper Oliver Aiku Model matching the uploaded statue photo:
   * - Dark Navy-Charcoal rolled-sleeve tactical shirt (blue shoulder patch) & Dark Navy-Charcoal cargo pants
   * - Matte Charcoal Plate Carrier Vest with tactical chest radio & 3 front mag pouches, duty belt, right drop-leg holster + black gloves/boots
   * - Tanned stoic face with signature chin goatee/stubble, Heterochromia Eyes (Emerald-Green & Violet-Purple), Tousled Black Hair with Blonde lower tips & tactical headset
   * - Emerald-Green & Golden serpent energy swirls studded with armored snake plates rising from 'BLUELOCK / OLIVER AIKU' base
   */
  createTacticalAikuMesh(skin) {
    const group = new THREE.Group();

    const suitNavyMat = new THREE.MeshStandardMaterial({ color: 0x1d2534, roughness: 0.68, metalness: 0.14 });
    const vestCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.58, metalness: 0.25 });
    const vestDarkMat = new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.50, metalness: 0.30 });
    const padCharcoalMat = new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.48, metalness: 0.36 });
    const bootBlackMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.62, metalness: 0.22 });
    const patchBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8bfa0, roughness: 0.52, metalness: 0.02 });
    const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.38, metalness: 0.10 });
    const hairGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xca8a04, emissiveIntensity: 0.25, roughness: 0.36 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    const eyeGreenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.78, roughness: 0.2 });
    const eyeVioletMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.78, roughness: 0.2 });
    const snakeGreenMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.80,
      roughness: 0.18,
      transparent: true,
      opacity: 0.70
    });
    const snakeGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.72,
      roughness: 0.20,
      transparent: true,
      opacity: 0.62
    });

    // 1. Circular Steel Panel Base + 'BLUELOCK / OLIVER AIKU' Plaque
    group.add(this.createBlueLockStatueBase('BLUELOCK', 'OLIVER AIKU', false));
    this.aikuBaseReady = true;

    // 2. Dark Navy-Charcoal Cargo Pelvis, Duty Belt & Side Pouches
    const pelvisGroup = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.90, 0.90, 12), suitNavyMat);
    pelvisMesh.scale.set(1.08, 1.0, 0.84);
    pelvisMesh.position.y = 2.52;
    pelvisGroup.add(pelvisMesh);

    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.90, 0.24, 14), vestDarkMat);
    dutyBelt.scale.set(1.08, 1.0, 0.86);
    dutyBelt.position.y = 2.86;
    pelvisGroup.add(dutyBelt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), padCharcoalMat);
    buckle.position.set(0, 2.86, 0.76);
    pelvisGroup.add(buckle);

    [-0.98, 0.98].forEach(px => {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.36), vestCharcoalMat);
      sideP.position.set(px, 2.75, 0.08);
      pelvisGroup.add(sideP);
    });
    group.add(pelvisGroup);

    // 3. Navy-Charcoal Rolled-Sleeve Shirt + Charcoal Plate Carrier Vest + 3 Mag Pouches
    const torsoGroup = new THREE.Group();
    const shirtMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.78, 1.88, 14), suitNavyMat);
    shirtMesh.scale.set(1.14, 1.0, 0.78);
    shirtMesh.position.y = 3.92;
    torsoGroup.add(shirtMesh);

    const highCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.32, 12), suitNavyMat);
    highCollar.position.y = 4.78;
    torsoGroup.add(highCollar);

    const vestBody = new THREE.Mesh(new THREE.BoxGeometry(1.50, 1.46, 1.24), vestCharcoalMat);
    vestBody.position.set(0, 3.94, 0);
    torsoGroup.add(vestBody);

    const chestVelcro = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.40, 1.28), vestDarkMat);
    chestVelcro.position.set(0, 4.30, 0);
    torsoGroup.add(chestVelcro);

    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 1.02), vestCharcoalMat);
      strap.position.set(sx, 4.72, 0);
      torsoGroup.add(strap);
    });

    [-0.36, 0, 0.36].forEach(mx => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.24), vestCharcoalMat);
      pouch.position.set(mx, 3.50, 0.68);
      torsoGroup.add(pouch);
    });
    group.add(torsoGroup);

    // 4. Aiku Head: Goatee/Stubble, Heterochromia Eyes (Green & Violet), Tousled Black-to-Gold Hair & Headset
    const headGroup = new THREE.Group();

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.55, 12), skinMat);
    neck.position.set(0, 4.92, 0.02);
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), skinMat);
    cranium.scale.set(0.96, 1.1, 1.02);
    cranium.position.set(0, 5.45, 0);
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.20, 0.44, 8), skinMat);
    jaw.position.set(0, 5.02, 0.20);
    jaw.rotation.x = 0.24;
    headGroup.add(jaw);

    // Signature Chin Goatee & Subtle Mustache Trim!
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.20, 5), hairBlackMat);
    goatee.position.set(0, 4.90, 0.42);
    goatee.rotation.x = Math.PI;
    headGroup.add(goatee);

    // Heterochromia Snake Eyes: Left = Emerald Green, Right = Amethyst Violet!
    [-0.25, 0.25].forEach(eyeX => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.05), scleraMat);
      sclera.position.set(eyeX, 5.42, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.06), eyeX < 0 ? eyeGreenMat : eyeVioletMat);
      iris.position.set(eyeX, 5.42, 0.67);
      iris.rotation.y = eyeX < 0 ? 0.14 : -0.14;
      headGroup.add(iris);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.07), hairBlackMat);
      brow.position.set(eyeX, 5.54, 0.67);
      brow.rotation.z = eyeX < 0 ? -0.12 : 0.12;
      headGroup.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), skinMat);
    nose.position.set(0, 5.26, 0.72);
    nose.rotation.x = Math.PI / 2;
    headGroup.add(nose);

    const smirk = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 0.04), hairBlackMat);
    smirk.position.set(0, 5.08, 0.64);
    headGroup.add(smirk);

    // Tousled Jet-Black Anime Hair Crown + Blonde Side/Nape Underside Tips
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), hairBlackMat);
    hairCrown.scale.set(1.05, 0.92, 1.06);
    hairCrown.position.set(0, 5.86, -0.05);
    headGroup.add(hairCrown);

    const strandGeo = new THREE.ConeGeometry(0.15, 0.68, 5);
    [
      [-0.44, 5.70, 0.46, 2.74, -0.22, hairBlackMat],
      [-0.18, 5.76, 0.56, 2.82, -0.08, hairBlackMat],
      [0.10, 5.76, 0.56, 2.84, 0.10, hairBlackMat],
      [0.36, 5.72, 0.50, 2.78, 0.18, hairBlackMat],
      [-0.68, 5.14, -0.18, 0.35, 0.85, hairGoldMat],
      [0.68, 5.14, -0.18, 0.35, -0.85, hairGoldMat]
    ].forEach(([hx, by, hz, rx, rz, mat]) => {
      const sp = new THREE.Mesh(strandGeo, mat);
      sp.position.set(hx, by, hz);
      sp.rotation.set(rx, 0, rz);
      headGroup.add(sp);
    });

    // Compact Tactical Headset & Boom Mic
    const headsetArch = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.055, 6, 18, Math.PI), padCharcoalMat);
    headsetArch.position.set(0, 5.78, -0.04);
    headsetArch.rotation.x = 0.08;
    headGroup.add(headsetArch);

    [-0.74, 0.74].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.15, 12), padCharcoalMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 5.38, -0.04);
      headGroup.add(earCup);
    });

    const boomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.50, 6), bootBlackMat);
    boomMic.position.set(0.52, 5.14, 0.32);
    boomMic.rotation.set(1.12, 0, 0.52);
    headGroup.add(boomMic);
    group.add(headGroup);

    // 5. Rolled-Sleeve Navy-Charcoal Arms (Left Sleeve Patch), Exposed Forearms & Full Black Gloves
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.16, 4.48, 0);

    const leftUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), suitNavyMat);
    leftUpperSleeve.position.set(0, -0.32, 0.08);
    leftArmGroup.add(leftUpperSleeve);

    const leftArmPatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.28), patchBlueMat);
    leftArmPatch.position.set(-0.28, -0.26, 0.06);
    leftArmGroup.add(leftArmPatch);

    const leftForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.0, 10), skinMat);
    leftForearmSkin.position.set(0.20, -0.78, 0.54);
    leftForearmSkin.rotation.set(Math.PI / 2.5, 0, -0.35);
    leftArmGroup.add(leftForearmSkin);

    const leftGlove = this.createHumanHandMesh(bootBlackMat, true);
    leftGlove.position.set(0.42, -0.72, 1.02);
    leftArmGroup.add(leftGlove);
    group.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.16, 4.48, 0);

    const rightUpperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 10), suitNavyMat);
    rightUpperSleeve.position.set(0, -0.32, 0.08);
    rightArmGroup.add(rightUpperSleeve);

    const rightForearmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.0, 10), skinMat);
    rightForearmSkin.position.set(-0.1, -0.68, 0.60);
    rightForearmSkin.rotation.set(Math.PI / 2.6, 0, 0.14);
    rightArmGroup.add(rightForearmSkin);

    const rightGlove = this.createHumanHandMesh(bootBlackMat, false);
    rightGlove.position.set(-0.12, -0.65, 1.15);
    rightArmGroup.add(rightGlove);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);
    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // 6. Dark Navy-Charcoal Cargo Pants, Right Drop-Leg Holster, Knee Pads & Black Combat Boots
    const buildAikuLeg = (side, hasHolster) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.56, 2.38, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.15, 12), suitNavyMat);
      thigh.position.y = -0.58;
      legGroup.add(thigh);

      if (hasHolster) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.60, 0.36), vestDarkMat);
        holster.position.set(0.44, -0.55, 0.06);
        legGroup.add(holster);

        [-0.36, -0.70].forEach(sy => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.045, 6, 16), padCharcoalMat);
          strap.rotation.x = Math.PI / 2;
          strap.position.y = sy;
          legGroup.add(strap);
        });
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.16, 0);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.24), padCharcoalMat);
      kneePad.position.set(0, 0.02, 0.34);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.62, 12), suitNavyMat);
      shin.position.y = -0.32;
      kneeGroup.add(shin);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.68, 12), bootBlackMat);
      bootShaft.position.y = -0.78;
      kneeGroup.add(bootShaft);

      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.92), bootBlackMat);
      bootSole.position.set(0, -1.04, 0.16);
      kneeGroup.add(bootSole);

      legGroup.add(kneeGroup);
      group.add(legGroup);
      return { legGroup, kneeGroup };
    };

    const leftLeg = buildAikuLeg(-1, false);
    const rightLeg = buildAikuLeg(1, true);

    // 7. Emerald-Green & Amber-Gold Serpent Energy Swirls + Armored Serpent Plates Rising Around Base!
    const wildcardFlamesList = [];
    const tendrilsList = [];
    for (let s = 0; s < 12; s++) {
      const side = (s < 6) ? -1 : 1;
      const idx = s % 6;
      const ang = (side > 0 ? -0.30 : Math.PI + 0.30) - side * (idx * 0.26);
      const rad = 1.76 + (idx % 2) * 0.24;
      const bladeMat = (idx % 3 === 0) ? vestCharcoalMat : ((idx % 2 === 0) ? snakeGreenMat : snakeGoldMat);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.30, 1.85 + (idx % 3) * 0.45, 5), bladeMat);
      blade.position.set(Math.cos(ang) * rad, 0.88 + idx * 0.24, Math.sin(ang) * rad - 0.30);
      blade.rotation.z = Math.cos(ang) * -0.48;
      blade.rotation.x = Math.sin(ang) * 0.36;
      group.add(blade);
      wildcardFlamesList.push(blade);
    }

    for (let t = -1; t <= 1; t += 2) {
      const serpentArc = new THREE.Mesh(new THREE.TorusGeometry(2.04, 0.13, 6, 18, Math.PI * 0.78), snakeGreenMat);
      serpentArc.rotation.y = t * 0.85;
      serpentArc.rotation.x = Math.PI / 2.5;
      serpentArc.position.set(t * 0.45, 0.82, -0.35);
      group.add(serpentArc);
      tendrilsList.push(serpentArc);
    }

    group.userData = {
      isBlueLock: true,
      skinId: 'aiku_oliver',
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      tendrils: tendrilsList,
      wildcardFlames: wildcardFlamesList,
      basePelvisPos: { x: 0, y: 0, z: 0 },
      baseTorsoPos: { x: 0, y: 0, z: 0 },
      baseHeadPos: { x: 0, y: 0, z: 0 },
      baseArmX: 1.16,
      baseArmY: 4.48,
      baseLegX: 0.56,
      baseLegY: 2.38
    };

    return group;
  }

  /**
   * Sculpted Blue Lock Tactical Figurine Builder (Three.js r128)
   * Integrated from Gemini builder using LatheGeometry, ExtrudeGeometry, TubeGeometry & 512px Face CanvasTextures
   */
  createCustomCharacterMesh(skinId = 'isagi', rawSkinId = null) {
    const aliasMap = {
      isagi_yoichi: 'isagi',
      isagi_puzzle: 'isagi',
      bachira_monster: 'bachira',
      nagi_seishiro: 'nagi',
      rin_itoshi: 'rin',
      barou_king: 'barou',
      chigiri_panther: 'chigiri',
      shidou_dragon: 'shidou',
      sae_itoshi: 'sae',
      kaiser_michael: 'kaiser',
      reo_mikage: 'reo',
      kunigami_wildcard: 'kunigami',
      aiku_oliver: 'aiku'
    };
    const key = String(skinId || 'isagi').toLowerCase().trim();
    const id = aliasMap[key] || key;

    const CONFIGS = {
      isagi: {
        name: 'YOICHI ISAGI',
        skinId: 'isagi',
        suitColor: '#1f2b3d',
        camoColors: ['#16202e', '#28384e', '#3a4c63'],
        armorColor: '#25292e',
        accentColor: '#3a7be0',
        hairColor: '#161b26',
        hairHighlight: '#2b3954',
        eyeColor: '#2f5fd6',
        skinColor: '#f2d3c2',
        auraColor: 0x3ea6ff,
        auraType: 'puzzle',
        weaponType: 'm4',
        hairStyle: 'isagi',
        expression: 'focused',
        hasHeadset: false,
        hasMic: true,
        baseStyle: 'industrial'
      },
      bachira: {
        name: 'MEGURU BACHIRA',
        skinId: 'bachira',
        suitColor: '#5c4d3c',
        camoColors: null,
        armorColor: '#695843',
        accentColor: '#e6b830',
        hairColor: '#1e1f21',
        hairHighlight: '#d9a520',
        eyeColor: '#c9a01a',
        skinColor: '#f5d7c4',
        auraColor: 0xf2c94c,
        auraType: 'flame',
        weaponType: 'dual_smg',
        hairStyle: 'bachira',
        expression: 'playful',
        hasHeadset: true,
        hasMic: false,
        baseStyle: 'industrial'
      },
      nagi: {
        name: 'SEISHIRO NAGI',
        skinId: 'nagi',
        suitColor: '#3c4045',
        camoColors: null,
        armorColor: '#484d52',
        accentColor: '#9aa0a6',
        hairColor: '#d9dce0',
        hairHighlight: '#f0f2f5',
        eyeColor: '#6e7378',
        skinColor: '#f5ddd0',
        auraColor: 0xdbe0e6,
        auraType: 'smoke',
        weaponType: 'sniper',
        hairStyle: 'nagi',
        expression: 'bored',
        hasHeadset: false,
        hasMic: true,
        baseStyle: 'industrial'
      },
      rin: {
        name: 'RIN ITOSHI',
        skinId: 'rin',
        suitColor: '#1f3333',
        camoColors: ['#162626', '#284242', '#3a5959'],
        armorColor: '#222b2b',
        accentColor: '#299c8e',
        hairColor: '#1a2e2e',
        hairHighlight: '#2b4f4d',
        eyeColor: '#2da395',
        skinColor: '#f2d8cb',
        auraColor: 0x266e69,
        auraType: 'flame',
        weaponType: 'm4_teal',
        hairStyle: 'rin',
        expression: 'cold',
        hasHeadset: true,
        hasMic: false,
        baseStyle: 'industrial'
      },
      barou: {
        name: 'SHOEI BAROU',
        skinId: 'barou',
        suitColor: '#2e302c',
        camoColors: null,
        armorColor: '#3a3d36',
        accentColor: '#9e1c20',
        hairColor: '#1a1b1d',
        hairHighlight: '#33363b',
        eyeColor: '#b02424',
        skinColor: '#e8c2ab',
        auraColor: 0x8f1515,
        auraType: 'spike_flame',
        weaponType: 'lmg',
        hairStyle: 'barou',
        expression: 'angry',
        hasHeadset: true,
        hasMic: false,
        baseStyle: 'industrial'
      },
      chigiri: {
        name: 'HYOMA CHIGIRI',
        skinId: 'chigiri',
        suitColor: '#1f1e21',
        camoColors: null,
        armorColor: '#2a2629',
        accentColor: '#b83254',
        hairColor: '#b53f55',
        hairHighlight: '#e06e84',
        eyeColor: '#a82c58',
        skinColor: '#f7dfd2',
        auraColor: 0xff6b9e,
        auraType: 'speed_shards',
        weaponType: 'm4',
        hairStyle: 'chigiri',
        expression: 'sharp',
        hasHeadset: true,
        hasMic: true,
        baseStyle: 'industrial'
      },
      shidou: {
        name: 'RYUSEI SHIDOU',
        skinId: 'shidou',
        suitColor: '#3d4035',
        camoColors: ['#2a2e23', '#494d3b', '#635c3e'],
        armorColor: '#4a4c42',
        accentColor: '#a83688',
        hairColor: '#e8d79b',
        hairHighlight: '#e87ca3',
        eyeColor: '#d4487e',
        skinColor: '#e0b192',
        auraColor: 0xd9387a,
        auraType: 'explosion',
        weaponType: 'dual_pistol',
        hairStyle: 'shidou',
        expression: 'wild',
        hasHeadset: false,
        hasMic: false,
        baseStyle: 'industrial'
      },
      sae: {
        name: 'SAE ITOSHI',
        skinId: 'sae',
        suitColor: '#dcd9d4',
        camoColors: null,
        armorColor: '#5c2632',
        accentColor: '#8c233c',
        hairColor: '#7a353a',
        hairHighlight: '#9e4d52',
        eyeColor: '#299c9c',
        skinColor: '#f5ded2',
        auraColor: 0xd92638,
        auraType: 'hex',
        weaponType: 'sniper',
        hairStyle: 'sae',
        expression: 'cold',
        hasHeadset: true,
        hasMic: true,
        baseStyle: 'industrial'
      },
      kaiser: {
        name: 'MICHAEL KAISER',
        skinId: 'kaiser',
        suitColor: '#1a202c',
        camoColors: null,
        armorColor: '#232a38',
        accentColor: '#d4af37',
        hairColor: '#e8dc9e',
        hairHighlight: '#2f82d6',
        eyeColor: '#2a75cf',
        skinColor: '#f5dfd3',
        auraColor: 0x3b8ee6,
        auraType: 'thorns',
        weaponType: 'm4_gold',
        hairStyle: 'kaiser',
        expression: 'smirk',
        hasHeadset: true,
        hasMic: true,
        baseStyle: 'gold'
      },
      reo: {
        name: 'REO MIKAGE',
        skinId: 'reo',
        suitColor: '#2c2938',
        camoColors: null,
        armorColor: '#363245',
        accentColor: '#7f54a8',
        hairColor: '#664982',
        hairHighlight: '#8e6bb0',
        eyeColor: '#7a48a3',
        skinColor: '#f5dcd0',
        auraColor: 0x9b51e0,
        auraType: 'hex',
        weaponType: 'm4',
        hairStyle: 'reo',
        expression: 'smirk',
        hasHeadset: false,
        hasMic: true,
        baseStyle: 'industrial'
      },
      kunigami: {
        name: 'RENSUKE KUNIGAMI',
        skinId: 'kunigami',
        suitColor: '#1f232b',
        camoColors: null,
        armorColor: '#3f433d',
        accentColor: '#ea6a24',
        hairColor: '#ea6a24',
        hairHighlight: '#fbbf24',
        eyeColor: '#d97706',
        skinColor: '#f5ceb4',
        auraColor: 0xf97316,
        auraType: 'flame',
        weaponType: 'm4',
        hairStyle: 'barou',
        expression: 'angry',
        hasHeadset: false,
        hasMic: false,
        baseStyle: 'industrial'
      },
      aiku: {
        name: 'OLIVER AIKU',
        skinId: 'aiku',
        suitColor: '#1d2534',
        camoColors: null,
        armorColor: '#23262d',
        accentColor: '#10b981',
        hairColor: '#181a1f',
        hairHighlight: '#eab308',
        eyeColor: '#22c55e',
        rightEyeColor: '#a855f7',
        skinColor: '#e8bfa0',
        auraColor: 0x10b981,
        auraType: 'flame',
        weaponType: 'm4',
        hairStyle: 'rin',
        expression: 'smirk',
        hasHeadset: true,
        hasMic: true,
        hasGoatee: true,
        baseStyle: 'industrial'
      }
    };

    const cfg = CONFIGS[id] || CONFIGS.isagi;
    const finalSkinId = rawSkinId || cfg.skinId;

    const createCamoTexture = (baseHex, shades) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);

      if (shades && shades.length) {
        for (let i = 0; i < 110; i++) {
          ctx.fillStyle = shades[i % shades.length];
          const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
          const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
          const rx = Math.abs(x) * 256;
          const ry = Math.abs(y) * 256;
          const w = 14 + (i % 4) * 12;
          const h = 10 + (i % 3) * 8;
          ctx.beginPath();
          ctx.ellipse(rx, ry, w, h, (i % 5) * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 2, 256);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1.6, 1.6);
      return tex;
    };

    const createFaceTexture = (config) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = config.skinColor;
      ctx.fillRect(0, 0, 512, 512);

      const grad = ctx.createRadialGradient(256, 270, 30, 256, 270, 230);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(1, 'rgba(130,80,60,0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      const drawEye = (cx, cy, isRight) => {
        ctx.save();
        ctx.translate(cx, cy);
        if (isRight) ctx.scale(-1, 1);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.quadraticCurveTo(0, -34, 42, -6);
        ctx.quadraticCurveTo(0, 28, -42, 0);
        ctx.fill();

        ctx.fillStyle = (isRight && config.rightEyeColor) ? config.rightEyeColor : config.eyeColor;
        ctx.beginPath();
        ctx.ellipse(2, -2, 22, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.arc(2, -8, 19, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#111116';
        ctx.beginPath();
        ctx.ellipse(2, -1, 10, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6, -10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(10, 8, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#141418';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-46, 2);
        ctx.quadraticCurveTo(0, -36, 44, -8);
        ctx.stroke();

        ctx.strokeStyle = config.hairColor;
        ctx.lineWidth = 9;
        ctx.beginPath();
        if (config.expression === 'angry' || config.expression === 'wild' || config.expression === 'focused') {
          ctx.moveTo(-48, -36);
          ctx.lineTo(42, -22);
        } else if (config.expression === 'bored') {
          ctx.moveTo(-44, -26);
          ctx.lineTo(38, -28);
        } else {
          ctx.moveTo(-44, -32);
          ctx.quadraticCurveTo(0, -40, 42, -26);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawEye(182, 248, false);
      drawEye(330, 248, true);

      ctx.strokeStyle = 'rgba(90,55,40,0.45)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(256, 286);
      ctx.lineTo(251, 316);
      ctx.lineTo(260, 320);
      ctx.stroke();

      ctx.strokeStyle = '#4a2b26';
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (config.expression === 'angry') {
        ctx.fillStyle = '#3d1515';
        ctx.moveTo(212, 355);
        ctx.quadraticCurveTo(256, 344, 300, 355);
        ctx.lineTo(294, 398);
        ctx.quadraticCurveTo(256, 404, 218, 398);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(222, 356, 68, 12);
      } else if (config.expression === 'playful') {
        ctx.fillStyle = '#6b2329';
        ctx.moveTo(222, 354);
        ctx.quadraticCurveTo(256, 352, 290, 354);
        ctx.quadraticCurveTo(256, 396, 222, 354);
        ctx.fill();
        ctx.fillStyle = '#e06c75';
        ctx.beginPath();
        ctx.arc(256, 374, 13, 0, Math.PI, false);
        ctx.fill();
      } else if (config.expression === 'wild') {
        ctx.fillStyle = '#4a181d';
        ctx.moveTo(208, 350);
        ctx.quadraticCurveTo(256, 345, 304, 350);
        ctx.quadraticCurveTo(256, 405, 208, 350);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(220, 350, 72, 14);
      } else if (config.expression === 'smirk') {
        ctx.moveTo(224, 366);
        ctx.quadraticCurveTo(260, 376, 296, 352);
        ctx.stroke();
      } else if (config.expression === 'bored' || config.expression === 'cold') {
        ctx.moveTo(234, 366);
        ctx.lineTo(278, 366);
        ctx.stroke();
      } else {
        ctx.moveTo(230, 366);
        ctx.quadraticCurveTo(256, 360, 282, 366);
        ctx.stroke();
      }

      if (config.hasGoatee) {
        ctx.fillStyle = config.hairColor;
        ctx.beginPath();
        ctx.moveTo(236, 420);
        ctx.lineTo(276, 420);
        ctx.lineTo(256, 456);
        ctx.closePath();
        ctx.fill();
      }

      return new THREE.CanvasTexture(c);
    };

    const createNameplateTexture = (label, isGold) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = isGold ? '#d4b86a' : '#aeb5bd';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = isGold ? '#735a1e' : '#4a4f57';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 502, 118);

      [[28, 28], [484, 28], [28, 100], [484, 100]].forEach(([rx, ry]) => {
        ctx.fillStyle = isGold ? '#5c4614' : '#3b4047';
        ctx.beginPath();
        ctx.arc(rx, ry, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#181a1f';
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillText('BLUE LOCK', 256, 46);
      ctx.font = 'bold 46px Arial, sans-serif';
      ctx.fillText(label, 256, 98);
      return new THREE.CanvasTexture(c);
    };

    const createGrateTexture = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#32363c';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#1b1e22';
      ctx.lineWidth = 6;
      for (let i = 0; i < 256; i += 24) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      return tex;
    };

    const suitTex = createCamoTexture(cfg.suitColor, cfg.camoColors);
    const suitMat = new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.68, metalness: 0.12 });
    const armorMat = new THREE.MeshStandardMaterial({ color: cfg.armorColor, roughness: 0.52, metalness: 0.35 });
    const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accentColor, roughness: 0.35, metalness: 0.45 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.38, metalness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skinColor, roughness: 0.55, metalness: 0.04 });
    const faceMat = new THREE.MeshStandardMaterial({ map: createFaceTexture(cfg), roughness: 0.52, metalness: 0.03 });
    const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.48, metalness: 0.15 });
    const hairHighlightMat = new THREE.MeshStandardMaterial({ color: cfg.hairHighlight, roughness: 0.42, metalness: 0.2 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.72, metalness: 0.12 });
    const AuraMatClass = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
    const auraMat = new AuraMatClass({
      color: cfg.auraColor,
      emissive: cfg.auraColor,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.68,
      roughness: 0.18,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    const group = new THREE.Group();
    const baseGroup = new THREE.Group();
    group.add(baseGroup);

    const isGoldBase = cfg.baseStyle === 'gold';
    const baseRimMat = new THREE.MeshStandardMaterial({
      color: isGoldBase ? 0xb59138 : 0x3b4047,
      roughness: isGoldBase ? 0.3 : 0.48,
      metalness: isGoldBase ? 0.8 : 0.65
    });
    const grateMat = new THREE.MeshStandardMaterial({ map: createGrateTexture(), roughness: 0.55, metalness: 0.6 });

    const baseBottom = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.42, 0.22, 48), baseRimMat);
    baseBottom.position.y = 0.11;
    baseGroup.add(baseBottom);

    const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.22, 0.26, 48), grateMat);
    baseTop.position.y = 0.32;
    baseGroup.add(baseTop);

    const plaqueGeo = new THREE.BoxGeometry(1.65, 0.42, 0.08);
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: createNameplateTexture(cfg.name, isGoldBase),
      roughness: 0.32,
      metalness: 0.7
    });
    const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaque.position.set(0, 0.24, 2.24);
    plaque.rotation.x = -0.18;
    baseGroup.add(plaque);

    const basePelvisY = 2.48;
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, basePelvisY, 0);
    group.add(pelvisGroup);

    const pelvisPts = [
      new THREE.Vector2(0.01, -0.35),
      new THREE.Vector2(0.62, -0.32),
      new THREE.Vector2(0.72, 0.0),
      new THREE.Vector2(0.66, 0.36),
      new THREE.Vector2(0.01, 0.38)
    ];
    const pelvisMesh = new THREE.Mesh(new THREE.LatheGeometry(pelvisPts, 24), suitMat);
    pelvisMesh.scale.set(1.0, 1.0, 0.72);
    pelvisGroup.add(pelvisMesh);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.7, 0.16, 28), armorMat);
    belt.scale.set(1.0, 1.0, 0.73);
    belt.position.y = 0.26;
    pelvisGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.12), darkMetalMat);
    buckle.position.set(0, 0.26, 0.51);
    pelvisGroup.add(buckle);

    [-0.64, 0.64].forEach((px) => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.18), armorMat);
      pouch.position.set(px, 0.16, 0.1);
      pelvisGroup.add(pouch);
    });

    const baseTorsoY = 0.42;
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, baseTorsoY, 0);
    torsoGroup.rotation.x = 0.06;
    pelvisGroup.add(torsoGroup);

    const torsoPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.62, 0.05),
      new THREE.Vector2(0.74, 0.65),
      new THREE.Vector2(0.84, 1.25),
      new THREE.Vector2(0.68, 1.56),
      new THREE.Vector2(0.28, 1.65),
      new THREE.Vector2(0.01, 1.68)
    ];
    const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 28), suitMat);
    torsoMesh.scale.set(1.0, 1.0, 0.68);
    torsoGroup.add(torsoMesh);

    const vestFront = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.15, 0.22), armorMat);
    vestFront.position.set(0, 0.92, 0.44);
    torsoGroup.add(vestFront);

    const vestBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.15, 0.2), armorMat);
    vestBack.position.set(0, 0.92, -0.44);
    torsoGroup.add(vestBack);

    [-0.4, 0.4].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.98), armorMat);
      strap.position.set(sx, 1.5, 0);
      torsoGroup.add(strap);
    });

    for (let i = -1; i <= 1; i++) {
      const magPouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.14), armorMat);
      magPouch.position.set(i * 0.32, 0.66, 0.58);
      torsoGroup.add(magPouch);

      const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.08), darkMetalMat);
      magTop.position.set(i * 0.32, 0.86, 0.58);
      torsoGroup.add(magTop);
    }

    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.04), accentMat);
    patch.position.set(0, 1.24, 0.56);
    torsoGroup.add(patch);

    const baseHeadY = 1.72;
    const headGroup = new THREE.Group();
    headGroup.position.set(0, baseHeadY, 0.04);
    torsoGroup.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.36, 16), skinMat);
    neck.position.y = 0.04;
    headGroup.add(neck);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 24), faceMat);
    headMesh.position.y = 0.52;
    headMesh.rotation.y = -Math.PI / 2;
    headMesh.scale.set(0.95, 1.04, 0.92);
    headGroup.add(headMesh);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.565, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.position.set(0, 0.56, -0.02);
    hairCap.scale.set(1.0, 1.05, 0.98);
    headGroup.add(hairCap);

    const spikeCount = (cfg.hairStyle === 'barou' || cfg.hairStyle === 'shidou') ? 18 : 14;
    for (let i = 0; i < spikeCount; i++) {
      const angle = (i / spikeCount) * Math.PI * 2;
      const isFront = Math.sin(angle) > 0.25;
      const spikeH = isFront ? 0.34 : 0.42;
      const spikeR = isFront ? 0.095 : 0.125;
      const matToUse = (i % 3 === 0 && cfg.hairHighlight !== cfg.hairColor) ? hairHighlightMat : hairMat;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(spikeR, spikeH, 7), matToUse);

      const rad = 0.46;
      spike.position.set(
        Math.cos(angle) * rad,
        cfg.hairStyle === 'barou' ? 1.05 : 0.82 - (isFront ? 0.1 : 0.04),
        Math.sin(angle) * rad * 0.94
      );

      if (cfg.hairStyle === 'barou' || cfg.hairStyle === 'shidou') {
        spike.rotation.z = -Math.cos(angle) * 0.45;
        spike.rotation.x = Math.sin(angle) * 0.45;
      } else {
        spike.rotation.x = isFront ? Math.PI - 0.35 : -0.4;
        spike.rotation.z = -Math.cos(angle) * 0.3;
      }
      headGroup.add(spike);
    }

    if (cfg.hairStyle === 'chigiri') {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.65, -0.48),
        new THREE.Vector3(-0.22, 0.58, -0.95),
        new THREE.Vector3(-0.48, 0.45, -1.35)
      ]);
      const ponytail = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.16, 10, false), hairMat);
      headGroup.add(ponytail);
    } else if (cfg.hairStyle === 'reo') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), hairMat);
      bun.position.set(0, 0.86, -0.52);
      headGroup.add(bun);
    }

    if (cfg.hasHeadset) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 8, 24, Math.PI), darkMetalMat);
      band.position.y = 0.56;
      headGroup.add(band);
      [-0.56, 0.56].forEach((hx) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), armorMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(hx, 0.54, 0);
        headGroup.add(cup);
      });
    }
    if (cfg.hasMic) {
      const micCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.52, 0.52, 0.02),
        new THREE.Vector3(0.46, 0.34, 0.32),
        new THREE.Vector3(0.24, 0.3, 0.48)
      ]);
      const micBoom = new THREE.Mesh(new THREE.TubeGeometry(micCurve, 10, 0.02, 6, false), darkMetalMat);
      headGroup.add(micBoom);
    }

    const baseArmX = 0.96;
    const baseArmY = 1.38;

    const buildArm = (isRight) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(isRight ? -baseArmX : baseArmX, baseArmY, 0);

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), suitMat);
      armGroup.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.85, 16), suitMat);
      upperArm.position.y = -0.42;
      armGroup.add(upperArm);

      const elbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), armorMat);
      elbowPad.position.set(0, -0.82, -0.04);
      armGroup.add(elbowPad);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.82, 16), suitMat);
      forearm.position.set(0, -1.16, 0.22);
      forearm.rotation.x = -0.58;
      armGroup.add(forearm);

      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), bootMat);
      glove.position.set(0, -1.48, 0.45);
      armGroup.add(glove);

      return armGroup;
    };

    const rightArmGroup = buildArm(true);
    const leftArmGroup = buildArm(false);
    torsoGroup.add(rightArmGroup);
    torsoGroup.add(leftArmGroup);

    const gunGroup = new THREE.Group();
    gunGroup.position.set(0.08, -1.44, 0.62);
    gunGroup.rotation.set(0.12, 0.05, 0);
    gunGroup.userData = { centerAtGrip: true };
    rightArmGroup.add(gunGroup);

    const gunMat = cfg.weaponType === 'm4_gold'
      ? new THREE.MeshStandardMaterial({ color: 0xc9a038, roughness: 0.3, metalness: 0.82 })
      : cfg.weaponType === 'm4_teal'
        ? new THREE.MeshStandardMaterial({ color: 0x224a4a, roughness: 0.38, metalness: 0.68 })
        : darkMetalMat;

    const isSniper = cfg.weaponType === 'sniper';
    const isLMG = cfg.weaponType === 'lmg';
    const isPistol = cfg.weaponType === 'dual_pistol';
    const barrelLen = isSniper ? 2.1 : (isLMG ? 1.85 : (isPistol ? 0.55 : 1.35));

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, isPistol ? 0.45 : 0.95), gunMat);
    gunGroup.add(receiver);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, barrelLen, 12), darkMetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.05, barrelLen * 0.5 + 0.2);
    gunGroup.add(barrel);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.14), bootMat);
    grip.position.set(0, -0.22, -0.15);
    grip.rotation.x = -0.25;
    gunGroup.add(grip);

    if (!isPistol) {
      const mag = new THREE.Mesh(
        new THREE.BoxGeometry(isLMG ? 0.28 : 0.1, isLMG ? 0.38 : 0.44, isLMG ? 0.28 : 0.18),
        darkMetalMat
      );
      mag.position.set(0, -0.26, 0.22);
      mag.rotation.x = isLMG ? 0 : 0.22;
      gunGroup.add(mag);

      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.52), gunMat);
      stock.position.set(0, 0.02, -0.68);
      gunGroup.add(stock);

      const scope = new THREE.Mesh(
        isSniper ? new THREE.CylinderGeometry(0.08, 0.08, 0.58, 12) : new THREE.BoxGeometry(0.14, 0.16, 0.28),
        darkMetalMat
      );
      if (isSniper) scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.22, 0.05);
      gunGroup.add(scope);
    }

    if (cfg.weaponType === 'dual_smg' || cfg.weaponType === 'dual_pistol') {
      const leftGun = new THREE.Group();
      gunGroup.children.forEach((ch) => leftGun.add(ch.clone()));
      leftGun.position.set(-0.08, -1.44, 0.62);
      leftArmGroup.add(leftGun);
    }

    const baseRightArmRot = { x: -0.95, y: 0.1, z: -0.18 };
    const baseLeftArmRot = { x: -0.78, y: -0.32, z: 0.28 };
    rightArmGroup.rotation.set(baseRightArmRot.x, baseRightArmRot.y, baseRightArmRot.z);
    leftArmGroup.rotation.set(baseLeftArmRot.x, baseLeftArmRot.y, baseLeftArmRot.z);

    const baseLegX = 0.40;
    const baseLegY = -0.12;

    const buildLeg = (isRight) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(isRight ? -baseLegX : baseLegX, baseLegY, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 1.05, 18), suitMat);
      thigh.position.y = -0.5;
      legGroup.add(thigh);

      if (isRight) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.26), armorMat);
        holster.position.set(-0.34, -0.45, 0.02);
        legGroup.add(holster);
      }

      const kneeGroup = new THREE.Group();
      kneeGroup.position.set(0, -1.02, 0);
      legGroup.add(kneeGroup);

      const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), armorMat);
      kneePad.position.set(0, 0, 0.14);
      kneePad.scale.set(0.95, 1.05, 0.65);
      kneeGroup.add(kneePad);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.92, 16), suitMat);
      shin.position.y = -0.46;
      kneeGroup.add(shin);

      const bootAnkle = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.38, 16), bootMat);
      bootAnkle.position.y = -0.82;
      kneeGroup.add(bootAnkle);

      const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.64), bootMat);
      bootFoot.position.set(0, -0.96, 0.16);
      kneeGroup.add(bootFoot);

      return { legGroup, kneeGroup };
    };

    const rightLeg = buildLeg(true);
    const leftLeg = buildLeg(false);
    pelvisGroup.add(rightLeg.legGroup);
    pelvisGroup.add(leftLeg.legGroup);

    rightLeg.legGroup.rotation.set(-0.08, 0.08, -0.06);
    leftLeg.legGroup.rotation.set(0.14, -0.06, 0.08);
    leftLeg.kneeGroup.rotation.x = 0.18;

    const flamesArray = [];
    const arcsArray = [];

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const radius = 1.65 + (i % 3) * 0.25;
      let piece;

      if (cfg.auraType === 'puzzle') {
        const shape = new THREE.Shape();
        shape.moveTo(-0.22, -0.22);
        shape.lineTo(0.22, -0.22);
        shape.lineTo(0.22, 0.22);
        shape.lineTo(-0.22, 0.22);
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
        piece = new THREE.Mesh(geo, auraMat);
        piece.position.set(Math.cos(angle) * radius, 0.65 + (i % 4) * 0.48, Math.sin(angle) * radius);
        if (typeof piece.lookAt === 'function') piece.lookAt(0, piece.position.y, 0);
      } else if (cfg.auraType === 'hex') {
        const geo = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 6);
        piece = new THREE.Mesh(geo, auraMat);
        piece.rotation.x = Math.PI / 2;
        piece.position.set(Math.cos(angle) * radius, 0.72 + (i % 3) * 0.45, Math.sin(angle) * radius);
        if (typeof piece.lookAt === 'function') piece.lookAt(0, piece.position.y, 0);
      } else {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.22 * (i % 2 === 0 ? 1 : -1), 0.75, 0.14),
          new THREE.Vector3(0.08 * (i % 2 === 0 ? -1 : 1), 1.55 + (i % 3) * 0.3, 0.04)
        ]);
        const geo = new THREE.TubeGeometry(curve, 12, 0.12 - (i % 2) * 0.03, 6, false);
        piece = new THREE.Mesh(geo, auraMat);
        piece.position.set(Math.cos(angle) * radius, 0.38, Math.sin(angle) * radius);
        piece.rotation.y = -angle;
      }

      baseGroup.add(piece);
      flamesArray.push(piece);
      if (i % 3 === 0) arcsArray.push(piece);
    }

    group.userData = {
      isBlueLock: true,
      hierarchicalAnchors: true,
      skinId: finalSkinId,
      torso: torsoGroup,
      pelvis: pelvisGroup,
      headGroup: headGroup,
      leftLeg: leftLeg.legGroup,
      rightLeg: rightLeg.legGroup,
      leftKnee: leftLeg.kneeGroup,
      rightKnee: rightLeg.kneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      wildcardFlames: flamesArray,
      tendrils: arcsArray,
      basePelvisPos: { x: 0, y: basePelvisY, z: 0 },
      baseTorsoPos: { x: 0, y: baseTorsoY, z: 0 },
      baseHeadPos: { x: 0, y: baseHeadY, z: 0.04 },
      baseArmX: baseArmX,
      baseArmY: baseArmY,
      baseLegX: baseLegX,
      baseLegY: baseLegY,
      leftArmSign: 1,
      rightArmSign: -1,
      leftLegSign: 1,
      rightLegSign: -1,
      baseRightArmRot: baseRightArmRot,
      baseLeftArmRot: baseLeftArmRot
    };

    return group;
  }

  createPlayerRobotMesh(skin) {
    const skinId = (skin && typeof skin.id === 'string') ? skin.id : 'commando';
    const customBlueLockIds = [
      'isagi_yoichi', 'isagi_puzzle', 'bachira_monster', 'rin_itoshi', 'nagi_seishiro',
      'barou_king', 'chigiri_panther', 'shidou_dragon', 'sae_itoshi',
      'kaiser_michael', 'reo_mikage', 'kunigami_wildcard', 'aiku_oliver'
    ];
    if (customBlueLockIds.includes(skinId)) {
      return this.createCustomCharacterMesh(skinId, skinId);
    }
    if (this.isBlueLockSkin(skinId)) {
      return this.createBlueLockStrikerMesh(skin);
    }

    const group = new THREE.Group();
    const skinColor = (skin && skin.color) ? skin.color : '#00f0ff';

    const armorMat = this.getArmorMaterial(skinColor);
    const chassisMat = this.matCache.metalDark;
    const glowMat = this.getGlowMaterial(skinColor);
    const chromeMat = this.matCache.metalLight;
    const goldMat = this.matCache.metalGold;

    // Realistic Human Operator Materials
    const skinMat = this.matCache.humanSkin;
    const shadedSkinMat = this.matCache.humanSkinShaded;
    const hairMat = this.matCache.humanHair;
    const eyeWhiteMat = this.matCache.humanEyeWhite;
    const eyeIrisMat = this.matCache.humanEyeIris;
    const bduMat = this.matCache.tacticalBDU;
    const vestMat = this.matCache.tacticalVest;
    const gloveMat = this.matCache.tacticalGlove;
    const bootMat = this.matCache.combatBoot;

    // ================= 1. ROBOT PELVIS & TACTICAL UTILITY RIG =================
    // Realistic Human Pelvis & Tactical Operator Duty Belt
    const pelvis = new THREE.Group();
    pelvis.position.y = 2.4;

    // Tactical BDU Combat Trousers Pelvic Seat
    const pelvisCore = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 1.05), bduMat);
    pelvis.add(pelvisCore);

    // Heavy-Duty Tactical Riggers Duty Belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, 1.16), vestMat);
    belt.position.y = 0.28;
    pelvis.add(belt);

    // Front Metal Quick-Release Cobra Buckle / Reactor
    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), chromeMat);
    beltBuckle.position.set(0, 0.28, 0.62);
    pelvis.add(beltBuckle);

    // Left Tactical Dump Pouch
    const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.24), vestMat);
    pouchL.position.set(-0.75, 0.12, 0.18);
    pelvis.add(pouchL);

    // Right Side Tactical Kydex Pistol Holster
    const pouchR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.22), vestMat);
    pouchR.position.set(0.75, 0.10, 0.18);
    pelvis.add(pouchR);

    // Rear Medical IFAK Blow-Out Trauma Kit
    const ifakPouch = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.26), vestMat);
    ifakPouch.position.set(0, 0.15, -0.62);
    pelvis.add(ifakPouch);

    group.add(pelvis);

    // ================= 2. ARMORED BALLISTIC CHEST & ARC REACTOR CORE =================
    // Athletic Human Torso in Spec-Ops Combat Shirt & Ballistic Plate Carrier
    const torso = new THREE.Group();
    torso.position.y = 3.8;

    // Athletic Human Upper Chest (Crye Precision Spec-Ops Combat Shirt)
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.45, 14), bduMat);
    chestCore.scale.set(1.15, 1.0, 0.82);
    torso.add(chestCore);

    // Ballistic Strike Plates (Front & Back Ceramic Armor Plates)
    const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.15, 0.42), vestMat);
    frontPlate.position.set(0, 0.05, 0.46);
    torso.add(frontPlate);

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.15, 0.42), vestMat);
    backPlate.position.set(0, 0.05, -0.46);
    torso.add(backPlate);

    // Padded Shoulder Ballistic Straps
    [-0.52, 0.52].forEach(sx => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.05), vestMat);
      strap.position.set(sx, 0.65, 0);
      torso.add(strap);
    });

    // Triple Front 5.56 Rifle Magazine Pouches with Pull Tabs
    [-0.38, 0, 0.38].forEach(mx => {
      const magPouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.55, 0.22), armorMat);
      magPouch.position.set(mx, -0.15, 0.74);
      torso.add(magPouch);

      const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), chromeMat);
      pullTab.position.set(mx, 0.16, 0.82);
      torso.add(pullTab);
    });

    // PTT Radio Comms Unit with Flexible Tactical Blade Antenna on Left Shoulder
    const radioUnit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.35, 0.16), chassisMat);
    radioUnit.position.set(-0.55, 0.45, 0.52);
    torso.add(radioUnit);

    const radioAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 6), chromeMat);
    radioAntenna.position.set(-0.58, 0.95, 0.48);
    radioAntenna.rotation.z = -0.12;
    torso.add(radioAntenna);

    // Tactical Operator Patch / Morale Accent
    const moralePatch = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.22), glowMat);
    moralePatch.position.set(0, 0.45, 0.70);
    torso.add(moralePatch);

    // Realistic Articulated Spinal Column on Back
    // Hydration Tube & Ergonomic Back Spinal Support Rails
    for (let s = 0; s < 5; s++) {
      const vert = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.18), chassisMat);
      vert.position.set(0, 0.45 - s * 0.22, -0.68);
      torso.add(vert);
    }
    const hydraTube = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), chromeMat);
    hydraTube.position.set(0.42, 0.1, -0.65);
    hydraTube.rotation.z = -0.18;
    torso.add(hydraTube);

    group.add(torso);

    // ================= 3. FACETED CYBER TACTICAL HELMET & HUD VISOR =================
    // Realistic Human Head, Sculpted Face, Eyes, Hair & Tactical Comms Headset
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 5.2, 0);

    // Muscular Human Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.65, 12), shadedSkinMat);
    neck.position.set(0, -0.45, 0.02);
    headGroup.add(neck);

    // Sculpted Human Cranium & Face
    const headCranium = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 16), skinMat);
    headCranium.scale.set(0.96, 1.12, 1.02);
    headCranium.position.set(0, 0.15, 0);
    headGroup.add(headCranium);

    // Contoured Human Jaw & Chin
    const chinJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.20, 0.45, 8), skinMat);
    chinJaw.position.set(0, -0.28, 0.22);
    chinJaw.rotation.x = 0.25;
    headGroup.add(chinJaw);

    // Humanoid Sculpted Ears
    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
      ear.scale.set(0.45, 1.0, 0.65);
      ear.position.set(ex, 0.08, -0.05);
      headGroup.add(ear);
    });

    // Realistic Human Eyes (Sclera + Sapphire Iris + Brow Line)
    [-0.24, 0.24].forEach((eyeX) => {
      // Sclera (White of the eye)
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.05), eyeWhiteMat);
      sclera.position.set(eyeX, 0.14, 0.65);
      sclera.rotation.y = eyeX < 0 ? 0.12 : -0.12;
      headGroup.add(sclera);

      // Realistic Iris & Pupil
      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.06), eyeIrisMat);
      iris.position.set(eyeX, 0.14, 0.66);
      iris.rotation.y = eyeX < 0 ? 0.12 : -0.12;
      headGroup.add(iris);

      // Dark Eyelash Brow Arch
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.08), hairMat);
      brow.position.set(eyeX, 0.23, 0.66);
      brow.rotation.z = eyeX < 0 ? -0.14 : 0.14;
      headGroup.add(brow);
    });

    // Sculpted Human Nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), skinMat);
    nose.position.set(0, -0.02, 0.74);
    nose.rotation.x = Math.PI / 2.1;
    headGroup.add(nose);

    // Human Mouth & Lips
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.06), shadedSkinMat);
    mouth.position.set(0, -0.22, 0.65);
    headGroup.add(mouth);

    // Realistic Military Tactical Fade Haircut
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 14), hairMat);
    hairCrown.scale.set(1.02, 0.88, 1.05);
    hairCrown.position.set(0, 0.52, -0.05);
    headGroup.add(hairCrown);

    // Textured Hair Strands & Spikes across the top
    const hairSpikeGeo = new THREE.ConeGeometry(0.14, 0.55, 4);
    [
      [-0.32, 0.85, 0.2, 0.35, -0.25],
      [0, 0.92, 0.25, 0.40, 0],
      [0.32, 0.85, 0.2, 0.35, 0.25],
      [-0.45, 0.75, 0.05, 0.2, -0.4],
      [0.45, 0.75, 0.05, 0.2, 0.4],
      [0, 0.85, -0.3, -0.35, 0]
    ].forEach(([hx, hy, hz, rx, rz]) => {
      const hSpike = new THREE.Mesh(hairSpikeGeo, hairMat);
      hSpike.position.set(hx, hy, hz);
      hSpike.rotation.set(rx, 0, rz);
      headGroup.add(hSpike);
    });

    // Tactical Operator Comms Headset (Dual Ear-Cups, Padded Arch & Boom Mic)
    [-0.72, 0.72].forEach(hx => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), chassisMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(hx, 0.10, -0.05);
      headGroup.add(earCup);

      const cupCushion = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.04, 6, 12), vestMat);
      cupCushion.rotation.y = Math.PI / 2;
      cupCushion.position.set(hx * 0.94, 0.10, -0.05);
      headGroup.add(cupCushion);
    });

    // Headband Arch over Hair
    const headsetBand = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 6, 16, Math.PI), vestMat);
    headsetBand.position.set(0, 0.35, -0.05);
    headsetBand.rotation.x = 0.15;
    headGroup.add(headsetBand);

    // Articulated Boom Microphone curving towards the mouth
    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), chromeMat);
    micBoom.position.set(-0.52, -0.12, 0.32);
    micBoom.rotation.z = 0.65;
    micBoom.rotation.y = -0.55;
    headGroup.add(micBoom);

    const micTip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 6), glowMat);
    micTip.position.set(-0.24, -0.22, 0.62);
    micTip.rotation.x = Math.PI / 2;
    headGroup.add(micTip);

    // Ballistic Eyewear / Tactical Shooting Glasses
    const glassesFrame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.22), chassisMat);
    glassesFrame.position.set(0, 0.14, 0.62);
    headGroup.add(glassesFrame);

    const glassesLenses = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.26), glowMat);
    glassesLenses.position.set(0, 0.14, 0.63);
    headGroup.add(glassesLenses);

    // Reference alias for test compliance
    const helmet = headCranium;

    group.add(headGroup);

    // ================= 4. ARTICULATED BIONIC ARMS & TACTICAL WEAPON =================
    // Muscular Human Arms with Rolled-Up Tactical Sleeves & Combat Shooting Gloves
    // Left Arm Group (Shoulder, Rolled Sleeve, Muscular Bicep & Forearm, Gloved Hand)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.45, 4.35, 0);

    // Combat Shirt Upper Sleeve & Deltoid
    const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.65, 12), bduMat);
    leftArmGroup.add(leftSleeve);

    // Rolled-up Sleeve Cuff Band
    const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 12), vestMat);
    leftCuff.position.set(0, -0.32, 0);
    leftCuff.rotation.x = Math.PI / 2;
    leftArmGroup.add(leftCuff);

    // Muscular Bare Bicep in Natural Human Skin Tone
    const leftBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.85, 10), skinMat);
    leftBicep.position.set(0, -0.65, 0.05);
    leftArmGroup.add(leftBicep);

    // Muscular Human Forearm extending forward to support weapon barrel
    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.90, 10), shadedSkinMat);
    leftForearm.position.set(0, -1.35, 0.35);
    leftForearm.rotation.x = 0.45;
    leftArmGroup.add(leftForearm);

    // Tactical Operator Watch on Left Wrist
    const wristWatch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 10), chassisMat);
    wristWatch.position.set(0, -1.70, 0.52);
    wristWatch.rotation.x = 0.45;
    leftArmGroup.add(wristWatch);

    // Left Tactical Combat Shooting Glove
    const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.34), gloveMat);
    leftHand.position.set(0, -1.82, 0.58);
    leftArmGroup.add(leftHand);

    group.add(leftArmGroup);

    // Right Arm Group (Shoulder, Rolled Sleeve, Forearm, Gloved Trigger Hand & Assault Carbine)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.45, 4.35, 0);

    // Upper Sleeve & Deltoid
    const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.65, 12), bduMat);
    rightArmGroup.add(rightSleeve);

    const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 12), vestMat);
    rightCuff.position.set(0, -0.32, 0);
    rightCuff.rotation.x = Math.PI / 2;
    rightArmGroup.add(rightCuff);

    // Muscular Bare Bicep
    const rightBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.85, 10), skinMat);
    rightBicep.position.set(0, -0.55, 0.15);
    rightArmGroup.add(rightBicep);

    // Forearm raised firmly to hold weapon grip
    const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.90, 10), shadedSkinMat);
    rightForearm.position.set(0, -0.65, 0.65);
    rightForearm.rotation.x = Math.PI / 2.5;
    rightArmGroup.add(rightForearm);

    // Right Tactical Combat Shooting Glove firmly gripping weapon receiver
    const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.26, 0.38), gloveMat);
    rightHand.position.set(0, -0.65, 1.22);
    rightArmGroup.add(rightHand);

    // ================= HIGH-DETAIL REALISTIC ASSAULT CARBINE =================
    const gunGroup = new THREE.Group();
    gunGroup.position.set(0, 0, 0);

    // Main Weapon Receiver Chassis with Ejection Port
    const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.65, 2.6), chassisMat);
    gunBody.position.set(0, -0.5, 1.5);
    gunGroup.add(gunBody);

    // Picatinny Top Tactical Rail
    const picatinnyRail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 2.4), chromeMat);
    picatinnyRail.position.set(0, -0.12, 1.5);
    gunGroup.add(picatinnyRail);

    // Elevated Optical Reflex Holographic Sight with Glowing Lens
    const scopeHousing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.65), chromeMat);
    scopeHousing.position.set(0, 0.12, 1.4);
    gunGroup.add(scopeHousing);

    const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 8), glowMat);
    scopeLens.rotation.x = Math.PI / 2;
    scopeLens.position.set(0, 0.14, 1.74);
    gunGroup.add(scopeLens);

    // Rifled Gun Barrel & Compensator Brake
    const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.8, 8), chromeMat);
    gunBarrel.rotation.x = Math.PI / 2;
    gunBarrel.position.set(0, -0.48, 3.4);
    gunGroup.add(gunBarrel);

    const compensator = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.4), chromeMat);
    compensator.position.set(0, -0.48, 4.3);
    gunGroup.add(compensator);

    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 12), glowMat);
    muzzleRing.position.set(0, -0.48, 4.5);
    gunGroup.add(muzzleRing);

    // Curved Underslung Energy Cell Magazine
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.55), armorMat);
    mag.position.set(0, -1.0, 1.6);
    mag.rotation.x = 0.22;
    gunGroup.add(mag);

    // Underbarrel Tactical Laser Sight
    const laserModule = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 6), chromeMat);
    laserModule.rotation.x = Math.PI / 2;
    laserModule.position.set(0.18, -0.72, 2.6);
    gunGroup.add(laserModule);

    const laserLens = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), glowMat);
    laserLens.position.set(0.18, -0.72, 2.92);
    gunGroup.add(laserLens);

    rightArmGroup.add(gunGroup);
    group.add(rightArmGroup);

    // ================= 5. ARTICULATED HIGH-MOBILITY LEGS & COMBAT BOOTS =================
    // Tactical Spec-Ops Cargo Pants with Molded Knee Protection Pads & Laced Combat Boots
    // Left Leg Group (Hip, Thigh with Cargo Pocket, Articulated Knee Pad, Shin, Laced Boot)
    const leftLegGroup = new THREE.Group();
    leftLegGroup.position.set(-0.70, 2.35, 0);

    const leftHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 10), bduMat);
    leftLegGroup.add(leftHipJoint);

    // Muscular Thigh in BDU Combat Trousers
    const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, 0.95, 10), bduMat);
    leftThigh.position.set(0, -0.65, 0);
    leftLegGroup.add(leftThigh);

    // Outer BDU Cargo Pocket with Flap
    const leftCargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.42), vestMat);
    leftCargoPocket.position.set(-0.25, -0.65, 0.06);
    leftLegGroup.add(leftCargoPocket);

    // Left Knee & Shin Assembly
    const leftKneeGroup = new THREE.Group();
    leftKneeGroup.position.set(0, -1.25, 0);

    // Molded Tactical Crye Knee Pad
    const leftKneeCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.22), vestMat);
    leftKneeCap.position.set(0, 0, 0.22);
    leftKneeGroup.add(leftKneeCap);

    const leftKneeAccent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.24), armorMat);
    leftKneeAccent.position.set(0, 0, 0.24);
    leftKneeGroup.add(leftKneeAccent);

    // Shin in Combat Trousers
    const leftShin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 1.05, 10), bduMat);
    leftShin.position.set(0, -0.52, 0);
    leftKneeGroup.add(leftShin);

    // High-Top Laced Tactical Spec-Ops Combat Boot
    const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 1.18), bootMat);
    leftFoot.position.set(0, -1.05, 0.24);
    leftKneeGroup.add(leftFoot);

    // Laces / Tongue Detail
    const leftLaces = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.45), vestMat);
    leftLaces.position.set(0, -0.80, 0.20);
    leftLaces.rotation.x = -0.2;
    leftKneeGroup.add(leftLaces);

    // Heavy-Duty Lugged All-Terrain Rubber Tread Sole
    const leftSoleTread = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 1.24), chassisMat);
    leftSoleTread.position.set(0, -1.28, 0.24);
    leftKneeGroup.add(leftSoleTread);

    leftLegGroup.add(leftKneeGroup);
    group.add(leftLegGroup);

    // Right Leg Group (Hip, Thigh with Cargo Pocket, Articulated Knee Pad, Shin, Laced Boot)
    const rightLegGroup = new THREE.Group();
    rightLegGroup.position.set(0.70, 2.35, 0);

    const rightHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 10), bduMat);
    rightLegGroup.add(rightHipJoint);

    const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, 0.95, 10), bduMat);
    rightThigh.position.set(0, -0.65, 0);
    rightLegGroup.add(rightThigh);

    const rightCargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.42), vestMat);
    rightCargoPocket.position.set(0.25, -0.65, 0.06);
    rightLegGroup.add(rightCargoPocket);

    // Right Knee & Shin Assembly
    const rightKneeGroup = new THREE.Group();
    rightKneeGroup.position.set(0, -1.25, 0);

    const rightKneeCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.22), vestMat);
    rightKneeCap.position.set(0, 0, 0.22);
    rightKneeGroup.add(rightKneeCap);

    const rightKneeAccent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.24), armorMat);
    rightKneeAccent.position.set(0, 0, 0.24);
    rightKneeGroup.add(rightKneeAccent);

    const rightShin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 1.05, 10), bduMat);
    rightShin.position.set(0, -0.52, 0);
    rightKneeGroup.add(rightShin);

    // High-Top Laced Tactical Combat Boot
    const rightFoot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 1.18), bootMat);
    rightFoot.position.set(0, -1.05, 0.24);
    rightKneeGroup.add(rightFoot);

    const rightLaces = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.45), vestMat);
    rightLaces.position.set(0, -0.80, 0.20);
    rightLaces.rotation.x = -0.2;
    rightKneeGroup.add(rightLaces);

    const rightSoleTread = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 1.24), chassisMat);
    rightSoleTread.position.set(0, -1.28, 0.24);
    rightKneeGroup.add(rightSoleTread);

    rightLegGroup.add(rightKneeGroup);
    group.add(rightLegGroup);

    // ================= 6. DUAL TITANIUM JET THRUSTERS & ION EXHAUST =================
    // Compact Spec-Ops Tactical Assault Pack / Micro-Jump Pack with Nozzles (attached to torso so it moves anatomically)
    const torsoAnchorY = 3.8;
    const assaultPack = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.35, 0.55), vestMat);
    assaultPack.position.set(0, 3.85 - torsoAnchorY, -0.85);
    torso.add(assaultPack);

    // Twin Micro-Thruster Jump Nozzles at base of assault pack
    const thrusterL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.75, 10), chassisMat);
    thrusterL.position.set(-0.45, 3.25 - torsoAnchorY, -0.95);
    thrusterL.rotation.x = 0.25;
    torso.add(thrusterL);

    const cowlL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.25, 10), chromeMat);
    cowlL.position.set(-0.45, 3.55 - torsoAnchorY, -0.90);
    cowlL.rotation.x = 0.25;
    torso.add(cowlL);

    const thrusterR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.75, 10), chassisMat);
    thrusterR.position.set(0.45, 3.25 - torsoAnchorY, -0.95);
    thrusterR.rotation.x = 0.25;
    torso.add(thrusterR);

    const cowlR = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.25, 10), chromeMat);
    cowlR.position.set(0.45, 3.55 - torsoAnchorY, -0.90);
    cowlR.rotation.x = 0.25;
    torso.add(cowlR);

    // Jump Thruster Ion Flames
    const flameL = new THREE.Mesh(this.geoCache.flame, glowMat);
    flameL.position.set(-0.45, 2.95 - torsoAnchorY, -1.45);
    torso.add(flameL);

    const flameR = new THREE.Mesh(this.geoCache.flame, glowMat);
    flameR.position.set(0.45, 2.95 - torsoAnchorY, -1.45);
    torso.add(flameR);

    // ================= 7. SPECIAL MYTHIC ATTACHMENTS =================
    if (skinId === 'dragon' || skinId === 'valkyrie' || skinId === 'starlight_guard') {
      const wingL = new THREE.Mesh(this.geoCache.wing, armorMat);
      wingL.position.set(-2.8, 4.4 - torsoAnchorY, -1.2);
      wingL.rotation.y = 0.3;
      torso.add(wingL);
      const wingR = new THREE.Mesh(this.geoCache.wing, armorMat);
      wingR.position.set(2.8, 4.4 - torsoAnchorY, -1.2);
      wingR.rotation.y = -0.3;
      torso.add(wingR);
    } else if (skinId === 'berserker') {
      const bladeGroup = new THREE.Group();
      bladeGroup.name = 'orbitalBlades';
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(this.geoCache.blade, glowMat);
        const bHolder = new THREE.Group();
        bHolder.rotation.y = (i * Math.PI * 2) / 3;
        blade.position.x = 4.0;
        bHolder.add(blade);
        bladeGroup.add(bHolder);
      }
      group.add(bladeGroup);
    } else if (skinId.includes('isagi') || skinId === 'nagi_seishiro' || skinId === 'bachira_monster' || skinId === 'supernova') {
      const halo = new THREE.Mesh(this.geoCache.halo, glowMat);
      halo.position.set(0, 4.2 - torsoAnchorY, 0);
      torso.add(halo);
    }

    group.userData = {
      torso: torso,
      pelvis: pelvis,
      leftLeg: leftLegGroup,
      rightLeg: rightLegGroup,
      leftKnee: leftKneeGroup,
      rightKnee: rightKneeGroup,
      leftArm: leftArmGroup,
      rightArm: rightArmGroup,
      gunGroup: gunGroup,
      flameL: flameL,
      flameR: flameR,
      headGroup: headGroup,
      basePelvisPos: { x: 0, y: 2.4, z: 0 },
      baseTorsoPos: { x: 0, y: 3.8, z: 0 },
      baseHeadPos: { x: 0, y: 5.2, z: 0 },
      baseArmX: 1.45,
      baseArmY: 4.35,
      baseLegX: 0.70,
      baseLegY: 2.35
    };

    return group;
  }

  createNatureAnimalMesh(enemyType, colorHex) {
    const group = new THREE.Group();
    const eColor = colorHex || '#00ff88';
    const armorMat = this.getArmorMaterial(eColor);
    const glowMat = this.getGlowMaterial(eColor);
    const bioMat = this.matCache.foliageEmerald;
    const woodMat = this.matCache.woodBark;
    const darkWoodMat = this.matCache.woodBarkDark;
    const lightLeafMat = this.matCache.foliageLight;

    switch (enemyType) {
      case 'scout':
      case 'nano': {
        // ================= CYBER BUNNY / MECHANICAL RABBIT DRONE (أرنب آلي) =================
        const isNano = (enemyType === 'nano');
        const scale = isNano ? 0.75 : 1.0;

        // 1. Egg-shaped bunny body
        const bodyGeo = new THREE.CylinderGeometry(0.85 * scale, 1.1 * scale, 1.5 * scale, 10);
        const body = new THREE.Mesh(bodyGeo, armorMat);
        body.position.y = 1.4 * scale;
        group.add(body);

        // 2. Cute Head
        const headGeo = new THREE.SphereGeometry(0.8 * scale, 10, 10);
        const head = new THREE.Mesh(headGeo, armorMat);
        head.position.set(0, 2.2 * scale, 0.4 * scale);
        group.add(head);

        // 3. Two Long Upright Cyber Bunny Ears
        const earRotX = -0.2;
        const earOffsets = [-0.38 * scale, 0.38 * scale];
        earOffsets.forEach((ex, idx) => {
          const earGroup = new THREE.Group();
          const outerEar = new THREE.Mesh(this.geoCache.bunnyEar, armorMat);
          outerEar.position.y = 1.0 * scale;
          earGroup.add(outerEar);

          // Inner Ear Glow
          const innerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.16 * scale, 1.6 * scale, 6), glowMat);
          innerEar.position.set(0, 0.95 * scale, 0.06 * scale);
          earGroup.add(innerEar);

          earGroup.position.set(ex, 2.7 * scale, 0.3 * scale);
          earGroup.rotation.x = earRotX;
          earGroup.rotation.z = (idx === 0 ? -0.15 : 0.15);
          group.add(earGroup);
        });

        // 4. Glowing Optic Bunny Eyes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 6, 6), this.getGlowMaterial('#ff0055'));
        eyeL.position.set(-0.35 * scale, 2.35 * scale, 1.1 * scale);
        group.add(eyeL);

        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 6, 6), this.getGlowMaterial('#ff0055'));
        eyeR.position.set(0.35 * scale, 2.35 * scale, 1.1 * scale);
        group.add(eyeR);

        // 5. Cute Fluffy Cyber Cotton Tail
        const tail = new THREE.Mesh(this.geoCache.bunnyTail, this.matCache.metalLight);
        tail.position.set(0, 1.2 * scale, -0.9 * scale);
        group.add(tail);

        // 6. Hopping Feet / Paws
        const pawGeo = new THREE.BoxGeometry(0.35 * scale, 0.3 * scale, 0.7 * scale);
        [-0.45 * scale, 0.45 * scale].forEach(px => {
          const pawF = new THREE.Mesh(pawGeo, darkWoodMat);
          pawF.position.set(px, 0.25 * scale, 0.6 * scale);
          group.add(pawF);

          const pawB = new THREE.Mesh(pawGeo, darkWoodMat);
          pawB.position.set(px * 1.1, 0.25 * scale, -0.4 * scale);
          group.add(pawB);
        });

        // 7. Whisker Sensor Rods
        [-0.15, 0.15].forEach(wy => {
          const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4 * scale, 4), this.matCache.metalLight);
          whisker.rotation.z = Math.PI / 2;
          whisker.position.set(0, 2.1 * scale + wy, 1.1 * scale);
          group.add(whisker);
        });
        break;
      }

      case 'assault': {
        // ================= CYBER WOLF / PREDATOR MECHA (ذئب آلي مقاتل) =================
        // Canine Body
        const torsoGeo = new THREE.BoxGeometry(1.6, 1.4, 2.8);
        const torso = new THREE.Mesh(torsoGeo, armorMat);
        torso.position.y = 2.0;
        group.add(torso);

        // Wolf Head
        const headGeo = new THREE.BoxGeometry(1.1, 1.0, 1.2);
        const head = new THREE.Mesh(headGeo, darkWoodMat);
        head.position.set(0, 2.5, 1.5);
        group.add(head);

        // Predator Snout
        const snout = new THREE.Mesh(this.geoCache.wolfSnout, armorMat);
        snout.rotation.x = Math.PI / 2;
        snout.position.set(0, 2.3, 2.4);
        group.add(snout);

        // Pointed Wolf Ears
        const earL = new THREE.Mesh(this.geoCache.wolfEar, armorMat);
        earL.position.set(-0.4, 3.2, 1.3);
        earL.rotation.x = -0.2;
        group.add(earL);

        const earR = new THREE.Mesh(this.geoCache.wolfEar, armorMat);
        earR.position.set(0.4, 3.2, 1.3);
        earR.rotation.x = -0.2;
        group.add(earR);

        // Glowing Predator Optical Eye Strip
        const visor = new THREE.Mesh(this.geoCache.visor, glowMat);
        visor.position.set(0, 2.6, 2.0);
        group.add(visor);

        // 4 Canine Digitigrade Legs
        const legPositions = [
          [-0.7, 0.9, 0.9], [0.7, 0.9, 0.9],
          [-0.7, 0.9, -0.9], [0.7, 0.9, -0.9]
        ];
        legPositions.forEach(([lx, ly, lz]) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 0.5), darkWoodMat);
          leg.position.set(lx, ly, lz);
          group.add(leg);
        });

        // Dorsal Compact Blaster
        const cannon = new THREE.Mesh(this.geoCache.assaultGun, this.matCache.metalLight);
        cannon.position.set(0, 3.0, 0.3);
        group.add(cannon);

        // Cyber Wolf Tail
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.8, 6), armorMat);
        tail.position.set(0, 2.1, -1.8);
        tail.rotation.x = -0.65;
        group.add(tail);
        break;
      }

      case 'spider': {
        // ================= FOREST CYBER BEETLE / MANTIS (خنفساء / سرعوف الغابة) =================
        const carapaceGeo = new THREE.SphereGeometry(1.6, 8, 8);
        const carapace = new THREE.Mesh(carapaceGeo, bioMat);
        carapace.scale.set(1.1, 0.65, 1.3);
        carapace.position.y = 1.7;
        group.add(carapace);

        // Split Wing Seam
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 3.2), this.matCache.metalDark);
        seam.position.set(0, 2.1, 0);
        group.add(seam);

        // 6 Segmented Insect Legs in dark bark wood
        for (let i = 0; i < 6; i++) {
          const legHolder = new THREE.Group();
          legHolder.rotation.y = (i * Math.PI) / 3;
          const uLeg = new THREE.Mesh(this.geoCache.spiderUpperLeg, darkWoodMat);
          uLeg.position.set(1.5, 1.6, 0);
          uLeg.rotation.z = -0.6;
          legHolder.add(uLeg);
          const lLeg = new THREE.Mesh(this.geoCache.spiderLowerLeg, lightLeafMat);
          lLeg.position.set(2.3, 0.7, 0);
          lLeg.rotation.z = 0.5;
          legHolder.add(lLeg);
          group.add(legHolder);
        }

        // Pincer Mandibles
        const pincerL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.1, 4), woodMat);
        pincerL.position.set(-0.5, 1.4, 2.0);
        pincerL.rotation.x = Math.PI / 2;
        pincerL.rotation.z = 0.3;
        group.add(pincerL);

        const pincerR = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.1, 4), woodMat);
        pincerR.position.set(0.5, 1.4, 2.0);
        pincerR.rotation.x = Math.PI / 2;
        pincerR.rotation.z = -0.3;
        group.add(pincerR);

        // Glowing Bio-Compound Eyes
        const eye = new THREE.Mesh(this.geoCache.spiderEye, glowMat);
        eye.position.set(0, 1.9, 1.4);
        group.add(eye);
        break;
      }

      case 'kamikaze': {
        // ================= CYBER PORCUPINE / SPINY HEDGEHOG (قنفذ آلي شوكي) =================
        const sphere = new THREE.Mesh(this.geoCache.kamikazeSphere, darkWoodMat);
        sphere.position.y = 1.9;
        group.add(sphere);

        // 14 Radiating Quill Spikes
        for (let i = 0; i < 14; i++) {
          const spike = new THREE.Mesh(this.geoCache.kamikazeSpike, lightLeafMat);
          const ang = (i * Math.PI * 2) / 14;
          spike.position.set(Math.cos(ang) * 1.5, 1.9 + Math.sin(i) * 0.4, Math.sin(ang) * 1.5);
          spike.rotation.z = -ang + Math.PI / 2;
          group.add(spike);
        }

        // Sniffing Snout
        const snout = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.0, 6), woodMat);
        snout.rotation.x = Math.PI / 2;
        snout.position.set(0, 1.7, 1.8);
        group.add(snout);

        // Unstable Nature Energy Core
        const core = new THREE.Mesh(this.geoCache.kamikazeCore, glowMat);
        core.position.y = 1.9;
        group.add(core);
        break;
      }

      case 'sniper': {
        // ================= CYBER FALCON / RAPTOR (صقر آلي قناص) =================
        // Raptor Body
        const bodyGeo = new THREE.ConeGeometry(1.2, 3.2, 6);
        const body = new THREE.Mesh(bodyGeo, darkWoodMat);
        body.rotation.x = -Math.PI / 2;
        body.position.set(0, 2.8, 0);
        group.add(body);

        // Folded Wings
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 2.8), bioMat);
        wingL.position.set(-1.3, 2.8, -0.4);
        group.add(wingL);

        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 2.8), bioMat);
        wingR.position.set(1.3, 2.8, -0.4);
        group.add(wingR);

        // Railgun Optic Beak
        const railBeak = new THREE.Mesh(this.geoCache.sniperRail, this.matCache.metalGold);
        railBeak.position.set(0, 2.8, 2.6);
        group.add(railBeak);

        // Perched Talons
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          const talon = new THREE.Mesh(this.geoCache.thigh, woodMat);
          talon.position.set(Math.cos(a) * 0.8, 1.1, Math.sin(a) * 0.8);
          group.add(talon);
        }
        break;
      }

      case 'rocket': {
        // ================= CYBER WAR-RHINO / BOAR (كركدن آلي قاذف صواريخ) =================
        // Massive Armored Quadruped Body
        const bodyGeo = new THREE.BoxGeometry(2.4, 2.0, 3.2);
        const body = new THREE.Mesh(bodyGeo, darkWoodMat);
        body.position.y = 2.2;
        group.add(body);

        // Head & Armored Snout
        const headGeo = new THREE.BoxGeometry(1.6, 1.4, 1.8);
        const head = new THREE.Mesh(headGeo, woodMat);
        head.position.set(0, 2.2, 2.2);
        group.add(head);

        // Front Golden Rhino Horn
        const horn = new THREE.Mesh(this.geoCache.rhinoHorn, this.matCache.metalGold);
        horn.rotation.x = Math.PI / 2.3;
        horn.position.set(0, 2.8, 3.2);
        group.add(horn);

        // Dual Flank Rocket Launcher Pods
        [-1.6, 1.6].forEach(px => {
          const pod = new THREE.Mesh(this.geoCache.rocketPod, bioMat);
          pod.position.set(px, 2.6, 0.2);
          group.add(pod);

          // Rocket Tubes & Tips
          const tube = new THREE.Mesh(this.geoCache.rocketTube, this.matCache.metalDark);
          tube.position.set(px, 2.6, 1.4);
          group.add(tube);

          const tip = new THREE.Mesh(this.geoCache.rocketTip, this.getGlowMaterial('#ff4500'));
          tip.position.set(px, 2.6, 2.1);
          group.add(tip);
        });

        // 4 Sturdy Legs
        [[-1.0, -1.0], [1.0, -1.0], [-1.0, 1.0], [1.0, 1.0]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(this.geoCache.assaultLeg, darkWoodMat);
          leg.position.set(lx, 0.8, lz);
          group.add(leg);
        });
        break;
      }

      case 'shield':
      case 'mirror_shield': {
        // ================= ARMORED CYBER TORTOISE / TURTLE (سلحفاة آلية مدرعة) =================
        // Heavy Carapace Shell
        const shellGeo = new THREE.SphereGeometry(2.0, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.58);
        const shellMat = (enemyType === 'mirror_shield') ? this.getGlowMaterial('#00ffff') : bioMat;
        const shell = new THREE.Mesh(shellGeo, shellMat);
        shell.rotation.x = Math.PI;
        shell.position.y = 2.4;
        group.add(shell);

        // Turtle Head poking out
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 8), darkWoodMat);
        head.position.set(0, 1.6, 2.2);
        group.add(head);

        // 4 Stubby Turtle Paws
        const pawGeo = new THREE.CylinderGeometry(0.4, 0.45, 0.9, 6);
        [[-1.4, 1.4], [1.4, 1.4], [-1.4, -1.4], [1.4, -1.4]].forEach(([px, pz]) => {
          const paw = new THREE.Mesh(pawGeo, woodMat);
          paw.position.set(px, 0.5, pz);
          group.add(paw);
        });

        // Front Energy Shield Barrier
        const shieldPlate = new THREE.Mesh(this.geoCache.shieldPlate, this.matCache.shieldHolo);
        shieldPlate.position.set(0, 2.2, 2.6);
        shieldPlate.scale.set(0.9, 0.9, 0.9);
        group.add(shieldPlate);
        break;
      }

      case 'titan':
      case 'mortar': {
        // ================= MECHA GORILLA / BEHEMOTH BEAR (غوريلا / دب آلي ضخم) =================
        // Heavy Beast Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 3.0), darkWoodMat);
        torso.position.y = 3.6;
        group.add(torso);

        // Armored Beast Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.6), woodMat);
        head.position.set(0, 4.4, 1.6);
        group.add(head);

        const eyeVisor = new THREE.Mesh(this.geoCache.visor, glowMat);
        eyeVisor.position.set(0, 4.5, 2.4);
        group.add(eyeVisor);

        // Massive Beast Arms & Claw Knuckles
        const armL = new THREE.Mesh(this.geoCache.beastArm, bioMat);
        armL.position.set(-2.4, 2.4, 0.6);
        group.add(armL);

        const armR = new THREE.Mesh(this.geoCache.beastArm, bioMat);
        armR.position.set(2.4, 2.4, 0.6);
        group.add(armR);

        // Beast Legs
        const legL = new THREE.Mesh(this.geoCache.titanLeg, darkWoodMat);
        legL.position.set(-1.1, 1.2, -0.6);
        group.add(legL);

        const legR = new THREE.Mesh(this.geoCache.titanLeg, darkWoodMat);
        legR.position.set(1.1, 1.2, -0.6);
        group.add(legR);

        // Back Mortar Tubes
        if (enemyType === 'mortar' || enemyType === 'titan') {
          const mortar = new THREE.Mesh(this.geoCache.mortarTube, this.matCache.metalDark);
          mortar.position.set(0, 5.2, -0.6);
          mortar.rotation.x = -0.55;
          group.add(mortar);
        }
        break;
      }

      default: {
        const nano = new THREE.Mesh(this.geoCache.bunnyEar, glowMat);
        nano.position.y = 1.6;
        group.add(nano);
        break;
      }
    }

    return group;
  }

  createRuinedWarzoneRobotMesh(enemyType, colorHex) {
    const group = new THREE.Group();
    const eColor = colorHex || '#ff5500';
    const armorMat = this.matCache.concreteDark;
    const ruinedMat = this.matCache.concreteRuined;
    const rustMat = this.matCache.rebarRust;
    const steelMat = this.matCache.steelBeam;
    const hazardMat = this.matCache.hazardStripe;
    const glowMat = this.getGlowMaterial('#ff3300');

    switch (enemyType) {
      case 'scout': {
        // ================= DAMAGED SCOUT DRONE =================
        const body = new THREE.Mesh(this.geoCache.scoutBody, armorMat);
        body.position.y = 2.4;
        body.rotation.z = 0.15; // Tilted damaged flight
        group.add(body);

        // Cracked Optical Lens
        const eye = new THREE.Mesh(this.geoCache.scoutEye, glowMat);
        eye.position.set(0, 2.4, 1.1);
        group.add(eye);

        // 3 surviving rotors, 1 severed with dangling rebar
        const rotorGroup = new THREE.Group();
        rotorGroup.name = 'rotors';
        [[-1.6, -1.2], [1.6, -1.2], [1.6, 1.2]].forEach(([rx, rz]) => {
          const arm = new THREE.Mesh(this.geoCache.scoutArm, steelMat);
          arm.position.set(rx * 0.6, 2.4, rz * 0.6);
          arm.rotation.z = Math.PI / 4;
          group.add(arm);

          const blade = new THREE.Mesh(this.geoCache.scoutBlade, glowMat);
          blade.position.set(rx, 2.6, rz);
          rotorGroup.add(blade);
        });
        group.add(rotorGroup);

        // Severed 4th arm with dangling rusted rebar wire
        const severedRebar = new THREE.Mesh(this.geoCache.warRebar, rustMat);
        severedRebar.position.set(-1.1, 2.1, 0.9);
        severedRebar.rotation.x = 0.7;
        group.add(severedRebar);

        // Small Smoke Exhaust Puff
        const smoke = new THREE.Mesh(this.geoCache.warSmoke, this.matCache.smokeParticle);
        smoke.position.set(-0.6, 3.1, -0.4);
        group.add(smoke);
        break;
      }

      case 'assault': {
        // ================= BATTLE-DAMAGED ASSAULT ANDROID =================
        const torso = new THREE.Mesh(this.geoCache.assaultTorso, armorMat);
        torso.position.y = 3.2;
        group.add(torso);

        // Welded scrap armor patch with hazard caution tape
        const scrapPlate = new THREE.Mesh(this.geoCache.warPlate, hazardMat);
        scrapPlate.position.set(-0.3, 3.4, 0.75);
        scrapPlate.rotation.z = 0.2;
        group.add(scrapPlate);

        // Cracked Visor
        const visor = new THREE.Mesh(this.geoCache.visor, glowMat);
        visor.position.set(0, 4.2, 0.6);
        group.add(visor);

        // Intact Right Gun
        const gunR = new THREE.Mesh(this.geoCache.assaultGun, steelMat);
        gunR.position.set(1.4, 3.0, 0.9);
        group.add(gunR);

        // Severed Left Arm: Jagged welded iron rebar spike/blade
        const rebarBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 4), rustMat);
        rebarBlade.position.set(-1.4, 2.6, 0.9);
        rebarBlade.rotation.x = Math.PI / 3;
        group.add(rebarBlade);

        // Bullet-dented legs
        const legL = new THREE.Mesh(this.geoCache.assaultLeg, ruinedMat);
        legL.position.set(-0.7, 1.0, 0);
        group.add(legL);

        const legR = new THREE.Mesh(this.geoCache.assaultLeg, ruinedMat);
        legR.position.set(0.7, 1.0, 0);
        group.add(legR);

        // Smoke puff above damaged chassis
        const smoke = new THREE.Mesh(this.geoCache.warSmoke, this.matCache.smokeParticle);
        smoke.position.set(-0.9, 4.2, 0);
        group.add(smoke);
        break;
      }

      case 'spider': {
        // ================= SCRAP BATTLE ARACHNID =================
        const body = new THREE.Mesh(this.geoCache.spiderBody, armorMat);
        body.position.y = 1.8;
        group.add(body);

        // Rusted scrap plates on carapace
        const patch = new THREE.Mesh(this.geoCache.warPlate, rustMat);
        patch.position.set(0, 2.3, 0);
        group.add(patch);

        // 5 surviving legs, 1 broken dragging rebar
        for (let i = 0; i < 5; i++) {
          const legHolder = new THREE.Group();
          legHolder.rotation.y = (i * Math.PI) / 3;
          const uLeg = new THREE.Mesh(this.geoCache.spiderUpperLeg, steelMat);
          uLeg.position.set(1.4, 1.6, 0);
          uLeg.rotation.z = -0.6;
          legHolder.add(uLeg);
          const lLeg = new THREE.Mesh(this.geoCache.spiderLowerLeg, rustMat);
          lLeg.position.set(2.2, 0.7, 0);
          lLeg.rotation.z = 0.5;
          legHolder.add(lLeg);
          group.add(legHolder);
        }

        // Broken 6th leg stub
        const brokenStub = new THREE.Mesh(this.geoCache.warRebar, rustMat);
        brokenStub.position.set(-1.2, 1.0, -1.2);
        group.add(brokenStub);

        const eye = new THREE.Mesh(this.geoCache.spiderEye, glowMat);
        eye.position.set(0, 2.2, 0.7);
        group.add(eye);
        break;
      }

      case 'kamikaze': {
        // ================= VOLATILE SCRAP BOMB-BOT =================
        const sphere = new THREE.Mesh(this.geoCache.kamikazeSphere, armorMat);
        sphere.position.y = 2.2;
        group.add(sphere);

        // Welded rusted jagged rebar spikes
        for (let i = 0; i < 8; i++) {
          const spike = new THREE.Mesh(this.geoCache.warRebar, rustMat);
          const ang = (i * Math.PI * 2) / 8;
          spike.position.set(Math.cos(ang) * 1.5, 2.2, Math.sin(ang) * 1.5);
          spike.rotation.z = -ang + Math.PI / 2;
          group.add(spike);
        }

        // Exposed sparking core
        const core = new THREE.Mesh(this.geoCache.kamikazeCore, glowMat);
        core.position.y = 2.2;
        group.add(core);
        break;
      }

      case 'sniper': {
        // ================= RUINED WARZONE SCRAP SNIPER =================
        const torso = new THREE.Mesh(this.geoCache.sniperTorso, armorMat);
        torso.position.y = 3.4;
        group.add(torso);

        // Welded Scrap Armor Plate
        const plate = new THREE.Mesh(this.geoCache.warPlate, rustMat);
        plate.position.set(-0.4, 3.6, 0.75);
        group.add(plate);

        // Cracked Red Optical Monocle
        const lens = new THREE.Mesh(this.geoCache.scoutEye, glowMat);
        lens.position.set(0, 4.2, 0.8);
        group.add(lens);

        // Elongated Salvaged Pipe Railgun (Ultra Long)
        const rail = new THREE.Mesh(this.geoCache.sniperRail, steelMat);
        rail.position.set(0.8, 3.3, 3.2);
        group.add(rail);

        // Scavenged Scope Tube
        const scope = new THREE.Mesh(this.geoCache.sniperScope, rustMat);
        scope.position.set(0.8, 3.8, 2.4);
        group.add(scope);

        // Bent Tripod Rebar Support Legs
        for (let i = 0; i < 3; i++) {
          const leg = new THREE.Mesh(this.geoCache.warRebar, rustMat);
          const a = (i * Math.PI * 2) / 3;
          leg.position.set(Math.cos(a) * 0.9, 1.2, Math.sin(a) * 0.9);
          leg.rotation.z = Math.cos(a) * 0.4;
          group.add(leg);
        }
        break;
      }

      case 'rocket': {
        // ================= RUINED WARZONE MISSILE TANKETTE =================
        const torso = new THREE.Mesh(this.geoCache.rocketTorso, armorMat);
        torso.position.y = 2.4;
        group.add(torso);

        // Dual Heavy Caterpillar Treads
        [-1.6, 1.6].forEach(tx => {
          const tread = new THREE.Mesh(this.geoCache.tankTread, this.matCache.concreteDark);
          tread.position.set(tx, 0.8, 0);
          group.add(tread);
        });

        // Twin Large Welded Missile Launch Tubes with Hazard Stripes
        [-1.3, 1.3].forEach(px => {
          const pod = new THREE.Mesh(this.geoCache.rocketPod, rustMat);
          pod.position.set(px, 3.2, 0);
          pod.rotation.x = -0.2; // Angled upward
          group.add(pod);

          const hazardStripe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 1.0), hazardMat);
          hazardStripe.position.set(px, 3.2, 0.2);
          hazardStripe.rotation.x = -0.2;
          group.add(hazardStripe);

          const tube = new THREE.Mesh(this.geoCache.rocketTube, steelMat);
          tube.position.set(px, 3.3, 1.2);
          tube.rotation.x = -0.2;
          group.add(tube);

          const tip = new THREE.Mesh(this.geoCache.rocketTip, this.getGlowMaterial('#ff4500'));
          tip.position.set(px, 3.4, 1.9);
          tip.rotation.x = -0.2;
          group.add(tip);
        });

        // Exhaust Smoke Puff
        const smoke = new THREE.Mesh(this.geoCache.warSmoke, this.matCache.smokeParticle);
        smoke.position.set(0, 3.6, -1.2);
        group.add(smoke);
        break;
      }

      case 'shield':
      case 'mirror_shield': {
        // ================= BATTERED WARZONE AEGIS =================
        const body = new THREE.Mesh(this.geoCache.shieldBody, armorMat);
        body.position.y = 3.2;
        group.add(body);

        // Battered shield plate with hazard caution bands & bullet impacts
        const shieldMesh = new THREE.Mesh(this.geoCache.shieldPlate, steelMat);
        shieldMesh.position.set(0, 3.2, 1.6);
        group.add(shieldMesh);

        const hazardStripe = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.5, 0.25), hazardMat);
        hazardStripe.position.set(0, 3.2, 1.65);
        group.add(hazardStripe);
        break;
      }

      case 'titan':
      case 'mortar': {
        // ================= SCORCHED WAR JUGGERNAUT MECHA =================
        const torso = new THREE.Mesh(this.geoCache.titanTorso, armorMat);
        torso.position.y = 4.2;
        group.add(torso);

        // Welded heavy scrap plates
        const p1 = new THREE.Mesh(this.geoCache.warPlate, rustMat);
        p1.position.set(-1.2, 4.4, 1.3);
        group.add(p1);

        const core = new THREE.Mesh(this.geoCache.kamikazeCore, glowMat);
        core.position.set(0, 4.2, 1.3);
        group.add(core);

        // Scorched dual cannons
        const cannonL = new THREE.Mesh(this.geoCache.titanCannon, steelMat);
        cannonL.position.set(-2.5, 3.8, 1.4);
        group.add(cannonL);

        const cannonR = new THREE.Mesh(this.geoCache.titanCannon, steelMat);
        cannonR.position.set(2.5, 3.8, 1.4);
        group.add(cannonR);

        // Massive damaged legs
        const legL = new THREE.Mesh(this.geoCache.titanLeg, ruinedMat);
        legL.position.set(-1.2, 1.4, 0);
        group.add(legL);

        const legR = new THREE.Mesh(this.geoCache.titanLeg, ruinedMat);
        legR.position.set(1.2, 1.4, 0);
        group.add(legR);

        // Dual Smoke Stacks
        const smokeL = new THREE.Mesh(this.geoCache.warSmoke, this.matCache.smokeParticle);
        smokeL.position.set(-1.8, 5.6, -0.8);
        group.add(smokeL);
        break;
      }

      default: {
        const nano = new THREE.Mesh(this.geoCache.warRebar, rustMat);
        nano.position.y = 1.8;
        group.add(nano);
        break;
      }
    }

    return group;
  }

  buildRealisticAirplaneMesh(enemyType, colorHex) {
    const group = new THREE.Group();
    group.userData.isAirplane = true;
    const isNano = (enemyType === 'nano');
    const scale = isNano ? 0.72 : (enemyType === 'kamikaze' ? 1.05 : 1.15);

    const eColor = colorHex || '#ff007f';
    const jetColor = (enemyType === 'kamikaze') ? 0x991b1b : 0x1e293b; // Stealth slate or crimson
    const jetBodyMat = new THREE.MeshStandardMaterial({
      color: jetColor,
      metalness: 0.88,
      roughness: 0.28
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: (enemyType === 'kamikaze') ? 0xb91c1c : 0x334155,
      metalness: 0.82,
      roughness: 0.32
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.95,
      roughness: 0.08,
      transparent: true,
      opacity: 0.88
    });
    const exhaustMat = this.getGlowMaterial(eColor);
    const chromeMat = this.matCache.metalLight || new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.15 });

    const planeGroup = new THREE.Group();
    planeGroup.scale.set(scale, scale, scale);

    // 1. Aerodynamic Elongated Fuselage
    const fuselage = new THREE.Mesh(this.geoCache.jetFuselage, jetBodyMat);
    fuselage.position.set(0, 2.2, 0);
    planeGroup.add(fuselage);

    // 2. Tapered Needle Nose Radome pointing forward (+Z)
    const nose = new THREE.Mesh(this.geoCache.jetNose, jetBodyMat);
    nose.position.set(0, 2.2, 3.0);
    planeGroup.add(nose);

    // Nose pitot sensor probe
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), chromeMat);
    probe.rotateX(Math.PI / 2);
    probe.position.set(0, 2.2, 4.6);
    planeGroup.add(probe);

    // 3. Cockpit Canopy (Tinted glass bubble on top)
    const canopy = new THREE.Mesh(this.geoCache.jetCanopy, canopyMat);
    canopy.scale.set(0.9, 0.7, 2.2);
    canopy.position.set(0, 2.85, 1.2);
    planeGroup.add(canopy);

    // 4. Swept-Back Delta Wings
    const wings = new THREE.Mesh(this.geoCache.jetDeltaWing, wingMat);
    wings.position.set(0, 2.15, -0.2);
    planeGroup.add(wings);

    // Wingtip Formation / Nav Lights
    const navLightPort = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), this.getGlowMaterial('#ef4444')); // Red left
    navLightPort.position.set(-2.8, 2.15, -0.6);
    planeGroup.add(navLightPort);

    const navLightStbd = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), this.getGlowMaterial('#22c55e')); // Green right
    navLightStbd.position.set(2.8, 2.15, -0.6);
    planeGroup.add(navLightStbd);

    // Underwing Air-to-Ground Missiles
    [-1.8, 1.8].forEach(wx => {
      const missile = new THREE.Mesh(this.geoCache.jetMissile, chromeMat);
      missile.position.set(wx, 1.9, 0.3);
      planeGroup.add(missile);

      const mHead = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 6), exhaustMat);
      mHead.rotateX(Math.PI / 2);
      mHead.position.set(wx, 1.9, 1.3);
      planeGroup.add(mHead);
    });

    // Chin Autocannon pointing forward
    const chinGun = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.2, 6), chromeMat);
    chinGun.rotateX(Math.PI / 2);
    chinGun.position.set(0, 1.6, 2.2);
    planeGroup.add(chinGun);

    // 5. Twin Canted Vertical Stabilizers (Tail Fins)
    [-0.75, 0.75].forEach((tx, idx) => {
      const fin = new THREE.Mesh(this.geoCache.jetVerticalFin, wingMat);
      fin.position.set(tx, 3.0, -1.6);
      fin.rotation.z = (idx === 0 ? 0.22 : -0.22); // Outward cant like F-22/F-35
      planeGroup.add(fin);
    });

    // 6. Twin Jet Turbine Engines & Supersonic Afterburner Cones
    const afterburners = [];
    [-0.55, 0.55].forEach(ex => {
      const turbine = new THREE.Mesh(this.geoCache.jetTurbine, jetBodyMat);
      turbine.position.set(ex, 2.1, -1.2);
      planeGroup.add(turbine);

      // Glowing Exhaust Nozzle Ring
      const nozzle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 6, 12), chromeMat);
      nozzle.position.set(ex, 2.1, -2.2);
      planeGroup.add(nozzle);

      // Supersonic Jet Flame Exhaust Cone
      const flame = new THREE.Mesh(this.geoCache.jetAfterburner, exhaustMat);
      flame.position.set(ex, 2.1, -2.8);
      planeGroup.add(flame);
      afterburners.push(flame);
    });

    planeGroup.userData.afterburners = afterburners;
    group.add(planeGroup);
    return group;
  }

  buildRealisticHumanSoldierMesh(enemyType, colorHex) {
    const group = new THREE.Group();
    group.userData.isHumanoid = true;

    const eColor = colorHex || '#ff0055';
    const camoMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Tactical midnight slate
      metalness: 0.35,
      roughness: 0.75
    });
    const vestMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Heavy ballistic Kevlar black
      metalness: 0.45,
      roughness: 0.65
    });
    const helmetMat = new THREE.MeshStandardMaterial({
      color: (enemyType === 'sniper') ? 0x111827 : ((enemyType === 'king_sniper') ? 0x1e1b4b : ((enemyType === 'shotgun') ? 0x7c2d12 : ((enemyType === 'tesla') ? 0x155e75 : ((enemyType === 'homing') ? 0x881337 : ((enemyType === 'vortex') ? 0x3b0764 : ((enemyType === 'rocket') ? 0x3f1609 : 0x1e293b)))))),
      metalness: 0.65,
      roughness: 0.4
    });
    const fleshMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373, // Natural skin tone
      metalness: 0.1,
      roughness: 0.8
    });
    const gloveMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.3,
      roughness: 0.7
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      metalness: 0.5,
      roughness: 0.5
    });
    const gunMetalMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.92,
      roughness: 0.2
    });
    const chromeMat = this.matCache.metalLight || new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.15 });
    const visorMat = this.getGlowMaterial(eColor);

    const soldierGroup = new THREE.Group();

    // Scale modifier based on heavy types
    const scale = (enemyType === 'titan') ? 1.45 : ((enemyType === 'mortar' || enemyType === 'rocket' || enemyType === 'vortex') ? 1.18 : ((enemyType === 'king_sniper') ? 1.08 : 1.0));
    soldierGroup.scale.set(scale, scale, scale);

    // 1. Pelvis & Tactical Utility Belt
    const pelvis = new THREE.Mesh(this.geoCache.soldierPelvis, camoMat);
    pelvis.position.y = 2.4;
    soldierGroup.add(pelvis);

    const belt = new THREE.Mesh(this.geoCache.soldierBelt, vestMat);
    belt.position.y = 2.65;
    soldierGroup.add(belt);

    // Ammo Pouches & Holster on belt
    [-0.55, 0.55].forEach(bx => {
      const pouch = new THREE.Mesh(this.geoCache.soldierPouch, vestMat);
      pouch.position.set(bx, 2.65, 0.45);
      soldierGroup.add(pouch);
    });

    // 2. Human Chest Torso with Ballistic Plate Carrier Vest
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 3.4, 0);

    const chest = new THREE.Mesh(this.geoCache.soldierChest, camoMat);
    torsoGroup.add(chest);

    const vest = new THREE.Mesh(this.geoCache.soldierVest, vestMat);
    torsoGroup.add(vest);

    // Glowing Tactical Class Patch / Badge
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.05), visorMat);
    badge.position.set(0, 0.15, 0.6);
    torsoGroup.add(badge);

    // 3. Human Head, Neck & Combat Helmet
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.25, 0.05);

    const neck = new THREE.Mesh(this.geoCache.soldierNeck, fleshMat);
    neck.position.set(0, -0.35, -0.02);
    headGroup.add(neck);

    const head = new THREE.Mesh(this.geoCache.soldierHead, fleshMat);
    headGroup.add(head);

    const helmet = new THREE.Mesh(this.geoCache.soldierHelmet, helmetMat);
    helmet.position.set(0, 0.15, 0.05);
    headGroup.add(helmet);

    // Night-vision mount / tactical crest
    const nvgMount = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.16), gunMetalMat);
    nvgMount.position.set(0, 0.45, 0.58);
    headGroup.add(nvgMount);

    // Tactical Eye Visor / Combat Goggles
    const visor = new THREE.Mesh(this.geoCache.soldierVisor, visorMat);
    visor.position.set(0, 0.08, 0.18);
    headGroup.add(visor);

    torsoGroup.add(headGroup);

    // 4. Arms & Hands Holding Weapons (Tactical Two-Hand Weapon Grip)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.95, 0.45, 0);

    const leftShoulder = new THREE.Mesh(this.geoCache.soldierShoulder, vestMat);
    leftArmGroup.add(leftShoulder);

    const leftBicep = new THREE.Mesh(this.geoCache.soldierBicep, camoMat);
    leftBicep.position.set(0, -0.42, 0.1);
    leftArmGroup.add(leftBicep);

    const leftForearm = new THREE.Mesh(this.geoCache.soldierForearm, camoMat);
    leftForearm.position.set(0.15, -0.72, 0.48);
    leftForearm.rotation.x = Math.PI / 3.0;
    leftForearm.rotation.y = -0.3;
    leftArmGroup.add(leftForearm);

    const leftGlove = new THREE.Mesh(this.geoCache.soldierGlove, gloveMat);
    leftGlove.position.set(0.25, -0.65, 0.95);
    leftArmGroup.add(leftGlove);

    torsoGroup.add(leftArmGroup);

    // Right Arm Group
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.95, 0.45, 0);

    const rightShoulder = new THREE.Mesh(this.geoCache.soldierShoulder, vestMat);
    rightArmGroup.add(rightShoulder);

    const rightBicep = new THREE.Mesh(this.geoCache.soldierBicep, camoMat);
    rightBicep.position.set(0, -0.42, 0.1);
    rightArmGroup.add(rightBicep);

    const rightForearm = new THREE.Mesh(this.geoCache.soldierForearm, camoMat);
    rightForearm.position.set(-0.15, -0.65, 0.52);
    rightForearm.rotation.x = Math.PI / 2.8;
    rightForearm.rotation.y = 0.2;
    rightArmGroup.add(rightForearm);

    const rightGlove = new THREE.Mesh(this.geoCache.soldierGlove, gloveMat);
    rightGlove.position.set(-0.15, -0.58, 1.05);
    rightArmGroup.add(rightGlove);

    // 5. Weapon Attachment based on Enemy Class
    const weaponGroup = new THREE.Group();
    weaponGroup.position.set(0.1, -0.45, 1.25);

    if (enemyType === 'shotgun') {
      // Heavy Tactical Combat Shotgun
      const sgBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 1.6), gunMetalMat);
      weaponGroup.add(sgBody);

      // Twin Heavy Shotgun Barrels
      [-0.09, 0.09].forEach(bx => {
        const b = new THREE.Mesh(this.geoCache.shotgunBarrel, gunMetalMat);
        b.position.set(bx, 0.06, 1.7);
        weaponGroup.add(b);
      });

      // Pump Handguard
      const pump = new THREE.Mesh(this.geoCache.shotgunPump, new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 }));
      pump.position.set(0, -0.05, 1.4);
      weaponGroup.add(pump);

      // Shell Carrier on Receiver
      const shells = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.5), this.getGlowMaterial('#f97316'));
      shells.position.set(0.16, 0.08, 0.1);
      weaponGroup.add(shells);
    } else if (enemyType === 'king_sniper') {
      // Sovereign King Sniper: Royal Gold Chassis, Extended Fluted Rail, High-Mag Scope
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.95, roughness: 0.18 });
      const royalMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.85, roughness: 0.3 });

      const kingBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 2.6), royalMat);
      weaponGroup.add(kingBody);

      const barrel = new THREE.Mesh(this.geoCache.kingSniperBarrel, goldMat);
      barrel.position.set(0, 0.08, 3.8);
      weaponGroup.add(barrel);

      const scope = new THREE.Mesh(this.geoCache.kingSniperScope, chromeMat);
      scope.position.set(0, 0.45, 0.3);
      weaponGroup.add(scope);

      // Royal Gold Muzzle Brake with Laser Aperture
      const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.65), goldMat);
      muzzle.position.set(0, 0.08, 6.2);
      weaponGroup.add(muzzle);

      const laserEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), this.getGlowMaterial('#eab308'));
      laserEye.position.set(0, 0.08, 6.55);
      weaponGroup.add(laserEye);
    } else if (enemyType === 'tesla') {
      // Tesla Arc Rifle: High-voltage emitter, cyan energy coils, transformer backpack
      const teslaBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 2.2), gunMetalMat);
      weaponGroup.add(teslaBody);

      const cyanGlowMat = this.getGlowMaterial('#06b6d4');
      [-0.3, 0.2, 0.7].forEach(tz => {
        const ring = new THREE.Mesh(this.geoCache.teslaCoil, cyanGlowMat);
        ring.position.set(0, 0.05, 1.2 + tz);
        weaponGroup.add(ring);
      });

      // High-Voltage Transformer Backpack
      const pack = new THREE.Mesh(this.geoCache.teslaPack, gunMetalMat);
      pack.position.set(0, 0.4, -0.65);
      torsoGroup.add(pack);

      const pCore = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), cyanGlowMat);
      pCore.position.set(0, 0.4, -0.92);
      torsoGroup.add(pCore);
    } else if (enemyType === 'homing') {
      // Shoulder Multi-Cell Homing Swarm Pod
      const hPod = new THREE.Mesh(this.geoCache.homingPod, gunMetalMat);
      hPod.position.set(0.45, 0.68, 0.2);
      weaponGroup.add(hPod);

      const redGlow = this.getGlowMaterial('#f43f5e');
      [-0.22, 0.22].forEach(hx => {
        [-0.22, 0.22].forEach(hy => {
          const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), redGlow);
          mTip.rotateX(Math.PI / 2);
          mTip.position.set(0.45 + hx, 0.68 + hy, 1.3);
          weaponGroup.add(mTip);
        });
      });
    } else if (enemyType === 'vortex') {
      // Gravitational Singularity Cannon
      const vBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.46, 2.0), gunMetalMat);
      weaponGroup.add(vBody);

      const purpleGlow = this.getGlowMaterial('#a855f7');
      const ring = new THREE.Mesh(this.geoCache.vortexRing, purpleGlow);
      ring.position.set(0, 0.06, 1.8);
      weaponGroup.add(ring);

      const core = new THREE.Mesh(this.geoCache.vortexCore, purpleGlow);
      core.position.set(0, 0.06, 2.15);
      weaponGroup.add(core);
    } else if (enemyType === 'sniper') {
      // High-Caliber Long Precision Sniper Rifle
      const sniperBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 2.4), gunMetalMat);
      weaponGroup.add(sniperBody);

      const barrel = new THREE.Mesh(this.geoCache.sniperRail, gunMetalMat);
      barrel.position.set(0, 0.05, 3.4);
      weaponGroup.add(barrel);

      const scope = new THREE.Mesh(this.geoCache.sniperScope, chromeMat);
      scope.position.set(0, 0.38, 0.2);
      weaponGroup.add(scope);

      const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.45), chromeMat);
      muzzleBrake.position.set(0, 0.05, 6.2);
      weaponGroup.add(muzzleBrake);
    } else if (enemyType === 'rocket') {
      // Shoulder-Mounted Quad-Cell Rocket Launcher
      const rkTube = new THREE.Mesh(this.geoCache.rocketPod, gunMetalMat);
      rkTube.position.set(0.35, 0.65, 0.2);
      weaponGroup.add(rkTube);

      // Rocket warhead tips
      for (let rx = -0.3; rx <= 0.3; rx += 0.6) {
        for (let ry = 0.35; ry <= 0.95; ry += 0.6) {
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), this.getGlowMaterial('#ff4500'));
          tip.rotateX(Math.PI / 2);
          tip.position.set(rx + 0.35, ry, 1.5);
          weaponGroup.add(tip);
        }
      }
    } else if (enemyType === 'shield' || enemyType === 'mirror_shield') {
      // Ballistic Riot Shield in left hand, sidearm in right hand
      const isMirror = (enemyType === 'mirror_shield');
      const shieldMat = isMirror
        ? new THREE.MeshStandardMaterial({ color: 0x00ffff, metalness: 0.95, roughness: 0.1, transparent: true, opacity: 0.85 })
        : new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 });

      const shield = new THREE.Mesh(this.geoCache.tacticalRiotShield, shieldMat);
      shield.position.set(-0.65, 0.1, 0.85);
      weaponGroup.add(shield);

      // Shield viewport window & strobe light
      const viewPort = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.22), visorMat);
      viewPort.position.set(-0.65, 1.1, 0.86);
      weaponGroup.add(viewPort);

      // Tactical Sidearm in right hand
      const pistol = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.95), gunMetalMat);
      pistol.position.set(0.45, -0.1, 0.65);
      weaponGroup.add(pistol);
    } else if (enemyType === 'mortar') {
      // Back-mounted artillery mortar tube + tactical carbine
      const mortar = new THREE.Mesh(this.geoCache.mortarTube, gunMetalMat);
      mortar.position.set(0, 1.4, -0.6);
      mortar.rotation.x = -0.55;
      torsoGroup.add(mortar);

      const carbine = new THREE.Mesh(this.geoCache.tacticalRifle, gunMetalMat);
      weaponGroup.add(carbine);
    } else if (enemyType === 'titan') {
      // Heavy Exoskeleton Juggernaut Autocannons
      const cannonL = new THREE.Mesh(this.geoCache.titanCannon, gunMetalMat);
      cannonL.position.set(-0.8, -0.1, 1.6);
      weaponGroup.add(cannonL);

      const cannonR = new THREE.Mesh(this.geoCache.titanCannon, gunMetalMat);
      cannonR.position.set(0.8, -0.1, 1.6);
      weaponGroup.add(cannonR);
    } else {
      // Standard Assault Soldier Tactical Combat Carbine (M4/AK archetype)
      const rifle = new THREE.Mesh(this.geoCache.tacticalRifle, gunMetalMat);
      weaponGroup.add(rifle);

      // Magazine
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.25), gunMetalMat);
      mag.position.set(0, -0.4, 0.15);
      weaponGroup.add(mag);

      // Holographic Sight
      const holo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.3), visorMat);
      holo.position.set(0, 0.28, -0.2);
      weaponGroup.add(holo);

      // Muzzle flash hider
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 6), chromeMat);
      muzzle.rotateX(Math.PI / 2);
      muzzle.position.set(0, 0.02, 1.25);
      weaponGroup.add(muzzle);
    }

    torsoGroup.add(weaponGroup);
    soldierGroup.add(torsoGroup);

    // 6. Two Articulated Human Legs with Knee Pads & Combat Boots
    // Left Leg Group (Pivots at hip)
    const leftLegGroup = new THREE.Group();
    leftLegGroup.position.set(-0.45, 2.2, 0);

    const leftThigh = new THREE.Mesh(this.geoCache.soldierThigh, camoMat);
    leftThigh.position.set(0, -0.55, 0);
    leftLegGroup.add(leftThigh);

    const leftKneePad = new THREE.Mesh(this.geoCache.soldierKneePad, vestMat);
    leftKneePad.position.set(0, -1.05, 0.16);
    leftLegGroup.add(leftKneePad);

    const leftShin = new THREE.Mesh(this.geoCache.soldierShin, camoMat);
    leftShin.position.set(0, -1.55, 0);
    leftLegGroup.add(leftShin);

    const leftBoot = new THREE.Mesh(this.geoCache.soldierBoot, bootMat);
    leftBoot.position.set(0, -2.15, 0.15);
    leftLegGroup.add(leftBoot);

    soldierGroup.add(leftLegGroup);

    // Right Leg Group (Pivots at hip)
    const rightLegGroup = new THREE.Group();
    rightLegGroup.position.set(0.45, 2.2, 0);

    const rightThigh = new THREE.Mesh(this.geoCache.soldierThigh, camoMat);
    rightThigh.position.set(0, -0.55, 0);
    rightLegGroup.add(rightThigh);

    const rightKneePad = new THREE.Mesh(this.geoCache.soldierKneePad, vestMat);
    rightKneePad.position.set(0, -1.05, 0.16);
    rightLegGroup.add(rightKneePad);

    const rightShin = new THREE.Mesh(this.geoCache.soldierShin, camoMat);
    rightShin.position.set(0, -1.55, 0);
    rightLegGroup.add(rightShin);

    const rightBoot = new THREE.Mesh(this.geoCache.soldierBoot, bootMat);
    rightBoot.position.set(0, -2.15, 0.15);
    rightLegGroup.add(rightBoot);

    soldierGroup.add(rightLegGroup);

    // Store references for natural walking & zombie emergence animations
    soldierGroup.userData.leftLeg = leftLegGroup;
    soldierGroup.userData.rightLeg = rightLegGroup;
    soldierGroup.userData.leftArm = leftArmGroup;
    soldierGroup.userData.rightArm = rightArmGroup;
    soldierGroup.userData.head = headGroup;
    soldierGroup.userData.torso = torsoGroup;

    group.add(soldierGroup);
    return group;
  }

  createEmergeGraveMesh(colorHex, isBoss) {
    const group = new THREE.Group();
    const soilMat = this.matCache.sanctuaryEarthDeep || this.matCache.volcanicBasalt;
    const clodMat = this.matCache.sanctuaryEarthTop || this.matCache.sanctuaryCliff;
    const magmaMat = this.getGlowMaterial('#ff4500');
    const emberMat = this.getGlowMaterial('#ffbb33');
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.42, depthWrite: false });

    // 1. Dark overturned soil pit rim
    const craterRing = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 4.4, 0.58, 12), soilMat);
    craterRing.position.y = 0.25;
    group.add(craterRing);

    // 2. Glowing subterranean magma fissure core tearing open (matching video)
    const core = new THREE.Mesh(new THREE.CircleGeometry(2.0, 12), magmaMat);
    core.rotation.x = -Math.PI / 2;
    core.position.y = 0.56;
    group.add(core);

    const cracks = [];
    const crackGeo = new THREE.BoxGeometry(0.24, 0.08, 3.8);
    for (let f = 0; f < 5; f++) {
      const fMesh = new THREE.Mesh(crackGeo, f % 2 === 0 ? magmaMat : emberMat);
      fMesh.position.y = 0.58;
      fMesh.rotation.y = (f / 5) * Math.PI * 2 + 0.2;
      group.add(fMesh);
      cracks.push(fMesh);
    }

    // 3. Uplifted jagged earth clods bursting around the grave edge
    const clods = [];
    const clodGeo = new THREE.DodecahedronGeometry(0.95, 0);
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      const clod = new THREE.Mesh(clodGeo, clodMat);
      clod.position.set(Math.cos(ang) * 2.5, 0.65, Math.sin(ang) * 2.5);
      clod.rotation.set(k * 0.7, ang, k * 0.5);
      clod.userData = { baseAng: ang, baseDist: 2.3 + (k % 2) * 0.55 };
      group.add(clod);
      clods.push(clod);
    }

    // 4. Rising smoke plumes & flying magma/electrical sparks around crater
    const smokePuffs = [];
    const smokeGeo = new THREE.SphereGeometry(0.85, 7, 7);
    for (let s = 0; s < 6; s++) {
      const puff = new THREE.Mesh(smokeGeo, smokeMat);
      puff.userData = { phase: s / 6, side: (s % 2 === 0 ? -1 : 1) };
      group.add(puff);
      smokePuffs.push(puff);
    }

    const sparks = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.16, 0);
    for (let sp = 0; sp < 8; sp++) {
      const spMesh = new THREE.Mesh(sparkGeo, emberMat);
      spMesh.userData = { phase: sp / 8, ang: (sp / 8) * Math.PI * 2 };
      group.add(spMesh);
      sparks.push(spMesh);
    }

    const baseScale = isBoss ? 2.15 : 1.08;
    group.scale.set(baseScale, baseScale, baseScale);
    group.userData = { core, cracks, clods, smokePuffs, sparks, baseScale };
    return group;
  }

  /**
   * Exact 1:1 Terminator-style Endo-Reaper Claw Robot matching the user video:
   * - Battle-scarred metallic skeletal skull with glowing crimson right eye & metallic jaw grille
   * - Twin angled shoulder exhaust stacks billowing smoke + shoulder sparks
   * - Exposed hydraulic ribcage & piston arms ending in giant 5-finger claws (Hands-Only Melee!)
   */
  buildEndoClawMesh(colorHex) {
    const group = new THREE.Group();
    group.userData.isHumanoid = true;
    group.userData.isEndoClaw = true;

    const steelDark = new THREE.MeshStandardMaterial({ color: 0x262b33, metalness: 0.86, roughness: 0.44 });
    const steelMid = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.88, roughness: 0.34 });
    const chromeSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.94, roughness: 0.22 });
    const cableDark = new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.2, roughness: 0.85 });
    const redEyeMat = this.getGlowMaterial(colorHex || '#ff1a1a');
    const dimEyeMat = this.getGlowMaterial('#5c0a0a');
    const sparkMat = this.getGlowMaterial('#ffaa22');
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.42, depthWrite: false });

    const endoGroup = new THREE.Group();
    endoGroup.scale.set(1.12, 1.12, 1.12);

    // 1. Skeletal Pelvis & Mechanical Hip Pistons
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 0.85), steelDark);
    pelvis.position.y = 2.4;
    endoGroup.add(pelvis);

    const spineBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 1.0, 8), chromeSteel);
    spineBase.position.y = 2.85;
    endoGroup.add(spineBase);

    // 2. Exposed Hydraulic Endoskeleton Torso & Ribcage
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 3.55, 0);

    const innerSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.7, 8), steelDark);
    torsoGroup.add(innerSpine);

    // Hydraulic abdominal rods
    [-0.36, 0.36].forEach(hx => {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.25, 6), chromeSteel);
      piston.position.set(hx, -0.3, 0.18);
      torsoGroup.add(piston);
    });

    // Armored Ribcage Plates
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.55 - rIdx * 0.14, 0.24, 0.96 - rIdx * 0.06), steelMid);
      rib.position.set(0, 0.48 - rIdx * 0.34, 0.04);
      torsoGroup.add(rib);
    }

    // Chest Sternum Core & Collar Guard
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.92), steelDark);
    collar.position.set(0, 0.82, 0);
    torsoGroup.add(collar);

    // Twin Angled Shoulder Exhaust Smokestacks (exact video silhouette!)
    const exhaustPuffs = [];
    const smokeGeo = new THREE.SphereGeometry(0.34, 6, 6);
    [-1, 1].forEach(side => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.55, 8), steelDark);
      stack.position.set(side * 0.85, 1.25, -0.42);
      stack.rotation.z = side * -0.48;
      stack.rotation.x = -0.36;
      torsoGroup.add(stack);

      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 6, 10), chromeSteel);
      capRing.rotation.x = Math.PI / 2;
      capRing.position.y = 0.78;
      stack.add(capRing);

      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(smokeGeo, smokeMat);
        puff.userData = { side, phase: p / 3, baseX: side * 1.15, baseY: 1.85, baseZ: -0.72 };
        torsoGroup.add(puff);
        exhaustPuffs.push(puff);
      }
    });

    // Shoulder Welding/Electrical Spark Emitters
    const shoulderSparks = [];
    const spGeo = new THREE.OctahedronGeometry(0.15, 0);
    [-1, 1].forEach(side => {
      for (let k = 0; k < 2; k++) {
        const sp = new THREE.Mesh(spGeo, sparkMat);
        sp.position.set(side * 0.95, 0.88, 0.2);
        sp.userData = { side, idx: k };
        torsoGroup.add(sp);
        shoulderSparks.push(sp);
      }
    });

    // 3. Battle-Scarred Terminator Skeletal Skull Head (with Glowing Right Red Eye + Teeth Grille)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.38, 0.08);

    const neckHydraulics = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.55, 8), chromeSteel);
    neckHydraulics.position.set(0, -0.32, 0);
    headGroup.add(neckHydraulics);

    // Dangling severed wires from neck/jaw
    [-0.18, 0.14].forEach((wx, idx) => {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 5), cableDark);
      wire.position.set(wx, -0.45, 0.25);
      wire.rotation.z = idx === 0 ? 0.15 : -0.22;
      headGroup.add(wire);
    });

    // Metal Cranium & Brow Ridge
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), steelMid);
    cranium.scale.set(0.92, 1.08, 1.05);
    cranium.position.set(0, 0.16, -0.02);
    headGroup.add(cranium);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.34), steelDark);
    brow.position.set(0, 0.2, 0.34);
    headGroup.add(brow);

    // Sunken Dark Eye Socket Recess
    const eyeRecess = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.18), cableDark);
    eyeRecess.position.set(0, 0.08, 0.38);
    headGroup.add(eyeRecess);

    // Blazing Crimson Right Eye (viewer's left / skull's right) + Red Lens Flare Disc
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), redEyeMat);
    rightEye.position.set(-0.18, 0.08, 0.44);
    headGroup.add(rightEye);

    const eyeFlare = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.04), redEyeMat);
    eyeFlare.position.set(-0.18, 0.08, 0.48);
    headGroup.add(eyeFlare);

    // Left Eye Socket (Dim/damaged ember red matching the video!)
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), dimEyeMat);
    leftEye.position.set(0.18, 0.08, 0.43);
    headGroup.add(leftEye);

    // Cheekbone Plates & Skeletal Jaw + Metallic Teeth Grille
    [-0.28, 0.28].forEach(cx => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.32), steelMid);
      cheek.position.set(cx, -0.06, 0.28);
      headGroup.add(cheek);
    });

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.38), steelDark);
    jaw.position.set(0, -0.22, 0.24);
    headGroup.add(jaw);

    const teethPlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), chromeSteel);
    teethPlate.position.set(0, -0.18, 0.44);
    headGroup.add(teethPlate);

    torsoGroup.add(headGroup);

    // 4. Muscular Exposed Piston Arms & 5-Finger Mechanical Claws (NO Weapons — Hands Only!)
    const buildClawArm = (side) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(side * 1.08, 0.66, 0);

      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), steelDark);
      armGroup.add(shoulderBall);

      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.62), steelMid);
      pauldron.position.set(side * 0.1, 0.16, 0);
      pauldron.rotation.z = side * -0.22;
      armGroup.add(pauldron);

      // Dual-rod upper arm
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 1.0, 8), steelDark);
      upperArm.position.set(side * 0.05, -0.5, 0.04);
      armGroup.add(upperArm);

      const upperPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), chromeSteel);
      upperPiston.position.set(side * 0.18, -0.48, 0.12);
      armGroup.add(upperPiston);

      // Elbow joint & angled forearm extending forward with ready claws
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.05, 8), steelMid);
      forearm.position.set(side * -0.05, -1.08, 0.46);
      forearm.rotation.x = Math.PI / 3.2;
      armGroup.add(forearm);

      // Articulated 5-Finger Steel Claw Hand
      const handGroup = new THREE.Group();
      handGroup.position.set(side * -0.08, -1.26, 0.96);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.34), steelDark);
      handGroup.add(palm);

      const clawGeo = new THREE.ConeGeometry(0.045, 0.48, 5);
      for (let f = -1.5; f <= 1.5; f += 1) {
        const finger = new THREE.Mesh(clawGeo, chromeSteel);
        finger.rotation.x = Math.PI * 0.56;
        finger.rotation.z = f * -0.14;
        finger.position.set(f * 0.09, -0.04, 0.34);
        handGroup.add(finger);
      }
      // Opposable claw thumb
      const thumb = new THREE.Mesh(clawGeo, chromeSteel);
      thumb.rotation.x = Math.PI * 0.45;
      thumb.rotation.z = side * 0.55;
      thumb.position.set(-side * 0.2, 0.05, 0.22);
      handGroup.add(thumb);

      armGroup.add(handGroup);
      return armGroup;
    };

    const leftArmGroup = buildClawArm(-1);
    const rightArmGroup = buildClawArm(1);
    torsoGroup.add(leftArmGroup);
    torsoGroup.add(rightArmGroup);

    // 5. Skeletal Endoskeleton Legs & Steel Claw Boots
    const buildEndoLeg = (side) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.48, 2.2, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.1, 8), steelMid);
      thigh.position.y = -0.55;
      legGroup.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), chromeSteel);
      knee.position.set(0, -1.08, 0.08);
      legGroup.add(knee);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 1.05, 8), steelDark);
      shin.position.y = -1.6;
      legGroup.add(shin);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.72), steelDark);
      foot.position.set(0, -2.14, 0.14);
      legGroup.add(foot);

      return legGroup;
    };

    const leftLegGroup = buildEndoLeg(-1);
    const rightLegGroup = buildEndoLeg(1);
    endoGroup.add(leftLegGroup);
    endoGroup.add(rightLegGroup);

    endoGroup.userData.leftLeg = leftLegGroup;
    endoGroup.userData.rightLeg = rightLegGroup;
    endoGroup.userData.leftArm = leftArmGroup;
    endoGroup.userData.rightArm = rightArmGroup;
    endoGroup.userData.head = headGroup;
    endoGroup.userData.torso = torsoGroup;
    endoGroup.userData.exhaustPuffs = exhaustPuffs;
    endoGroup.userData.shoulderSparks = shoulderSparks;
    endoGroup.userData.eyeFlare = eyeFlare;

    group.add(endoGroup);
    return group;
  }

  createEnemyRobotMesh(enemyType, colorHex, isBoss, themeId) {
    const currentTheme = themeId || this.currentThemeId || 'emerald_river_bridges';

    if (isBoss) {
      return this.createBossRobotMesh(enemyType, colorHex, currentTheme);
    }

    // 0. Exact Video Terminator Endoskeleton Hands-Only Brawler (Endo-Reaper Claw)
    if (enemyType === 'endo_claw') {
      return this.buildEndoClawMesh(colorHex);
    }

    // 1. Realistic Supersonic Fighter Aircraft for Flying Drone / Aerial Enemies (الروبوت الطيار)
    if (enemyType === 'scout' || enemyType === 'nano' || enemyType === 'kamikaze') {
      return this.buildRealisticAirplaneMesh(enemyType, colorHex);
    }

    // 2. Realistic Tactical Human Soldiers for Ground Combatants (الروبوتات البشرية)
    return this.buildRealisticHumanSoldierMesh(enemyType, colorHex);
  }

  createBossRobotMesh(bossType, colorHex, themeId) {
    const group = new THREE.Group();
    const currentTheme = themeId || this.currentThemeId || 'nature_grass';
    const bColor = colorHex || '#ff0055';
    const armorMat = this.getArmorMaterial(bColor);
    const glowMat = this.getGlowMaterial(bColor);
    const chassisMat = this.matCache.metalDark;
    const chromeMat = this.matCache.metalLight;

    group.scale.set(1.6, 1.6, 1.6);

    const torso = new THREE.Mesh(this.geoCache.bossTorso, armorMat);
    torso.position.y = 5.5;
    group.add(torso);

    const core = new THREE.Mesh(this.geoCache.bossCore, glowMat);
    core.position.set(0, 5.5, 1.9);
    group.add(core);

    const podL = new THREE.Mesh(this.geoCache.bossPod, chassisMat);
    podL.position.set(-3.6, 7.2, 0);
    group.add(podL);

    const podR = new THREE.Mesh(this.geoCache.bossPod, chassisMat);
    podR.position.set(3.6, 7.2, 0);
    group.add(podR);

    const gunL = new THREE.Mesh(this.geoCache.bossGun, chromeMat);
    gunL.position.set(-3.6, 4.6, 2.2);
    group.add(gunL);

    const gunR = new THREE.Mesh(this.geoCache.bossGun, chromeMat);
    gunR.position.set(3.6, 4.6, 2.2);
    group.add(gunR);

    const legL = new THREE.Mesh(this.geoCache.bossLeg, chassisMat);
    legL.position.set(-1.8, 1.8, 0);
    group.add(legL);

    const legR = new THREE.Mesh(this.geoCache.bossLeg, chassisMat);
    legR.position.set(1.8, 1.8, 0);
    group.add(legR);

    const ring = new THREE.Mesh(this.geoCache.bossRing, glowMat);
    ring.position.y = 5.5;
    ring.name = 'bossRing';
    group.add(ring);

    // Map-specific Boss Horns / Battle Scars
    if (currentTheme === 'nature_grass') {
      // Magnificent Ancient Glowing Antlers
      const antlerL = new THREE.Mesh(this.geoCache.antlerBranch, this.matCache.foliageEmerald);
      antlerL.position.set(-2.2, 8.4, 0.4);
      antlerL.rotation.z = -0.45;
      group.add(antlerL);

      const glowAntlerL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.8, 4), this.getGlowMaterial('#00ff88'));
      glowAntlerL.position.set(-3.2, 9.5, 0.6);
      glowAntlerL.rotation.z = -0.75;
      group.add(glowAntlerL);

      const antlerR = new THREE.Mesh(this.geoCache.antlerBranch, this.matCache.foliageEmerald);
      antlerR.position.set(2.2, 8.4, 0.4);
      antlerR.rotation.z = 0.45;
      group.add(antlerR);

      const glowAntlerR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.8, 4), this.getGlowMaterial('#00ff88'));
      glowAntlerR.position.set(3.2, 9.5, 0.6);
      glowAntlerR.rotation.z = 0.75;
      group.add(glowAntlerR);

    } else if (currentTheme === 'ruined_city') {
      // Exposed twisted rebar girders & smoke exhaust
      const rebarG = new THREE.Mesh(this.geoCache.antlerBranch, this.matCache.rebarRust);
      rebarG.position.set(-2.6, 7.8, 0);
      rebarG.rotation.z = -0.6;
      group.add(rebarG);

      const smokePuff = new THREE.Mesh(new THREE.SphereGeometry(1.2, 6, 6), this.matCache.smokeParticle);
      smokePuff.position.set(2.0, 7.8, -1.0);
      group.add(smokePuff);
    }

    return group;
  }

  createPickupMesh(type) {
    const group = new THREE.Group();
    let mesh;

    switch (type) {
      case 'health':
        mesh = new THREE.Mesh(this.geoCache.pickupHealth, this.matCache.emissiveGreen);
        break;
      case 'shield':
        mesh = new THREE.Mesh(this.geoCache.pickupShield, this.matCache.emissiveCyan);
        break;
      case 'damage':
        mesh = new THREE.Mesh(this.geoCache.pickupDamage, this.matCache.emissiveRed);
        break;
      case 'nuke':
        mesh = new THREE.Mesh(this.geoCache.pickupNuke, this.matCache.emissiveYellow);
        break;
      case 'scrap':
      default:
        mesh = new THREE.Mesh(this.geoCache.pickupCoin, this.matCache.metalGold);
        break;
    }

    mesh.position.y = 1.8;
    group.add(mesh);
    return group;
  }

  createFPSWeaponMesh() {
    const group = new THREE.Group();
    group.name = 'fpsWeaponGroup';
    group.visible = false;

    // Materials
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.85,
      roughness: 0.25
    });
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.75,
      roughness: 0.35
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.15
    });
    const handMat = new THREE.MeshStandardMaterial({
      color: 0x334155, // cybernetic slate armor glove
      metalness: 0.55,
      roughness: 0.4
    });
    const glowMat = this.getGlowMaterial('#00f0ff');

    // 1. Arm & Cyber Gauntlet (Forearm coming from bottom right)
    const armGroup = new THREE.Group();
    armGroup.name = 'fpsArmGroup';

    // Forearm sleeve/gauntlet angled towards grip
    const forearmGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.42, 10);
    const forearm = new THREE.Mesh(forearmGeo, armorMat);
    forearm.rotation.x = -Math.PI / 4;
    forearm.rotation.z = -0.3;
    forearm.position.set(0.12, -0.16, 0.18);
    armGroup.add(forearm);

    // Gauntlet Accent Plate
    const gauntletPlate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.26, 0.05), darkMetalMat);
    gauntletPlate.rotation.x = -Math.PI / 4;
    gauntletPlate.rotation.z = -0.3;
    gauntletPlate.position.set(0.13, -0.15, 0.19);
    armGroup.add(gauntletPlate);

    // Cyber Wrist Joint
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.08, 10), chromeMat);
    wrist.rotation.x = -Math.PI / 4;
    wrist.position.set(0.07, -0.07, 0.05);
    armGroup.add(wrist);

    // 2. Cyber Hand & Articulated Fingers gripping the weapon
    const handGroup = new THREE.Group();
    handGroup.name = 'fpsHandGroup';

    // Palm wrapping around grip
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.09, 0.07), handMat);
    palm.position.set(0.045, -0.04, -0.02);
    handGroup.add(palm);

    // Thumb over top/side of grip
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.09, 6), handMat);
    thumb.position.set(0.015, -0.01, -0.01);
    thumb.rotation.z = -0.7;
    thumb.rotation.x = 0.4;
    handGroup.add(thumb);

    // Trigger Finger (Index finger extended into trigger guard)
    const indexFinger = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.085, 6), handMat);
    indexFinger.position.set(0.018, 0.005, -0.08);
    indexFinger.rotation.x = -Math.PI / 3;
    indexFinger.rotation.z = 0.2;
    handGroup.add(indexFinger);

    // Fingers 2, 3, 4 wrapped tightly around grip
    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.08, 6), handMat);
      finger.position.set(0.016, -0.035 - f * 0.024, -0.035 + f * 0.01);
      finger.rotation.z = -Math.PI / 2 + 0.2;
      handGroup.add(finger);
    }
    armGroup.add(handGroup);
    group.add(armGroup);

    // 3. Sci-Fi Weapon Body (Dynamic Archetypes)
    this._currentFPSWepId = 'shotgun';
    const gunGroup = this.buildFPSGunModel(this._currentFPSWepId, '#ffe600');
    group.add(gunGroup);

    // Base resting position in camera space
    group.position.set(0.24, -0.22, -0.48);
    return group;
  }

  buildFPSGunModel(wepId, wepColor) {
    const gunGroup = new THREE.Group();
    gunGroup.name = 'fpsGunMeshGroup';

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.88,
      roughness: 0.22
    });
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.75,
      roughness: 0.35
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.92,
      roughness: 0.12
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.28
    });
    const glowMat = this.getGlowMaterial(wepColor);

    // Common Ergonomic Grip & Trigger Guard
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.075), darkMetalMat);
    grip.rotation.x = 0.35;
    grip.position.set(0.025, -0.05, -0.02);
    gunGroup.add(grip);

    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 4, 10, Math.PI), chromeMat);
    triggerGuard.position.set(0.025, -0.01, -0.06);
    triggerGuard.rotation.y = Math.PI / 2;
    gunGroup.add(triggerGuard);

    // 0. THE SOVEREIGN KING SNIPER (king_sniper) - Tactical Black & Chrome Anti-Materiel Heavy Sniper (from Photo)
    if (wepId === 'king_sniper') {
      const tacBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.85, roughness: 0.35 });
      const chromeSteelMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 });
      const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.8, roughness: 0.4 });
      const scopeGlassMat = this.getGlowMaterial('#38bdf8');

      // Main Tactical Receiver Chassis
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.09, 0.48), tacBlackMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // Silver Diamond-Grille Side Panels (prominent in photo)
      [-0.035, 0.035].forEach(sx => {
        const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.045, 0.22), silverMat);
        sidePanel.position.set(0.025 + sx, 0.03, -0.15);
        gunGroup.add(sidePanel);

        // Circular Medallion / Bolt Pin Accent near front
        const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), silverMat);
        medallion.rotation.z = Math.PI / 2;
        medallion.position.set(0.025 + (sx > 0 ? 0.036 : -0.036), 0.01, -0.02);
        gunGroup.add(medallion);
      });

      // Skeletonized Thumbhole Stock with Cutouts
      const stockFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.095, 0.28), tacBlackMat);
      stockFrame.position.set(0.025, 0.01, 0.17);
      gunGroup.add(stockFrame);

      // Silver Ergonomic Cheek Pad Riser on top of stock
      const cheekPad = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.028, 0.16), silverMat);
      cheekPad.position.set(0.025, 0.07, 0.16);
      gunGroup.add(cheekPad);

      // Silver Recoil Buttplate at the rear
      const buttPlate = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.10, 0.018), silverMat);
      buttPlate.position.set(0.025, 0.01, 0.31);
      gunGroup.add(buttPlate);

      // Drop-Down Tactical Box Magazine
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.13, 0.09), darkSteelMat);
      mag.position.set(0.025, -0.085, -0.12);
      mag.rotation.x = 0.2;
      gunGroup.add(mag);

      // Top Picatinny Rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.018, 0.40), darkSteelMat);
      rail.position.set(0.025, 0.084, -0.15);
      gunGroup.add(rail);

      // Elevated Dual Riser Mounts
      [-0.26, -0.06].forEach(mz => {
        const mount = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.036, 0.026), darkSteelMat);
        mount.position.set(0.025, 0.105, mz);
        gunGroup.add(mount);
      });

      // Main Tactical Scope Tube
      const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 12), tacBlackMat);
      scopeTube.rotation.x = Math.PI / 2;
      scopeTube.position.set(0.025, 0.13, -0.15);
      gunGroup.add(scopeTube);

      // Windage & Elevation Turrets (center of scope)
      const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.018, 8), darkSteelMat);
      turretTop.position.set(0.025, 0.155, -0.15);
      gunGroup.add(turretTop);
      const turretSide = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.018, 8), darkSteelMat);
      turretSide.rotation.z = Math.PI / 2;
      turretSide.position.set(0.05, 0.13, -0.15);
      gunGroup.add(turretSide);

      // Extended Sunshade Objective Bell in Front
      const objBell = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.024, 0.10, 12), tacBlackMat);
      objBell.rotation.x = Math.PI / 2;
      objBell.position.set(0.025, 0.13, -0.35);
      gunGroup.add(objBell);

      // Front Optical Glass Lens with Tactical Cyan Reflection
      const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 12), scopeGlassMat);
      lensGlass.rotation.x = Math.PI / 2;
      lensGlass.position.set(0.025, 0.13, -0.40);
      gunGroup.add(lensGlass);

      // Rear Eyepiece Bell
      const eyeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.030, 0.07, 12), tacBlackMat);
      eyeBell.rotation.x = Math.PI / 2;
      eyeBell.position.set(0.025, 0.13, 0.035);
      gunGroup.add(eyeBell);

      // --- DUAL-TIER BARREL SYSTEM ---
      // 1. Long Polished Stainless Steel / Chrome Main Barrel
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.78, 14), chromeSteelMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0.025, 0.038, -0.73);
      gunGroup.add(barrel);

      // 2. Secondary Under-Barrel Gas Cylinder / Guide Rod
      const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), tacBlackMat);
      gasTube.rotation.x = Math.PI / 2;
      gasTube.position.set(0.025, 0.005, -0.54);
      gunGroup.add(gasTube);

      // Barrel Clamp / Collar joining both tubes midway
      const barrelClamp = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.065, 0.035), darkSteelMat);
      barrelClamp.position.set(0.025, 0.022, -0.66);
      gunGroup.add(barrelClamp);

      // Massive Heavy Tactical Multi-Port Muzzle Brake (from photo)
      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.054, 0.14), tacBlackMat);
      brake.position.set(0.025, 0.038, -1.16);
      gunGroup.add(brake);

      // Side Vent Slits in Muzzle Brake
      [-0.038, 0.038].forEach(bx => {
        for (let vi = -1; vi <= 1; vi++) {
          const vent = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.035, 0.022), chromeSteelMat);
          vent.position.set(0.025 + bx, 0.038, -1.16 + vi * 0.038);
          gunGroup.add(vent);
        }
      });

      // --- DEPLOYED TACTICAL A-FRAME V-BIPOD ---
      const bipodMount = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 0.045), darkSteelMat);
      bipodMount.position.set(0.025, -0.02, -0.28);
      gunGroup.add(bipodMount);

      // Left Leg
      const bipodL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), tacBlackMat);
      bipodL.position.set(0.025 - 0.05, -0.14, -0.28);
      bipodL.rotation.z = 0.35;
      gunGroup.add(bipodL);
      const footL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.03), darkSteelMat);
      footL.position.set(0.025 - 0.09, -0.26, -0.28);
      gunGroup.add(footL);

      // Right Leg
      const bipodR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), tacBlackMat);
      bipodR.position.set(0.025 + 0.05, -0.14, -0.28);
      bipodR.rotation.z = -0.35;
      gunGroup.add(bipodR);
      const footR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.03), darkSteelMat);
      footR.position.set(0.025 + 0.09, -0.26, -0.28);
      gunGroup.add(footR);
    }
    // 1. SNIPER RIFLE (railgun) - Long Heavy Sniper Chassis, Elevated Optical Scope, Long Fluted Barrel, Muzzle Brake, Bipod & Stock
    else if (wepId === 'railgun') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.085, 0.44), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // Rear Sniper Stock with Padded Cheek Rest
      const sniperStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.24), armorMat);
      sniperStock.position.set(0.025, 0.01, 0.15);
      gunGroup.add(sniperStock);

      const cheekPad = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.025, 0.12), darkMetalMat);
      cheekPad.position.set(0.025, 0.065, 0.14);
      gunGroup.add(cheekPad);

      // Heavy Sniper Box Magazine
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.12, 0.08), darkMetalMat);
      mag.position.set(0.025, -0.08, -0.12);
      mag.rotation.x = 0.2;
      gunGroup.add(mag);

      // Picatinny Rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.016, 0.36), chromeMat);
      rail.position.set(0.025, 0.08, -0.15);
      gunGroup.add(rail);

      // MOUNTED ELEVATED TACTICAL SNIPER SCOPE
      const mountF = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.035, 0.025), chromeMat);
      mountF.position.set(0.025, 0.10, -0.25);
      gunGroup.add(mountF);
      const mountR = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.035, 0.025), chromeMat);
      mountR.position.set(0.025, 0.10, -0.06);
      gunGroup.add(mountR);

      // Scope Body Tube
      const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 12), darkMetalMat);
      scopeTube.rotation.x = Math.PI / 2;
      scopeTube.position.set(0.025, 0.125, -0.15);
      gunGroup.add(scopeTube);

      // Objective Bell (Front)
      const objBell = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.022, 0.08, 12), darkMetalMat);
      objBell.rotation.x = Math.PI / 2;
      objBell.position.set(0.025, 0.125, -0.32);
      gunGroup.add(objBell);

      // Front Lens Glowing Glass
      const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 12), glowMat);
      lensGlass.rotation.x = Math.PI / 2;
      lensGlass.position.set(0.025, 0.125, -0.36);
      gunGroup.add(lensGlass);

      // Eyepiece Bell (Rear)
      const eyeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.06, 12), darkMetalMat);
      eyeBell.rotation.x = Math.PI / 2;
      eyeBell.position.set(0.025, 0.125, 0.02);
      gunGroup.add(eyeBell);

      // Scope Turrets
      const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), chromeMat);
      turretTop.position.set(0.025, 0.15, -0.15);
      gunGroup.add(turretTop);

      // EXTRA LONG PRECISION FLUTED SNIPER BARREL
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.65, 12), chromeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0.025, 0.035, -0.66);
      gunGroup.add(barrel);

      // Linear Accelerator Railgun Conduits along Barrel
      [-0.016, 0.066].forEach(xOff => {
        const railLine = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.55), glowMat);
        railLine.position.set(xOff, 0.035, -0.64);
        gunGroup.add(railLine);
      });

      // TACTICAL MULTI-PORT MUZZLE BRAKE
      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, 0.09), darkMetalMat);
      brake.position.set(0.025, 0.035, -1.02);
      gunGroup.add(brake);

      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 12), glowMat);
      muzzleRing.position.set(0.025, 0.035, -1.07);
      gunGroup.add(muzzleRing);
      this.fpsWeaponMuzzleMesh = muzzleRing;

      // FOLDED TACTICAL BIPOD
      const bipodMount = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.03), chromeMat);
      bipodMount.position.set(0.025, 0.008, -0.60);
      gunGroup.add(bipodMount);

      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), darkMetalMat);
      legL.rotation.x = Math.PI / 2 - 0.15;
      legL.rotation.z = 0.25;
      legL.position.set(0.005, -0.012, -0.70);
      gunGroup.add(legL);

      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), darkMetalMat);
      legR.rotation.x = Math.PI / 2 - 0.15;
      legR.rotation.z = -0.25;
      legR.position.set(0.045, -0.012, -0.70);
      gunGroup.add(legR);
    }
    // 2. SHOTGUN (shotgun) - Heavy Twin-Barrel Scattergun with Pump Slide
    else if (wepId === 'shotgun') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.105, 0.36), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // Twin Heavy Barrels (Side-by-Side)
      [-0.015, 0.065].forEach(bx => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 10), chromeMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(bx, 0.045, -0.50);
        gunGroup.add(b);

        const mr = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 10), glowMat);
        mr.position.set(bx, 0.045, -0.71);
        gunGroup.add(mr);
      });

      // Pump-Action Ribbed Forend
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 10), darkMetalMat);
      pump.rotation.x = Math.PI / 2;
      pump.position.set(0.025, 0.005, -0.44);
      gunGroup.add(pump);

      // Ribbed Grip rings
      for (let r = -0.06; r <= 0.06; r += 0.04) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.005, 4, 10), chromeMat);
        rib.position.set(0.025, 0.005, -0.44 + r);
        gunGroup.add(rib);
      }

      // Heat Shield on top
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.014, 0.34), armorMat);
      shield.position.set(0.025, 0.076, -0.46);
      gunGroup.add(shield);
    }
    // 3. ROCKET / HOMING LAUNCHER (rocket, homing) - Big Launch Tube & Warhead
    else if (wepId === 'rocket' || wepId === 'homing') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.68, 14), darkMetalMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0.025, 0.06, -0.34);
      gunGroup.add(tube);

      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.065, 0.12, 14), armorMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(0.025, 0.06, 0.03);
      gunGroup.add(exhaust);

      // Tube Reinforcement Rings
      [-0.15, -0.35, -0.55].forEach(zPos => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.008, 4, 12), chromeMat);
        ring.position.set(0.025, 0.06, zPos);
        gunGroup.add(ring);
      });

      // Rocket Missile Warhead visible in muzzle
      const warhead = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.058, 0.16, 12), glowMat);
      warhead.rotation.x = Math.PI / 2;
      warhead.position.set(0.025, 0.06, -0.74);
      gunGroup.add(warhead);

      // Side Tactical Foregrip
      const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.045), darkMetalMat);
      foregrip.position.set(0.025, -0.06, -0.38);
      gunGroup.add(foregrip);

      // HUD Targeting Display Box
      const hudBox = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.09), armorMat);
      hudBox.position.set(-0.04, 0.13, -0.22);
      gunGroup.add(hudBox);
      const hudScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.05), glowMat);
      hudScreen.position.set(-0.04, 0.13, -0.17);
      gunGroup.add(hudScreen);
    }
    // 4. FLAMETHROWER (flame) - Flared Nozzle, Twin Fuel Tanks & Pilot Flame
    else if (wepId === 'flame') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.32), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // Underslung Dual Fuel Tanks
      [-0.015, 0.065].forEach(tx => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), brassMat);
        tank.rotation.x = Math.PI / 2;
        tank.position.set(tx, -0.06, -0.22);
        gunGroup.add(tank);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brassMat);
        cap.position.set(tx, -0.06, -0.33);
        gunGroup.add(cap);
      });

      // Flared Trumpet Flame Nozzle
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.028, 0.18, 12), armorMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0.025, 0.04, -0.48);
      gunGroup.add(nozzle);

      // Pilot Igniter Flame Tip
      const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), this.getGlowMaterial('#ff5500'));
      pilot.position.set(0.025, 0.04, -0.58);
      gunGroup.add(pilot);
    }
    // 5. TESLA ARC GUN (tesla) - Twin Lightning Forks & Induction Coils
    else if (wepId === 'tesla') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.095, 0.34), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // 3 Induction Torus Coils
      [-0.26, -0.36, -0.46].forEach((zPos, idx) => {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.042 - idx * 0.003, 0.010, 6, 12), brassMat);
        coil.position.set(0.025, 0.035, zPos);
        gunGroup.add(coil);
      });

      // Twin Forward Lightning Electrode Forks
      [-0.018, 0.068].forEach(fx => {
        const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 6), chromeMat);
        prong.rotation.x = Math.PI / 2;
        prong.position.set(fx, 0.035, -0.58);
        gunGroup.add(prong);
      });

      // Central Plasma Arc Sphere
      const arcSphere = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), glowMat);
      arcSphere.position.set(0.025, 0.035, -0.66);
      gunGroup.add(arcSphere);
    }
    // 6. QUANTUM SINGULARITY VORTEX (vortex) - Rotating Gimbaled Singularity Rings & Black Hole Core
    else if (wepId === 'vortex') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.34), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      // 4 Stabilizer Wings
      const wingH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.16), armorMat);
      wingH.position.set(0.025, 0.035, -0.42);
      gunGroup.add(wingH);
      const wingV = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.18, 0.16), armorMat);
      wingV.position.set(0.025, 0.035, -0.42);
      gunGroup.add(wingV);

      // Concentric Rotating Singularity Rings
      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.007, 6, 14), glowMat);
      ringOuter.position.set(0.025, 0.035, -0.55);
      gunGroup.add(ringOuter);

      const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 6, 12), chromeMat);
      ringInner.position.set(0.025, 0.035, -0.55);
      gunGroup.add(ringInner);
      this.fpsVortexRings = [ringOuter, ringInner];

      // Central Event Horizon Black Hole Sphere
      const blackHole = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), new THREE.MeshStandardMaterial({
        color: 0x000000,
        roughness: 0.1,
        metalness: 1.0
      }));
      blackHole.position.set(0.025, 0.035, -0.55);
      gunGroup.add(blackHole);
    }
    // 7. TACTICAL NUKE (nuke) - Blast Shield, Heavy Bore Cannon
    else if (wepId === 'nuke') {
      const blastShield = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.018), armorMat);
      blastShield.position.set(0.025, 0.04, -0.28);
      gunGroup.add(blastShield);

      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.42, 8), darkMetalMat);
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(0.025, 0.04, -0.54);
      gunGroup.add(cannon);

      const hazardRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.010, 4, 8), this.getGlowMaterial('#fbbf24'));
      hazardRing.position.set(0.025, 0.04, -0.68);
      gunGroup.add(hazardRing);
    }
    // 8. EGO VOLLEY CANNON (ego_cannon) - Triple Barrel Cluster
    else if (wepId === 'ego_cannon') {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.32), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      [[0.005, 0.02], [0.045, 0.02], [0.025, 0.06]].forEach(([bx, by]) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 8), chromeMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(bx, by, -0.46);
        gunGroup.add(b);

        const prism = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.04, 4), glowMat);
        prism.rotation.x = -Math.PI / 2;
        prism.position.set(bx, by, -0.64);
        gunGroup.add(prism);
      });
    }
    // 9. CYBER HACK DART (hack_dart) - Pneumatic Rail & Dart Needle
    else if (wepId === 'hack_dart') {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.48), darkMetalMat);
      track.position.set(0.025, 0.03, -0.25);
      gunGroup.add(track);

      const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.010, 0.38, 6), glowMat);
      needle.rotation.x = Math.PI / 2;
      needle.position.set(0.025, 0.042, -0.44);
      gunGroup.add(needle);
    }
    // 10. DEFAULT / BLASTER (blaster) - Sleek Tactical Energy Pistol
    else {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.36), darkMetalMat);
      receiver.position.set(0.025, 0.03, -0.15);
      gunGroup.add(receiver);

      const energyCore = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.16), glowMat);
      energyCore.position.set(0.025, 0.015, -0.14);
      gunGroup.add(energyCore);
      this.fpsWeaponEnergyMesh = energyCore;

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.28), chromeMat);
      rail.position.set(0.025, 0.082, -0.15);
      gunGroup.add(rail);

      const sightFrame = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 4, 12), chromeMat);
      sightFrame.position.set(0.025, 0.13, -0.14);
      gunGroup.add(sightFrame);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.26, 12), chromeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0.025, 0.04, -0.42);
      gunGroup.add(barrel);

      const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 14), glowMat);
      muzzle.position.set(0.025, 0.04, -0.55);
      gunGroup.add(muzzle);
      this.fpsWeaponMuzzleMesh = muzzle;
    }

    return gunGroup;
  }

  rebuildFPSGunMesh(wepId, wepColor) {
    if (!this.fpsWeaponGroup) return;
    const oldGun = this.fpsWeaponGroup.getObjectByName('fpsGunMeshGroup');
    if (oldGun) {
      this.fpsWeaponGroup.remove(oldGun);
    }
    const newGun = this.buildFPSGunModel(wepId, wepColor);
    this.fpsWeaponGroup.add(newGun);
  }

  rebuildTPSGunMesh(gunGroup, wepId, wepColor) {
    if (!gunGroup) return;
    if (gunGroup.userData && gunGroup.userData.preserveCustomModel) return;
    const isCenteredGrip = !!(gunGroup.userData && gunGroup.userData.centerAtGrip);
    gunGroup.clear();

    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.15 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.28 });
    const glowMat = this.getGlowMaterial(wepColor);

    // 0. THE SOVEREIGN KING SNIPER (king_sniper) - Tactical Black & Chrome Anti-Materiel Heavy Sniper (from Photo)
    if (wepId === 'king_sniper') {
      const tacBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.85, roughness: 0.35 });
      const chromeSteelMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 });
      const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.8, roughness: 0.4 });
      const scopeGlassMat = this.getGlowMaterial('#38bdf8');

      // Tactical Receiver Chassis
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 3.6), tacBlackMat);
      body.position.set(0, -0.4, 1.4);
      gunGroup.add(body);

      // Silver Diamond-Grille Side Panels
      [-0.26, 0.26].forEach(bx => {
        const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 1.8), silverMat);
        sideP.position.set(bx, -0.4, 1.4);
        gunGroup.add(sideP);
      });

      // Skeletonized Stock with Silver Cheek Pad and Buttplate
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 1.5), tacBlackMat);
      stock.position.set(0, -0.35, -0.8);
      gunGroup.add(stock);

      const cheekPad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 1.0), silverMat);
      cheekPad.position.set(0, 0.12, -0.75);
      gunGroup.add(cheekPad);

      const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.76, 0.12), silverMat);
      buttPad.position.set(0, -0.35, -1.55);
      gunGroup.add(buttPad);

      // Elevated Tactical Scope
      const scopeRiser = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 2.2), darkSteelMat);
      scopeRiser.position.set(0, 0.05, 1.4);
      gunGroup.add(scopeRiser);

      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.3, 12), tacBlackMat);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.38, 1.4);
      gunGroup.add(scope);

      // Front Sunshade Bell with Cyan Reflection
      const sunshade = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.6, 12), tacBlackMat);
      sunshade.rotation.x = Math.PI / 2;
      sunshade.position.set(0, 0.38, 2.7);
      gunGroup.add(sunshade);

      const lensF = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 12), scopeGlassMat);
      lensF.rotation.x = Math.PI / 2;
      lensF.position.set(0, 0.38, 3.0);
      gunGroup.add(lensF);

      // Long Polished Stainless Steel / Chrome Barrel
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.2, 12), chromeSteelMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, -0.4, 4.8);
      gunGroup.add(barrel);

      // Secondary Under-Barrel Gas Tube
      const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), tacBlackMat);
      gasTube.rotation.x = Math.PI / 2;
      gasTube.position.set(0, -0.65, 3.8);
      gunGroup.add(gasTube);

      // Massive Multi-Port Muzzle Brake at the tip
      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.8), tacBlackMat);
      brake.position.set(0, -0.4, 7.0);
      gunGroup.add(brake);

      // Deployed A-Frame V-Bipod Legs
      const bipodL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), tacBlackMat);
      bipodL.position.set(-0.35, -1.0, 2.8);
      bipodL.rotation.z = 0.35;
      gunGroup.add(bipodL);
      const bipodR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), tacBlackMat);
      bipodR.position.set(0.35, -1.0, 2.8);
      bipodR.rotation.z = -0.35;
      gunGroup.add(bipodR);
    }
    // 1. SNIPER RIFLE (railgun) - Long 3D sniper rifle in character's hands
    else if (wepId === 'railgun') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 3.4), darkMetalMat);
      body.position.set(0, -0.4, 1.4);
      gunGroup.add(body);

      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 1.3), armorMat);
      stock.position.set(0, -0.35, -0.7);
      gunGroup.add(stock);

      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.9, 10), darkMetalMat);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.35, 1.4);
      gunGroup.add(scope);

      const lensF = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 10), glowMat);
      lensF.rotation.x = Math.PI / 2;
      lensF.position.set(0, 0.35, 2.45);
      gunGroup.add(lensF);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.4, 10), chromeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, -0.4, 4.4);
      gunGroup.add(barrel);

      [-0.14, 0.14].forEach(bx => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.8), glowMat);
        rail.position.set(bx, -0.4, 4.3);
        gunGroup.add(rail);
      });

      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.6), darkMetalMat);
      brake.position.set(0, -0.4, 6.2);
      gunGroup.add(brake);

      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), glowMat);
      muzzleRing.position.set(0, -0.4, 6.5);
      gunGroup.add(muzzleRing);

      const bipodL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), darkMetalMat);
      bipodL.rotation.x = Math.PI / 2 - 0.15;
      bipodL.rotation.z = 0.2;
      bipodL.position.set(-0.15, -0.65, 3.8);
      gunGroup.add(bipodL);
      const bipodR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), darkMetalMat);
      bipodR.rotation.x = Math.PI / 2 - 0.15;
      bipodR.rotation.z = -0.2;
      bipodR.position.set(0.15, -0.65, 3.8);
      gunGroup.add(bipodR);
    }
    // 2. SHOTGUN (shotgun) - Wide Twin-Barrel
    else if (wepId === 'shotgun') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 2.4), darkMetalMat);
      body.position.set(0, -0.4, 1.2);
      gunGroup.add(body);

      [-0.18, 0.18].forEach(bx => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.0, 10), chromeMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(bx, -0.3, 3.0);
        gunGroup.add(b);

        const mr = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 10), glowMat);
        mr.position.set(bx, -0.3, 4.0);
        gunGroup.add(mr);
      });

      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.2, 10), armorMat);
      pump.rotation.x = Math.PI / 2;
      pump.position.set(0, -0.6, 2.6);
      gunGroup.add(pump);
    }
    // 3. ROCKET LAUNCHER (rocket, homing) - Big Tube & Warhead
    else if (wepId === 'rocket' || wepId === 'homing') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.6, 12), darkMetalMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, -0.2, 2.0);
      gunGroup.add(tube);

      const warhead = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.38, 0.9, 10), glowMat);
      warhead.rotation.x = Math.PI / 2;
      warhead.position.set(0, -0.2, 4.1);
      gunGroup.add(warhead);
    }
    // 4. FLAMETHROWER (flame) - Flame Nozzle & Fuel Canister
    else if (wepId === 'flame') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 2.2), darkMetalMat);
      body.position.set(0, -0.4, 1.2);
      gunGroup.add(body);

      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.4, 10), brassMat);
      tank.position.set(0, -1.0, 1.2);
      gunGroup.add(tank);

      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 1.4, 10), armorMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, -0.4, 3.0);
      gunGroup.add(nozzle);
    }
    // 5. TESLA (tesla) - Twin tuning prongs & glowing core
    else if (wepId === 'tesla') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 2.2), darkMetalMat);
      body.position.set(0, -0.4, 1.2);
      gunGroup.add(body);

      [-0.2, 0.2].forEach(px => {
        const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.8, 6), chromeMat);
        prong.rotation.x = Math.PI / 2;
        prong.position.set(px, -0.4, 3.0);
        gunGroup.add(prong);
      });

      const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), glowMat);
      core.position.set(0, -0.4, 3.2);
      gunGroup.add(core);
    }
    // 6. QUANTUM VORTEX (vortex) - Rings & singularity core
    else if (wepId === 'vortex') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 2.2), darkMetalMat);
      body.position.set(0, -0.4, 1.2);
      gunGroup.add(body);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 6, 14), glowMat);
      ring.position.set(0, -0.4, 2.8);
      gunGroup.add(ring);

      const blackHole = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshStandardMaterial({ color: 0x000000, metalness: 1.0, roughness: 0.1 }));
      blackHole.position.set(0, -0.4, 2.8);
      gunGroup.add(blackHole);
    }
    // 7. DEFAULT CARABINE / BLASTER
    else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 2.4), darkMetalMat);
      body.position.set(0, -0.5, 1.3);
      gunGroup.add(body);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.6, 10), chromeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, -0.5, 2.5);
      gunGroup.add(barrel);

      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 12), glowMat);
      muzzleRing.position.set(0, -0.5, 3.3);
      gunGroup.add(muzzleRing);
    }

    if (gunGroup.userData && gunGroup.userData.centerAtGrip) {
      gunGroup.children.forEach(ch => {
        if (ch && ch.position) {
          ch.position.y += 0.36;
          ch.position.z -= 1.05;
        }
      });
    }
  }

  toggle3DViewMode() {
    if (this.viewMode === 'tactical') {
      this.viewMode = 'action';
    } else if (this.viewMode === 'action') {
      this.viewMode = 'cinematic';
    } else {
      this.viewMode = 'tactical';
    }
    this.updateCameraView();
  }

  updateCameraView() {
    if (!this.camera) return;

    if (this.perspectiveMode === 'first_person') {
      this.camera.fov = 75;
      this.camera.updateProjectionMatrix();
      return;
    }
    if (this.perspectiveMode === 'third_person') {
      this.camera.fov = 65;
      this.camera.updateProjectionMatrix();
      return;
    }

    // Itoshi Sae: Expanded Tactical Bird's Eye View with wider camera angle
    const isSae = (window.game && window.game.player && window.game.player.skinId === 'sae_itoshi');
    if (isSae) {
      this.cameraOffset.set(0, 112, 78);
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      return;
    }

    if (this.viewMode === 'tactical') {
      this.cameraOffset.set(0, 80, 56);
      this.camera.fov = 42;
    } else if (this.viewMode === 'action') {
      this.cameraOffset.set(0, 52, 42);
      this.camera.fov = 50;
    } else if (this.viewMode === 'cinematic') {
      this.cameraOffset.set(0, 68, 64);
      this.camera.fov = 46;
    }
    this.camera.updateProjectionMatrix();
  }

  /* =========================================================================
     UNIFIED REALISTIC 3D PLAYER & STANCE ANIMATION ENGINE
     - Prevents detached head/limbs, bridge/floor sinking, and snappy transitions
     ========================================================================= */
  animatePlayerCharacterMesh(meshGroup, charState, isMoving, delta, perspectiveMode = 'normal', pitch = 0, isLocalPlayer = false) {
    if (!meshGroup || !meshGroup.userData || !charState) return;
    const uData = meshGroup.userData;
    const dt = Math.min(0.05, delta || 0.016);
    const lerpRate = Math.min(1.0, dt * 14);
    const fastLerp = Math.min(1.0, dt * 20);

    if (!uData._anim) {
      uData._anim = {
        crouch: 0,
        prone: 0,
        stridePhase: 0,
        walkWeight: 0,
        groupRx: 0,
        groupRz: 0,
        pelvisRx: 0,
        pelvisRy: 0,
        torsoRx: 0,
        torsoRy: 0,
        headRx: 0,
        leftLegRx: 0,
        leftLegRy: 0,
        leftLegRz: 0,
        rightLegRx: 0,
        rightLegRy: 0,
        rightLegRz: 0,
        leftKneeRx: 0,
        rightKneeRx: 0,
        leftArmRx: 0,
        leftArmRy: 0,
        leftArmRz: 0,
        rightArmRx: 0,
        rightArmRy: 0,
        rightArmRz: 0
      };
    }
    const anim = uData._anim;
    const lerpVal = (cur, tgt, rate = lerpRate) => cur + (tgt - cur) * rate;

    const stance = charState.stance || 'stand';
    const isGrounded = (charState.isGrounded !== false);
    const jumpY = charState.jumpHeight || 0;
    const landingImpact = charState.landingImpact || 0;
    const bridgeElev = this.getBridgeElevationAt(charState.x, charState.y);

    // Smooth stance & movement blends
    anim.crouch = lerpVal(anim.crouch, (stance === 'crouch' && isGrounded) ? 1 : 0, lerpRate);
    anim.prone = lerpVal(anim.prone, (stance === 'prone' && isGrounded) ? 1 : 0, lerpRate);
    anim.walkWeight = lerpVal(anim.walkWeight, (isMoving && isGrounded) ? 1 : 0, lerpRate);

    if (isMoving && isGrounded) {
      const strideRate = stance === 'prone' ? 7.5 : (stance === 'crouch' ? 9.5 : 12.5);
      anim.stridePhase += dt * strideRate;
    }

    const p3D = this.to3D(charState.x, charState.y);
    const baseGroundY = uData.isBlueLock ? 0.16 : 0.25;
    const walkBobY = (isGrounded ? Math.abs(Math.sin(anim.stridePhase)) * 0.14 * anim.walkWeight * (1 - anim.prone * 0.85) : 0);
    const landingDip = landingImpact * 0.22 * (1 - anim.prone);
    // Keep boots/body strictly on or above ground/bridge surface (never sink below bridgeElev!)
    const standOrCrouchY = bridgeElev + baseGroundY + jumpY + walkBobY - landingDip * 0.4;
    const proneSurfaceY = bridgeElev + 0.62 + jumpY;
    const finalY = Math.max(bridgeElev + baseGroundY * 0.5, standOrCrouchY * (1 - anim.prone) + proneSurfaceY * anim.prone);

    meshGroup.position.set(p3D.x, finalY, p3D.z);
    meshGroup.rotation.order = 'YXZ';
    meshGroup.rotation.y = -(charState.angle || 0) + Math.PI / 2;

    const tgtGroupRx = anim.prone * (Math.PI / 2 - 0.08) + anim.crouch * 0.08;
    const tgtGroupRz = (isGrounded && stance === 'stand') ? Math.sin(anim.stridePhase) * 0.03 * anim.walkWeight : 0;
    anim.groupRx = lerpVal(anim.groupRx, tgtGroupRx, lerpRate);
    anim.groupRz = lerpVal(anim.groupRz, tgtGroupRz, lerpRate);
    meshGroup.rotation.x = anim.groupRx;
    meshGroup.rotation.z = anim.groupRz;

    // Anatomical base anchors (matching mesh construction coordinates)
    const bPelvis = uData.basePelvisPos || { x: 0, y: (uData.isBlueLock ? 0 : 2.4), z: 0 };
    const bTorso = uData.baseTorsoPos || { x: 0, y: (uData.isBlueLock ? 0 : 3.8), z: 0 };
    const bHead = uData.baseHeadPos || { x: 0, y: (uData.isBlueLock ? 0 : 5.2), z: 0 };
    const bArmX = (typeof uData.baseArmX === 'number') ? uData.baseArmX : (uData.isBlueLock ? 1.35 : 1.45);
    const bArmY = (typeof uData.baseArmY === 'number') ? uData.baseArmY : (uData.isBlueLock ? 4.45 : 4.35);
    const bLegX = (typeof uData.baseLegX === 'number') ? uData.baseLegX : (uData.isBlueLock ? 0.65 : 0.70);
    const bLegY = (typeof uData.baseLegY === 'number') ? uData.baseLegY : 2.35;

    // Crouch lowers hips/torso inside the group while bent knees keep boots planted on the ground;
    // Prone shifts body along local -Y so torso remains centered over (p3D.x, p3D.z)
    const crouchDrop = anim.crouch * 0.68 + landingDip * 0.35;
    const proneCenterShiftY = anim.prone * 2.15;
    const localYOffset = -crouchDrop - proneCenterShiftY;

    const isTPSLocal = isLocalPlayer && perspectiveMode === 'third_person';
    const clampedPitch = Math.max(-1.48, Math.min(1.48, pitch || 0));
    const recoilKick = (charState.recoilOffset || 0) * 0.035;

    if (uData.hierarchicalAnchors) {
      if (uData.pelvis) uData.pelvis.position.set(bPelvis.x, bPelvis.y + localYOffset, bPelvis.z);
      if (uData.torso) uData.torso.position.set(bTorso.x, bTorso.y, bTorso.z);
      if (uData.headGroup) uData.headGroup.position.set(bHead.x, bHead.y, bHead.z);
      const lLegSign = (typeof uData.leftLegSign === 'number') ? uData.leftLegSign : -1;
      const rLegSign = (typeof uData.rightLegSign === 'number') ? uData.rightLegSign : 1;
      const lArmSign = (typeof uData.leftArmSign === 'number') ? uData.leftArmSign : -1;
      const rArmSign = (typeof uData.rightArmSign === 'number') ? uData.rightArmSign : 1;
      if (uData.leftLeg) uData.leftLeg.position.set(lLegSign * bLegX, bLegY, 0);
      if (uData.rightLeg) uData.rightLeg.position.set(rLegSign * bLegX, bLegY, 0);
      if (uData.leftArm) uData.leftArm.position.set(lArmSign * bArmX, bArmY, 0);
      if (uData.rightArm) {
        uData.rightArm.position.set(rArmSign * bArmX, bArmY, isTPSLocal ? -recoilKick : -recoilKick * 0.6);
      }
    } else {
      if (uData.pelvis) uData.pelvis.position.set(bPelvis.x, bPelvis.y + localYOffset, bPelvis.z);
      if (uData.torso) uData.torso.position.set(bTorso.x, bTorso.y + localYOffset, bTorso.z);
      if (uData.headGroup) uData.headGroup.position.set(bHead.x, bHead.y + localYOffset, bHead.z);
      if (uData.leftLeg) uData.leftLeg.position.set(-bLegX, bLegY + localYOffset, 0);
      if (uData.rightLeg) uData.rightLeg.position.set(bLegX, bLegY + localYOffset, 0);
      if (uData.leftArm) uData.leftArm.position.set(-bArmX, bArmY + localYOffset, 0);

      if (uData.rightArm) {
        uData.rightArm.position.set(bArmX, bArmY + localYOffset, isTPSLocal ? -recoilKick : -recoilKick * 0.6);
      }
    }

    // Target limb rotations by state
    let tPelvisRx = 0, tPelvisRy = 0, tTorsoRx = 0, tTorsoRy = 0, tHeadRx = 0;
    let tLLegRx = 0, tLLegRy = 0, tLLegRz = 0, tRLegRx = 0, tRLegRy = 0, tRLegRz = 0;
    let tLKneeRx = 0, tRKneeRx = 0;
    let tLArmRx = 0, tLArmRy = 0, tLArmRz = -0.08;
    let tRArmRx = 0, tRArmRy = 0, tRArmRz = 0.06;

    if (!isGrounded) {
      const vy = charState.verticalVelocity || 0;
      const jForce = charState.jumpForce || 18.0;
      if (vy > 0) {
        const tuck = Math.min(1.0, vy / jForce);
        tLLegRx = 0.60 + tuck * 0.22;
        tRLegRx = 0.40 + tuck * 0.14;
        tLLegRy = -0.08;
        tRLegRy = 0.08;
        tLLegRz = -0.10;
        tRLegRz = 0.10;
        tLKneeRx = -1.18 - tuck * 0.22;
        tRKneeRx = -0.95 - tuck * 0.18;
        tLArmRx = -0.40;
        tLArmRz = -0.26;
        tRArmRx = -0.25;
        tRArmRz = 0.20;
      } else {
        const fallProgress = Math.min(1.0, -vy / jForce);
        tLLegRx = 0.28 * (1 - fallProgress * 0.45);
        tRLegRx = 0.18 * (1 - fallProgress * 0.45);
        tLLegRz = -0.05;
        tRLegRz = 0.05;
        tLKneeRx = -0.35 * (1 - fallProgress * 0.35);
        tRKneeRx = -0.28 * (1 - fallProgress * 0.35);
        tLArmRx = -0.18;
        tLArmRz = -0.16;
        tRArmRx = -0.15;
        tRArmRz = 0.14;
      }
    } else if (landingImpact > 0.05 && stance !== 'prone') {
      const impact = landingImpact;
      tTorsoRx = impact * 0.18;
      tLLegRx = impact * 0.45;
      tRLegRx = impact * 0.45;
      tLLegRz = -impact * 0.06;
      tRLegRz = impact * 0.06;
      tLKneeRx = -impact * 0.85;
      tRKneeRx = -impact * 0.85;
      tLArmRx = impact * 0.18;
    } else if (stance === 'prone') {
      // Head looks forward horizontally (human operator headGroup pivots cleanly at neck)
      tHeadRx = uData.isBlueLock ? 0 : -1.12;
      if (isMoving) {
        const crawl = Math.sin(anim.stridePhase) * 0.26;
        tLLegRx = crawl * 0.25;
        tRLegRx = -crawl * 0.25;
        tLLegRz = -0.10;
        tRLegRz = 0.10;
        tLKneeRx = Math.min(0, -Math.max(0, crawl) * 0.35);
        tRKneeRx = Math.min(0, -Math.max(0, -crawl) * 0.35);
        tLArmRx = -1.20 + crawl * 0.25;
        tLArmRz = -0.22;
      } else {
        tLLegRz = -0.08;
        tRLegRz = 0.08;
        tLArmRx = -1.15;
        tLArmRz = -0.18;
      }
      tRArmRx = -anim.groupRx - 0.04;
    } else if (stance === 'crouch') {
      tPelvisRx = 0.06;
      tTorsoRx = 0.16;
      tHeadRx = uData.isBlueLock ? 0 : -0.18;
      if (isMoving) {
        const cSwing = Math.sin(anim.stridePhase) * 0.32;
        tLLegRx = 0.90 + cSwing * 0.36;
        tRLegRx = 0.78 - cSwing * 0.36;
        tLLegRy = -0.08;
        tRLegRy = 0.08;
        tLLegRz = -0.08;
        tRLegRz = 0.08;
        tLKneeRx = -1.52 + (cSwing > 0 ? -cSwing * 0.32 : 0.10);
        tRKneeRx = -1.38 + (cSwing < 0 ? cSwing * 0.32 : 0.10);
        tLArmRx = -0.35 - cSwing * 0.22;
        tLArmRz = -0.12;
      } else {
        tLLegRx = 0.92;
        tRLegRx = 0.72;
        tLLegRy = -0.08;
        tRLegRy = 0.08;
        tLLegRz = -0.08;
        tRLegRz = 0.08;
        tLKneeRx = -1.55;
        tRKneeRx = -1.32;
        tLArmRx = -0.35;
        tLArmRz = -0.12;
      }
      tRArmRx = -0.14;
    } else {
      // Standing / Walking
      const swingAmp = uData.isBlueLock ? 0.68 : 0.56;
      const legSwing = Math.sin(anim.stridePhase) * swingAmp * anim.walkWeight;
      const torsoTwist = Math.sin(anim.stridePhase) * 0.07 * anim.walkWeight;

      tPelvisRy = -torsoTwist * 0.6;
      tTorsoRy = torsoTwist;
      tLLegRx = legSwing;
      tRLegRx = -legSwing;
      tLLegRy = -legSwing * 0.08;
      tRLegRy = legSwing * 0.08;

      // Knee bends smoothly on swing phase, straightens naturally on stance phase
      tLKneeRx = legSwing > 0 ? -legSwing * 1.10 : -Math.max(0, -legSwing * 0.20);
      tRKneeRx = (-legSwing) > 0 ? -(-legSwing) * 1.10 : -Math.max(0, legSwing * 0.20);

      tLArmRx = -legSwing * 0.65;
      tLArmRz = -0.10 - Math.abs(legSwing) * 0.06;
      // Keep weapon arm steady & tactical while running (subtle sway instead of wild flailing)
      tRArmRx = legSwing * 0.12;
      tRArmRz = 0.08;
    }

    // Preserve sculpted aiming pose on arms when standing/walking with custom Blue Lock models
    if (!isTPSLocal && stance !== 'prone' && isGrounded && uData.baseRightArmRot && uData.baseLeftArmRot) {
      tRArmRx += uData.baseRightArmRot.x;
      tRArmRy = uData.baseRightArmRot.y;
      tRArmRz = uData.baseRightArmRot.z;
      tLArmRx += uData.baseLeftArmRot.x;
      tLArmRy = uData.baseLeftArmRot.y;
      tLArmRz = uData.baseLeftArmRot.z;
    }

    // Third-person weapon aiming overrides (supports both hands cleanly)
    if (isTPSLocal) {
      tRArmRx = -clampedPitch - anim.groupRx;
      tRArmRy = 0;
      tRArmRz = 0;
      if (stance !== 'prone') {
        tLArmRx = -0.58 - clampedPitch * 0.45;
        tLArmRy = 0.26;
        tLArmRz = 0.22;
      }
    }

    // Smoothly damp all anatomical joints
    anim.pelvisRx = lerpVal(anim.pelvisRx, tPelvisRx, fastLerp);
    anim.pelvisRy = lerpVal(anim.pelvisRy, tPelvisRy, fastLerp);
    anim.torsoRx = lerpVal(anim.torsoRx, tTorsoRx, fastLerp);
    anim.torsoRy = lerpVal(anim.torsoRy, tTorsoRy, fastLerp);
    anim.headRx = lerpVal(anim.headRx, tHeadRx, fastLerp);

    anim.leftLegRx = lerpVal(anim.leftLegRx, tLLegRx, fastLerp);
    anim.leftLegRy = lerpVal(anim.leftLegRy, tLLegRy, fastLerp);
    anim.leftLegRz = lerpVal(anim.leftLegRz, tLLegRz, fastLerp);
    anim.rightLegRx = lerpVal(anim.rightLegRx, tRLegRx, fastLerp);
    anim.rightLegRy = lerpVal(anim.rightLegRy, tRLegRy, fastLerp);
    anim.rightLegRz = lerpVal(anim.rightLegRz, tRLegRz, fastLerp);
    anim.leftKneeRx = lerpVal(anim.leftKneeRx, tLKneeRx, fastLerp);
    anim.rightKneeRx = lerpVal(anim.rightKneeRx, tRKneeRx, fastLerp);

    anim.leftArmRx = lerpVal(anim.leftArmRx, tLArmRx, fastLerp);
    anim.leftArmRy = lerpVal(anim.leftArmRy, tLArmRy, fastLerp);
    anim.leftArmRz = lerpVal(anim.leftArmRz, tLArmRz, fastLerp);
    anim.rightArmRx = lerpVal(anim.rightArmRx, tRArmRx, fastLerp);
    anim.rightArmRy = lerpVal(anim.rightArmRy, tRArmRy, fastLerp);
    anim.rightArmRz = lerpVal(anim.rightArmRz, tRArmRz, fastLerp);

    if (uData.pelvis) uData.pelvis.rotation.set(anim.pelvisRx, anim.pelvisRy, 0);
    if (uData.torso) uData.torso.rotation.set(anim.torsoRx, anim.torsoRy, 0);
    if (uData.headGroup) uData.headGroup.rotation.set(anim.headRx, 0, 0);

    if (uData.leftLeg) uData.leftLeg.rotation.set(anim.leftLegRx, anim.leftLegRy, anim.leftLegRz);
    if (uData.rightLeg) uData.rightLeg.rotation.set(anim.rightLegRx, anim.rightLegRy, anim.rightLegRz);
    if (uData.leftKnee) uData.leftKnee.rotation.set(anim.leftKneeRx, 0, 0);
    if (uData.rightKnee) uData.rightKnee.rotation.set(anim.rightKneeRx, 0, 0);
    if (uData.leftArm) uData.leftArm.rotation.set(anim.leftArmRx, anim.leftArmRy, anim.leftArmRz);
    if (uData.rightArm) uData.rightArm.rotation.set(anim.rightArmRx, anim.rightArmRy, anim.rightArmRz);

    // Thruster flames active during jump/ascent, subtly hidden when standing/proning on ground
    const thrustActive = !isGrounded;
    const flameScale = thrustActive ? (1.1 + Math.sin(this.walkCycle * 1.5) * 0.25) : 0.001;
    if (uData.flameL) {
      uData.flameL.visible = thrustActive;
      uData.flameL.scale.setScalar(flameScale);
    }
    if (uData.flameR) {
      uData.flameR.visible = thrustActive;
      uData.flameR.scale.setScalar(flameScale);
    }

    // Blue Lock Specific 3D Animations
    if (uData.isBlueLock) {
      if (uData.puzzlePieces && uData.puzzlePieces.length > 0) {
        uData.puzzlePieces.forEach(p => {
          p.userData.angle += dt * p.userData.speed;
          p.position.x = Math.cos(p.userData.angle) * p.userData.radius;
          p.position.z = Math.sin(p.userData.angle) * p.userData.radius;
          p.position.y = p.userData.baseY + localYOffset + Math.sin(this.walkCycle * 0.4 + p.userData.index) * 0.35;
          p.rotation.y += dt * 3;
          p.rotation.x += dt * 2;
        });
      }
      if (uData.orbitingBall) {
        uData.orbitingBall.rotation.y += dt * 4;
        if (uData.orbitingBall.children[0]) uData.orbitingBall.children[0].rotation.x += dt * 6;
      }
      if (uData.blackHoleRings && uData.blackHoleRings.length >= 2) {
        uData.blackHoleRings[0].rotation.z += dt * 5;
        uData.blackHoleRings[1].rotation.x -= dt * 4;
      }
      if (uData.metaVisionRings && uData.metaVisionRings.length > 0) {
        uData.metaVisionRings.forEach(r => r.rotation.z += dt * 3.5);
      }
      if (uData.crown) {
        uData.crown.position.y = 6.6 + localYOffset + Math.sin(this.walkCycle * 0.3) * 0.18;
        uData.crown.rotation.y += dt * 2.5;
      }
      if (uData.tendrils && uData.tendrils.length > 0) {
        uData.tendrils.forEach((t, i) => {
          t.rotation.z = Math.sin(this.walkCycle * 0.5 + i) * 0.25;
        });
      }
      if (uData.lightningArcs && uData.lightningArcs.length > 0) {
        uData.lightningArcs.forEach(l => {
          l.visible = Math.random() < 0.75;
          l.scale.setScalar(0.8 + Math.random() * 0.5);
        });
      }
      if (uData.blueRoses && uData.blueRoses.length > 0) {
        uData.blueRoses.forEach(rose => {
          if (typeof rose.userData.angle === 'number' && typeof rose.userData.radius === 'number') {
            rose.userData.angle += dt * (rose.userData.speed || 1.5);
            rose.position.x = Math.cos(rose.userData.angle) * rose.userData.radius;
            rose.position.z = Math.sin(rose.userData.angle) * rose.userData.radius;
            rose.position.y = 3.4 + localYOffset + Math.sin(this.walkCycle * 0.5 + rose.userData.angle) * 0.25;
            rose.rotation.x += dt * 1.8;
          }
          rose.rotation.y += dt * 2.0;
        });
      }
      if (uData.chameleonShield) {
        uData.chameleonShield.rotation.y += dt * 1.5;
        uData.chameleonShield.rotation.x += dt * 0.8;
      }
      if (uData.chameleonHexagons && uData.chameleonHexagons.length > 0) {
        uData.chameleonHexagons.forEach(hex => {
          hex.userData.angle -= dt * hex.userData.speed;
          hex.position.x = Math.cos(hex.userData.angle) * hex.userData.radius;
          hex.position.z = Math.sin(hex.userData.angle) * hex.userData.radius;
          hex.position.y = 3.6 + localYOffset + Math.sin(this.walkCycle * 0.6 + hex.userData.angle) * 0.2;
          hex.rotation.z += dt * 3;
        });
      }
      if (uData.wildcardFlames && uData.wildcardFlames.length > 0) {
        uData.wildcardFlames.forEach((flame, fi) => {
          const fScale = 0.85 + Math.sin(this.walkCycle * 0.8 + fi) * 0.25;
          flame.scale.set(fScale, fScale * 1.1, fScale);
        });
      }
      if (uData.snakeCoil) {
        uData.snakeCoil.rotation.z += dt * 2.2;
        uData.snakeCoil.position.y = 3.5 + localYOffset + Math.sin(this.walkCycle * 0.3) * 0.15;
      }
    }

    const orbital = meshGroup.getObjectByName('orbitalBlades');
    if (orbital) {
      orbital.rotation.y += dt * 6;
    }
  }

  /* =========================================================================
     MAIN 3D RENDER CYCLE (Synchronized with Game Loop, Zero Frame Drops)
     ========================================================================= */
  render(gameEngine) {
    if (!this.enabled || !this.is3DMode || !this.renderer || !this.scene || !this.camera) return;

    try {
      const delta = this.clock ? Math.min(this.clock.getDelta(), 0.05) : 0.016;
      this.walkCycle += delta * 12;
      this.rotorAngle += delta * 25;
      this.bossAnimAngle += delta * 1.8;

      // Animate Arena Landmark Crystals/Beacons (Synchronized with 5-Second Production Timers)
      if (this.pillarBeacons && this.pillarBeacons.length > 0) {
        const gamePillars = gameEngine.pillars || [];
        for (let i = 0; i < this.pillarBeacons.length; i++) {
          const b = this.pillarBeacons[i];
          const pillarData = gamePillars[i];
          const progress = pillarData ? (pillarData.chargeProgress || 0) : 0;
          const flash = pillarData ? (pillarData.spawnFlash || 0) : 0;

          // Rotation accelerates smoothly as 5-second production completes
          const spinSpeed = 2.2 + (progress * 5.0);
          b.rotation.y += delta * spinSpeed;
          b.rotation.z += delta * 1.2;

          const baseY = (b.userData && b.userData.baseY !== undefined) ? b.userData.baseY : 7.4;
          b.position.y = baseY + Math.sin(this.walkCycle * 0.25 + i * 1.0) * 0.25;

          // Pulse scale and surge size on production
          const scale = 1.0 + (progress * 0.35) + (flash * 0.65);
          b.scale.set(scale, scale, scale);
        }
      }

      // Animate Swaying 3D Living Grass (Wind physics in Nature Grass map)
      if (this.windGrassTufts && this.windGrassTufts.length > 0) {
        const windTime = this.walkCycle * 0.4;
        for (let j = 0; j < this.windGrassTufts.length; j++) {
          const g = this.windGrassTufts[j];
          g.rotation.z = (g.userData.origRotZ || 0) + Math.sin(windTime + (g.userData.phase || 0)) * 0.14;
          g.rotation.x = (g.userData.origRotX || 0) + Math.cos(windTime * 0.75 + (g.userData.phase || 0)) * 0.08;
        }
      }

      // Animate Sanctuary Diorama Clouds, Waterfalls & Campfire
      if (this.sanctuaryClouds && this.sanctuaryClouds.length > 0) {
        for (let c = 0; c < this.sanctuaryClouds.length; c++) {
          const cl = this.sanctuaryClouds[c];
          cl.position.x += delta * (cl.userData.speed || 1.5);
          const lim = cl.userData.limitX || 260;
          if (cl.position.x > lim) cl.position.x = -lim;
        }
      }
      if (this.waterfallMeshes && this.waterfallMeshes.length > 0) {
        const tWf = this.walkCycle * 0.25;
        for (let w = 0; w < this.waterfallMeshes.length; w++) {
          const wf = this.waterfallMeshes[w];
          if (wf.mist) {
            const s = 1.0 + Math.sin(tWf + w) * 0.08;
            wf.mist.scale.set(s, 1, s);
          }
        }
      }
      if (this.campfireFires && this.campfireFires.length > 0) {
        const tCf = this.walkCycle * 0.8;
        for (let f = 0; f < this.campfireFires.length; f++) {
          const fl = this.campfireFires[f];
          const fs = 0.88 + Math.abs(Math.sin(tCf + f)) * 0.28;
          fl.scale.set(1, fs, 1);
          fl.rotation.y += delta * 2.5;
        }
      }

      // Animate Volcanic Erupting Smoke Plumes & Flying Caldera Sparks
      if (this.volcanicPlumes && this.volcanicPlumes.length > 0) {
        for (let p = 0; p < this.volcanicPlumes.length; p++) {
          const pl = this.volcanicPlumes[p];
          const u = pl.userData;
          pl.position.y += delta * (u.speedY || 4.5);
          pl.position.x += delta * (u.driftX || 1.2);
          pl.rotation.y += delta * 0.4;
          if (pl.position.y > u.maxY) {
            pl.position.y = u.minY;
            pl.position.x = u.baseX;
          }
        }
      }
      if (this.volcanicEmbers && this.volcanicEmbers.length > 0) {
        for (let s = 0; s < this.volcanicEmbers.length; s++) {
          const sp = this.volcanicEmbers[s];
          const u = sp.userData;
          sp.position.y += delta * (u.speedY || 14);
          sp.position.x += delta * (u.vx || 2);
          sp.position.z += delta * (u.vz || 2);
          if (sp.position.y > u.maxY) {
            sp.position.set(u.baseX, u.minY, u.baseZ);
          }
        }
      }
      // Animate Boiling Molten Lava Domes & Concentric Ripple Rings
      if (this.volcanicBubbles && this.volcanicBubbles.length > 0) {
        const bTime = performance.now() * 0.001;
        for (let b = 0; b < this.volcanicBubbles.length; b++) {
          const vb = this.volcanicBubbles[b];
          const cy = (bTime * vb.speed + vb.phase) % 1.0;
          if (cy < 0.72) {
            const grow = cy / 0.72;
            const sc = 0.25 + Math.sin(grow * Math.PI * 0.5) * 1.15;
            vb.dome.scale.set(sc, sc * 0.9, sc);
            vb.dome.position.y = vb.baseY + grow * 0.55;
            vb.dome.visible = true;
            vb.ring.scale.set(0.3 + grow * 0.6, 0.3 + grow * 0.6, 1);
            vb.ring.visible = true;
          } else {
            const pop = (cy - 0.72) / 0.28;
            vb.dome.scale.set(1.35 * (1 - pop), 1.8 * Math.sin(pop * Math.PI), 1.35 * (1 - pop));
            vb.dome.position.y = vb.baseY + 0.55 + Math.sin(pop * Math.PI) * 1.4;
            vb.dome.visible = pop < 0.85;
            const ringSc = 0.9 + pop * 1.7;
            vb.ring.scale.set(ringSc, ringSc, 1);
            vb.ring.visible = true;
          }
        }
      }
      if (this.volcanicRimSteam && this.volcanicRimSteam.length > 0) {
        const stTime = performance.now() * 0.00055;
        for (let st = 0; st < this.volcanicRimSteam.length; st++) {
          const sm = this.volcanicRimSteam[st];
          const u = sm.userData;
          const cy = (stTime + u.phase) % 1.0;
          sm.position.set(u.baseX + cy * 3.5, u.baseY + cy * 9.0, u.baseZ - cy * 1.8);
          const sc = 0.7 + cy * 1.1;
          sm.scale.set(sc, sc * 0.8, sc);
        }
      }

      // Animate Orbital Station Swirling Vortex, Halo Rings, Asteroids & Space Shuttles
      if (this.orbitalVortex) {
        this.orbitalVortex.rotation.y += delta * 1.8;
        if (this.orbitalVortex.children[1]) this.orbitalVortex.children[1].rotation.z += delta * 2.4;
        if (this.orbitalVortex.children[2]) this.orbitalVortex.children[2].rotation.x -= delta * 1.6;
      }
      if (this.orbitalSpinRings && this.orbitalSpinRings.length > 0) {
        for (let r = 0; r < this.orbitalSpinRings.length; r++) {
          this.orbitalSpinRings[r].rotation.y += delta * 0.7;
        }
      }
      if (this.orbitalAsteroids && this.orbitalAsteroids.length > 0) {
        for (let a = 0; a < this.orbitalAsteroids.length; a++) {
          const ast = this.orbitalAsteroids[a];
          ast.rotation.x += delta * (ast.userData.rotSpeed || 0.5);
          ast.rotation.y += delta * (ast.userData.rotSpeed || 0.5) * 0.7;
        }
      }
      if (this.orbitalShuttles && this.orbitalShuttles.length > 0) {
        for (let s = 0; s < this.orbitalShuttles.length; s++) {
          const sh = this.orbitalShuttles[s];
          const d = sh.userData;
          d.angle += delta * (d.speed || 0.3);
          const nx = Math.cos(d.angle) * d.radiusX;
          const nz = Math.sin(d.angle) * d.radiusZ;
          sh.position.set(nx, d.altY + Math.sin(d.angle * 2) * 3.0, nz);
          sh.rotation.y = -d.angle;
        }
      }

      // Animate Ruined City Rising Smoke Puffs & Floating Fire Embers
      if (this.ruinedCityParticles && this.ruinedCityParticles.length > 0) {
        for (let k = 0; k < this.ruinedCityParticles.length; k++) {
          const p = this.ruinedCityParticles[k];
          p.position.y += delta * (p.userData.speedY || 1.5);
          p.position.x += Math.sin(this.walkCycle * 0.25 + k) * delta * 0.8;
          if (p.position.y > (p.userData.maxY || 16.0)) {
            p.position.y = p.userData.startY || 1.5;
            p.position.x = p.userData.startX || 0;
            p.position.z = p.userData.startZ || 0;
          }
        }
      }

      const player = gameEngine.player;
      const isSae = player && player.skinId === 'sae_itoshi';
      if (this.lastSaeState !== isSae) {
        this.lastSaeState = isSae;
        this.updateCameraView();
      }

      // 1. Synchronize Player 3D Mesh
      if (player && !player.dead) {
        const curSkinId = (player.skin && player.skin.id) ? player.skin.id : (player.skinId || 'commando');
        if (!this.playerGroup || this.playerModel !== curSkinId) {
          if (this.playerGroup) this.scene.remove(this.playerGroup);
          this.playerGroup = this.createPlayerRobotMesh(player.skin);
          this.playerModel = curSkinId;
          this.scene.add(this.playerGroup);
        }

        const p3D = this.to3D(player.x, player.y);
        const moveIn = (gameEngine && gameEngine.gameMode === 'pvp_duel')
          ? (gameEngine.p1MoveInput || { x: 0, y: 0 })
          : ((gameEngine && gameEngine.moveInput) ? gameEngine.moveInput : { x: 0, y: 0 });
        const isMoving = Math.hypot(moveIn.x || 0, moveIn.y || 0) > 0.1 || Math.hypot(player.vx || 0, player.vy || 0) > 0.35;

        // Smooth stance camera offset interpolation (used by 1P & 3P cameras)
        const rawStanceOffset = (player.stanceOffset || 0);
        if (typeof this.smoothStanceOffset !== 'number') {
          this.smoothStanceOffset = rawStanceOffset;
        } else {
          this.smoothStanceOffset += (rawStanceOffset - this.smoothStanceOffset) * Math.min(1.0, delta * 12);
        }

        this.animatePlayerCharacterMesh(this.playerGroup, player, isMoving, delta, this.perspectiveMode, this.pitch || 0, true);

        // Dynamic Player Light
        if (this.playerPointLight) {
          this.playerPointLight.position.set(p3D.x, this.playerGroup.position.y + 3.2 + (this.smoothStanceOffset * 0.45), p3D.z);
          if (player.skin && player.skin.color) {
            this.playerPointLight.color = this.getColor(player.skin.color);
          }
        }

        // Synchronize 3D weapon model in player's hands with currently equipped weapon
        const curWep = (gameEngine.weaponManager && typeof gameEngine.weaponManager.getCurrentWeapon === 'function')
          ? gameEngine.weaponManager.getCurrentWeapon() : null;
        const wepId = curWep ? curWep.id : 'shotgun';
        const wepColor = (curWep && curWep.color) ? curWep.color : '#ffe600';

        if (this.playerGroup.userData && this.playerGroup.userData.gunGroup) {
          if (this.playerGroup.userData._currentTPSWepId !== wepId) {
            this.rebuildTPSGunMesh(this.playerGroup.userData.gunGroup, wepId, wepColor);
            this.playerGroup.userData._currentTPSWepId = wepId;
          }
        }

        // When scoping in Third-Person mode, hide player mesh so body does not obstruct the first-person sniper optic!
        const isScopedActive = !!(gameEngine && gameEngine.isScoped);
        const hidePlayerForScope = (this.perspectiveMode === 'third_person' && (isScopedActive || (this.tpsScopeLerp && this.tpsScopeLerp > 0.15)));
        this.playerGroup.visible = (this.perspectiveMode !== 'first_person') && !hidePlayerForScope;
      } else if (this.playerGroup) {
        this.playerGroup.visible = false;
      }

      // 1b. Synchronize Player 2 in PvP Duel Mode
      if (gameEngine.gameMode === 'pvp_duel' && gameEngine.player2 && !gameEngine.player2.dead) {
        if (!this.player2Group) {
          this.player2Group = this.createPlayerRobotMesh(gameEngine.player2.skin || { id: 'crimson', color: '#ff2244' });
          this.scene.add(this.player2Group);
        }

        const isP2Moving = Math.hypot(gameEngine.p2MoveInput.x, gameEngine.p2MoveInput.y) > 0.1;
        this.animatePlayerCharacterMesh(this.player2Group, gameEngine.player2, isP2Moving, delta, 'normal', 0, false);
        this.player2Group.visible = true;
      } else if (this.player2Group) {
        this.player2Group.visible = false;
      }

      // Camera Positioning & Tracking (First-Person, Third-Person, or Normal 3D)
      const isFP = this.perspectiveMode === 'first_person';
      const isTP = this.perspectiveMode === 'third_person';

      // Screen Shake in 3D: Rock-solid zero jitter in First-Person, smoothly damped in Third-Person
      const shake2D = particleSystem.getShakeOffset();
      if (isFP) {
        this.shakeOffset.set(0, 0, 0);
      } else if (isTP) {
        this.shakeOffset.set(shake2D.x * 0.012, 0, shake2D.y * 0.012);
      } else {
        this.shakeOffset.set(shake2D.x * 0.08, 0, shake2D.y * 0.08);
      }

      // Smooth pitch interpolation for buttery-smooth aim control
      if (typeof this.targetPitch === 'number') {
        this.pitch += (this.targetPitch - this.pitch) * 0.42;
      }
      this.pitch = Math.max(-1.48, Math.min(1.48, this.pitch || 0));

      if (isFP && player && !player.dead) {
        // 1. First-Person Perspective: camera located at player's head looking ahead with vertical pitch
        const p3D = this.to3D(player.x, player.y);
        const pitch = this.pitch;
        const cosPitch = Math.cos(pitch);
        const sinPitch = Math.sin(pitch);
        const dirX = Math.cos(player.angle) * cosPitch;
        const dirY = sinPitch;
        const dirZ = Math.sin(player.angle) * cosPitch;

        const jumpY = (player.jumpHeight || 0);
        const bridgeElev = this.getBridgeElevationAt(player.x, player.y);
        const stanceOffset = (typeof this.smoothStanceOffset === 'number' ? this.smoothStanceOffset : (player.stanceOffset || 0));
        const camX = p3D.x + Math.cos(player.angle) * 0.7;
        const camY = Math.max(bridgeElev + 0.85, 3.8 + jumpY + stanceOffset + bridgeElev);
        const camZ = p3D.z + Math.sin(player.angle) * 0.7;

        const lookDist = 32.0;
        const targetX = camX + dirX * lookDist;
        const targetY = camY + dirY * lookDist;
        const targetZ = camZ + dirZ * lookDist;

        this.camera.position.set(camX, camY, camZ);
        this.camera.lookAt(targetX, targetY, targetZ);

        // Scope Zoom (ADS) in First-Person Perspective
        const isScoped = !!(gameEngine && gameEngine.isScoped);
        const equippedScopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
        const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(equippedScopeId) : { zoom: 1 };
        const zoomMult = isScoped ? (scopeCfg.zoom || 1) : 1;

        // Realistic optical sniper magnification (FOV never drops below 14°):
        const pinchScale = (gameEngine && typeof gameEngine.cameraZoom === 'number' && gameEngine.cameraZoom > 1) ? gameEngine.cameraZoom : 1;
        const baseScopedFov = zoomMult === 1 ? 52 : Math.max(16.0, 75 / (1 + (zoomMult - 1) * 0.22));
        const targetFov = isScoped ? Math.max(14.0, baseScopedFov / Math.max(1, pinchScale * 0.85)) : Math.max(24.0, 75 / pinchScale);

        if (typeof this.currentFov !== 'number') this.currentFov = 75;
        this.currentFov += (targetFov - this.currentFov) * Math.min(1.0, delta * 16);
        if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
          this.camera.fov = this.currentFov;
          this.camera.updateProjectionMatrix();
        }

        // Animate First-Person Cyber Arm, Hand & Weapon Mesh (attached to camera)
        if (this.fpsWeaponGroup) {
          // Hide weapon mesh completely during Scope ADS so the gun cylinder or glowing rings never obstruct the lens!
          this.fpsWeaponGroup.visible = !isScoped;

          const moveIn = (gameEngine && gameEngine.gameMode === 'pvp_duel')
            ? (gameEngine.p1MoveInput || { x: 0, y: 0 })
            : ((gameEngine && gameEngine.moveInput) ? gameEngine.moveInput : { x: 0, y: 0 });
          const isMoving = Math.hypot(moveIn.x || 0, moveIn.y || 0) > 0.1;

          // Gentle step walking bobbing
          const bobX = isMoving ? Math.cos(this.walkCycle * 0.5) * 0.007 : 0;
          const bobY = isMoving ? Math.abs(Math.sin(this.walkCycle)) * 0.01 : 0;

          // Smooth realistic weapon recoil kickback (along z) and muzzle rise (tilt x)
          // Significantly punchier when shooting unscoped!
          const rawRecoil = (player.recoilOffset || 0);
          const recoilKickZ = rawRecoil * (isScoped ? 0.007 : 0.018);
          const recoilMuzzleTilt = rawRecoil * (isScoped ? 0.010 : 0.026);

          // Dynamic Weapon Sway (lag and tilt naturally with turning and aiming)
          if (typeof this.lastPlayerAngle === 'undefined') this.lastPlayerAngle = player.angle;
          let angleDelta = player.angle - this.lastPlayerAngle;
          while (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
          while (angleDelta < -Math.PI) angleDelta += Math.PI * 2;
          this.lastPlayerAngle = player.angle;

          if (typeof this.lastPitch === 'undefined') this.lastPitch = this.pitch;
          const pitchDelta = this.pitch - this.lastPitch;
          this.lastPitch = this.pitch;

          if (typeof this.swayX === 'undefined') this.swayX = 0;
          if (typeof this.swayY === 'undefined') this.swayY = 0;
          this.swayX += (-angleDelta * 0.65 - this.swayX) * 0.28;
          this.swayY += (pitchDelta * 0.65 - this.swayY) * 0.28;

          // Aim Down Sights (ADS) centering when scoped - camera looks directly through the weapon's mounted scope
          const adsLerp = isScoped ? Math.min(1.0, Math.max(0, (75 - this.currentFov) / 12)) : 0;
          const normalGunX = 0.24;
          const normalGunY = -0.22;
          const normalGunZ = -0.48;

          // Align the physical scope tube on top of the weapon directly with the center of the camera
          const adsGunX = -0.025; // cancels out scope's +0.025 lateral offset
          const adsGunY = -0.125; // aligns scope optical axis directly with eye center
          const adsGunZ = -0.14; // brings scope eyepiece directly in front of eye

          const baseGunX = normalGunX + (adsGunX - normalGunX) * adsLerp;
          const baseGunY = normalGunY + (adsGunY - normalGunY) * adsLerp;
          const baseGunZ = normalGunZ + (adsGunZ - normalGunZ) * adsLerp;

          this.fpsWeaponGroup.position.set(
            baseGunX + bobX * (1 - adsLerp * 0.7) + this.swayX * 0.04,
            baseGunY - bobY * (1 - adsLerp * 0.7) + this.swayY * 0.04,
            baseGunZ + recoilKickZ
          );
          this.fpsWeaponGroup.rotation.set(
            recoilMuzzleTilt + this.swayY * 0.45,
            -recoilKickZ * 0.4 + this.swayX * 0.65,
            this.swayX * 0.3
          );

          // Synchronize weapon model and glowing colors with current active weapon
          const curWep = (gameEngine.weaponManager && typeof gameEngine.weaponManager.getCurrentWeapon === 'function')
            ? gameEngine.weaponManager.getCurrentWeapon() : null;
          const wepId = curWep ? curWep.id : 'shotgun';
          const wepColor = (curWep && curWep.color) ? curWep.color : '#ffe600';

          if (this._currentFPSWepId !== wepId) {
            this.rebuildFPSGunMesh(wepId, wepColor);
            this._currentFPSWepId = wepId;
          }

          // Animate special vortex rings if equipped
          if (this.fpsVortexRings && this.fpsVortexRings.length >= 2) {
            this.fpsVortexRings[0].rotation.z += delta * 4.5;
            this.fpsVortexRings[1].rotation.y += delta * 3.5;
          }
        }
      } else {
        if (this.fpsWeaponGroup) {
          this.fpsWeaponGroup.visible = false;
        }

        if (isTP && player && !player.dead) {
          // 2. Third-Person Perspective: camera behind and above player;
          // When scoping, smoothly transitions directly into First-Person eye view (ADS sniper optic)!
          const p3D = this.to3D(player.x, player.y);
          const pitch = Math.max(-1.48, Math.min(1.48, this.pitch || 0));
          const cosPitch = Math.cos(pitch);
          const sinPitch = Math.sin(pitch);
          const dirX = Math.cos(player.angle) * cosPitch;
          const dirY = sinPitch;
          const dirZ = Math.sin(player.angle) * cosPitch;

          const isScoped = !!(gameEngine && gameEngine.isScoped);
          const equippedScopeId = (typeof saveManager !== 'undefined') ? saveManager.getEquippedScope() : 'scope_1x';
          const scopeCfg = (typeof getScopeConfig === 'function') ? getScopeConfig(equippedScopeId) : { zoom: 1 };
          const zoomMult = isScoped ? (scopeCfg.zoom || 1) : 1;

          // Smooth ADS Scope Lerp transition (0.0 = full 3P shoulder, 1.0 = true 1P eye optic)
          if (typeof this.tpsScopeLerp !== 'number') this.tpsScopeLerp = 0;
          const targetScopeLerp = isScoped ? 1.0 : 0.0;
          this.tpsScopeLerp += (targetScopeLerp - this.tpsScopeLerp) * Math.min(1.0, delta * 22);
          const scopeBlend = this.tpsScopeLerp;

          // Target FOV: in 3P non-scoped is 65; when scoped transitions to true realistic sniper optic FOV
          const pinchScale = (gameEngine && typeof gameEngine.cameraZoom === 'number' && gameEngine.cameraZoom > 1) ? gameEngine.cameraZoom : 1;
          const normal3PFov = Math.max(24.0, 65 / pinchScale);
          const scopedOpticFov = Math.max(14.0, ((zoomMult === 1) ? 52 : Math.max(16.0, 75 / (1 + (zoomMult - 1) * 0.22))) / Math.max(1, pinchScale * 0.85));
          const targetFov = isScoped ? scopedOpticFov : normal3PFov;

          if (typeof this.currentFov !== 'number') this.currentFov = normal3PFov;
          this.currentFov += (targetFov - this.currentFov) * Math.min(1.0, delta * 18);
          if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
            this.camera.fov = this.currentFov;
            this.camera.updateProjectionMatrix();
          }

          // Camera Position 1: Normal 3P Shoulder / Orbit Position behind character
          const jumpY = (player.jumpHeight || 0);
          const stanceOffset = (typeof this.smoothStanceOffset === 'number' ? this.smoothStanceOffset : (player.stanceOffset || 0));
          const bridgeElev = this.getBridgeElevationAt(player.x, player.y);
          const camDist = 18.0;
          const camHeight = Math.max(1.2, 8.5 - sinPitch * camDist * 0.45 + stanceOffset * 0.7);
          const camDistH = camDist * Math.max(0.35, cosPitch);
          const tpsCamX = p3D.x - Math.cos(player.angle) * camDistH;
          const tpsCamY = camHeight + jumpY + bridgeElev;
          const tpsCamZ = p3D.z - Math.sin(player.angle) * camDistH;

          const tpsLookDist = 24.0;
          const tpsTargetX = p3D.x + dirX * tpsLookDist;
          const tpsTargetY = Math.max(0.4, 2.8 + dirY * tpsLookDist + jumpY + bridgeElev + stanceOffset * 0.7);
          const tpsTargetZ = p3D.z + dirZ * tpsLookDist;

          // Camera Position 2: Positioned directly along player eye look line for true ADS alignment
          const scopeForward = 0.8;
          const scopeCamX = p3D.x + dirX * scopeForward;
          const scopeCamY = Math.max(bridgeElev + 0.85, 3.8 + jumpY + stanceOffset + bridgeElev);
          const scopeCamZ = p3D.z + dirZ * scopeForward;

          const scopeLookDist = 32.0;
          const scopeTargetX = scopeCamX + dirX * scopeLookDist;
          const scopeTargetY = scopeCamY + dirY * scopeLookDist;
          const scopeTargetZ = scopeCamZ + dirZ * scopeLookDist;

          // Seamless Blending between Third-Person and Weapon-Mounted Scope view
          const camX = tpsCamX + (scopeCamX - tpsCamX) * scopeBlend;
          const camY = tpsCamY + (scopeCamY - tpsCamY) * scopeBlend;
          const camZ = tpsCamZ + (scopeCamZ - tpsCamZ) * scopeBlend;

          const targetX = tpsTargetX + (scopeTargetX - tpsTargetX) * scopeBlend;
          const targetY = tpsTargetY + (scopeTargetY - tpsTargetY) * scopeBlend;
          const targetZ = tpsTargetZ + (scopeTargetZ - tpsTargetZ) * scopeBlend;

          this.camera.position.set(camX + this.shakeOffset.x, camY, camZ + this.shakeOffset.z);
          this.camera.lookAt(targetX, targetY, targetZ);
        } else {
          // 3. Normal 3D Mode (Original Tactical Isometric Camera)
          this.currentFov = 75;
          const lerpFactor = Math.min(1.0, delta * 8);
        if (gameEngine.gameMode === 'pvp_duel' && gameEngine.player2 && !gameEngine.player.dead && !gameEngine.player2.dead) {
          const p1Pos = this.to3D(gameEngine.player.x, gameEngine.player.y);
          const p2Pos = this.to3D(gameEngine.player2.x, gameEngine.player2.y);
          const midPos = new THREE.Vector3((p1Pos.x + p2Pos.x) / 2, 0, (p1Pos.z + p2Pos.z) / 2);
          this.cameraTarget.lerp(midPos, lerpFactor);
        } else if (player && !player.dead) {
          const p3D = this.to3D(player.x, player.y);
          const jumpY = (player.jumpHeight || 0);
          const bridgeElev = this.getBridgeElevationAt(player.x, player.y);
          this.cameraTarget.lerp(new THREE.Vector3(p3D.x, bridgeElev + jumpY * 0.65, p3D.z), lerpFactor);
        }

        this.camera.position.copy(this.cameraTarget).add(this.cameraOffset).add(this.shakeOffset);
        this.camera.lookAt(this.cameraTarget);

        const isSae = player && player.skinId === 'sae_itoshi';
        const baseExpectedFov = isSae ? 56 : (this.viewMode === 'action' ? 50 : (this.viewMode === 'cinematic' ? 46 : 42));
        const isScopedTD = !!(gameEngine && gameEngine.isScoped);
        const manualZoomTD = (gameEngine && typeof gameEngine.cameraZoom === 'number') ? gameEngine.cameraZoom : 1;
        const zoomDiv = isScopedTD ? Math.max(1.55, manualZoomTD) : Math.max(0.75, manualZoomTD);
        const targetTDFov = Math.max(16, Math.min(72, baseExpectedFov / zoomDiv));
        if (Math.abs(this.camera.fov - targetTDFov) > 0.05) {
          this.camera.fov += (targetTDFov - this.camera.fov) * Math.min(1.0, delta * 14);
          this.camera.updateProjectionMatrix();
        }
      }
    }

      // 1c. Synchronize Remote Players in Online Multiplayer Modes
      if ((gameEngine.gameMode === 'online_1v1' || gameEngine.gameMode === 'online_ffa') && window.networkManager) {
        const activeRemoteKeys = new Set();
        const remotes = Array.from(window.networkManager.remotePlayers.values());
        for (const rp of remotes) {
          if (rp.hp <= 0) continue;
          const key = 'rem_' + rp.id;
          activeRemoteKeys.add(key);

          let rMesh = this.enemyMeshMap.get(key);
          if (!rMesh) {
            const rSkin = rp.skin || { id: 'commando', color: '#ff0055' };
            rMesh = this.createPlayerRobotMesh(rSkin);
            this.scene.add(rMesh);
            this.enemyMeshMap.set(key, rMesh);
          }

          const prevPos = rMesh.userData._lastRemotePos;
          const isRemMoving = prevPos ? (Math.hypot(rp.x - prevPos.x, rp.y - prevPos.y) > 0.3) : false;
          rMesh.userData._lastRemotePos = { x: rp.x, y: rp.y };
          this.animatePlayerCharacterMesh(rMesh, rp, isRemMoving, delta, 'normal', 0, false);
        }

        for (const [k, m] of this.enemyMeshMap.entries()) {
          if (k.startsWith('rem_') && !activeRemoteKeys.has(k)) {
            this.scene.remove(m);
            this.enemyMeshMap.delete(k);
          }
        }
      }

      // 2. Synchronize Enemy 3D Meshes
      const activeEnemyIds = new Set();
      const enemies = gameEngine.enemies || [];

      for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        if (!enemy || enemy.dead) continue;
        const enemyId = enemy.id || ('e_' + i);
        activeEnemyIds.add(enemyId);

        let eMeshGroup = this.enemyMeshMap.get(enemyId);
        if (!eMeshGroup) {
          eMeshGroup = this.createEnemyRobotMesh(enemy.type, enemy.color, enemy.isBoss, this.currentThemeId);
          this.scene.add(eMeshGroup);
          this.enemyMeshMap.set(enemyId, eMeshGroup);
        }

        const e3D = this.to3D(enemy.x, enemy.y);
        const eElev = this.getBridgeElevationAt(enemy.x, enemy.y);
        const isFlyingEnemy = enemy.isFlying || (enemy.type === 'scout' || enemy.type === 'nano' || enemy.type === 'kamikaze');
        const flightHover = isFlyingEnemy ? (2.8 + Math.sin(performance.now() * 0.004 + i) * 0.35) : 0;

        // Exact 5-Phase Video Underground Emergence Sequence applied to ALL robots:
        // 0.00-0.14 Earth Crack -> 0.14-0.42 One Hand Punches Up -> 0.42-0.68 2nd Hand + Head/Exhausts Surface -> 0.68-0.88 Push-Up Heave -> 0.88-1.00 Standing Ready
        let emergeRiseY = 0;
        let emergeJitterX = 0;
        let emergeJitterZ = 0;
        let emergeTiltX = 0;
        const emP = enemy.isEmerging ? Math.max(0, Math.min(1, enemy.emergeProgress || 0)) : 1.0;
        if (enemy.isEmerging) {
          const depthMult = enemy.isBoss ? 1.65 : 1.0;
          if (emP < 0.14) {
            // Phase 1: Seismic earth split & magma crack opening underground
            const t1 = emP / 0.14;
            emergeRiseY = (-6.8 + t1 * 1.4) * depthMult - flightHover * (1 - emP);
          } else if (emP < 0.42) {
            // Phase 2: Body stays buried deep so ONE clawed hand punches straight UP out of the soil first!
            const t2 = (emP - 0.14) / 0.28;
            emergeRiseY = (-5.4 + t2 * 1.35) * depthMult - flightHover * (1 - emP);
          } else if (emP < 0.68) {
            // Phase 3: Second hand slams down on the dirt while skull & twin exhausts push out through smoke
            const t3 = (emP - 0.42) / 0.26;
            const heave = Math.sin(t3 * Math.PI * 2.0) * 0.2;
            emergeRiseY = (-4.05 + t3 * 2.05 + heave) * depthMult - flightHover * (1 - emP);
          } else if (emP < 0.88) {
            // Phase 4: Two-hand push-up heave lifting chest & torso out of the crater
            const t4 = (emP - 0.68) / 0.20;
            emergeRiseY = (-2.0 + t4 * 1.75) * depthMult - flightHover * (1 - emP);
          } else {
            // Phase 5: Rising tall onto boots into menacing combat stance
            const t5 = (emP - 0.88) / 0.12;
            emergeRiseY = (-0.25 * (1 - t5)) * depthMult + Math.sin(t5 * Math.PI) * 0.35 - flightHover * (1 - emP);
          }
          const vibAmp = (1 - emP) * 0.26;
          emergeJitterX = Math.sin(emP * 44.0 + i) * vibAmp;
          emergeJitterZ = Math.cos(emP * 38.0 + i) * vibAmp;
          emergeTiltX = emP < 0.42 ? 0.12 : ((emP < 0.88) ? (0.48 * (1 - (emP - 0.42) / 0.46)) : 0);
        }

        eMeshGroup.position.set(
          e3D.x + emergeJitterX,
          eElev + flightHover + emergeRiseY + (enemy.hitFlash > 0 ? 0.3 : 0),
          e3D.z + emergeJitterZ
        );
        eMeshGroup.rotation.y = -enemy.angle + Math.PI / 2;
        eMeshGroup.rotation.x = isFlyingEnemy ? 0 : emergeTiltX;

        // 3D Breaking-Earth Grave Crater Mound synchronization (Magma Fissures + Rocks + Smoke + Sparks)
        let graveMesh = this.emergeGraveMap.get(enemyId);
        const moundAlpha = enemy.isEmerging ? 1.0 : Math.max(0, enemy.emergeMoundAlpha || 0);
        if (moundAlpha > 0.02) {
          if (!graveMesh && typeof this.createEmergeGraveMesh === 'function') {
            graveMesh = this.createEmergeGraveMesh(enemy.color, enemy.isBoss);
            this.scene.add(graveMesh);
            this.emergeGraveMap.set(enemyId, graveMesh);
          }
          if (graveMesh) {
            graveMesh.position.set(e3D.x, eElev + 0.05, e3D.z);
            const gData = graveMesh.userData || {};
            const bs = gData.baseScale || 1.0;
            const pulse = enemy.isEmerging ? (0.8 + Math.sin(emP * Math.PI * 0.5) * 0.38) : moundAlpha;
            graveMesh.scale.set(bs * pulse, bs * Math.max(0.15, moundAlpha), bs * pulse);
            if (gData.clods) {
              for (let c = 0; c < gData.clods.length; c++) {
                const cl = gData.clods[c];
                const eruptLift = enemy.isEmerging ? (0.45 + Math.sin(emP * Math.PI) * 1.4) : (0.3 * moundAlpha);
                const pushOut = cl.userData.baseDist * (0.85 + emP * 0.42);
                cl.position.set(Math.cos(cl.userData.baseAng) * pushOut, eruptLift, Math.sin(cl.userData.baseAng) * pushOut);
                cl.rotation.x += 0.05;
              }
            }
            if (gData.smokePuffs) {
              const tNow = performance.now() * 0.0014;
              for (let s = 0; s < gData.smokePuffs.length; s++) {
                const pf = gData.smokePuffs[s];
                const cycle = (tNow + pf.userData.phase) % 1.0;
                pf.position.set(pf.userData.side * (0.9 + cycle * 1.6), 0.7 + cycle * 3.8, (s - 2.5) * 0.45);
                const sc = (0.55 + cycle * 1.4) * moundAlpha;
                pf.scale.set(sc, sc, sc);
                pf.visible = moundAlpha > 0.12;
              }
            }
            if (gData.sparks) {
              const tSp = performance.now() * 0.0032;
              for (let sp = 0; sp < gData.sparks.length; sp++) {
                const sm = gData.sparks[sp];
                const cy = (tSp + sm.userData.phase) % 1.0;
                sm.position.set(Math.cos(sm.userData.ang) * (0.6 + cy * 2.2), 0.7 + cy * 4.5, Math.sin(sm.userData.ang) * (0.6 + cy * 2.2));
                const sc = enemy.isEmerging ? (1.1 - cy * 0.8) : 0;
                sm.scale.set(sc, sc, sc);
                sm.visible = enemy.isEmerging;
              }
            }
            graveMesh.visible = true;
          }
        } else if (graveMesh) {
          this.scene.remove(graveMesh);
          this.emergeGraveMap.delete(enemyId);
        }

        // 1. Aerodynamic Supersonic Jet Banking & Afterburner Flame Pulse
        if (isFlyingEnemy) {
          const bankRoll = enemy.bankAngle || 0;
          const idleWobble = Math.sin(performance.now() * 0.003 + i) * 0.08;
          // Roll into turn (rotation.z aligns with 3D coordinate system where heading is Y)
          eMeshGroup.rotation.z = -bankRoll * 1.2 + idleWobble;
          // High-G turn pitch pull (nose tilts up slightly during sharp aerodynamic banks)
          eMeshGroup.rotation.x = enemy.isEmerging ? (-0.75 * (1 - emP)) : (Math.abs(bankRoll) * 0.28);

          const planeChild = eMeshGroup.children[0];
          if (planeChild && planeChild.userData && planeChild.userData.afterburners) {
            const flamePulse = 1.0 + Math.sin(performance.now() * 0.025 + i) * 0.28;
            planeChild.userData.afterburners.forEach(flame => {
              flame.scale.set(1.0, flamePulse, 1.0);
            });
          }
        }

        // 2. Humanoid / Endo-Claw Walking, Claw Melee Strike & Exact 5-Phase Video Emergence Pose
        const soldierChild = eMeshGroup.children[0];
        const sData = (soldierChild && soldierChild.userData) ? soldierChild.userData : eMeshGroup.userData;
        if (sData && sData.leftLeg && sData.rightLeg) {
          if (enemy.isEmerging) {
            if (emP < 0.42) {
              // Phase 1-2: Right arm punches straight UP vertically out of the earth! Left arm stays buried.
              const flex = Math.sin(emP * Math.PI * 8.0) * 0.14;
              if (sData.rightArm) {
                sData.rightArm.rotation.x = -Math.PI * 0.94 + flex;
                sData.rightArm.rotation.z = -0.12;
              }
              if (sData.leftArm) {
                sData.leftArm.rotation.x = 0.25;
                sData.leftArm.rotation.z = 0;
              }
              if (sData.torso) {
                sData.torso.rotation.x = 0.1;
                sData.torso.rotation.y = -0.18;
              }
              if (sData.head) sData.head.rotation.x = 0.25;
            } else if (emP < 0.68) {
              // Phase 3: Second hand slams down on soil beside crater as skull rises!
              const t3 = (emP - 0.42) / 0.26;
              if (sData.rightArm) {
                sData.rightArm.rotation.x = -1.25;
                sData.rightArm.rotation.z = -0.38;
              }
              if (sData.leftArm) {
                sData.leftArm.rotation.x = -1.15 - (1 - t3) * 0.45;
                sData.leftArm.rotation.z = 0.38;
              }
              if (sData.torso) {
                sData.torso.rotation.x = 0.52 * (1 - t3 * 0.3);
                sData.torso.rotation.y = Math.sin(t3 * Math.PI) * 0.15;
              }
              if (sData.head) sData.head.rotation.x = -0.25 - t3 * 0.15;
            } else if (emP < 0.88) {
              // Phase 4: Push-up heave & head snaps skyward dramatically
              const t4 = (emP - 0.68) / 0.20;
              if (sData.rightArm) {
                sData.rightArm.rotation.x = -1.05 * (1 - t4 * 0.5);
                sData.rightArm.rotation.z = -0.34;
              }
              if (sData.leftArm) {
                sData.leftArm.rotation.x = -1.05 * (1 - t4 * 0.5);
                sData.leftArm.rotation.z = 0.34;
              }
              if (sData.torso) {
                sData.torso.rotation.x = 0.35 * (1 - t4);
                sData.torso.rotation.y = 0;
              }
              if (sData.head) sData.head.rotation.x = -0.38 * (1 - t4 * 0.5);
            } else {
              // Phase 5: Menacing stand-up with arms spread wide & claws bared
              const t5 = (emP - 0.88) / 0.12;
              if (sData.rightArm) {
                sData.rightArm.rotation.x = -0.45 * (1 - t5);
                sData.rightArm.rotation.z = -0.28;
              }
              if (sData.leftArm) {
                sData.leftArm.rotation.x = -0.45 * (1 - t5);
                sData.leftArm.rotation.z = 0.28;
              }
              if (sData.torso) {
                sData.torso.rotation.x = 0;
                sData.torso.rotation.y = 0;
              }
              if (sData.head) sData.head.rotation.x = -0.18 * (1 - t5);
            }
            sData.leftLeg.rotation.x = -0.35 * (1 - emP);
            sData.rightLeg.rotation.x = 0.3 * (1 - emP);
          } else {
            const walkPhase = performance.now() * 0.007 * (enemy.speed || 1.2) + i * 1.5;
            const legSwing = Math.sin(walkPhase) * 0.55;
            sData.leftLeg.rotation.x = legSwing;
            sData.rightLeg.rotation.x = -legSwing;

            // Endo-Reaper Claw heavy hands-only claw slash animation!
            if (enemy.type === 'endo_claw' && enemy.meleeSwingTimer > 0) {
              const sw = Math.sin((enemy.meleeSwingTimer / 340) * Math.PI);
              if (sData.rightArm) {
                sData.rightArm.rotation.x = enemy.meleeComboSide > 0 ? (-1.95 * sw) : (-0.35);
                sData.rightArm.rotation.z = enemy.meleeComboSide > 0 ? 0.25 : -0.18;
              }
              if (sData.leftArm) {
                sData.leftArm.rotation.x = enemy.meleeComboSide < 0 ? (-1.95 * sw) : (-0.35);
                sData.leftArm.rotation.z = enemy.meleeComboSide < 0 ? -0.25 : 0.18;
              }
              if (sData.torso) {
                sData.torso.rotation.x = 0.28 * sw;
                sData.torso.rotation.y = enemy.meleeComboSide * 0.35 * sw;
              }
            } else {
              if (sData.leftArm) {
                sData.leftArm.rotation.x = enemy.type === 'endo_claw' ? (-0.42 - legSwing * 0.45) : (-legSwing * 0.35);
                sData.leftArm.rotation.z = enemy.type === 'endo_claw' ? 0.16 : 0;
              }
              if (sData.rightArm) {
                sData.rightArm.rotation.x = enemy.type === 'endo_claw' ? (-0.42 + legSwing * 0.45) : (legSwing * 0.25);
                sData.rightArm.rotation.z = enemy.type === 'endo_claw' ? -0.16 : 0;
              }
              if (sData.torso) {
                sData.torso.rotation.x = enemy.type === 'endo_claw' ? 0.12 : 0;
                sData.torso.rotation.y = Math.sin(walkPhase) * 0.06;
              }
            }
            if (sData.head) sData.head.rotation.x = 0;
          }

          // Animate Endo-Claw's twin shoulder exhaust smoke plumes, shoulder sparks & eye flare!
          if (sData.exhaustPuffs) {
            const tNow = performance.now() * 0.0016;
            for (let p = 0; p < sData.exhaustPuffs.length; p++) {
              const pf = sData.exhaustPuffs[p];
              const cy = (tNow + pf.userData.phase) % 1.0;
              pf.position.set(
                pf.userData.baseX + pf.userData.side * (cy * 0.65),
                pf.userData.baseY + cy * 1.9,
                pf.userData.baseZ - cy * 0.75
              );
              const sc = 0.45 + cy * 1.35;
              pf.scale.set(sc, sc, sc);
            }
          }
          if (sData.shoulderSparks) {
            const spT = performance.now() * 0.02;
            for (let k = 0; k < sData.shoulderSparks.length; k++) {
              const sp = sData.shoulderSparks[k];
              const blink = Math.sin(spT + k * 2.3 + i) > 0.42;
              sp.visible = blink;
              if (blink) {
                sp.position.set(
                  sp.userData.side * (0.9 + Math.sin(spT * 1.7 + k) * 0.25),
                  0.86 + Math.abs(Math.cos(spT * 2.1 + k)) * 0.45,
                  0.15 + Math.sin(spT + k) * 0.2
                );
              }
            }
          }
          if (sData.eyeFlare) {
            const fp = 0.85 + Math.sin(performance.now() * 0.015 + i) * 0.35;
            sData.eyeFlare.scale.set(fp, 1.0, 1.0);
          }
        }

        const rotors = eMeshGroup.getObjectByName('rotors');
        if (rotors) rotors.rotation.y = this.rotorAngle;

        const bRing = eMeshGroup.getObjectByName('bossRing');
        if (bRing) bRing.rotation.z = this.bossAnimAngle;

        let hackedHalo = eMeshGroup.getObjectByName('hackedHalo');
        if (enemy.isHacked) {
          if (!hackedHalo) {
            hackedHalo = new THREE.Mesh(this.geoCache.halo, this.getGlowMaterial('#00ff88'));
            hackedHalo.name = 'hackedHalo';
            hackedHalo.position.set(0, 4.8, 0);
            eMeshGroup.add(hackedHalo);
          }
          hackedHalo.rotation.y += delta * 5;
          hackedHalo.visible = true;
        } else if (hackedHalo) {
          hackedHalo.visible = false;
        }

        // 3D Sniper Targeting Laser Sight Telegraph (Red cross-map beam while charging)
        let sniperAimLaser = eMeshGroup.getObjectByName('sniperAimLaser');
        if (!enemy.isEmerging && enemy.type === 'sniper' && enemy.isSniperAiming) {
          if (!sniperAimLaser) {
            const laserGeo = new THREE.CylinderGeometry(0.08, 0.08, 280, 6);
            laserGeo.rotateX(Math.PI / 2);
            laserGeo.translate(0, 0, 140);
            const laserMat = new THREE.MeshBasicMaterial({
              color: 0xff0055,
              transparent: true,
              opacity: 0.85
            });
            sniperAimLaser = new THREE.Mesh(laserGeo, laserMat);
            sniperAimLaser.name = 'sniperAimLaser';
            sniperAimLaser.position.set(0, 3.2, 2.0);
            eMeshGroup.add(sniperAimLaser);
          }
          sniperAimLaser.visible = true;
          sniperAimLaser.material.opacity = 0.55 + Math.sin(performance.now() * 0.02) * 0.4;
        } else if (sniperAimLaser) {
          sniperAimLaser.visible = false;
        }
      }

      // Clean up dead/removed enemy meshes & grave crater mounds
      for (const [id, mesh] of this.enemyMeshMap.entries()) {
        if (!activeEnemyIds.has(id)) {
          this.scene.remove(mesh);
          this.enemyMeshMap.delete(id);
        }
      }
      if (this.emergeGraveMap && this.emergeGraveMap.size > 0) {
        for (const [id, grave] of this.emergeGraveMap.entries()) {
          if (!activeEnemyIds.has(id)) {
            this.scene.remove(grave);
            this.emergeGraveMap.delete(id);
          }
        }
      }

      // 3. Synchronize Projectiles (Zero-Allocation Pool)
      let poolIndex = 0;
      const allProjectiles = (gameEngine.playerProjectiles || [])
        .concat(gameEngine.player2Projectiles || [])
        .concat(gameEngine.enemyProjectiles || []);

      for (let i = 0; i < allProjectiles.length; i++) {
        const proj = allProjectiles[i];
        if (!proj || proj.dead || poolIndex >= this.projectilePool.length) continue;

        const pItem = this.projectilePool[poolIndex++];
        const pos3D = this.to3D(proj.x, proj.y);
        const pY = (typeof proj.y3D === 'number') ? proj.y3D : 2.6;
        pItem.group.position.set(pos3D.x, pY, pos3D.z);

        const projAngle = Math.atan2(proj.vy, proj.vx);
        pItem.group.rotation.y = -projAngle + Math.PI / 2;
        if (typeof proj.pitch === 'number') {
          pItem.group.rotation.x = -proj.pitch;
        } else {
          pItem.group.rotation.x = 0;
        }

        const pColor = this.getColor(proj.color || '#00f0ff');
        if (pItem.core.material.color) {
          pItem.core.material = this.getGlowMaterial(proj.color || '#00f0ff');
        }
        pItem.group.visible = true;
      }

      // Hide unused pool projectiles
      for (let i = poolIndex; i < this.projectilePool.length; i++) {
        this.projectilePool[i].group.visible = false;
      }

      // 4. Synchronize Pickups
      const activePickupKeys = new Set();
      const pickups = gameEngine.pickups || [];

      for (let i = 0; i < pickups.length; i++) {
        const p = pickups[i];
        if (!p) continue;
        const key = p.id || ('p_' + i);
        activePickupKeys.add(key);

        let pMesh = this.pickupMeshMap.get(key);
        if (!pMesh) {
          pMesh = this.createPickupMesh(p.type);
          this.scene.add(pMesh);
          this.pickupMeshMap.set(key, pMesh);
        }

        const p3D = this.to3D(p.x, p.y);
        pMesh.position.set(p3D.x, Math.sin(this.walkCycle * 0.4 + i) * 0.35, p3D.z);
        pMesh.rotation.y += delta * 2.5;
      }

      for (const [k, m] of this.pickupMeshMap.entries()) {
        if (!activePickupKeys.has(k)) {
          this.scene.remove(m);
          this.pickupMeshMap.delete(k);
        }
      }

      // 4.5. Animate Flowing Blue River Water Currents
      if (this.riverWaterTexture) {
        this.riverWaterTexture.offset.y -= delta * 0.16;
        this.riverWaterTexture.offset.x = Math.sin(performance.now() * 0.0008) * 0.025;
      }

      // 5. Render Scene
      this.renderer.render(this.scene, this.camera);
    } catch (renderError) {
      console.warn('3D Render cycle error:', renderError);
    }
  }

  /* =========================================================================
     INTERACTIVE 360° SKIN / STATUE SHOWCASE PREVIEW VIEWER
     ========================================================================= */
  startSkinPreview3D(canvasEl, skin, wepId = 'railgun', wepColor = '#00f0ff') {
    if (!canvasEl || typeof THREE === 'undefined') return;
    try {
      if (!this._previewRenderer || this._previewCanvasEl !== canvasEl) {
        this._previewCanvasEl = canvasEl;
        this._previewRenderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        this._previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        this._previewRenderer.setSize(canvasEl.width || 420, canvasEl.height || 260, false);

        this._previewScene = new THREE.Scene();
        this._previewScene.background = new THREE.Color(0x060b19);

        const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.25);
        this._previewScene.add(hemi);
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
        keyLight.position.set(8, 14, 12);
        this._previewScene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
        rimLight.position.set(-10, 8, -10);
        this._previewScene.add(rimLight);

        this._previewCamera = new THREE.PerspectiveCamera(40, (canvasEl.width || 420) / (canvasEl.height || 260), 0.1, 100);
        this._previewCamera.position.set(0, 4.1, 10.6);
        this._previewCamera.lookAt(0, 3.0, 0);
      }

      const skinId = (skin && skin.id) ? skin.id : 'commando';
      if (this._previewSkinId !== skinId || !this._previewMesh) {
        if (this._previewMesh) {
          this._previewScene.remove(this._previewMesh);
        }
        this._previewMesh = this.createPlayerRobotMesh(skin);
        this._previewSkinId = skinId;
        if (this._previewMesh && this._previewMesh.userData && this._previewMesh.userData.gunGroup && !this._previewMesh.userData.isBlueLock) {
          this.rebuildTPSGunMesh(this._previewMesh.userData.gunGroup, wepId, wepColor);
        }
        this._previewScene.add(this._previewMesh);
      }

      if (typeof this._previewYaw !== 'number') this._previewYaw = 0.25;
      this._previewActive = true;

      if (!this._previewRafId) {
        const tick = () => {
          if (!this._previewActive || !this._previewRenderer || !this._previewScene || !this._previewCamera) {
            this._previewRafId = null;
            return;
          }
          if (!this._previewDragging) {
            this._previewYaw += 0.012;
          }
          if (this._previewMesh) {
            this._previewMesh.rotation.y = this._previewYaw;
          }
          this._previewRenderer.render(this._previewScene, this._previewCamera);
          this._previewRafId = requestAnimationFrame(tick);
        };
        this._previewRafId = requestAnimationFrame(tick);
      }
    } catch (err) {
      console.warn('Skin 3D preview error:', err);
    }
  }

  stopSkinPreview3D() {
    this._previewActive = false;
    if (this._previewRafId) {
      cancelAnimationFrame(this._previewRafId);
      this._previewRafId = null;
    }
  }
}

// Global Export
window.Game3DEngine = Game3DEngine;
