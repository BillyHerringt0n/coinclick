-- CoinClick: реферальная система (Cloudflare D1 / SQLite)
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY,          -- Telegram user id
  first_name  TEXT    NOT NULL DEFAULT '',
  username    TEXT,
  referrer_id INTEGER,                      -- кто пригласил (NULL — пришёл сам)
  created_at  INTEGER NOT NULL,             -- unix-время первого входа
  ref_count   INTEGER NOT NULL DEFAULT 0,   -- сколько друзей пришло по ссылке
  ref_earned  INTEGER NOT NULL DEFAULT 0,   -- сколько монет начислено за друзей
  pending     INTEGER NOT NULL DEFAULT 0,   -- начислено, но ещё не забрано в игре
  claimed     INTEGER NOT NULL DEFAULT 0    -- всего забрано
);
CREATE INDEX IF NOT EXISTS users_referrer ON users (referrer_id, created_at);
