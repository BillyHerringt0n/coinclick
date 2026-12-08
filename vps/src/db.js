// База SQLite (better-sqlite3) + логика рефералки — порт me()/claim() из воркера.
// better-sqlite3 синхронный и однопоточный в процессе, поэтому гонок нет.

import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const REF_RE = /^r(\d{1,15})$/; // start_param вида r123456789

export function openDb(path) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY,
      first_name  TEXT    NOT NULL DEFAULT '',
      username    TEXT,
      referrer_id INTEGER,
      created_at  INTEGER NOT NULL,
      ref_count   INTEGER NOT NULL DEFAULT 0,
      ref_earned  INTEGER NOT NULL DEFAULT 0,
      pending     INTEGER NOT NULL DEFAULT 0,
      claimed     INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS users_referrer ON users (referrer_id, created_at);
  `);
  return db;
}

// Вход игрока: регистрация, учёт пригласившего, статистика.
export function me(db, cfg, { user, startParam }) {
  const now = Math.floor(Date.now() / 1000);
  const refReward = cfg.REF_REWARD, welcome = cfg.WELCOME_BONUS;
  const name = String(user.first_name || '').slice(0, 64);
  const uname = user.username ? String(user.username).slice(0, 32) : null;

  const tx = db.transaction(() => {
    // пригласивший засчитывается, только если он уже есть в базе и это не сам игрок
    let refId = null;
    const m = REF_RE.exec(startParam);
    if (m && Number(m[1]) !== user.id) {
      const r = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(m[1]));
      if (r) refId = r.id;
    }

    const ins = db
      .prepare('INSERT OR IGNORE INTO users (id, first_name, username, referrer_id, created_at, pending) VALUES (?, ?, ?, ?, ?, ?)')
      .run(user.id, name, uname, refId, now, refId ? welcome : 0);
    const isNew = ins.changes === 1;

    if (isNew && refId) {
      db.prepare('UPDATE users SET pending = pending + ?, ref_count = ref_count + 1, ref_earned = ref_earned + ? WHERE id = ?')
        .run(refReward, refReward, refId);
    } else if (!isNew) {
      db.prepare('UPDATE users SET first_name = ?, username = ? WHERE id = ?').run(name, uname, user.id);
    }

    const row = db.prepare('SELECT ref_count, ref_earned, pending, referrer_id FROM users WHERE id = ?').get(user.id);
    const friends = db
      .prepare('SELECT first_name, created_at FROM users WHERE referrer_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(user.id);

    return {
      id: user.id,
      isNew,
      invited: row.referrer_id != null,
      refCount: row.ref_count,
      refEarned: row.ref_earned,
      pending: row.pending,
      refReward,
      welcome,
      friends: friends.map(f => ({ name: f.first_name, at: f.created_at }))
    };
  });

  return tx();
}

// Забрать начисленные монеты — каждое начисление выдаётся ровно один раз.
export function claim(db, id) {
  const row = db.prepare('SELECT pending FROM users WHERE id = ?').get(id);
  const amount = row ? row.pending : 0;
  if (amount <= 0) return { granted: 0 };
  const r = db
    .prepare('UPDATE users SET pending = pending - ?, claimed = claimed + ? WHERE id = ? AND pending >= ?')
    .run(amount, amount, id, amount);
  return { granted: r.changes === 1 ? amount : 0 };
}
