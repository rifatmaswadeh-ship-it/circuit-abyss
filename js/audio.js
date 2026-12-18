/**
 * Cyber Vanguard - Action Audio Synthesizer (Web Audio API)
 * Procedural SFX for weapons, explosions, robot impacts, and boss alarms
 */

/**
 * Cyber Vanguard - Advanced Action Audio Synthesizer (Web Audio API)
 * Procedural SFX for all 13 Weapons, Bullet Shots, Impacts, Robot Destructions, Boss Cataclysms & Ego Awakening
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.lastSoundTime = {};
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      this.generateNoiseBuffer();
    } catch (e) {
      console.warn("Audio Context init error", e);
    }
  }

  generateNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds of white noise
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.4, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // Throttle helper to avoid sound clipping
  canPlay(key, cooldownMs = 40) {
    const now = performance.now();
    if (this.lastSoundTime[key] && (now - this.lastSoundTime[key] < cooldownMs)) {
      return false;
    }
    this.lastSoundTime[key] = now;
    return true;
  }

  // =========================================================================
  // 1. WEAPON & BULLET FIRING SOUNDS (أصوات الأسلحة والطلقات)
  // =========================================================================

  // 1. Plasma Blaster: Crisp energetic discharge
  playBlaster() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(950, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.08);

      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }

  // 2. Scatter Shotgun: Heavy multi-barrel boom & transient punch
  playShotgun() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Low punch oscillator
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.18);
      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.18);

      // Noise blast
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, t);
        filter.frequency.exponentialRampToValueAtTime(100, t + 0.14);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.35, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(t);
        noise.stop(t + 0.14);
      }
    } catch (e) {}
  }

  // 3. Laser Railgun: Piercing supersonic beam crack
  playRailgun() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2200, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.24);

      gain.gain.setValueAtTime(0.38, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.24);
    } catch (e) {}
  }

  // The Sovereign King Sniper: Thundering royal hypersonic rail blast with golden resonance
  playKingSniper() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      
      // 1. Deep Sub-Bass Shockwave Impact
      const bass = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(160, t);
      bass.frequency.exponentialRampToValueAtTime(32, t + 0.55);
      bassGain.gain.setValueAtTime(0.65, t);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      bass.connect(bassGain);
      bassGain.connect(this.masterGain);
      bass.start(t);
      bass.stop(t + 0.55);

      // 2. High Supersonic Rail Crack
      const crack = this.ctx.createOscillator();
      const crackGain = this.ctx.createGain();
      crack.type = 'sawtooth';
      crack.frequency.setValueAtTime(3400, t);
      crack.frequency.exponentialRampToValueAtTime(350, t + 0.28);
      crackGain.gain.setValueAtTime(0.55, t);
      crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      crack.connect(crackGain);
      crackGain.connect(this.masterGain);
      crack.start(t);
      crack.stop(t + 0.28);

      // 3. Royal Golden Shimmer Resonance
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(1760, t + 0.05);
      chime.frequency.exponentialRampToValueAtTime(880, t + 0.6);
      chimeGain.gain.setValueAtTime(0.28, t + 0.05);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      chime.connect(chimeGain);
      chimeGain.connect(this.masterGain);
      chime.start(t + 0.05);
      chime.stop(t + 0.6);
    } catch (e) {}
  }

  // 4. Rocket Launch: Ignition whoosh and whistling acceleration
  playRocketLaunch() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.linearRampToValueAtTime(750, t + 0.14);

      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.14);
    } catch (e) {}
  }

  // 5. Plasma Flamethrower: Roaring burning plasma torch
  playFlamethrower() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('flame', 45)) return;
    try {
      const t = this.ctx.currentTime;
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(320 + Math.random() * 150, t);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start(t);
        noise.stop(t + 0.07);
      }
    } catch (e) {}
  }

  // 6. Heavy Gatling Minigun: Rapid kinetic bullet snap
  playMinigun() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(650, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.045);

      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.045);
    } catch (e) {}
  }

  // 7. Plasma Boomerang Glaive Disc: High-speed spinning blade buzz
  playDiscLaunch() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, t);
      osc.frequency.linearRampToValueAtTime(1400, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(450, t + 0.16);

      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }

  // 8. Tesla Arc Cannon: High-voltage crackling electrostatic lightning
  playTeslaArc() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = t + i * 0.02;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200 + Math.random() * 800, start);
        osc.frequency.exponentialRampToValueAtTime(120, start + 0.04);

        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.04);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.04);
      }
    } catch (e) {}
  }

  // 9. Smart Homing Missiles: Target lock-on chirp + swift whoosh
  playHomingLaunch() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.setValueAtTime(1320, t + 0.03);
      osc.frequency.linearRampToValueAtTime(400, t + 0.12);

      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.12);
    } catch (e) {}
  }

  // 10. Cryo Freeze Ray: Sub-zero frost hiss with high-pitch crystalline chime
  playCryoRay() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('cryo', 50)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1800 + Math.random() * 400, t);
      osc.frequency.exponentialRampToValueAtTime(900, t + 0.06);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.06);
    } catch (e) {}
  }

  // 11. Quantum Singularity Vortex: Deep gravitational pulse
  playVortexLaunch() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(60, t + 0.25);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.25);
    } catch (e) {}
  }

  // 12. Mini Tactical Nuke Cannon: Heavy nuclear launch blast & sub-bass drop
  playNukeLaunch() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(350, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.4);

      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.4);
    } catch (e) {}
  }

  // 13. Ego Black Hole Volley: Anime electric energy orb & thunder crack
  playEgoCannon() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400, t);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.22);

      gain.gain.setValueAtTime(0.42, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.22);
    } catch (e) {}
  }



  // =========================================================================
  // 2. BULLET IMPACTS & DEFLECTIONS (صوت اصطدام الطلقات والدروع)
  // =========================================================================

  playBulletImpact() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('impact', 35)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800 + Math.random() * 300, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.035);

      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.035);
    } catch (e) {}
  }

  playShieldDeflect() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('deflect', 50)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, t);
      osc.frequency.exponentialRampToValueAtTime(2400, t + 0.05);

      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }

  // =========================================================================
  // 3. ROBOT DESTRUCTION & ENEMY SFX (صوت تدمير الروبوتات والوحوش)
  // =========================================================================

  playRobotHit() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('hit', 30)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(550 + Math.random() * 200, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.04);

      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  }

  // Complete robotic destruction sound
  playRobotDestroyed(type = 'assault') {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;

      // 1. Mechanical Crunch & Low Boom
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'titan' ? 140 : 280, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + (type === 'titan' ? 0.35 : 0.18));

      gain.gain.setValueAtTime(type === 'titan' ? 0.45 : 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (type === 'titan' ? 0.35 : 0.18));

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + (type === 'titan' ? 0.35 : 0.18));

      // 2. Metal spark shatter
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, t);
        filter.frequency.exponentialRampToValueAtTime(200, t + 0.15);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.25, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(t);
        noise.stop(t + 0.15);
      }
    } catch (e) {}
  }

  // Kamikaze sprint warning beeps
  playKamikazeBeep() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('kami', 90)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1800, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  }

  // Sniper laser lock-on charge whine
  playSniperCharge() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('sniper', 800)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.exponentialRampToValueAtTime(2600, t + 0.85);

      gain.gain.setValueAtTime(0.05, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.9);
    } catch (e) {}
  }

  // =========================================================================
  // 4. CATACLYSMIC BOSS DESTRUCTION & ALARMS (صوت تدمير الزعيم الضخم)
  // =========================================================================

  // Epic boss defeat sequence with multi-stage explosion & victory fanfare
  playBossDestroyed() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;

      // 1. Massive Subwoofer Bass Drop (Sub-bass ramp 45Hz -> 18Hz)
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(65, t);
      subOsc.frequency.exponentialRampToValueAtTime(18, t + 0.9);

      subGain.gain.setValueAtTime(0.65, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

      subOsc.connect(subGain);
      subGain.connect(this.masterGain);
      subOsc.start(t);
      subOsc.stop(t + 0.9);

      // 2. Multi-stage detonation bursts (0ms, 120ms, 260ms, 450ms)
      [0, 0.12, 0.26, 0.45].forEach((offset, idx) => {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        const start = t + offset;

        bOsc.type = 'sawtooth';
        bOsc.frequency.setValueAtTime(320 - idx * 40, start);
        bOsc.frequency.exponentialRampToValueAtTime(35, start + 0.35);

        bGain.gain.setValueAtTime(0.45, start);
        bGain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

        bOsc.connect(bGain);
        bGain.connect(this.masterGain);
        bOsc.start(start);
        bOsc.stop(start + 0.35);
      });

      // 3. Victory Brass Chord Fanfare (E4, G#4, B4, E5)
      const victoryNotes = [329.63, 415.30, 493.88, 659.25];
      victoryNotes.forEach((freq, i) => {
        const vOsc = this.ctx.createOscillator();
        const vGain = this.ctx.createGain();
        const vStart = t + 0.4 + (i * 0.06);

        vOsc.type = 'triangle';
        vOsc.frequency.setValueAtTime(freq, vStart);

        vGain.gain.setValueAtTime(0.3, vStart);
        vGain.gain.exponentialRampToValueAtTime(0.001, vStart + 0.6);

        vOsc.connect(vGain);
        vGain.connect(this.masterGain);
        vOsc.start(vStart);
        vOsc.stop(vStart + 0.6);
      });
    } catch (e) {}
  }

  // Boss enrage scream
  playBossEnrage() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(480, t + 0.3);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.6);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.6);
    } catch (e) {}
  }

  playBossAttack() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.28);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.28);
    } catch (e) {}
  }

  // =========================================================================
  // 5. PLAYER FEEDBACK, DASH, EGO & GENERAL SFX
  // =========================================================================

  playPlayerHit() {
    this.ensureContext();
    if (this.isMuted || !this.ctx || !this.canPlay('pHit', 60)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.1);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }

  playShieldBreak() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(2200, t);
      osc.frequency.exponentialRampToValueAtTime(400, t + 0.16);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }

  playEgoAwaken() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Rising harmonic explosion
      const chords = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      chords.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = t + idx * 0.03;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.5, start);
        osc.frequency.exponentialRampToValueAtTime(freq, start + 0.35);

        gain.gain.setValueAtTime(0.22, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.45);
      });
    } catch (e) {}
  }

  playGeneralExplosion(scale = 1.0) {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(25, t + 0.35 * scale);

      gain.gain.setValueAtTime(0.45 * Math.min(scale, 1.5), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35 * scale);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.35 * scale);
    } catch (e) {}
  }

  playExplosion(scale = 1.0) {
    this.playGeneralExplosion(scale);
  }

  playDash() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(950, t + 0.1);

      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }

  playPickup() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = t + idx * 0.035;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.08);
      });
    } catch (e) {}
  }

  playUpgrade() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.16);

      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }

  playAdminCelebration() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]; // C5 E5 G5 C6 E6 G6
      notes.forEach((freq, idx) => {
        const delay = idx * 0.08;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx >= 3 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, t + delay);
        gain.gain.setValueAtTime(0.001, t + delay);
        gain.gain.linearRampToValueAtTime(idx === notes.length - 1 ? 0.30 : 0.22, t + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + delay + (idx === notes.length - 1 ? 0.65 : 0.28));
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t + delay);
        osc.stop(t + delay + 0.7);
      });
    } catch (e) {}
  }

  playBossAlarm() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [0, 0.22, 0.44].forEach(delay => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, t + delay);
        osc.frequency.linearRampToValueAtTime(520, t + delay + 0.16);

        gain.gain.setValueAtTime(0.35, t + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.18);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(t + delay);
        osc.stop(t + delay + 0.18);
      });
    } catch (e) {}
  }

  playClick() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, t);
      osc.frequency.exponentialRampToValueAtTime(450, t + 0.03);

      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.03);
    } catch (e) {}
  }

  playGameOver() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.7);

      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.7);
    } catch (e) {}
  }

  // Sci-Fi Obelisk Tower Spawner Warp SFX (5-Second Production Surge)
  playTowerSpawn() {
    if (!this.canPlay('towerSpawn', 140)) return;
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.23);
    } catch (e) {}
  }

  // Futuristic Scope / ADS Optical Zoom In SFX
  playScopeZoomIn(zoom = 1) {
    if (!this.canPlay('scopeZoom', 80)) return;
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Mechanical Lens Servo Whirr (Servo Pitch Sweep)
      const servoOsc = this.ctx.createOscillator();
      const servoGain = this.ctx.createGain();
      servoOsc.type = 'sine';
      servoOsc.frequency.setValueAtTime(450, now);
      servoOsc.frequency.exponentialRampToValueAtTime(820 + Math.min(1000, zoom * 80), now + 0.12);

      servoGain.gain.setValueAtTime(0.18, now);
      servoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      servoOsc.connect(servoGain);
      servoGain.connect(this.masterGain);
      servoOsc.start(now);
      servoOsc.stop(now + 0.15);

      // 2. High-Tech Lens Aperture Click
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(1400, now);
      clickOsc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

      clickGain.gain.setValueAtTime(0.22, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      clickOsc.connect(clickGain);
      clickGain.connect(this.masterGain);
      clickOsc.start(now);
      clickOsc.stop(now + 0.05);

      // 3. High-Tier Quantum Bass Hum (for 8x, 10x, 12x, 15x)
      if (zoom >= 8) {
        const humOsc = this.ctx.createOscillator();
        const humGain = this.ctx.createGain();
        humOsc.type = (zoom >= 15) ? 'triangle' : 'sine';
        humOsc.frequency.setValueAtTime(120, now);
        humOsc.frequency.exponentialRampToValueAtTime(65, now + 0.28);

        humGain.gain.setValueAtTime(0.25, now);
        humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        humOsc.connect(humGain);
        humGain.connect(this.masterGain);
        humOsc.start(now);
        humOsc.stop(now + 0.31);
      }

      // 4. Bullet-Time Focus Sub-Bass Dilation Whoosh (for 10x and above)
      if (zoom >= 10) {
        const timeWhoosh = this.ctx.createOscillator();
        const timeGain = this.ctx.createGain();
        timeWhoosh.type = 'sine';
        timeWhoosh.frequency.setValueAtTime(100, now);
        timeWhoosh.frequency.exponentialRampToValueAtTime(32, now + 0.38);

        timeGain.gain.setValueAtTime(0.28, now);
        timeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);

        timeWhoosh.connect(timeGain);
        timeGain.connect(this.masterGain);
        timeWhoosh.start(now);
        timeWhoosh.stop(now + 0.42);
      }

      // 5. 15x & 20x Cosmic Singularity Resonance Chimes
      if (zoom >= 15 && zoom < 25) {
        [587.33, 880, 1174.66].forEach((f, idx) => {
          const cOsc = this.ctx.createOscillator();
          const cGain = this.ctx.createGain();
          cOsc.type = 'sine';
          cOsc.frequency.setValueAtTime(f, now + idx * 0.03);

          cGain.gain.setValueAtTime(0.15, now + idx * 0.03);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.35);

          cOsc.connect(cGain);
          cGain.connect(this.masterGain);
          cOsc.start(now + idx * 0.03);
          cOsc.stop(now + idx * 0.03 + 0.36);
        });
      }

      // 6. 25x Celestial Omniscience Sacred Harmonics (Pinnacle of creation)
      if (zoom >= 25) {
        [528, 792, 1056, 1584].forEach((f, idx) => {
          const cOsc = this.ctx.createOscillator();
          const cGain = this.ctx.createGain();
          cOsc.type = 'sine';
          cOsc.frequency.setValueAtTime(f, now + idx * 0.04);

          cGain.gain.setValueAtTime(0.20, now + idx * 0.04);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.45);

          cOsc.connect(cGain);
          cGain.connect(this.masterGain);
          cOsc.start(now + idx * 0.04);
          cOsc.stop(now + idx * 0.04 + 0.48);
        });
      }
    } catch (e) {}
  }

  // Futuristic Scope / ADS Optical Zoom Out SFX
  playScopeZoomOut() {
    if (!this.canPlay('scopeZoomOut', 80)) return;
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.09);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch (e) {}
  }
}

// ==========================================
// PROCEDURAL MUSIC SYNTHESIZER ENGINE
// Tracks: Ransom, Cyber Overdrive, Mahraganat, Neon Tokyo Drift
// ==========================================

const MUSIC_NOTES = {
  'C2': 65.41, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
  'C6': 1046.50
};

const MUSIC_TRACKS = [
  {
    id: 'ransom',
    title: 'Lil Tecca - Ransom (Official Track)',
    genre: 'Original Vocal / Cyber Trap',
    bpm: 140,
    steps: 64,
    icon: 'fa-fire',
    color: '#ff0055',
    descAr: 'الأغنية الأصلية الحقيقية بصوت المغني ليل تيكا والكلمات كاملة ("I got black, I got white...") 🎙️.',
    descEn: 'Official original studio track featuring real vocals and lyrics by Lil Tecca.',
    audioUrl: 'audio/ransom.mp3',
    fallbackUrl: 'https://ia801901.us.archive.org/29/items/lil-tecca-ransom/Lil%20Tecca%20-%20Ransom.mp3',
    lyrics: [
      "I got black, I got white, what you want? 🎙️",
      "Hop outside a Ghost and hop up in a Phantom",
      "I know I'm 'bout to blow, I ain't dumb",
      "They try to take my flow, I take they ass for ransom",
      "I know that I'm gone, they see me 'cause I'm on",
      "I see you in the field, I see you where I roam",
      "I'm with all the guys, yeah, we gettin' guap",
      "Big money talk, yeah, we never flop!"
    ],
    // 64-step synth fallback
    melody: {
      0: 'A4', 3: 'G#4', 5: 'F#4', 8: 'C#4', 12: 'A4', 15: 'G#4', 17: 'F#4', 20: 'E4',
      24: 'F#4', 26: 'A4', 28: 'G#4', 30: 'F#4',
      32: 'C#5', 34: 'A4', 36: 'G#4', 38: 'F#4', 40: 'C#4', 44: 'A4',
      47: 'G#4', 49: 'F#4', 52: 'E4', 56: 'F#4', 58: 'A4', 60: 'C#5', 62: 'B4'
    },
    plucks: {
      2: 'A5', 10: 'F#5', 18: 'E5', 26: 'A5', 34: 'C#6', 42: 'A5', 50: 'F#5', 58: 'E5'
    },
    bass: {
      0: 'F#1', 8: 'F#1', 16: 'D2', 24: 'D2',
      32: 'A1', 40: 'A1', 48: 'E2', 56: 'C#2'
    },
    chords: {
      0: ['F#3', 'A3', 'C#4'], 16: ['D3', 'F#3', 'A3'],
      32: ['A3', 'C#4', 'E4'], 48: ['E3', 'G#3', 'B3']
    },
    drums: {
      kick: [0, 6, 10, 16, 22, 28, 32, 38, 42, 48, 54, 60],
      snare: [8, 24, 40, 56],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 31,
              32, 34, 36, 38, 40, 42, 44, 46, 47, 48, 50, 52, 54, 56, 58, 60, 62, 63]
    }
  },
  {
    id: 'enti_ghadarty',
    title: 'مهرجان انتي غدرتي حبيب القلب | حمو بيكا ومودي امين',
    genre: 'Mahraganat / فيجو الدخلاوي الأصلي',
    bpm: 132,
    steps: 64,
    icon: 'fa-heart-crack',
    color: '#ff0077',
    descAr: 'المهرجان الأصلي الذي يبدأ بـ: "انتي غدرتي ورحتي غدرتي حبيب القلب" بصوت حمو بيكا ومودي امين ونور التوت 🎙️💔.',
    descEn: 'Original viral track starting with "Enti Ghadarty Habib El Qalb" by Hamo Bika & Moody Amin.',
    audioUrl: 'audio/enti_ghadarty.webm',
    fallbackUrl: 'audio/enti_ghadarty.m4a',
    lyrics: [
      "انتي غدرتي ورحتي غدرتي حبيب القلب 🎙️💔",
      "شيلتك جوه عيوني وكنتي اغلى من الذهب",
      "ياما ضحيت علشانك وانتي بعتيني بأرخص ثمن",
      "انا حبيتك وجرحتيني.. وفي حبك ياما قسيتيني",
      "كنت زمان بحبك انتي.. ودلوقتي خلاص نسيتك",
      "صحبة بتدور على الفلوس.. والكل في المصالح يدوس",
      "يا دنيا لفي ودوري بينا.. على اللي باعونا وخانو عهدنا",
      "توزيع فيجو الدخلاوي.. حمو بيكا في الميدان ولع نار!"
    ],
    melody: {
      0: 'E4', 4: 'G4', 8: 'A4', 12: 'B4', 16: 'C5', 20: 'B4', 24: 'A4', 28: 'G4',
      32: 'E4', 36: 'G4', 40: 'A4', 44: 'B4', 48: 'C5', 52: 'D5', 56: 'B4', 60: 'E4'
    },
    bass: {
      0: 'E2', 8: 'E2', 16: 'A2', 24: 'A2', 32: 'C2', 40: 'C2', 48: 'D2', 56: 'B2'
    },
    chords: {
      0: ['E3', 'G3', 'B3'], 16: ['A3', 'C4', 'E4'], 32: ['C3', 'E3', 'G3'], 48: ['D3', 'F#3', 'A3']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'alem_fased_1',
    title: 'مهرجان عالم فاسد 1 | حمو بيكا ومودي امين وقدورة',
    genre: 'Mahraganat / الجزء الأول الأصلي 2018',
    bpm: 135,
    steps: 64,
    icon: 'fa-fire-flame-curved',
    color: '#ff3366',
    descAr: 'المهرجان الأسطوري الأول: "عالم فاسد كلو كاذب.. دنيا ماشية بالعكس" بصوت حمو بيكا ومودي امين وقدورة 🎙️🔥.',
    descEn: 'Original legendary Alem Fased 1 Mahragan with real studio vocals.',
    audioUrl: 'audio/alem_fased_1.mp3',
    fallbackUrl: 'audio/alem_fased.mp3',
    lyrics: [
      "مهرجان عالم فاسد 1.. حمو بيكا ومودي امين وقدورة 🎙️🔥",
      "عالم فاسد.. كلو كاذب.. دنيا ماشية بالعكس",
      "أصحاب مصالح.. في الشدة يهربوا ويهونوا",
      "ياللي بايعين بالرخيص.. بكرة ترجعوا ندمانين",
      "فيجو الدخلاوي المبدع.. وحمو بيكا صاحب الساحة!"
    ],
    melody: {
      0: 'A4', 4: 'C5', 8: 'D5', 12: 'E5', 16: 'D5', 20: 'C5', 24: 'A4', 28: 'G4',
      32: 'A4', 36: 'C5', 40: 'D5', 44: 'E5', 48: 'G5', 52: 'E5', 56: 'D5', 60: 'A4'
    },
    bass: {
      0: 'A2', 8: 'A2', 16: 'D2', 24: 'D2', 32: 'F2', 40: 'F2', 48: 'G2', 56: 'E2'
    },
    chords: {
      0: ['A3', 'C4', 'E4'], 16: ['D3', 'F3', 'A3'], 32: ['F3', 'A3', 'C4'], 48: ['G3', 'B3', 'D4']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'alem_fased_2',
    title: 'مهرجان عالم فاسد 2 | حمو بيكا ومودي امين وعلي قدورة',
    genre: 'Mahraganat / الجزء الثاني الحصري 2018',
    bpm: 138,
    steps: 64,
    icon: 'fa-skull-crossbones',
    color: '#ef4444',
    descAr: 'المهرجان الحقيقي الأصلي (الجزء الثاني): "الرمل دي أخطر نوة.. ملايين يابا مش شغلة حوة" بصوت حمو بيكا وقدورة ومودي امين 🎙️🔥.',
    descEn: 'Official Alem Fased 2 Mahragan by Hamo Bika, Ali Kaddoura & Moody Amin with real studio audio.',
    audioUrl: 'audio/alem_fased_2.webm',
    fallbackUrl: 'audio/alem_fased_2.mp3',
    lyrics: [
      "الرمل دي أخطر نوة.. ملايين يابا مش شغلة حوة 🎙️🔥",
      "اللي تسيطر بره وجوه.. حمو بيكا وقدورة ومودي امين!",
      "مهرجان عالم فاسد 2 (الجزء الثاني).. توزيع فيجو الدخلاوي 2018",
      "حرب دايرة في الميدان.. والجدع ملهوش مكان",
      "صحاب مصالح واشتغالات.. عيشنا وشوفنا حكايات",
      "توزيع فيجو الدخلاوي الحصري.. بيكا وقدورة ومودي امين ولعوا الساحة!"
    ],
    melody: {
      0: 'E4', 4: 'G4', 8: 'B4', 12: 'D5', 16: 'C5', 20: 'A4', 24: 'G4', 28: 'E4',
      32: 'E4', 36: 'G4', 40: 'B4', 44: 'D5', 48: 'E5', 52: 'D5', 56: 'B4', 60: 'E4'
    },
    bass: {
      0: 'E2', 8: 'E2', 16: 'C2', 24: 'C2', 32: 'D2', 40: 'D2', 48: 'B2', 56: 'E2'
    },
    chords: {
      0: ['E3', 'G3', 'B3'], 16: ['C3', 'E3', 'G3'], 32: ['D3', 'F#3', 'A3'], 48: ['B3', 'D#4', 'F#4']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'ana_habetek',
    title: 'مهرجان انا حبيتك وجرحتيني | حمو بيكا ونور التوت',
    genre: 'Mahraganat / دراما وشعبي',
    bpm: 130,
    steps: 64,
    icon: 'fa-heart',
    color: '#ec4899',
    descAr: 'المهرجان الحقيقي بصوت حمو بيكا ونور التوت: "انا حبيتك وجرحتيني وفي حبك ياما قسيتيني" 🎙️.',
    descEn: 'Original viral hit "Ana Habetek We Garhteny" by Hamo Bika & Nour El Tout with full vocals.',
    audioUrl: 'audio/ana_habetek.mp3',
    lyrics: [
      "انا حبيتك وجرحتيني.. وفي حبك ياما قسيتيني 🎙️💔",
      "شيلتك جوه في قلبي.. وانتي بايعة وما صونتي",
      "صدمة عمري كانت فيكي.. وبأرخص ثمن بعتيني",
      "الجدعنة ملهاش مكان.. والصحبة خلاص في خبر كان",
      "توزيع فيجو الدخلاوي.. حمو بيكا ونور التوت ولعوها!"
    ],
    melody: {
      0: 'E4', 4: 'G4', 8: 'A4', 12: 'B4', 16: 'C5', 20: 'B4', 24: 'A4', 28: 'G4',
      32: 'E4', 36: 'G4', 40: 'A4', 44: 'B4', 48: 'C5', 52: 'D5', 56: 'B4', 60: 'E4'
    },
    bass: {
      0: 'E2', 8: 'E2', 16: 'A2', 24: 'A2', 32: 'C2', 40: 'C2', 48: 'D2', 56: 'B2'
    },
    chords: {
      0: ['E3', 'G3', 'B3'], 16: ['A3', 'C4', 'E4'], 32: ['C3', 'E3', 'G3'], 48: ['D3', 'F#3', 'A3']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'hamo_bika',
    title: 'مهرجان حمو بيكا في الميدان ولع نار | حصريات الدخلاوية',
    genre: 'Mahraganat / حماسي قتالي',
    bpm: 136,
    steps: 64,
    icon: 'fa-fire-burner',
    color: '#f97316',
    descAr: 'مهرجان حماسي سريع يشعل أجواء القتال ضد الروبوتات والزعماء 🎙️🔥.',
    descEn: 'High octane Arabic battle track by Hamo Bika with aggressive beats.',
    audioUrl: 'audio/hamo_bika.mp3',
    lyrics: [
      "حمو بيكا في الميدان.. ولع الدنيا نار وشرار! 🎙️🔥",
      "روبوتات ايه وزعماء مين.. احنا بنضرب في المليان",
      "فيجو الدخلاوي بيوزع.. والوحوش مننا بتجري وتتخلع!",
      "اضرب بلازما ودمر تيتان.. ساحة الحرب دي ملهاش أمان!"
    ],
    melody: {
      0: 'A4', 4: 'C5', 8: 'D5', 12: 'E5', 16: 'D5', 20: 'C5', 24: 'A4', 28: 'G4',
      32: 'A4', 36: 'C5', 40: 'D5', 44: 'E5', 48: 'G5', 52: 'E5', 56: 'D5', 60: 'A4'
    },
    bass: {
      0: 'A2', 8: 'A2', 16: 'D2', 24: 'D2', 32: 'F2', 40: 'F2', 48: 'G2', 56: 'E2'
    },
    chords: {
      0: ['A3', 'C4', 'E4'], 16: ['D3', 'F3', 'A3'], 32: ['F3', 'A3', 'C4'], 48: ['G3', 'B3', 'D4']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'cyber_overdrive',
    title: 'Cyber Overdrive (Battle Synth)',
    genre: 'High Energy Cyberpunk',
    bpm: 130,
    steps: 64,
    icon: 'fa-bolt',
    color: '#ffe600',
    descAr: 'موسيقى سينثويف ملحمية سريعة تلهب الحماس في قتال الروبوتات.',
    descEn: 'Adrenaline-pumping synthwave with driving 16th bass arpeggios.',
    melody: {
      0: 'E4', 2: 'G4', 4: 'B4', 6: 'E5', 8: 'D5', 10: 'B4', 12: 'G4', 14: 'A4',
      16: 'B4', 18: 'D5', 20: 'E5', 22: 'G5', 24: 'F#5', 26: 'D5', 28: 'B4', 30: 'D5',
      32: 'E5', 34: 'G5', 36: 'B5', 38: 'A5', 40: 'G5', 42: 'E5', 44: 'D5', 46: 'E5',
      48: 'G5', 50: 'F#5', 52: 'D5', 54: 'B4', 56: 'D5', 58: 'E5', 60: 'G5', 62: 'B5'
    },
    bass: {
      0: 'E2', 4: 'E2', 8: 'E2', 12: 'E2',
      16: 'C2', 20: 'C2', 24: 'C2', 28: 'C2',
      32: 'G2', 36: 'G2', 40: 'G2', 44: 'G2',
      48: 'D2', 52: 'D2', 56: 'D2', 60: 'D2'
    },
    chords: {
      0: ['E3', 'G3', 'B3'], 16: ['C3', 'E3', 'G3'],
      32: ['G3', 'B3', 'D4'], 48: ['D3', 'F#3', 'A3']
    },
    drums: {
      kick: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
      snare: [4, 12, 20, 28, 36, 44, 52, 60],
      hihat: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
              32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
    }
  },
  {
    id: 'neon_drift',
    title: 'Neon Tokyo Drift (Chill Synth)',
    genre: 'Retro Futuristic Groove',
    bpm: 112,
    steps: 64,
    icon: 'fa-city',
    color: '#a855f7',
    descAr: 'أنغام كلاسيكية هادئة وممتعة بأجواء السايبر الليلية.',
    descEn: 'Lush atmospheric cyber chords and smooth retro melodies.',
    melody: {
      0: 'D4', 3: 'F4', 6: 'A4', 8: 'C5', 11: 'A4', 14: 'F4', 16: 'G4', 19: 'A#4',
      22: 'D5', 24: 'A#4', 27: 'G4', 30: 'F4',
      32: 'D4', 35: 'F4', 38: 'A4', 40: 'D5', 43: 'C5', 46: 'A4', 48: 'G4', 51: 'F4',
      54: 'G4', 56: 'A4', 59: 'F4', 62: 'D4'
    },
    bass: {
      0: 'D2', 8: 'D2', 16: 'F2', 24: 'F2',
      32: 'G2', 40: 'G2', 48: 'A#2', 56: 'A#2'
    },
    chords: {
      0: ['D3', 'F3', 'A3'], 16: ['F3', 'A3', 'C4'],
      32: ['G3', 'A#3', 'D4'], 48: ['A#3', 'D4', 'F4']
    },
    drums: {
      kick: [0, 8, 16, 24, 32, 40, 48, 56],
      snare: [8, 24, 40, 56],
      hihat: [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62]
    }
  }
];

class MusicEngine {
  constructor() {
    this.soundEngine = null;
    this.currentTrack = MUSIC_TRACKS[0];
    this.isPlaying = false;
    this.volume = 0.40;
    this.step = 0;
    this.timer = null;
    this.visualizerInterval = null;
    this.musicGain = null;
    this.audioElement = null;
    this.isRealAudio = false;
  }

  init(soundEngine) {
    this.soundEngine = soundEngine;
  }

  ensureNodes() {
    if (!this.soundEngine) return;
    this.soundEngine.ensureContext();
    const ctx = this.soundEngine.ctx;
    if (!ctx) return;

    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.volume, ctx.currentTime);
      this.musicGain.connect(this.soundEngine.masterGain || ctx.destination);
    }
  }

  setVolume(volPercent) {
    this.volume = Math.max(0, Math.min(1, volPercent / 100));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
    if (this.musicGain && this.soundEngine && this.soundEngine.ctx) {
      this.musicGain.gain.setValueAtTime(this.volume, this.soundEngine.ctx.currentTime);
    }
  }

  playTrack(trackId) {
    const found = MUSIC_TRACKS.find(t => t.id === trackId);
    if (found) {
      this.currentTrack = found;
    }
    this.stop();
    this.isPlaying = true;
    this.step = 0;

    if (this.currentTrack && this.currentTrack.audioUrl) {
      this.playAudioUrl(this.currentTrack.audioUrl);
    } else {
      this.isRealAudio = false;
      this.ensureNodes();
      this.startSequencer();
    }

    if (window.ui) {
      window.ui.updateMusicUI();
    }
  }

  playAudioUrl(url) {
    this.isRealAudio = true;
    try {
      if (this.audioElement) {
        this.audioElement.pause();
        this.audioElement.src = '';
        this.audioElement = null;
      }
      this.audioElement = new Audio();
      this.audioElement.src = url;
      this.audioElement.loop = true;
      this.audioElement.volume = this.volume;

      // Only set crossOrigin for remote http URLs
      if (url.startsWith('http')) {
        this.audioElement.crossOrigin = 'anonymous';
      }

      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          this.isPlaying = true;
          this.startVisualizerTimer();
          if (window.ui) window.ui.updateMusicUI();
        }).catch(err => {
          console.warn('Audio play error, attempting fallback:', err);
          if (this.currentTrack && this.currentTrack.fallbackUrl && url !== this.currentTrack.fallbackUrl) {
            this.playAudioUrl(this.currentTrack.fallbackUrl);
          } else {
            this.isRealAudio = false;
            this.ensureNodes();
            this.startSequencer();
          }
        });
      }
    } catch (e) {
      this.isRealAudio = false;
      this.ensureNodes();
      this.startSequencer();
    }
  }

  playCustomAudioFile(file) {
    if (!file) return;
    const fileUrl = URL.createObjectURL(file);
    const songName = file.name.replace(/\.[^/.]+$/, "");
    const customTrack = {
      id: 'custom_' + Date.now(),
      title: songName,
      genre: 'Custom Audio MP3 / Real Song',
      bpm: 128,
      steps: 64,
      icon: 'fa-file-audio',
      color: '#ffe600',
      descAr: 'أغنية حقيقية كاملة تم استيرادها مباشرة من جهازك.',
      descEn: 'Full fidelity audio track loaded directly from device.',
      audioUrl: fileUrl
    };

    MUSIC_TRACKS.unshift(customTrack);
    this.currentTrack = customTrack;
    this.stop();
    this.isPlaying = true;
    this.playAudioUrl(fileUrl);

    if (window.ui) {
      window.ui.renderMusicTracks();
      window.ui.updateMusicUI();
    }
  }

  startVisualizerTimer() {
    if (this.visualizerInterval) clearInterval(this.visualizerInterval);
    this.visualizerInterval = setInterval(() => {
      if (!this.isPlaying) return;
      this.step = (this.step + 1) % 64;
      if (window.ui && typeof window.ui.animateVisualizerStep === 'function') {
        window.ui.animateVisualizerStep(this.step);
      }
    }, 110);
  }

  startSequencer() {
    if (this.timer) clearInterval(this.timer);
    const maxSteps = this.currentTrack.steps || 64;
    // 16th note interval = (60 / BPM) / 4 * 1000 ms
    const stepDurationMs = ((60 / this.currentTrack.bpm) / 4) * 1000;

    this.timer = setInterval(() => {
      if (!this.isPlaying) return;
      this.tickStep();
      this.step = (this.step + 1) % maxSteps;
    }, stepDurationMs);
  }

  tickStep() {
    if (!this.soundEngine || !this.soundEngine.ctx || this.soundEngine.isMuted || this.volume <= 0.001) return;
    const ctx = this.soundEngine.ctx;
    const t = ctx.currentTime;
    const track = this.currentTrack;

    // 1. Kick Drum
    if (track.drums && track.drums.kick && track.drums.kick.includes(this.step)) {
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.12);
        g.gain.setValueAtTime(0.48, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.12);
      } catch (e) {}
    }

    // 2. Snare / Clap
    if (track.drums && track.drums.snare && track.drums.snare.includes(this.step)) {
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, t);
        osc.frequency.exponentialRampToValueAtTime(55, t + 0.11);
        g.gain.setValueAtTime(0.30, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.11);
      } catch (e) {}
    }

    // 3. Hi-Hat
    if (track.drums && track.drums.hihat && track.drums.hihat.includes(this.step)) {
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(8500, t);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.04);
      } catch (e) {}
    }

    // 4. Synth / 808 Bass
    if (track.bass && track.bass[this.step]) {
      const note = track.bass[this.step];
      const freq = MUSIC_NOTES[note];
      if (freq) {
        try {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();

          if (track.id === 'ransom') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq * 1.25, t);
            osc.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(320, t);
            g.gain.setValueAtTime(0.42, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.40);
          } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, t);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(500, t);
            filter.Q.value = 2.5;
            g.gain.setValueAtTime(0.28, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          }

          osc.connect(filter);
          filter.connect(g);
          g.connect(this.musicGain);

          osc.start(t);
          osc.stop(t + 0.40);
        } catch (e) {}
      }
    }

    // 5. Chords / Pad
    if (track.chords && track.chords[this.step]) {
      const chordNotes = track.chords[this.step];
      chordNotes.forEach(cn => {
        const freq = MUSIC_NOTES[cn];
        if (freq) {
          try {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.12, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.50);
            osc.connect(g);
            g.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + 0.50);
          } catch (e) {}
        }
      });
    }

    // 6. Plucks / Counter Melody
    if (track.plucks && track.plucks[this.step]) {
      const pNote = track.plucks[this.step];
      const freq = MUSIC_NOTES[pNote];
      if (freq) {
        try {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.18, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
          osc.connect(g);
          g.connect(this.musicGain);
          osc.start(t);
          osc.stop(t + 0.18);
        } catch (e) {}
      }
    }

    // 7. Lead Vocal / Flute Melody
    if (track.melody && track.melody[this.step]) {
      const mNote = track.melody[this.step];
      const freq = MUSIC_NOTES[mNote];
      if (freq) {
        try {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();

          if (track.id === 'ransom') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            osc.frequency.linearRampToValueAtTime(freq * 1.008, t + 0.15);
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1600, t);
            filter.Q.value = 1.8;
            g.gain.setValueAtTime(0.28, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          } else {
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, t);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1800, t);
            filter.Q.value = 1.5;
            g.gain.setValueAtTime(0.24, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
          }

          osc.connect(filter);
          filter.connect(g);
          g.connect(this.musicGain);

          osc.start(t);
          osc.stop(t + 0.28);
        } catch (e) {}
      }
    }

    // Trigger UI Visualizer animation bounce
    if (window.ui && typeof window.ui.animateVisualizerStep === 'function') {
      window.ui.animateVisualizerStep(this.step);
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.resume();
    }
    if (window.ui) window.ui.updateMusicUI();
    return this.isPlaying;
  }

  pause() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.visualizerInterval) {
      clearInterval(this.visualizerInterval);
      this.visualizerInterval = null;
    }
  }

  resume() {
    this.isPlaying = true;
    if (this.isRealAudio && this.audioElement && this.audioElement.src) {
      this.audioElement.play().catch(() => {});
      this.startVisualizerTimer();
    } else {
      this.ensureNodes();
      this.startSequencer();
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
    }
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.visualizerInterval) {
      clearInterval(this.visualizerInterval);
      this.visualizerInterval = null;
    }
    this.step = 0;
    if (window.ui) window.ui.updateMusicUI();
  }
}

const audio = new SoundEngine();
const musicEngine = new MusicEngine();
musicEngine.init(audio);

// Global Exports
if (typeof window !== 'undefined') {
  window.SoundEngine = SoundEngine;
  window.MusicEngine = MusicEngine;
  window.audio = audio;
  window.soundEngine = audio;
  window.musicEngine = musicEngine;
}

// Auto-unlock Web Audio API on any user interaction anywhere
['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(evt => {
  window.addEventListener(evt, () => {
    if (audio) audio.ensureContext();
  }, { once: false, passive: true });
});


