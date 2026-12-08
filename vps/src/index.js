// CoinClick VPS: один Node-процесс — API игры + вебхук бота.
// Слушает только localhost; HTTPS и домены обслуживает Caddy (reverse_proxy).
//
//   POST /api/me    — вход игрока, рефералы, статистика
//   POST /api/claim — забрать начисленные монеты
//   POST /api/sub   — подписан ли игрок на канал (getChatMember)
//   POST /bot<WEBHOOK_SECRET> — вебхук Telegram (если задан WEBHOOK_SECRET)
//   GET  /health    — проверка живости

import http from 'node:http';
import { webhookCallback } from 'grammy';
import { verifyInitData } from './verify.js';
import { openDb, me, claim } from './db.js';
import { makeBot, isSubscribed } from './bot.js';

const env = process.env;
const cfg = {
  BOT_TOKEN: env.BOT_TOKEN || '',
  CHANNEL_ID: env.CHANNEL_ID || '',
  ALLOWED: String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  PORT: Number(env.PORT) || 8787,
  DB_PATH: env.DB_PATH || './data/coinclick.db',
  AUTH_MAX_AGE: Number(env.AUTH_MAX_AGE) || 86400,
  REF_REWARD: Number(env.REF_REWARD) || 10000,
  WELCOME_BONUS: Number(env.WELCOME_BONUS) || 5000,
  PUBLIC_URL: String(env.PUBLIC_URL || '').replace(/\/+$/, ''),
  WEBHOOK_SECRET: env.WEBHOOK_SECRET || '',
  APP_URL: env.APP_URL || ''
};

if (!cfg.BOT_TOKEN) {
  console.error('BOT_TOKEN не задан — заполни .env');
  process.exit(1);
}

const db = openDb(cfg.DB_PATH);
const bot = makeBot(cfg);

const webhookPath = cfg.WEBHOOK_SECRET ? '/bot' + cfg.WEBHOOK_SECRET : null;
const handleUpdate = webhookPath ? webhookCallback(bot, 'http') : null;

function cors(req) {
  const origin = req.headers.origin || '';
  const h = { Vary: 'Origin' };
  if (cfg.ALLOWED.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'content-type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function send(res, status, headers, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}

function readJson(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const chunks = [];
    req.on('data', c => {
      n += c.length;
      if (n > limit) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  // вебхук Telegram
  if (handleUpdate && req.method === 'POST' && url.pathname === webhookPath) {
    return handleUpdate(req, res);
  }

  const headers = cors(req);
  if (req.method === 'OPTIONS') { res.writeHead(204, headers); return res.end(); }
  if (url.pathname === '/health') return send(res, 200, headers, { ok: true });
  if (req.method !== 'POST') return send(res, 404, headers, { error: 'not_found' });

  let body;
  try { body = await readJson(req); } catch { return send(res, 400, headers, { error: 'bad_json' }); }

  const auth = await verifyInitData(body && body.initData, cfg.BOT_TOKEN, cfg.AUTH_MAX_AGE);
  if (!auth) return send(res, 401, headers, { error: 'unauthorized' });

  try {
    if (url.pathname === '/api/me') return send(res, 200, headers, me(db, cfg, auth));
    if (url.pathname === '/api/claim') return send(res, 200, headers, claim(db, auth.user.id));
    if (url.pathname === '/api/sub') return send(res, 200, headers, await isSubscribed(bot, cfg.CHANNEL_ID, auth.user.id));
  } catch (e) {
    console.error(e);
    return send(res, 500, headers, { error: 'server' });
  }
  return send(res, 404, headers, { error: 'not_found' });
});

server.listen(cfg.PORT, '127.0.0.1', async () => {
  console.log(`coinclick-vps слушает 127.0.0.1:${cfg.PORT}`);
  if (webhookPath && cfg.PUBLIC_URL) {
    try {
      await bot.api.setWebhook(cfg.PUBLIC_URL + webhookPath, { drop_pending_updates: false });
      console.log('вебхук установлен:', cfg.PUBLIC_URL + webhookPath);
    } catch (e) {
      console.error('setWebhook:', e.description || e);
    }
  } else {
    console.log('вебхук не настроен (нет WEBHOOK_SECRET/PUBLIC_URL) — бот-команды неактивны, /api/sub работает');
  }
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => { try { db.close(); } catch {} server.close(() => process.exit(0)); });
}
