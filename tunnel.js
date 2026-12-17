const localtunnel = require('localtunnel');
const https = require('https');

function getPublicIP() {
  return new Promise((resolve) => {
    const req = https.get('https://api.ipify.org?format=json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.ip || '');
        } catch (e) {
          resolve('');
        }
      });
    });
    req.on('error', () => resolve(''));
    req.setTimeout(2000, () => {
      req.destroy();
      resolve('');
    });
  });
}

async function startTunnel() {
  const port = 5173;
  console.log(`[Tunnel] Opening public internet tunnel for port ${port}...`);

  try {
    const [ip, tunnel] = await Promise.all([
      getPublicIP(),
      localtunnel({ port })
    ]);

    console.log('========================================================');
    console.log('🚀 رابط اللعبة العالمي المباشر (يعمل من أي مكان في العالم):');
    console.log(`🔗 Public URL: ${tunnel.url}`);
    if (ip) {
      console.log(`🔑 Tunnel Password (IP): ${ip}`);
    }
    console.log('========================================================');

    let reconnecting = false;
    const scheduleReconnect = (reason) => {
      if (reconnecting) return;
      reconnecting = true;
      console.log(`[Tunnel] ${reason}. Reconnecting in 3s...`);
      setTimeout(() => startTunnel(), 3000);
    };

    tunnel.on('close', () => scheduleReconnect('Tunnel connection closed'));
    tunnel.on('error', (err) => {
      console.error('[Tunnel] Error:', err && err.message ? err.message : err);
      scheduleReconnect('Tunnel errored');
    });
  } catch (err) {
    console.error('[Tunnel] Failed to start tunnel:', err);
    setTimeout(startTunnel, 5000);
  }
}

// Prevent Node event loop from exiting if localtunnel socket closes unexpectedly
setInterval(() => {}, 30000);

startTunnel();
