/**
 * Cyber Vanguard - Persistent Save Data Manager
 * Handles local storage for currency, unlocked weapons, persistent upgrades, high scores, and settings
 */

const SAVE_STORAGE_KEY = 'cyber_vanguard_save_v2';

const ALL_GAME_SKINS = [
  // 10 Free / Base Tier
  'commando', 'cadet', 'soldier', 'scout', 'marine',
  'mechanic', 'sentinel', 'agent', 'pilot', 'veteran',
  // 10 Special Tier
  'juggernaut', 'stealth', 'android', 'crimson', 'cosmic',
  'cyberpunk', 'glitch', 'phantom', 'valkyrie', 'venom',
  // 23 Ultra Tier (Cyber Apex & Blue Lock Legends)
  'dragon', 'storm_titan', 'void', 'shadow_master', 'starlight_guard',
  'behemoth', 'time_emperor', 'frostking', 'berserker', 'supernova',
  'nagi_seishiro', 'isagi_yoichi', 'isagi_puzzle', 'bachira_monster',
  'rin_itoshi', 'barou_king', 'chigiri_panther',
  'shidou_dragon', 'sae_itoshi',
  'kaiser_michael', 'reo_mikage', 'kunigami_wildcard', 'aiku_oliver'
];

const ALL_GAME_WEAPONS = ['shotgun', 'railgun', 'rocket', 'tesla', 'homing', 'vortex', 'nuke', 'ego_cannon', 'king_sniper'];

const ADMIN_ACCESS_CODES = new Set(['6789562', '2018963', '8080906', '3791528']);
const ACCOUNT_REGISTRY_STORAGE_KEY = 'cyber_account_registry_v1';
const INTRO_STORAGE_KEY = 'circuit_abyss_intro_completed_v1';
const PROFILE_NAME_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

function generateTenCharProfileId() {
  const letters = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '0123456789';
  const mixed = letters + digits;
  const pick = (pool) => pool[Math.floor(Math.random() * pool.length)];
  // Pattern matching e.g. n12#l007hq (10 chars with letters, numbers and '#')
  return pick(letters) + pick(digits) + pick(digits) + '#' +
    pick(letters) + pick(digits) + pick(digits) + pick(digits) + pick(mixed) + pick(letters);
}

function isValidTenCharProfileId(rawId) {
  const s = String(rawId || '').trim().toLowerCase();
  return s.length === 10 && s.includes('#') && /^[a-z0-9#]{10}$/.test(s);
}

const DEFAULT_FREE_SKINS = ['commando'];

const ALL_GAME_SCOPES = [
  'scope_1x', 'scope_2x', 'scope_3x', 'scope_4x', 'scope_6x', 'scope_8x', 'scope_10x', 'scope_12x', 'scope_15x',
  'scope_18x', 'scope_20x', 'scope_25x'
];

const DEFAULT_FREE_SCOPES = ['scope_1x', 'scope_2x', 'scope_3x'];

class SaveManager {
  constructor() {
    this.data = this.getDefaultData();
    this.load();
  }

  isHostOrAdmin() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem('cyber_admin_vip') === '1') {
        return true;
      }
    } catch (e) {}
    if (this.data && this.data.isAdminUnlocked === true) return true;
    try {
      if (typeof window !== 'undefined' && window.location) {
        const host = window.location.hostname || '';
        if (host === 'localhost' || host === '127.0.0.1') return true;
      }
    } catch (e) {}
    return false;
  }

  getDefaultData() {
    const isAdmin = this.isHostOrAdmin();
    return {
      isAdminUnlocked: isAdmin,
      playerId: generateTenCharProfileId(),
      playerName: isAdmin ? 'Admin' : '',
      hasCompletedProfileSetup: false,
      hasCompletedIntro: false,
      lastNameChangeAt: 0,
      favoriteCharacterSkin: isAdmin ? 'bachira_monster' : 'commando',
      friendsList: [],
      totalScrap: isAdmin ? 9999999 : 0, // Admins start with unlimited scrap; others start from 0
      highScore: 0,
      highestWave: 1,
      totalKills: 0,
      gameMode: 'campaign', // 'campaign' | 'endless' | 'boss_rush' | 'time_attack' | 'sandbox'
      endlessHighScore: 0,
      endlessHighWave: 1,
      bossRushBestTime: 0,
      timeAttackHighScore: 0,
      timeAttackKills: 0,
      gameplaySettings: {
        gameSpeed: 1.0, // 0.8 | 1.0 | 1.25 | 1.5
        autoAim: true,
        autoFire: false,
        laserSight: true,
        screenShake: true,
        floatingDamage: true
      },
      mutators: {
        vampirism: false,
        explosiveChains: false,
        weaponRoulette: false,
        oneHitKO: false
      },
      unlockedWeapons: isAdmin
        ? ['shotgun', 'railgun', 'rocket', 'tesla', 'homing', 'vortex', 'nuke', 'ego_cannon', 'king_sniper']
        : ['shotgun', 'railgun'], // Players start with Heavy Shotgun & Laser Railgun unlocked
      unlockedSkins: isAdmin
        ? [...ALL_GAME_SKINS]
        : ['commando'], // Others start with standard Commando only
      selectedSkin: isAdmin ? 'bachira_monster' : 'commando',
      unlockedScopes: isAdmin ? [...ALL_GAME_SCOPES] : [...DEFAULT_FREE_SCOPES],
      equippedScope: 'scope_1x',
      mapTheme: 'emerald_river_bridges',
      mapSize: 'giant',
      difficulty: 'medium',
      language: 'ar',
      is3DMode: true,
      isMuted: false,
      completedDifficulties: isAdmin ? ['easy', 'medium', 'hard', 'impossible', 'insane'] : [],
      persistentUpgrades: isAdmin
        ? { hp: 10, shield: 10, speed: 10, damage: 10, firerate: 10 }
        : { hp: 0, shield: 0, speed: 0, damage: 0, firerate: 0 }
    };
  }

  load() {
    try {
      const isAdmin = this.isHostOrAdmin();
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = Object.assign(this.getDefaultData(), parsed);
        // Migrate legacy skin IDs transparently
        const skinLegacyMap = {
          zeus: 'storm_titan',
          shadowgod: 'shadow_master',
          archon: 'starlight_guard',
          chronos: 'time_emperor',
          shidou_demon: 'shidou_dragon'
        };
        if (this.data.selectedSkin && skinLegacyMap[this.data.selectedSkin]) {
          this.data.selectedSkin = skinLegacyMap[this.data.selectedSkin];
        }
        if (Array.isArray(this.data.unlockedSkins)) {
          this.data.unlockedSkins = [...new Set(this.data.unlockedSkins.map(id => skinLegacyMap[id] || id))];
        }
        if (!this.data.playerId || !isValidTenCharProfileId(this.data.playerId)) {
          this.data.playerId = generateTenCharProfileId();
        }
        if (typeof this.data.playerName !== 'string') {
          this.data.playerName = isAdmin ? 'Admin' : '';
        }
        if (typeof this.data.hasCompletedProfileSetup !== 'boolean') {
          const cleanPrevName = String(this.data.playerName || '').trim();
          const hasPlayedBefore = (this.data.highScore > 0 || this.data.totalKills > 0 || (cleanPrevName && cleanPrevName !== 'CyberHero'));
          this.data.hasCompletedProfileSetup = !!hasPlayedBefore;
          if (hasPlayedBefore && cleanPrevName.length > 10) {
            this.data.playerName = cleanPrevName.slice(0, 10);
          }
        }
        if (typeof this.data.lastNameChangeAt !== 'number') {
          this.data.lastNameChangeAt = this.data.hasCompletedProfileSetup ? Date.now() : 0;
        }
        if (!this.data.favoriteCharacterSkin) {
          this.data.favoriteCharacterSkin = this.data.selectedSkin || (isAdmin ? 'bachira_monster' : 'commando');
        }
        if (!Array.isArray(this.data.friendsList)) {
          this.data.friendsList = [];
        }
        if (!this.data.completedDifficulties) {
          this.data.completedDifficulties = [];
        }
        if (!this.data.gameplaySettings) {
          this.data.gameplaySettings = this.getDefaultData().gameplaySettings;
        } else {
          this.data.gameplaySettings = Object.assign(this.getDefaultData().gameplaySettings, this.data.gameplaySettings);
        }
        if (!this.data.mutators) {
          this.data.mutators = this.getDefaultData().mutators;
        } else {
          this.data.mutators = Object.assign(this.getDefaultData().mutators, this.data.mutators);
        }

        const validWepIds = ALL_GAME_WEAPONS;
        if (isAdmin || this.data.isAdminUnlocked) {
          this.data.isAdminUnlocked = true;
          this.data.totalScrap = Math.max(this.data.totalScrap || 0, 9999999);
          this.data.unlockedWeapons = [...ALL_GAME_WEAPONS];
          this.data.unlockedSkins = [...ALL_GAME_SKINS];
          this.data.unlockedScopes = [...ALL_GAME_SCOPES];
          this.data.completedDifficulties = ['easy', 'medium', 'hard', 'impossible', 'insane'];
          if (!this.data.persistentUpgrades || this.data.persistentUpgrades.hp < 10) {
            this.data.persistentUpgrades = { hp: 10, shield: 10, speed: 10, damage: 10, firerate: 10 };
          }
        } else {
          // Regular player: Keep their legitimately unlocked items, filtered to valid current weapons
          if (!Array.isArray(this.data.unlockedWeapons) || this.data.unlockedWeapons.length === 0) {
            this.data.unlockedWeapons = ['shotgun', 'railgun'];
          } else {
            this.data.unlockedWeapons = this.data.unlockedWeapons.filter(id => validWepIds.includes(id));
            if (this.data.unlockedWeapons.length === 0) this.data.unlockedWeapons = ['shotgun', 'railgun'];
            if (!this.data.unlockedWeapons.includes('shotgun')) this.data.unlockedWeapons.unshift('shotgun');
          }
          if (!Array.isArray(this.data.unlockedSkins) || this.data.unlockedSkins.length === 0) {
            this.data.unlockedSkins = ['commando'];
          }
          if (!Array.isArray(this.data.unlockedScopes) || this.data.unlockedScopes.length === 0) {
            this.data.unlockedScopes = [...DEFAULT_FREE_SCOPES];
          } else {
            DEFAULT_FREE_SCOPES.forEach(fid => {
              if (!this.data.unlockedScopes.includes(fid)) this.data.unlockedScopes.push(fid);
            });
          }
        }

        if (!this.data.equippedScope || !ALL_GAME_SCOPES.includes(this.data.equippedScope)) {
          this.data.equippedScope = 'scope_1x';
        }

        if (!this.data.mapTheme) {
          this.data.mapTheme = 'emerald_river_bridges';
        }
        if (!this.data.mapSize) {
          this.data.mapSize = 'giant';
        }
        if (typeof this.data.is3DMode !== 'boolean') {
          this.data.is3DMode = true;
        }
        if (typeof this.data.hasCompletedIntro !== 'boolean') {
          this.data.hasCompletedIntro = false;
        }
        try {
          if (typeof localStorage !== 'undefined' && localStorage.getItem(INTRO_STORAGE_KEY) === '1') {
            this.data.hasCompletedIntro = true;
          }
        } catch (e) {}

        this.save();
      } else {
        this.data = this.getDefaultData();
        this.save();
      }
    } catch (e) {
      console.warn("Could not load save data, using defaults.", e);
      this.data = this.getDefaultData();
    }
  }

  markDifficultyCompleted(diff) {
    if (!this.data.completedDifficulties) {
      this.data.completedDifficulties = [];
    }
    if (!this.data.completedDifficulties.includes(diff)) {
      this.data.completedDifficulties.push(diff);
      this.save();
    }
  }

  isDifficultyCompleted(diff) {
    return !!(this.data.completedDifficulties && this.data.completedDifficulties.includes(diff));
  }

  save() {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Could not write save data to localStorage.", e);
    }
  }

  hasIntroCompleted() {
    if (this.data && this.data.hasCompletedIntro === true) return true;
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem(INTRO_STORAGE_KEY) === '1') {
        if (this.data) this.data.hasCompletedIntro = true;
        return true;
      }
    } catch (e) {}
    return false;
  }

  setIntroCompleted(done = true) {
    const val = !!done;
    if (this.data) {
      this.data.hasCompletedIntro = val;
    }
    try {
      if (typeof localStorage !== 'undefined') {
        if (val) localStorage.setItem(INTRO_STORAGE_KEY, '1');
        else localStorage.removeItem(INTRO_STORAGE_KEY);
      }
    } catch (e) {}
    this.save();
    return val;
  }

  addScrap(amount) {
    if (amount > 0) {
      this.data.totalScrap += amount;
      this.save();
    }
  }

  spendScrap(amount) {
    if (this.data.totalScrap >= amount) {
      this.data.totalScrap -= amount;
      this.save();
      return true;
    }
    return false;
  }

  isWeaponUnlocked(weaponId) {
    if (weaponId === 'blaster') return true;
    return Array.isArray(this.data.unlockedWeapons) && this.data.unlockedWeapons.includes(weaponId);
  }

  unlockWeapon(weaponId, cost = 0) {
    if (this.isWeaponUnlocked(weaponId)) return true;
    if (cost > 0) {
      if (this.data.totalScrap >= cost) {
        this.spendScrap(cost);
      } else if (weaponId === 'king_sniper' || this.isHostOrAdmin()) {
        // Royal privilege: Allow purchase even if scrap is low
        this.data.totalScrap = Math.max(0, (this.data.totalScrap || 0));
      } else {
        return false;
      }
    }
    if (!Array.isArray(this.data.unlockedWeapons)) {
      this.data.unlockedWeapons = ['blaster'];
    }
    if (!this.data.unlockedWeapons.includes(weaponId)) {
      this.data.unlockedWeapons.push(weaponId);
    }
    this.save();
    return true;
  }

  isSkinUnlocked(skinId) {
    if (this.isHostOrAdmin()) return true;
    if (skinId === 'commando') return true;
    return Array.isArray(this.data.unlockedSkins) && this.data.unlockedSkins.includes(skinId);
  }

  unlockSkin(skinId, cost = 0) {
    if (this.isSkinUnlocked(skinId)) return true;
    if (cost > 0) {
      if (!this.spendScrap(cost)) return false;
    }
    if (!this.data.unlockedSkins.includes(skinId)) {
      this.data.unlockedSkins.push(skinId);
    }
    this.save();
    return true;
  }

  isScopeUnlocked(scopeId) {
    if (this.isHostOrAdmin()) return true;
    if (DEFAULT_FREE_SCOPES.includes(scopeId)) return true;
    return Array.isArray(this.data.unlockedScopes) && this.data.unlockedScopes.includes(scopeId);
  }

  unlockScope(scopeId, cost = 0) {
    if (this.isScopeUnlocked(scopeId)) return true;
    if (cost > 0) {
      if (!this.spendScrap(cost)) return false;
    }
    if (!Array.isArray(this.data.unlockedScopes)) {
      this.data.unlockedScopes = [...DEFAULT_FREE_SCOPES];
    }
    if (!this.data.unlockedScopes.includes(scopeId)) {
      this.data.unlockedScopes.push(scopeId);
    }
    this.save();
    return true;
  }

  equipScope(scopeId) {
    if (!this.isScopeUnlocked(scopeId)) return false;
    this.data.equippedScope = scopeId;
    this.save();
    return true;
  }

  getEquippedScope() {
    return this.data.equippedScope || 'scope_1x';
  }

  unlockEverythingForAdmin() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('cyber_admin_vip', '1');
      }
    } catch (e) {}
    this.data.isAdminUnlocked = true;
    this.data.totalScrap = Math.max(this.data.totalScrap || 0, 9999999);
    this.data.unlockedWeapons = [...ALL_GAME_WEAPONS];
    this.data.unlockedSkins = [...ALL_GAME_SKINS];
    this.data.unlockedScopes = [...ALL_GAME_SCOPES];
    this.data.completedDifficulties = ['easy', 'medium', 'hard', 'impossible', 'insane'];
    this.data.persistentUpgrades = { hp: 10, shield: 10, speed: 10, damage: 10, firerate: 10 };
    if (!this.data.playerName || this.data.playerName === 'CyberHero') {
      this.data.playerName = 'Admin';
    }
    this.save();
    if (typeof this.syncProfileToServer === 'function') this.syncProfileToServer();
  }

  redeemAdminCode(rawCode) {
    const clean = String(rawCode || '').trim();
    if (!ADMIN_ACCESS_CODES.has(clean)) {
      return { success: false, message: 'الكود غير صحيح! أدخل كوداً صحيحاً من 7 أرقام.' };
    }
    this.unlockEverythingForAdmin();
    return {
      success: true,
      code: clean,
      message: 'مبروووك صرت ادمن استمتع في اللعبة!'
    };
  }

  activateAdminDevMode() {
    this.unlockEverythingForAdmin();
    if (window.ui) {
      window.ui.showToast('مبروووك صرت ادمن استمتع في اللعبة!', '#ffd700');
      if (typeof window.ui.updateStats === 'function') window.ui.updateStats();
    }
  }

  selectSkin(skinId) {
    this.data.selectedSkin = skinId;
    localStorage.setItem('cyber_vanguard_skin', skinId);
    this.save();
  }

  buyUpgrade(upgId, cost) {
    if (this.spendScrap(cost)) {
      if (!this.data.persistentUpgrades) {
        this.data.persistentUpgrades = { hp: 0, shield: 0, speed: 0, damage: 0, firerate: 0 };
      }
      this.data.persistentUpgrades[upgId] = (this.data.persistentUpgrades[upgId] || 0) + 1;
      this.save();
      return true;
    }
    return false;
  }

  getUpgradeLevel(upgId) {
    if (!this.data.persistentUpgrades) return 0;
    return this.data.persistentUpgrades[upgId] || 0;
  }

  recordGameEnd(score, wave, kills) {
    if (score > this.data.highScore) this.data.highScore = score;
    if (wave > this.data.highestWave) this.data.highestWave = wave;
    this.data.totalKills += kills;
    this.save();
  }

  setGameMode(mode) {
    this.data.gameMode = mode;
    this.save();
  }

  setGameplaySetting(key, value) {
    if (!this.data.gameplaySettings) this.data.gameplaySettings = this.getDefaultData().gameplaySettings;
    this.data.gameplaySettings[key] = value;
    this.save();
  }

  toggleMutator(mutatorKey) {
    if (!this.data.mutators) this.data.mutators = this.getDefaultData().mutators;
    this.data.mutators[mutatorKey] = !this.data.mutators[mutatorKey];
    this.save();
    return this.data.mutators[mutatorKey];
  }

  recordEndlessEnd(score, wave, kills) {
    if (score > (this.data.endlessHighScore || 0)) this.data.endlessHighScore = score;
    if (wave > (this.data.endlessHighWave || 1)) this.data.endlessHighWave = wave;
    this.data.totalKills += kills;
    this.save();
  }

  recordBossRushEnd(timeSeconds, kills) {
    if (!this.data.bossRushBestTime || timeSeconds < this.data.bossRushBestTime) {
      this.data.bossRushBestTime = timeSeconds;
    }
    this.data.totalKills += kills;
    this.save();
  }

  recordTimeAttackEnd(score, kills) {
    if (score > (this.data.timeAttackHighScore || 0)) this.data.timeAttackHighScore = score;
    if (kills > (this.data.timeAttackKills || 0)) this.data.timeAttackKills = kills;
    this.data.totalKills += kills;
    this.save();
  }

  setMapTheme(themeId) {
    this.data.mapTheme = themeId;
    this.save();
  }

  getMapTheme() {
    return this.data.mapTheme || 'emerald_river_bridges';
  }

  setMapSize(sizeId) {
    this.data.mapSize = sizeId;
    this.save();
  }

  getMapSize() {
    return this.data.mapSize || 'giant';
  }

  resetAllData() {
    this.data = this.getDefaultData();
    this.save();
  }

  hasProfileSetup() {
    return !!(this.data && this.data.hasCompletedProfileSetup && String(this.data.playerName || '').trim().length > 0);
  }

  getProfileId() {
    if (!this.data.playerId || !isValidTenCharProfileId(this.data.playerId)) {
      this.data.playerId = generateTenCharProfileId();
      this.save();
    }
    return this.data.playerId;
  }

  getFavoriteCharacter() {
    return (this.data && this.data.favoriteCharacterSkin) ? this.data.favoriteCharacterSkin : (this.data.selectedSkin || 'commando');
  }

  setFavoriteCharacter(skinId) {
    if (!skinId || !ALL_GAME_SKINS.includes(skinId)) return false;
    this.data.favoriteCharacterSkin = skinId;
    this.save();
    this.syncProfileToServer();
    return true;
  }

  canChangeProfileName() {
    const isAdmin = this.isHostOrAdmin();
    if (!this.hasProfileSetup() || isAdmin) {
      return { allowed: true, remainingMs: 0, remainingDays: 0, isAdminBypass: isAdmin };
    }
    const lastAt = Number(this.data.lastNameChangeAt) || 0;
    if (!lastAt) {
      return { allowed: true, remainingMs: 0, remainingDays: 0, isAdminBypass: false };
    }
    const elapsed = Math.max(0, Date.now() - lastAt);
    if (elapsed >= PROFILE_NAME_COOLDOWN_MS) {
      return { allowed: true, remainingMs: 0, remainingDays: 0, isAdminBypass: false };
    }
    const remainingMs = PROFILE_NAME_COOLDOWN_MS - elapsed;
    const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
    return { allowed: false, remainingMs, remainingDays, isAdminBypass: false };
  }

  setProfileName(rawName) {
    const clean = String(rawName || '').trim();
    if (!clean || clean.length > 10) {
      return { success: false, reason: 'invalid_length' };
    }
    const perm = this.canChangeProfileName();
    if (!perm.allowed) {
      return { success: false, reason: 'cooldown', remainingDays: perm.remainingDays, remainingMs: perm.remainingMs };
    }
    if (!this.data.playerId || !isValidTenCharProfileId(this.data.playerId)) {
      this.data.playerId = generateTenCharProfileId();
    }
    this.data.playerName = clean;
    this.data.hasCompletedProfileSetup = true;
    this.data.lastNameChangeAt = Date.now();
    this.save();
    this.syncProfileToServer();
    if (typeof window !== 'undefined' && window.networkManager) {
      window.networkManager.playerId = this.data.playerId;
      window.networkManager.playerName = clean;
      if (typeof window.networkManager.auth === 'function') window.networkManager.auth();
    }
    return {
      success: true,
      playerName: clean,
      playerId: this.data.playerId
    };
  }

  exportProfileSnapshot() {
    return JSON.parse(JSON.stringify(this.data));
  }

  importTransferredProfile(snapshot) {
    if (!snapshot || typeof snapshot !== 'object' || !snapshot.playerId || !snapshot.playerName) {
      return false;
    }
    const merged = Object.assign(this.getDefaultData(), snapshot);
    merged.hasCompletedProfileSetup = true;
    merged.playerName = String(merged.playerName).trim().slice(0, 10);
    this.data = merged;
    try {
      if (typeof localStorage !== 'undefined') {
        if (merged.isAdminUnlocked) localStorage.setItem('cyber_admin_vip', '1');
        else localStorage.removeItem('cyber_admin_vip');
        if (merged.selectedSkin) localStorage.setItem('cyber_vanguard_skin', merged.selectedSkin);
      }
    } catch (e) {}
    this.save();
    if (typeof window !== 'undefined' && window.networkManager) {
      window.networkManager.playerId = this.data.playerId;
      window.networkManager.playerName = this.data.playerName;
      if (typeof window.networkManager.auth === 'function') window.networkManager.auth();
    }
    return true;
  }

  saveLocalAccountRegistryEntry(snapshot) {
    try {
      if (typeof localStorage === 'undefined' || !snapshot || !snapshot.playerId) return;
      const raw = localStorage.getItem(ACCOUNT_REGISTRY_STORAGE_KEY);
      const reg = raw ? JSON.parse(raw) : {};
      reg[String(snapshot.playerId).trim().toLowerCase()] = snapshot;
      localStorage.setItem(ACCOUNT_REGISTRY_STORAGE_KEY, JSON.stringify(reg));
    } catch (e) {}
  }

  syncProfileToServer() {
    if (!this.hasProfileSetup()) return;
    const snap = this.exportProfileSnapshot();
    this.saveLocalAccountRegistryEntry(snap);
    try {
      if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol)) {
        fetch('/api/profile/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: snap.playerId,
            playerName: snap.playerName,
            accountData: snap
          })
        }).catch(() => {});
      }
    } catch (e) {}
  }

  async transferAccountByCredentials(inputName, inputId) {
    const cleanName = String(inputName || '').trim();
    const cleanId = String(inputId || '').trim().toLowerCase();
    if (!cleanName || cleanName.length > 10 || !isValidTenCharProfileId(cleanId)) {
      return { success: false, reason: 'invalid_format' };
    }

    // 1. Try authoritative Game Server cross-device registry first
    try {
      if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol)) {
        const resp = await fetch('/api/profile/transfer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerName: cleanName, playerId: cleanId })
        });
        if (resp && resp.ok) {
          const payload = await resp.json();
          if (payload && payload.success && payload.accountData) {
            this.importTransferredProfile(payload.accountData);
            return { success: true, accountData: payload.accountData };
          }
          if (payload && payload.success === false) {
            return { success: false, reason: payload.reason || 'not_found' };
          }
        }
      }
    } catch (e) {}

    // 2. Local fallback registry (offline/local verification)
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(ACCOUNT_REGISTRY_STORAGE_KEY);
        if (raw) {
          const reg = JSON.parse(raw);
          const candidate = reg[cleanId];
          if (candidate && String(candidate.playerName || '').trim().toLowerCase() === cleanName.toLowerCase()) {
            this.importTransferredProfile(candidate);
            return { success: true, accountData: candidate };
          }
        }
      }
    } catch (e) {}

    return { success: false, reason: 'mismatch' };
  }
}

const saveManager = new SaveManager();

if (typeof window !== 'undefined') {
  window.saveManager = saveManager;
  window.ALL_GAME_SKINS = ALL_GAME_SKINS;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SaveManager,
    saveManager,
    ALL_GAME_SKINS,
    DEFAULT_FREE_SKINS,
    generateTenCharProfileId,
    isValidTenCharProfileId,
    PROFILE_NAME_COOLDOWN_MS
  };
}

