// CoinClick API — реферальная система для Telegram Mini App (Cloudflare Worker + D1).
//
// Каждый запрос несёт Telegram.WebApp.initData. Сервер проверяет его подпись токеном бота,
// поэтому подделать «я пользователь X» или «меня пригласил Y» нельзя.
//
//   POST /api/me    — вход: регистрирует игрока (и того, кто пригласил), отдаёт статистику
//   POST /api/claim — забрать начисленные монеты (каждое начисление выдаётся ровно один раз)

const REF_RE = /^r(\d{1,15})$/; // start_param вида r123456789
const enc = new TextEncoder();

async function hmac(key, data) {
  const raw = typeof key === 'string' ? enc.encode(key) : key;
  const k = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// Проверка initData по документации Telegram:
// secret = HMAC_SHA256("WebAppData", bot_token); hash = hex(HMAC_SHA256(secret, data_check_string))
export async function verifyInitData(initData, botToken, maxAgeSec, nowSec = Math.floor(Date.now() / 1000)) {
  if (!botToken || typeof initData !== 'string' || !initData || initData.length > 4096) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const dataCheck = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  const secret = await hmac('WebAppData', botToken);
  if (!safeEqual(hex(await hmac(secret, dataCheck)), hash.toLowerCase())) return null;
  const authDate = Number(params.get('auth_date'));
  if (!authDate || nowSec - authDate > maxAgeSec) return null;
  let user;
  try { user = JSON.parse(params.get('user') || 'null'); } catch { return null; }
  if (!user || !Number.isSafeInteger(user.id) || user.id <= 0) return null;
  return { user, startParam: params.get('start_param') || '' };
}

function cors(req, env) {
  const origin = req.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}
const json = (data, status, headers) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

async function me(env, { user, startParam }) {
  const now = Math.floor(Date.now() / 1000);
  const refReward = Number(env.REF_REWARD) || 1000000;
  const welcome = Number(env.WELCOME_BONUS) || 500000;
  const name = String(user.first_name || '').slice(0, 64);
  const uname = user.username ? String(user.username).slice(0, 32) : null;

  // пригласивший засчитывается, только если он уже есть в базе и это не сам игрок
  let refId = null;
  const m = REF_RE.exec(startParam);
  if (m && Number(m[1]) !== user.id) {
    const r = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(Number(m[1])).first();
    if (r) refId = r.id;
  }

  // INSERT OR IGNORE: новым игрок бывает ровно один раз, даже при одновременных запросах
  const ins = await env.DB
    .prepare('INSERT OR IGNORE INTO users (id, first_name, username, referrer_id, created_at, pending) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(user.id, name, uname, refId, now, refId ? welcome : 0)
    .run();
  const isNew = ins.meta.changes === 1;

  if (isNew && refId) {
    await env.DB
      .prepare('UPDATE users SET pending = pending + ?, ref_count = ref_count + 1, ref_earned = ref_earned + ? WHERE id = ?')
      .bind(refReward, refReward, refId)
      .run();
  } else if (!isNew) {
    await env.DB.prepare('UPDATE users SET first_name = ?, username = ? WHERE id = ?').bind(name, uname, user.id).run();
  }

  const row = await env.DB.prepare('SELECT ref_count, ref_earned, pending, referrer_id FROM users WHERE id = ?').bind(user.id).first();
  const friends = await env.DB
    .prepare('SELECT first_name, created_at FROM users WHERE referrer_id = ? ORDER BY created_at DESC LIMIT 20')
    .bind(user.id)
    .all();

  return {
    id: user.id,
    isNew,
    invited: row.referrer_id != null,
    refCount: row.ref_count,
    refEarned: row.ref_earned,
    pending: row.pending,
    refReward,
    welcome,
    friends: friends.results.map(f => ({ name: f.first_name, at: f.created_at }))
  };
}

// Проверка подписки на канал через Bot API getChatMember.
// Бот должен быть администратором канала, иначе Telegram вернёт ошибку.
async function sub(env, userId) {
  const chatId = env.CHANNEL_ID;
  if (!chatId) return { subscribed: false, error: 'no_channel' };
  let d;
  try {
    const api = `https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(chatId)}&user_id=${userId}`;
    const r = await fetch(api);
    d = await r.json();
  } catch {
    return { subscribed: false, error: 'tg_fetch' };
  }
  if (!d || !d.ok) return { subscribed: false, error: 'tg', desc: d && d.description };
  const st = d.result && d.result.status;
  const subscribed =
    st === 'creator' || st === 'administrator' || st === 'member' ||
    (st === 'restricted' && d.result.is_member === true);
  return { subscribed };
}

async function claim(env, id) {
  const row = await env.DB.prepare('SELECT pending FROM users WHERE id = ?').bind(id).first();
  const amount = row ? row.pending : 0;
  if (amount <= 0) return { granted: 0 };
  // условие pending >= amount не даёт выдать одно и то же начисление дважды
  const r = await env.DB
    .prepare('UPDATE users SET pending = pending - ?, claimed = claimed + ? WHERE id = ? AND pending >= ?')
    .bind(amount, amount, id, amount)
    .run();
  return { granted: r.meta.changes === 1 ? amount : 0 };
}

export default {
  async fetch(req, env) {
    const headers = cors(req, env);
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method !== 'POST') return json({ error: 'not_found' }, 404, headers);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, headers); }
    const auth = await verifyInitData(body && body.initData, env.BOT_TOKEN, Number(env.AUTH_MAX_AGE) || 86400);
    if (!auth) return json({ error: 'unauthorized' }, 401, headers);

    try {
      if (url.pathname === '/api/me') return json(await me(env, auth), 200, headers);
      if (url.pathname === '/api/claim') return json(await claim(env, auth.user.id), 200, headers);
      if (url.pathname === '/api/sub') return json(await sub(env, auth.user.id), 200, headers);
    } catch (e) {
      console.error(e);
      return json({ error: 'server' }, 500, headers);
    }
    return json({ error: 'not_found' }, 404, headers);
  }
};
