// AvenorClick VPS: один Node-процесс — API игры + вебхук бота.
// Слушает только localhost; HTTPS и домены обслуживает Caddy (reverse_proxy).
//
//   POST /api/me    — вход игрока, рефералы, статистика
//   POST /api/claim — забрать начисленные монеты
//   POST /api/sub   — подписан ли игрок на канал (getChatMember)
//   POST /bot<WEBHOOK_SECRET> — вебхук Telegram (если задан WEBHOOK_SECRET)
//   GET  /health    — проверка живости

import { control } from './control.js';
import { createHash } from 'node:crypto';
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
  REF_REWARD: Number(env.REF_REWARD) || 1000000,
  WELCOME_BONUS: Number(env.WELCOME_BONUS) || 500000,
  PUBLIC_URL: String(env.PUBLIC_URL || '').replace(/\/+$/, ''),
  WEBHOOK_SECRET: env.WEBHOOK_SECRET || '',
  APP_URL: env.APP_URL || ''
};

if (!cfg.BOT_TOKEN) {
  console.error('BOT_TOKEN не задан — заполни .env');
  process.exit(1);
}

const db = openDb(cfg.DB_PATH);
const bot = makeBot(cfg, (user,sub) => panel.contact(user,sub));
const panel = control(db,bot.api,new Set((env.ADMIN_IDS||'').split(',').map(id=>id.trim()).filter(Boolean)));
const queue = setInterval(()=>panel.step().catch(()=>console.error('Delivery queue error')),250);

const webhookPath = cfg.WEBHOOK_SECRET ? '/bot' + cfg.WEBHOOK_SECRET : null;
const hookToken=createHash('sha256').update(cfg.BOT_TOKEN+':webhook').digest('hex');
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
    if(req.headers['x-telegram-bot-api-secret-token']!==hookToken) return send(res,403,{}, {error:'forbidden'});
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
    const id=auth.user.id;
    headers['Cache-Control']='no-store';
    if (url.pathname === '/api/me') {
      const profile=me(db,cfg,auth);
      panel.contact(auth.user);
      panel.snapshot(id,body.stats);
      return send(res,200,headers,{...profile,admin:panel.admin(id)});
    }
    if (url.pathname === '/api/stats') return send(res,200,headers,{ok:panel.snapshot(id,body.stats)});
    if (url.pathname.startsWith('/api/admin/')) {
      if(!panel.admin(id)) return send(res,403,headers,{error:'forbidden'});
      if(url.pathname==='/api/admin/users') return send(res,200,headers,panel.list(body));
      if(url.pathname==='/api/admin/preview') return send(res,200,headers,panel.preview(id,body.message));
      if(url.pathname==='/api/admin/send') return send(res,200,headers,{ok:panel.launch(id,body.id)});
    }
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
      await bot.api.setWebhook(cfg.PUBLIC_URL + webhookPath, { drop_pending_updates: false, secret_token:hookToken });
      console.log('Вебхук установлен');
    } catch (e) {
      console.error('setWebhook:', e.error_code || 'failed');
    }
  } else {
    console.log('вебхук не настроен (нет WEBHOOK_SECRET/PUBLIC_URL) — бот-команды неактивны, /api/sub работает');
  }
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => { clearInterval(queue); try { db.close(); } catch {} server.close(() => process.exit(0)); });
}
