/*
 * Referral event collector - deploy on your VPS.
 *
 * No dependencies. Run:  node server.js
 * Endpoints:
 *   POST /track   -> append an anonymous event to events.jsonl
 *   GET  /stats   -> simple counts by event + invite
 *
 * Deploy:
 *   node server.js &
 *   (or use systemd / pm2 to keep it running)
 *
 * Point the app to:  https://YOUR-VPS-DOMAIN/track
 * Put a reverse proxy (nginx) with HTTPS in front of it.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const FILE = path.join(__dirname, 'events.jsonl');

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
}

http.createServer((req, res) => {
  cors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/track') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 8192) req.destroy();
    });
    req.on('end', () => {
      try {
        const obj = JSON.parse(body);
        obj.server_ts = new Date().toISOString();
        obj.ip = req.socket.remoteAddress;
        fs.appendFileSync(FILE, JSON.stringify(obj) + '\n');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end('{"ok":false,"error":"bad json"}');
      }
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/stats') {
    try {
      const lines = fs.readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean);
      const byEvent = {};
      const byInvite = {};
      for (const line of lines) {
        try {
          const o = JSON.parse(line);
          byEvent[o.event] = (byEvent[o.event] || 0) + 1;
          byInvite[o.invite] = (byInvite[o.invite] || 0) + 1;
        } catch (_) {}
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ total: lines.length, byEvent, byInvite }, null, 2));
    } catch (e) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('{"total":0,"byEvent":{},"byInvite":{}}');
    }
    return;
  }

  res.writeHead(404);
  res.end('not found');
}).listen(PORT, () => {
  console.log('tracking server listening on port ' + PORT);
});
