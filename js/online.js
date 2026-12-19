/**
 * Cyber Vanguard - Online Multiplayer & Friends Network Engine (WebSockets)
 * Features:
 *  - Unique Player ID generation and persistence (#CYBER-XXXX)
 *  - Real-time Friends List with live online/in-match status
 *  - 1v1 Online Duels (Challenge Friend with Instant Toast Invites or Random Matchmaking)
 *  - Online Multiplayer Free-For-All Party Arena (الطور الجماعي)
 *  - Low-Latency State Replication & Projectile Synchronization
 */

class NetworkManager {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.isReconnecting = false;
    this.playerId = null;
    this.playerName = 'CyberHero';
    this.friends = []; // Array of { id, nickname, skin, status, online }
    this.onlineFriendsCount = 0;
    this.currentRoomId = null;
    this.currentRole = null; // 'p1' | 'p2' | 'ffa'
    this.opponentInfo = null;
    this.remotePlayers = new Map(); // id -> { id, nickname, skin, x, y, vx, vy, angle, hp, maxHp, shield, weaponId, isShooting, lastUpdate }
    this.isMatchmaking = false;
    this.matchmakingTimer = 0;
    this.matchmakingInterval = null;
    this.lastSyncTime = 0;
    this.pendingInvite = null;
    this.pendingRoomAction = null;
    this.activePrivateRoomCode = null;
    this.isOfflineSimulation = false;

    this.initProfile();
    this.connect();
  }

  initProfile() {
    if (typeof saveManager !== 'undefined') {
      this.playerId = (typeof saveManager.getProfileId === 'function')
        ? saveManager.getProfileId()
        : (saveManager.data.playerId || 'c10#ab00xy');
      this.playerName = saveManager.data.playerName || '';
      saveManager.data.playerId = this.playerId;
      saveManager.save();
    } else {
      this.playerId = 'c10#ab00xy';
    }
  }

  connect() {
    try {
      const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = location.host || 'localhost:5173';
      const wsUrl = `${protocol}//${host}`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.isReconnecting = false;
        console.log("🌐 Connected to Cyber Vanguard Multiplayer Server!");
        this.auth();
        if (this.pendingRoomAction) {
          const act = this.pendingRoomAction;
          this.pendingRoomAction = null;
          if (act.type === 'CREATE_PRIVATE_ROOM') {
            this.send('CREATE_PRIVATE_ROOM');
          } else if (act.type === 'JOIN_PRIVATE_ROOM' && act.roomCode) {
            this.send('JOIN_PRIVATE_ROOM', { roomCode: act.roomCode });
          }
        }
        if (window.ui && typeof window.ui.updateOnlineStatusBadge === 'function') {
          window.ui.updateOnlineStatusBadge(true);
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.handleMessage(msg);
        } catch (e) {
          console.warn("WebSocket parse error:", e);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        if (window.ui && typeof window.ui.updateOnlineStatusBadge === 'function') {
          window.ui.updateOnlineStatusBadge(false);
        }
        // Attempt reconnect after 3 seconds
        if (!this.isReconnecting) {
          this.isReconnecting = true;
          setTimeout(() => this.connect(), 3000);
        }
      };

      this.ws.onerror = (err) => {
        console.warn("Multiplayer WebSocket error:", err);
      };
    } catch (e) {
      console.warn("WebSocket connection init failed:", e);
    }
  }

  send(type, data = {}) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify({ type, ...data }));
      } catch (e) {}
    }
  }

  auth() {
    const skinId = (typeof saveManager !== 'undefined' && saveManager.data.selectedSkin) ? saveManager.data.selectedSkin : 'bachira_monster';
    const friendsList = (typeof saveManager !== 'undefined' && saveManager.data.friendsList) ? saveManager.data.friendsList : [];

    this.send('AUTH', {
      playerId: this.playerId,
      nickname: this.playerName,
      skinId: skinId,
      friendsList: friendsList
    });
  }

  queryFriends() {
    const friendsList = (typeof saveManager !== 'undefined' && saveManager.data.friendsList) ? saveManager.data.friendsList : [];
    this.send('QUERY_FRIENDS', { friendsList });
  }

  setNickname(newName) {
    const trimmed = String(newName || '').trim().substring(0, 10);
    if (!trimmed) return;
    if (typeof saveManager !== 'undefined' && typeof saveManager.setProfileName === 'function') {
      const res = saveManager.setProfileName(trimmed);
      if (!res.success) return res;
      this.playerName = res.playerName;
    } else {
      this.playerName = trimmed;
      if (typeof saveManager !== 'undefined') {
        saveManager.data.playerName = this.playerName;
        saveManager.save();
      }
    }
    this.auth();
    if (window.ui && typeof window.ui.renderPlayerProfileCard === 'function') {
      window.ui.renderPlayerProfileCard();
    }
    if (window.ui && typeof window.ui.updateHeaderProfileButton === 'function') {
      window.ui.updateHeaderProfileButton();
    }
    return { success: true };
  }

  addFriend(targetId) {
    const cleanId = String(targetId || '').trim();
    if (!cleanId) return;

    if (cleanId === this.playerId) {
      if (window.ui) window.ui.showToast('⚠️ لا يمكنك إضافة نفسك كصديق!', '#ff0055');
      return;
    }

    if (typeof saveManager !== 'undefined') {
      if (!saveManager.data.friendsList) saveManager.data.friendsList = [];
      if (!saveManager.data.friendsList.includes(cleanId)) {
        saveManager.data.friendsList.push(cleanId);
        saveManager.save();
      }
    }

    this.send('ADD_FRIEND', { targetId: cleanId });
    if (window.ui) window.ui.showToast(`🔍 جاري البحث عن الصديق ${cleanId}...`, '#00f0ff');
  }

  removeFriend(friendId) {
    if (typeof saveManager !== 'undefined' && saveManager.data.friendsList) {
      saveManager.data.friendsList = saveManager.data.friendsList.filter(id => id !== friendId);
      saveManager.save();
    }
    this.friends = this.friends.filter(f => f.id !== friendId);
    if (window.ui && typeof window.ui.renderFriendsListUI === 'function') {
      window.ui.renderFriendsListUI();
    }
    if (window.ui) window.ui.showToast('🗑️ تم حذف الصديق من القائمة', '#ff3366');
  }

  invite1v1(targetFriendId) {
    if (!this.isConnected) {
      if (window.ui) window.ui.showToast('⚠️ غير متصل بالخادم!', '#ff0055');
      return;
    }
    this.send('INVITE_1V1', { targetId: targetFriendId });
    if (window.ui) window.ui.showToast(`⚔️ تم إرسال دعوة التحدي إلى ${targetFriendId}...`, '#00f0ff');
  }

  respondTo1v1Invite(accepted) {
    if (!this.pendingInvite) return;
    const senderId = this.pendingInvite.senderId;
    this.send('RESPOND_1V1_INVITE', { senderId, accepted: !!accepted });
    this.pendingInvite = null;
    if (window.ui && typeof window.ui.hideInviteToast === 'function') {
      window.ui.hideInviteToast();
    }
  }

  joinMatchmaking1v1() {
    if (!this.isConnected) {
      this.connect();
      if (window.ui) window.ui.showToast('⚠️ جاري الاتصال بالسيرفر للبحث عن لاعبين حقيقيين (بشر فقط 👤)...', '#ffe600');
      return;
    }
    this.isMatchmaking = true;
    this.matchmakingTimer = 0;
    this.send('JOIN_MATCHMAKING_1V1');

    if (window.ui && typeof window.ui.showMatchmakingModal === 'function') {
      window.ui.showMatchmakingModal();
    }

    if (this.matchmakingInterval) clearInterval(this.matchmakingInterval);
    this.matchmakingInterval = setInterval(() => {
      this.matchmakingTimer++;
      if (window.ui && typeof window.ui.updateMatchmakingTimer === 'function') {
        window.ui.updateMatchmakingTimer(this.matchmakingTimer);
      }
    }, 1000);
  }

  cancelMatchmaking1v1() {
    this.isMatchmaking = false;
    if (this.matchmakingInterval) {
      clearInterval(this.matchmakingInterval);
      this.matchmakingInterval = null;
    }
    this.send('CANCEL_MATCHMAKING_1V1');
    if (window.ui && typeof window.ui.hideMatchmakingModal === 'function') {
      window.ui.hideMatchmakingModal();
    }
  }

  joinFFA() {
    if (!this.isConnected) {
      this.connect();
      if (window.ui) window.ui.showToast('⚠️ جاري الاتصال بالسيرفر لدخول ساحة الأونلاين (بشر فقط 👤)...', '#ffe600');
      return;
    }
    this.send('JOIN_FFA_ARENA');
    if (window.ui) window.ui.showToast('🚀 جاري دخول ساحة الطور الجماعي (بشر فقط 👤)...', '#00ff88');
  }

  createPrivateRoom() {
    if (!this.isConnected) {
      this.pendingRoomAction = { type: 'CREATE_PRIVATE_ROOM' };
      this.connect();
      if (window.ui) window.ui.showToast('🔌 جاري الاتصال بالسيرفر لإنشاء الغرفة...', '#ffe600');
      return;
    }
    this.send('CREATE_PRIVATE_ROOM');
  }

  joinPrivateRoom(rawCode) {
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      if (window.ui) window.ui.showToast('⚠️ أدخل كود الغرفة أولاً!', '#ff3366');
      return;
    }
    if (!this.isConnected) {
      this.pendingRoomAction = { type: 'JOIN_PRIVATE_ROOM', roomCode: cleanCode };
      this.connect();
      if (window.ui) window.ui.showToast('🔌 جاري الاتصال بالسيرفر لدخول الغرفة...', '#ffe600');
      return;
    }
    this.send('JOIN_PRIVATE_ROOM', { roomCode: cleanCode });
  }

  startOfflineSimulatedArena(mode = 'online_ffa') {
    this.isOfflineSimulation = false;
    this.currentRoomId = 'arena_' + Math.floor(1000 + Math.random() * 9000);
    this.remotePlayers.clear();

    if (mode === 'online_1v1') {
      this.currentRole = 'p1';
      this.opponentInfo = null;
      if (window.game) {
        window.game.startOnline1v1Match({ x: 200, y: 350 }, null, 'p1');
      }
      if (window.ui) {
        window.ui.showToast('🔍 في انتظار انضمام لاعب حقيقي (بشر فقط 👤)...', '#00f0ff');
      }
    } else {
      this.currentRole = 'ffa';
      if (window.game) {
        window.game.startOnlineFFAMatch();
      }
      if (window.ui) {
        window.ui.showToast('🔍 في انتظار انضمام لاعبين حقيقيين للساحة (بشر فقط 👤)...', '#00ff88');
      }
    }
  }

  updateOfflineSimulation(deltaTime) {
    // 1v1 and Online modes strictly have human players only (NO ROBOTS / NO BOTS)
    return;
  }

  leaveCurrentMatch() {
    this.send('LEAVE_MATCH');
    this.currentRoomId = null;
    this.currentRole = null;
    this.opponentInfo = null;
    this.remotePlayers.clear();
    this.isOfflineSimulation = false;
  }

  // Synchronize local player state to server at 30-60Hz
  sendState(player) {
    if (!this.isConnected || !this.currentRoomId || !player) return;
    const now = performance.now();
    if (now - this.lastSyncTime < 24) return; // ~40 FPS packet rate
    this.lastSyncTime = now;

    this.send('SYNC_STATE', {
      x: Math.round(player.x),
      y: Math.round(player.y),
      vx: Number(player.vx.toFixed(2)),
      vy: Number(player.vy.toFixed(2)),
      angle: Number(player.angle.toFixed(3)),
      hp: Math.round(player.hp),
      maxHp: Math.round(player.maxHp),
      shield: Math.round(player.shield),
      isShooting: !!(window.game && (window.game.isMouseDown || window.game.isSpaceDown || window.game.shootTouchActive)),
      weaponId: window.game ? window.game.weaponManager.getCurrentWeapon().id : 'blaster',
      skinId: player.skinId || 'bachira_monster'
    });
  }

  // Replicate fired projectiles to other players in room
  sendFire(originX, originY, vx, vy, weapon, damage) {
    if (!this.isConnected || !this.currentRoomId) return;
    this.send('FIRE_BULLET', {
      originX: Math.round(originX),
      originY: Math.round(originY),
      vx: Number(vx.toFixed(2)),
      vy: Number(vy.toFixed(2)),
      weapon: {
        id: weapon.id,
        type: weapon.type,
        color: weapon.color,
        glow: weapon.glow,
        speed: weapon.speed,
        radius: weapon.radius || 4
      },
      damage: Math.round(damage)
    });
  }

  sendHit(targetId, damage, isCrit = false) {
    if (this.isOfflineSimulation) {
      const rp = this.remotePlayers.get(targetId);
      if (rp) {
        rp.hp = Math.max(0, rp.hp - damage);
        if (window.game && typeof window.game.handleRemoteDamageEvent === 'function') {
          window.game.handleRemoteDamageEvent({ targetId, damage, isCrit });
        }
      }
      return;
    }
    if (!this.isConnected || !this.currentRoomId) return;
    this.send('REGISTER_HIT', {
      targetId,
      damage: Math.round(damage),
      isCrit: !!isCrit
    });
  }

  sendKill(victimId) {
    if (this.isOfflineSimulation) {
      if (victimId !== this.playerId) {
        if (window.game && typeof window.game.handleRemoteKillConfirmed === 'function') {
          window.game.handleRemoteKillConfirmed({
            killerId: this.playerId,
            victimId: victimId
          });
          if (window.game.onlineScores) {
            window.game.onlineScores[this.playerId] = (window.game.onlineScores[this.playerId] || 0) + 1;
          }
          if (this.currentRole === 'p1' && window.game.onlineScores && window.game.onlineScores[this.playerId] >= 5) {
            window.game.handleOnlineMatchFinished({ winnerId: this.playerId });
          }
        }
      }
      return;
    }
    if (!this.isConnected || !this.currentRoomId) return;
    this.send('REGISTER_KILL', { victimId });
  }

  // Message Dispatcher
  handleMessage(msg) {
    switch (msg.type) {
      case 'AUTH_ACK': {
        this.queryFriends();
        break;
      }

      case 'FRIENDS_STATUS_LIST': {
        this.friends = msg.friends || [];
        this.onlineFriendsCount = this.friends.filter(f => f.online).length;
        if (window.ui && typeof window.ui.renderFriendsListUI === 'function') {
          window.ui.renderFriendsListUI();
        }
        break;
      }

      case 'FRIEND_STATUS_CHANGED': {
        let found = false;
        for (const f of this.friends) {
          if (f.id === msg.friendId) {
            f.nickname = msg.nickname;
            f.skin = msg.skin;
            f.status = msg.status;
            f.online = msg.online;
            found = true;
            break;
          }
        }
        if (!found && typeof saveManager !== 'undefined' && saveManager.data.friendsList && saveManager.data.friendsList.includes(msg.friendId)) {
          this.friends.push({
            id: msg.friendId,
            nickname: msg.nickname,
            skin: msg.skin,
            status: msg.status,
            online: msg.online
          });
        }
        this.onlineFriendsCount = this.friends.filter(f => f.online).length;
        if (window.ui && typeof window.ui.renderFriendsListUI === 'function') {
          window.ui.renderFriendsListUI();
        }
        break;
      }

      case 'ADD_FRIEND_RESPONSE': {
        if (msg.success && msg.friend) {
          const exists = this.friends.some(f => f.id === msg.friend.id);
          if (!exists) this.friends.push(msg.friend);
          if (window.ui && typeof window.ui.renderFriendsListUI === 'function') {
            window.ui.renderFriendsListUI();
          }
          if (window.ui) window.ui.showToast(`✅ تمت إضافة ${msg.friend.nickname} بنجاح!`, '#00ff88');
        } else {
          if (window.ui) window.ui.showToast(`❌ ${msg.reason || 'تعذر إضافة الصديق'}`, '#ff3366');
        }
        break;
      }

      case 'NOTIFY_ADDED_BY_FRIEND': {
        if (window.ui) window.ui.showToast(`👋 أضافك اللاعب ${msg.senderNick} (${msg.senderId}) إلى قائمة أصدقائه!`, '#00f0ff');
        break;
      }

      // Real-time 1v1 Invitation Received from Friend
      case 'INVITE_RECEIVED_1V1': {
        this.pendingInvite = {
          senderId: msg.senderId,
          senderNick: msg.senderNick,
          senderSkin: msg.senderSkin
        };
        if (window.audio) audio.playBossAlarm();
        if (window.ui && typeof window.ui.showInviteToast === 'function') {
          window.ui.showInviteToast(msg.senderNick, msg.senderId, msg.senderSkin);
        }
        break;
      }

      case 'INVITE_SENT_SUCCESS': {
        if (window.ui) window.ui.showToast(`📨 تم إرسال الدعوة إلى ${msg.targetNick}! بانتظار القبول...`, '#ffe600');
        break;
      }

      case 'INVITE_DECLINED_1V1': {
        if (window.ui) window.ui.showToast(`❌ رفض ${msg.targetNick} دعوة التحدي.`, '#ff3366');
        break;
      }

      // Match Starting: 1v1 Online Duel
      case 'MATCH_START_1V1': {
        this.cancelMatchmaking1v1();
        this.currentRoomId = msg.roomId;
        this.currentRole = msg.role; // 'p1' or 'p2'
        this.opponentInfo = msg.opponent;
        this.remotePlayers.clear();

        // Register opponent remote player
        this.remotePlayers.set(msg.opponent.id, {
          id: msg.opponent.id,
          nickname: msg.opponent.nickname,
          skin: msg.opponent.skin,
          x: msg.opponent.spawn.x,
          y: msg.opponent.spawn.y,
          vx: 0,
          vy: 0,
          angle: 0,
          hp: 200,
          maxHp: 200,
          shield: 100,
          weaponId: 'blaster',
          isShooting: false,
          score: 0,
          lastUpdate: performance.now()
        });

        if (window.audio) audio.playLevelUp();
        if (window.ui && typeof window.ui.onOnlineMatchStart === 'function') {
          window.ui.onOnlineMatchStart('online_1v1', msg.opponent);
        }

        if (window.game) {
          window.game.startOnline1v1Match(msg.spawn, msg.opponent, msg.role);
        }
        break;
      }

      // Private Room Created -> Display Generated Room Code for Host
      case 'PRIVATE_ROOM_CREATED': {
        this.currentRoomId = msg.roomId;
        this.activePrivateRoomCode = msg.roomCode;
        if (window.ui && typeof window.ui.onPrivateRoomCreated === 'function') {
          window.ui.onPrivateRoomCreated(msg.roomCode);
        }
        break;
      }

      // Private Room Error (wrong or expired code)
      case 'PRIVATE_ROOM_ERROR': {
        if (window.ui) {
          window.ui.showToast(`⚠️ ${msg.reason || 'كود الغرفة غير صحيح!'}`, '#ff3366');
        }
        break;
      }

      // Private Room Launch (Both Host & Friend enter match simultaneously!)
      case 'PRIVATE_ROOM_LAUNCH': {
        this.currentRoomId = msg.roomId;
        this.activePrivateRoomCode = msg.roomCode;
        this.currentRole = 'ffa';
        this.remotePlayers.clear();

        if (Array.isArray(msg.players)) {
          msg.players.forEach(p => {
            this.remotePlayers.set(p.id, {
              id: p.id,
              nickname: p.nickname,
              skin: p.skin,
              x: 400 + Math.random() * 500,
              y: 300 + Math.random() * 400,
              vx: 0,
              vy: 0,
              angle: 0,
              hp: 250,
              maxHp: 250,
              shield: 100,
              weaponId: 'blaster',
              isShooting: false,
              score: p.score || 0,
              lastUpdate: performance.now()
            });
          });
        }

        if (window.audio) audio.playLevelUp();
        if (window.ui && typeof window.ui.onPrivateRoomLaunch === 'function') {
          window.ui.onPrivateRoomLaunch(msg.roomCode, this.remotePlayers.size + 1);
        }
        if (window.game) {
          window.game.startOnlineFFAMatch(msg.scores);
        }
        break;
      }

      // Match Starting: FFA Multiplayer Party Arena
      case 'FFA_JOINED_SUCCESS': {
        this.currentRoomId = msg.roomId;
        this.currentRole = 'ffa';
        this.remotePlayers.clear();

        if (Array.isArray(msg.players)) {
          msg.players.forEach(p => {
            this.remotePlayers.set(p.id, {
              id: p.id,
              nickname: p.nickname,
              skin: p.skin,
              x: 300 + Math.random() * 600,
              y: 200 + Math.random() * 400,
              vx: 0,
              vy: 0,
              angle: 0,
              hp: 200,
              maxHp: 200,
              shield: 100,
              weaponId: 'blaster',
              isShooting: false,
              score: p.score || 0,
              lastUpdate: performance.now()
            });
          });
        }

        if (window.ui && typeof window.ui.onOnlineMatchStart === 'function') {
          window.ui.onOnlineMatchStart('online_ffa');
        }

        if (window.game) {
          window.game.startOnlineFFAMatch(msg.scores);
        }

        // Seamless update of top status bar & clash banner
        if (this.remotePlayers.size > 0) {
          const firstOpp = this.remotePlayers.values().next().value;
          if (window.ui) {
            window.ui.updateOnlineStatusBar(true, this.remotePlayers.size + 1, firstOpp ? firstOpp.nickname : null);
            window.ui.showClashBanner(firstOpp ? firstOpp.nickname : 'المنافس');
          }
        } else {
          if (window.ui) {
            window.ui.updateOnlineStatusBar(false, 1, null);
          }
        }
        break;
      }

      case 'FFA_PLAYER_JOINED': {
        if (msg.player) {
          this.remotePlayers.set(msg.player.id, {
            id: msg.player.id,
            nickname: msg.player.nickname,
            skin: msg.player.skin,
            x: 300 + Math.random() * 600,
            y: 200 + Math.random() * 400,
            vx: 0,
            vy: 0,
            angle: 0,
            hp: 200,
            maxHp: 200,
            shield: 100,
            weaponId: 'blaster',
            isShooting: false,
            score: 0,
            lastUpdate: performance.now()
          });

          // Clear warmup training bots when real human opponent joins!
          if (window.game) {
            window.game.clearWarmupTrainingDrones(true);
          }

          if (window.ui) {
            window.ui.updateOnlineStatusBar(true, this.remotePlayers.size + 1, msg.player.nickname);
            window.ui.showClashBanner(msg.player.nickname);
            window.ui.showToast(`🎮 دخل المنافس ${msg.player.nickname} المعركة! بدأت المواجهة الآن 🔥`, '#00ff88');
          }
        }
        break;
      }

      case 'PLAYER_STATE_UPDATE': {
        const rp = this.remotePlayers.get(msg.id);
        if (rp) {
          rp.x = msg.x;
          rp.y = msg.y;
          rp.vx = msg.vx;
          rp.vy = msg.vy;
          rp.angle = msg.angle;
          rp.hp = msg.hp;
          rp.maxHp = msg.maxHp || 200;
          rp.shield = msg.shield;
          rp.isShooting = msg.isShooting;
          rp.weaponId = msg.weaponId;
          rp.skin = msg.skinId || rp.skin;
          rp.lastUpdate = performance.now();
        }
        break;
      }

      case 'BULLET_FIRED': {
        if (window.game && typeof window.game.handleRemoteBulletFired === 'function') {
          window.game.handleRemoteBulletFired(msg);
        }
        break;
      }

      case 'PLAYER_TOOK_DAMAGE': {
        if (window.game && typeof window.game.handleRemoteDamageEvent === 'function') {
          window.game.handleRemoteDamageEvent(msg);
        }
        break;
      }

      case 'KILL_CONFIRMED': {
        if (window.game && typeof window.game.handleRemoteKillConfirmed === 'function') {
          window.game.handleRemoteKillConfirmed(msg);
        }
        break;
      }

      case 'MATCH_FINISHED_1V1': {
        if (window.game && typeof window.game.handleOnlineMatchFinished === 'function') {
          window.game.handleOnlineMatchFinished(msg);
        }
        break;
      }

      case 'PLAYER_LEFT_MATCH': {
        this.remotePlayers.delete(msg.playerId);
        if (this.remotePlayers.size === 0) {
          if (window.ui) {
            window.ui.updateOnlineStatusBar(false, 1, null);
            window.ui.showToast('🚪 غادر الخصم الساحة. جاري البحث عن منافس جديد في الخلفية...', '#ffe600');
          }
          if (window.game) {
            window.game.spawnWarmupTrainingDrones();
          }
        } else {
          const firstOpp = this.remotePlayers.values().next().value;
          if (window.ui) {
            window.ui.updateOnlineStatusBar(true, this.remotePlayers.size + 1, firstOpp ? firstOpp.nickname : null);
            window.ui.showToast('🚪 غادر أحد اللاعبين الساحة.', '#ff3366');
          }
        }
        break;
      }
    }
  }
}

// Instantiate Global Network Manager
const networkManager = new NetworkManager();

if (typeof window !== 'undefined') {
  window.NetworkManager = NetworkManager;
  window.networkManager = networkManager;
}
