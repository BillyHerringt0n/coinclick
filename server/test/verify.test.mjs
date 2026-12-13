// Тесты реферальной системы.
//   1) проверка подписи initData (без сервера)
//   2) сквозной сценарий против локального воркера: npm run dev, затем npm test
// Токен здесь — фиктивный, только для локальной проверки (тот же, что в .dev.vars).
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyInitData } from '../src/index.js';

const TOKEN = process.env.TEST_BOT_TOKEN || '123456:LOCAL_TEST_ONLY_not_a_real_token';
const API = process.env.API_URL || 'http://127.0.0.1:8787';
const ORIGIN = 'http://localhost:8765';

export function sign(fields, token = TOKEN) {
  const p = new URLSearchParams(fields);
  const dataCheck = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  p.set('hash', createHmac('sha256', secret).update(dataCheck).digest('hex'));
  return p.toString();
}
const now = () => Math.floor(Date.now() / 1000);
const initFor = (id, name, startParam, authDate = now()) =>
  sign({ auth_date: String(authDate), query_id: 'AAH' + id, user: JSON.stringify({ id, first_name: name, username: 'u' + id }), ...(startParam ? { start_param: startParam } : {}) });

let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed++; console.log('  ✓ ' + msg); };

console.log('Подпись initData');
const good = initFor(42, 'Anna', 'r7');
const v = await verifyInitData(good, TOKEN, 86400);
ok(v && v.user.id === 42 && v.startParam === 'r7', 'валидная подпись принимается, start_param читается');
ok(!(await verifyInitData(good, '999:OTHER', 86400)), 'чужой токен бота — отказ');
ok(!(await verifyInitData(good.replace('Anna', 'Hack'), TOKEN, 86400)), 'изменённые данные — отказ');
ok(!(await verifyInitData(good.replace(/start_param=r7/, 'start_param=r8'), TOKEN, 86400)), 'подменённый пригласивший — отказ');
ok(!(await verifyInitData(initFor(42, 'Anna', '', now() - 90000), TOKEN, 86400)), 'просроченный initData — отказ');
ok(!(await verifyInitData('', TOKEN, 86400)) && !(await verifyInitData('user=1', TOKEN, 86400)), 'пусто / без hash — отказ');

let up = true;
try { await fetch(API, { method: 'OPTIONS' }); } catch { up = false; }
if (!up) {
  console.log(`\nЛокальный воркер не запущен (${API}) — сквозной тест пропущен. Запусти: npm run dev`);
  console.log(`\n${passed} проверок пройдено`);
  process.exit(0);
}

const call = async (path, initData) => {
  const r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', Origin: ORIGIN }, body: JSON.stringify({ initData }) });
  return { status: r.status, cors: r.headers.get('access-control-allow-origin'), body: await r.json() };
};
// уникальные id на каждый прогон, чтобы тест можно было повторять на той же базе
const base = 1e9 + Math.floor(Math.random() * 1e8) * 10;
const A = base + 1, B = base + 2, C = base + 3, D = base + 4;

console.log('\nСквозной сценарий (' + API + ')');
let r = await call('/api/me', initFor(A, 'Alice'));
ok(r.status === 200 && r.body.isNew && r.body.refCount === 0 && !r.body.invited, 'A пришёл сам: новый, без пригласившего');
ok(r.cors === ORIGIN, 'CORS разрешён для адреса мини-аппки');

r = await call('/api/me', initFor(B, 'Bob', 'r' + A));
ok(r.body.isNew && r.body.invited && r.body.pending === 500000, 'B пришёл по ссылке A: получил приветственный бонус 500000');

r = await call('/api/me', initFor(A, 'Alice'));
ok(r.body.refCount === 1 && r.body.pending === 1000000, 'A видит 1 друга и 1000000 к получению');
ok(r.body.friends.length === 1 && r.body.friends[0].name === 'Bob', 'A видит имя друга');

r = await call('/api/claim', initFor(A, 'Alice'));
ok(r.body.granted === 1000000, 'A забрал 1000000');
r = await call('/api/claim', initFor(A, 'Alice'));
ok(r.body.granted === 0, 'повторный claim — 0 (не выдаётся дважды)');

const [c1, c2] = await Promise.all([call('/api/claim', initFor(B, 'Bob')), call('/api/claim', initFor(B, 'Bob'))]);
ok(c1.body.granted + c2.body.granted === 500000, 'два одновременных claim у B — выдано ровно 500000');

r = await call('/api/me', initFor(B, 'Bob', 'r' + A));
ok(!r.body.isNew, 'B открыл ссылку повторно — не новый');
r = await call('/api/me', initFor(A, 'Alice'));
ok(r.body.refCount === 1 && r.body.pending === 0, 'у A по-прежнему 1 друг — повторный вход не засчитан');

r = await call('/api/me', initFor(C, 'Carl', 'r' + C));
ok(r.body.isNew && !r.body.invited && r.body.pending === 0, 'C по своей же ссылке — не засчитан');
r = await call('/api/me', initFor(D, 'Dan', 'r' + (base + 9)));
ok(r.body.isNew && !r.body.invited, 'D по ссылке несуществующего игрока — не засчитан');
r = await call('/api/me', initFor(A, 'Alice', 'r' + D));
ok(!r.body.invited, 'старый игрок A по чужой ссылке не становится чьим-то рефералом');

r = await call('/api/me', initFor(A, 'Alice').replace('Alice', 'Mallory'));
ok(r.status === 401, 'подделанный initData — 401');
r = await call('/api/me', sign({ auth_date: String(now()), user: JSON.stringify({ id: A, first_name: 'Alice' }) }, '1:FAKE'));
ok(r.status === 401, 'подпись чужим токеном — 401');

console.log(`\n${passed} проверок пройдено`);
