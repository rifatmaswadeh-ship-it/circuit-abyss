const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer, WebSocket } = require('ws');

const mimeMap = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.webm': 'audio/webm',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav'
};

// =========================================================================
// PERSISTENT PLAYER ACCOUNTS STORE (بروفايلات اللاعبين ونقل الحسابات بين الأجهزة)
// =========================================================================
const ACCOUNTS_DATA_DIR = path.join(__dirname, 'data');
const ACCOUNTS_FILE_PATH = path.join(ACCOUNTS_DATA_DIR, 'accounts.json');
const savedAccountsStore = new Map();

function loadSavedAccountsFromDisk() {
  try {
    if (!fs.existsSync(ACCOUNTS_FILE_PATH)) return;
    const raw = fs.readFileSync(ACCOUNTS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.entries(parsed).forEach(([k, v]) => {
        if (v && v.playerId && v.playerName) {
          savedAccountsStore.set(k.toLowerCase(), v);
        }
      });
    }
  } catch (e) {
    console.warn('Could not load saved accounts store:', e.message);
  }
}

function flushSavedAccountsToDisk() {
  try {
    if (!fs.existsSync(ACCOUNTS_DATA_DIR)) {
      fs.mkdirSync(ACCOUNTS_DATA_DIR, { recursive: true });
    }
    const obj = {};
    for (const [k, v] of savedAccountsStore.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(ACCOUNTS_FILE_PATH, JSON.stringify(obj, null, 2), 'utf8');
  } catch (e) {
    console.warn('Could not write saved accounts store:', e.message);
  }
}

loadSavedAccountsFromDisk();

function readJsonBody(req, callback) {
  let body = '';
  req.on('data', chunk => {
    body += chunk;
    if (body.length > 256 * 1024) {
      req.destroy();
    }
  });
  req.on('end', () => {
    try {
      callback(null, JSON.parse(body || '{}'));
    } catch (err) {
      callback(err);
    }
  });
}

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // Sync / Save Player Account Profile across devices
  if (req.method === 'POST' && cleanUrl === '/api/profile/sync') {
    readJsonBody(req, (err, payload) => {
      if (err || !payload || !payload.playerId || !payload.playerName) {
        res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ success: false, reason: 'invalid_payload' }));
        return;
      }
      const pId = String(payload.playerId).trim().toLowerCase();
      const pName = String(payload.playerName).trim().slice(0, 10);
      if (pId.length !== 10 || !pName) {
        res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ success: false, reason: 'invalid_credentials' }));
        return;
      }
      const accountData = Object.assign({}, payload.accountData || {}, {
        playerId: payload.playerId,
        playerName: pName,
        hasCompletedProfileSetup: true
      });
      savedAccountsStore.set(pId, {
        playerId: payload.playerId,
        playerName: pName,
        updatedAt: Date.now(),
        accountData
      });
      flushSavedAccountsToDisk();
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      res.end(JSON.stringify({ success: true }));
    });
    return;
  }

  // Transfer / Recover Player Account using Exact Name + 10-Char ID
  if (req.method === 'POST' && cleanUrl === '/api/profile/transfer') {
    readJsonBody(req, (err, payload) => {
      if (err || !payload) {
        res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ success: false, reason: 'invalid_payload' }));
        return;
      }
      const pName = String(payload.playerName || '').trim().toLowerCase();
      const pId = String(payload.playerId || '').trim().toLowerCase();
      const record = savedAccountsStore.get(pId);
      if (!record || String(record.playerName || '').trim().toLowerCase() !== pName) {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ success: false, reason: 'not_found' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      res.end(JSON.stringify({ success: true, accountData: record.accountData }));
    });
    return;
  }

  let reqPath = '.' + decodeURIComponent(cleanUrl);
  if (reqPath === './') reqPath = './index.html';

  fs.stat(reqPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('File Not Found');
      return;
    }

    const ext = path.extname(reqPath).toLowerCase();
    const contentType = mimeMap[ext] || 'application/octet-stream';
    const total = stats.size;

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(reqPath, { start, end });
      res.writeHead(206, {
        'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': total,
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      fs.createReadStream(reqPath).pipe(res);
    }
  });
});

// =========================================================================
// REAL-TIME MULTIPLAYER WEBSOCKET SERVER (الطور الجماعي و 1V1 والأصدقاء)
// =========================================================================

const wss = new WebSocketServer({ server });

// Memory Stores
const clients = new Map(); // ws -> { id, nickname, skin, status, roomId, knownFriends: Set }
const playersById = new Map(); // id -> ws
const rooms = new Map(); // roomId -> { id, code?, mode, players: Set(ws), p1Id, p2Id, scores: {}, state }
const privateRooms = new Map(); // CODE (6-char uppercase) -> roomId
let matchmaking1v1Queue = []; // array of ws

function generatePrivateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!privateRooms.has(code)) return code;
  }
  return 'RM' + String(Date.now()).slice(-4);
}

function send(ws, type, data = {}) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify({ type, ...data }));
    } catch (e) {}
  }
}

function broadcastToRoom(roomId, type, data = {}, excludeWs = null) {
  const room = rooms.get(roomId);
  if (!room) return;
  for (const clientWs of room.players) {
    if (clientWs !== excludeWs && clientWs.readyState === WebSocket.OPEN) {
      send(clientWs, type, data);
    }
  }
}

function broadcastFriendStatusUpdate(playerId) {
  const playerWs = playersById.get(playerId);
  const playerInfo = playerWs ? clients.get(playerWs) : null;
  const status = playerInfo ? playerInfo.status : 'offline';
  const nickname = playerInfo ? playerInfo.nickname : 'Unknown';
  const skin = playerInfo ? playerInfo.skin : 'bachira_monster';

  // Notify any connected client who has this playerId in their knownFriends
  for (const [cWs, cInfo] of clients.entries()) {
    if (cInfo.knownFriends && cInfo.knownFriends.has(playerId)) {
      send(cWs, 'FRIEND_STATUS_CHANGED', {
        friendId: playerId,
        nickname,
        skin,
        status,
        online: !!playerWs
      });
    }
  }
}

wss.on('connection', (ws) => {
  clients.set(ws, {
    id: null,
    nickname: 'CyberWarrior',
    skin: 'bachira_monster',
    status: 'LOBBY',
    roomId: null,
    knownFriends: new Set()
  });

  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message.toString());
      const client = clients.get(ws);
      if (!client) return;

      switch (msg.type) {
        // 1. Client Authentication & Profile Sync
        case 'AUTH': {
          const playerId = String(msg.playerId || ('#CYBER-' + Math.floor(1000 + Math.random() * 9000)));
          client.id = playerId;
          client.nickname = String(msg.nickname || 'CyberWarrior').substring(0, 20);
          client.skin = String(msg.skinId || 'bachira_monster');
          client.status = 'LOBBY';
          playersById.set(playerId, ws);

          if (Array.isArray(msg.friendsList)) {
            client.knownFriends = new Set(msg.friendsList);
          }

          send(ws, 'AUTH_ACK', {
            playerId: client.id,
            nickname: client.nickname,
            skin: client.skin,
            onlineCount: playersById.size
          });

          // Notify friends of online status
          broadcastFriendStatusUpdate(client.id);
          break;
        }

        // 2. Friends Status Query
        case 'QUERY_FRIENDS': {
          if (Array.isArray(msg.friendsList)) {
            client.knownFriends = new Set(msg.friendsList);
          }
          const friendsData = [];
          for (const fId of client.knownFriends) {
            const fWs = playersById.get(fId);
            if (fWs && fWs.readyState === WebSocket.OPEN) {
              const fInfo = clients.get(fWs);
              friendsData.push({
                id: fId,
                nickname: fInfo ? fInfo.nickname : 'Friend',
                skin: fInfo ? fInfo.skin : 'bachira_monster',
                status: fInfo ? fInfo.status : 'LOBBY',
                online: true
              });
            } else {
              friendsData.push({
                id: fId,
                nickname: 'Player',
                skin: 'default',
                status: 'OFFLINE',
                online: false
              });
            }
          }
          send(ws, 'FRIENDS_STATUS_LIST', { friends: friendsData });
          break;
        }

        // 3. Add Friend by Unique ID
        case 'ADD_FRIEND': {
          const targetId = String(msg.targetId || '').trim();
          if (!targetId || targetId === client.id) {
            send(ws, 'ADD_FRIEND_RESPONSE', { success: false, reason: 'المعرف غير صالح أو نفس معرفك!' });
            break;
          }

          client.knownFriends.add(targetId);
          const targetWs = playersById.get(targetId);
          let targetNick = 'Player';
          let targetSkin = 'bachira_monster';
          let targetStatus = 'OFFLINE';
          let isOnline = false;

          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            const tInfo = clients.get(targetWs);
            targetNick = tInfo.nickname;
            targetSkin = tInfo.skin;
            targetStatus = tInfo.status;
            isOnline = true;

            // Also inform target if mutual
            send(targetWs, 'NOTIFY_ADDED_BY_FRIEND', {
              senderId: client.id,
              senderNick: client.nickname,
              senderSkin: client.skin
            });
          }

          send(ws, 'ADD_FRIEND_RESPONSE', {
            success: true,
            friend: {
              id: targetId,
              nickname: targetNick,
              skin: targetSkin,
              status: targetStatus,
              online: isOnline
            }
          });
          break;
        }

        // 4. Send Direct 1v1 Challenge Invite to Friend
        case 'INVITE_1V1': {
          const targetId = String(msg.targetId || '').trim();
          const targetWs = playersById.get(targetId);

          if (!targetWs || targetWs.readyState !== WebSocket.OPEN) {
            send(ws, 'INVITE_RESPONSE', { success: false, reason: 'الصديق غير متصل حالياً!' });
            break;
          }

          const targetInfo = clients.get(targetWs);
          if (targetInfo.status !== 'LOBBY') {
            send(ws, 'INVITE_RESPONSE', { success: false, reason: 'الصديق مشغول حالياً في مواجهة أخرى!' });
            break;
          }

          // Relay invite to target friend
          send(targetWs, 'INVITE_RECEIVED_1V1', {
            senderId: client.id,
            senderNick: client.nickname,
            senderSkin: client.skin
          });

          send(ws, 'INVITE_SENT_SUCCESS', {
            targetId,
            targetNick: targetInfo.nickname
          });
          break;
        }

        // 5. Accept / Decline 1v1 Invite
        case 'RESPOND_1V1_INVITE': {
          const senderId = String(msg.senderId || '').trim();
          const accepted = !!msg.accepted;
          const senderWs = playersById.get(senderId);

          if (!senderWs || senderWs.readyState !== WebSocket.OPEN) {
            send(ws, 'INVITE_ERROR', { reason: 'انتهت صلاحية الدعوة أو غادر اللاعب!' });
            break;
          }

          if (!accepted) {
            send(senderWs, 'INVITE_DECLINED_1V1', {
              targetId: client.id,
              targetNick: client.nickname
            });
            break;
          }

          // Both accepted! Create private 1v1 Arena Room
          const roomId = 'room_1v1_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
          const room = {
            id: roomId,
            mode: 'online_1v1',
            players: new Set([senderWs, ws]),
            p1Id: senderId,
            p2Id: client.id,
            scores: { [senderId]: 0, [client.id]: 0 },
            state: 'PLAYING'
          };
          rooms.set(roomId, room);

          const senderInfo = clients.get(senderWs);
          client.status = 'IN_1V1';
          client.roomId = roomId;
          senderInfo.status = 'IN_1V1';
          senderInfo.roomId = roomId;

          // Notify P1 (Sender)
          send(senderWs, 'MATCH_START_1V1', {
            roomId,
            role: 'p1',
            spawn: { x: 220, y: 380 },
            opponent: {
              id: client.id,
              nickname: client.nickname,
              skin: client.skin,
              spawn: { x: 1060, y: 380 }
            }
          });

          // Notify P2 (Receiver)
          send(ws, 'MATCH_START_1V1', {
            roomId,
            role: 'p2',
            spawn: { x: 1060, y: 380 },
            opponent: {
              id: senderInfo.id,
              nickname: senderInfo.nickname,
              skin: senderInfo.skin,
              spawn: { x: 220, y: 380 }
            }
          });

          broadcastFriendStatusUpdate(client.id);
          broadcastFriendStatusUpdate(senderInfo.id);
          break;
        }

        // 6 & 7. Instant Shared Global Online Battle Arena (يدخل اللاعبان معاً فوراً في نفس الجيم)
        case 'JOIN_MATCHMAKING_1V1':
        case 'JOIN_FFA_ARENA': {
          const ffaRoomId = 'room_ffa_global';
          let ffaRoom = rooms.get(ffaRoomId);
          if (!ffaRoom) {
            ffaRoom = {
              id: ffaRoomId,
              mode: 'online_ffa',
              players: new Set(),
              scores: {},
              state: 'PLAYING'
            };
            rooms.set(ffaRoomId, ffaRoom);
          }

          // Clean up disconnected sockets
          for (const pWs of ffaRoom.players) {
            if (pWs.readyState !== WebSocket.OPEN) {
              ffaRoom.players.delete(pWs);
            }
          }

          ffaRoom.players.add(ws);
          client.status = 'IN_FFA';
          client.roomId = ffaRoomId;
          if (!ffaRoom.scores[client.id]) ffaRoom.scores[client.id] = 0;

          // Send current players list in FFA
          const existingPlayers = [];
          for (const otherWs of ffaRoom.players) {
            if (otherWs !== ws && otherWs.readyState === WebSocket.OPEN) {
              const oInfo = clients.get(otherWs);
              if (oInfo && oInfo.id) {
                existingPlayers.push({
                  id: oInfo.id,
                  nickname: oInfo.nickname,
                  skin: oInfo.skin,
                  score: ffaRoom.scores[oInfo.id] || 0
                });
              }
            }
          }

          send(ws, 'FFA_JOINED_SUCCESS', {
            roomId: ffaRoomId,
            myId: client.id,
            players: existingPlayers,
            scores: ffaRoom.scores
          });

          // Notify other players
          broadcastToRoom(ffaRoomId, 'FFA_PLAYER_JOINED', {
            player: {
              id: client.id,
              nickname: client.nickname,
              skin: client.skin,
              score: 0
            }
          }, ws);

          broadcastFriendStatusUpdate(client.id);
          break;
        }

        case 'CANCEL_MATCHMAKING_1V1': {
          if (client.roomId === 'room_ffa_global') {
            const ffaRoom = rooms.get('room_ffa_global');
            if (ffaRoom) {
              ffaRoom.players.delete(ws);
              broadcastToRoom('room_ffa_global', 'PLAYER_LEFT_MATCH', { playerId: client.id });
            }
            client.roomId = null;
          }
          client.status = 'LOBBY';
          send(ws, 'MATCHMAKING_CANCELLED');
          broadcastFriendStatusUpdate(client.id);
          break;
        }

        // 7B. Create Private Room with 6-Char Room Code
        case 'CREATE_PRIVATE_ROOM': {
          // Leave any prior room first cleanly
          if (client.roomId && rooms.has(client.roomId)) {
            const oldRoom = rooms.get(client.roomId);
            oldRoom.players.delete(ws);
            if (oldRoom.players.size === 0) {
              if (oldRoom.code) privateRooms.delete(oldRoom.code);
              rooms.delete(client.roomId);
            }
          }
          if (!client.id) {
            client.id = 'r10#rm' + String(Math.floor(1000 + Math.random() * 9000));
            playersById.set(client.id, ws);
          }

          const code = generatePrivateRoomCode();
          const roomId = 'priv_' + code;
          const room = {
            id: roomId,
            code,
            mode: 'online_ffa',
            hostId: client.id,
            players: new Set([ws]),
            scores: { [client.id]: 0 },
            state: 'WAITING'
          };
          rooms.set(roomId, room);
          privateRooms.set(code, roomId);
          client.roomId = roomId;
          client.status = 'IN_PRIVATE_LOBBY';

          send(ws, 'PRIVATE_ROOM_CREATED', {
            roomCode: code,
            roomId,
            playerCount: 1
          });
          broadcastFriendStatusUpdate(client.id);
          break;
        }

        // 7C. Join Private Room by Code -> Launch Host & Joiner Together!
        case 'JOIN_PRIVATE_ROOM': {
          const code = String(msg.roomCode || '').trim().toUpperCase();
          const roomId = privateRooms.get(code);
          const room = roomId ? rooms.get(roomId) : null;

          if (!room) {
            send(ws, 'PRIVATE_ROOM_ERROR', { reason: 'كود الغرفة غير صحيح أو الغرفة غير موجودة!' });
            break;
          }

          // Clean stale closed sockets
          for (const pWs of room.players) {
            if (pWs.readyState !== WebSocket.OPEN) {
              room.players.delete(pWs);
            }
          }

          if (!client.id) {
            client.id = 'j10#rm' + String(Math.floor(1000 + Math.random() * 9000));
            playersById.set(client.id, ws);
          }

          const wasWaiting = (room.state === 'WAITING');
          room.players.add(ws);
          room.state = 'PLAYING';
          client.roomId = roomId;
          client.status = 'IN_FFA';
          if (room.scores[client.id] === undefined) room.scores[client.id] = 0;

          if (wasWaiting) {
            // Launch ALL players in this room together at the exact same moment ("يفوتان مع بعض")!
            for (const memberWs of room.players) {
              if (memberWs.readyState !== WebSocket.OPEN) continue;
              const mInfo = clients.get(memberWs);
              if (mInfo) mInfo.status = 'IN_FFA';
              const others = [];
              for (const otherWs of room.players) {
                if (otherWs !== memberWs && otherWs.readyState === WebSocket.OPEN) {
                  const oInfo = clients.get(otherWs);
                  if (oInfo && oInfo.id) {
                    others.push({
                      id: oInfo.id,
                      nickname: oInfo.nickname,
                      skin: oInfo.skin,
                      score: room.scores[oInfo.id] || 0
                    });
                  }
                }
              }
              send(memberWs, 'PRIVATE_ROOM_LAUNCH', {
                roomId,
                roomCode: code,
                players: others,
                scores: room.scores
              });
            }
          } else {
            // Room already active: send full snapshot to joiner, notify existing members
            const existing = [];
            for (const otherWs of room.players) {
              if (otherWs !== ws && otherWs.readyState === WebSocket.OPEN) {
                const oInfo = clients.get(otherWs);
                if (oInfo && oInfo.id) {
                  existing.push({
                    id: oInfo.id,
                    nickname: oInfo.nickname,
                    skin: oInfo.skin,
                    score: room.scores[oInfo.id] || 0
                  });
                }
              }
            }
            send(ws, 'PRIVATE_ROOM_LAUNCH', {
              roomId,
              roomCode: code,
              players: existing,
              scores: room.scores
            });
            broadcastToRoom(roomId, 'FFA_PLAYER_JOINED', {
              player: {
                id: client.id,
                nickname: client.nickname,
                skin: client.skin,
                score: 0
              }
            }, ws);
          }

          broadcastFriendStatusUpdate(client.id);
          break;
        }

        // 8. Real-time Movement & State Sync Packet
        case 'SYNC_STATE': {
          if (client.roomId) {
            broadcastToRoom(client.roomId, 'PLAYER_STATE_UPDATE', {
              id: client.id,
              x: msg.x,
              y: msg.y,
              vx: msg.vx,
              vy: msg.vy,
              angle: msg.angle,
              hp: msg.hp,
              shield: msg.shield,
              maxHp: msg.maxHp,
              isShooting: msg.isShooting,
              weaponId: msg.weaponId,
              skinId: msg.skinId
            }, ws);
          }
          break;
        }

        // 9. Replicate Bullets / Projectiles
        case 'FIRE_BULLET': {
          if (client.roomId) {
            broadcastToRoom(client.roomId, 'BULLET_FIRED', {
              shooterId: client.id,
              originX: msg.originX,
              originY: msg.originY,
              vx: msg.vx,
              vy: msg.vy,
              weapon: msg.weapon,
              damage: msg.damage
            }, ws);
          }
          break;
        }

        // 10. Damage & Kill Sync
        case 'REGISTER_HIT': {
          if (client.roomId) {
            broadcastToRoom(client.roomId, 'PLAYER_TOOK_DAMAGE', {
              targetId: msg.targetId,
              damage: msg.damage,
              attackerId: client.id,
              isCrit: msg.isCrit
            });
          }
          break;
        }

        case 'REGISTER_KILL': {
          if (client.roomId) {
            const room = rooms.get(client.roomId);
            if (room) {
              const killerId = client.id;
              const victimId = msg.victimId;
              room.scores[killerId] = (room.scores[killerId] || 0) + 1;

              broadcastToRoom(client.roomId, 'KILL_CONFIRMED', {
                killerId,
                victimId,
                scores: room.scores
              });

              // Check 1v1 match win (First to 5 kills wins!)
              if (room.mode === 'online_1v1' && room.scores[killerId] >= 5) {
                broadcastToRoom(client.roomId, 'MATCH_FINISHED_1V1', {
                  winnerId: killerId,
                  scores: room.scores
                });
              }
            }
          }
          break;
        }

        // 11. Leave Current Match / Room
        case 'LEAVE_MATCH': {
          if (client.roomId) {
            const room = rooms.get(client.roomId);
            if (room) {
              room.players.delete(ws);
              broadcastToRoom(client.roomId, 'PLAYER_LEFT_MATCH', {
                playerId: client.id
              });
              if (room.players.size === 0) {
                if (room.code) privateRooms.delete(room.code);
                rooms.delete(client.roomId);
              }
            }
            client.roomId = null;
            client.status = 'LOBBY';
            broadcastFriendStatusUpdate(client.id);
          }
          break;
        }
      }
    } catch (e) {
      console.warn("WebSocket message processing error:", e);
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    if (client) {
      matchmaking1v1Queue = matchmaking1v1Queue.filter(w => w !== ws);
      if (client.roomId) {
        const room = rooms.get(client.roomId);
        if (room) {
          room.players.delete(ws);
          broadcastToRoom(client.roomId, 'PLAYER_LEFT_MATCH', { playerId: client.id });
          if (room.players.size === 0) {
            if (room.code) privateRooms.delete(room.code);
            rooms.delete(client.roomId);
          }
        }
      }
      if (client.id) {
        playersById.delete(client.id);
        broadcastFriendStatusUpdate(client.id);
      }
      clients.delete(ws);
    }
  });
});

const PORT = process.env.PORT || 5173;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`⚡ Circuit Abyss Online Game Server (WebSockets) Ready! ⚡`);
  console.log(`> Local PC:       http://localhost:${PORT}`);
  
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`> All Devices (Wi-Fi/LAN): http://${net.address}:${PORT}`);
      }
    }
  }
  console.log(`======================================================\n`);
});
