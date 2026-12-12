# AvenorClick на VPS

Один Node-процесс (API игры + Telegram-бот), база **SQLite**, статика (кликер + сайты)
за **Caddy** с авто-HTTPS. Всё на одном дешёвом VPS.

```
VPS (Ubuntu) ── Caddy (авто-HTTPS)
   ├─ game.домен   → статика кликера  +  /api,/bot → Node (127.0.0.1:8787)
   ├─ домен        → лендинг
   └─ site.домен   → многостраничник (по желанию)

Node ── API: /api/me /api/claim /api/sub  +  вебхук бота
   └─ SQLite: /opt/coinclick/vps/data/coinclick.db
```

Команды ниже выполняются **на VPS по SSH** (Ubuntu 24.04), под root или через sudo.

---

## 0. Перед началом

- Купи VPS (2 ГБ RAM хватит) и домен. Оплата — USDT TRC-20.
- В DNS домена заведи **A-записи** на IP сервера:
  - `game.твойдомен`  → IP
  - `твойдомен` и `www` → IP
- Зайди на сервер: `ssh root@IP`

## 1. Система, Node, Caddy

```bash
apt update && apt -y upgrade
apt -y install git build-essential curl ufw

# Node 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt -y install nodejs

# Caddy
apt -y install debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt update && apt -y install caddy

# Фаервол
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
```

## 2. Код и зависимости

```bash
useradd -r -m -d /opt/coinclick -s /usr/sbin/nologin coinclick
git clone https://github.com/BillyHerringt0n/coinclick.git /opt/coinclick/app
ln -s /opt/coinclick/app/vps /opt/coinclick/vps     # systemd ждёт код в /opt/coinclick/vps

cd /opt/coinclick/vps
npm install --omit=dev
```

> `better-sqlite3` ставит нативный модуль — для него и нужен `build-essential`.

## 3. Настройка (.env)

```bash
cp .env.example .env
nano .env
```

Заполни:
- `BOT_TOKEN` — токен из @BotFather (**не коммить**, он только здесь);
- `CHANNEL_ID` — уже `-1003827663616` (бот должен быть **админом** канала);
- `ALLOWED_ORIGINS` — `https://game.твойдомен` (адрес кликера);
- `PUBLIC_URL` — `https://game.твойдомен`;
- `WEBHOOK_SECRET` — любая случайная строка (напр. `openssl rand -hex 16`);
- `APP_URL` — ссылка на мини-апп из @BotFather, напр. `https://t.me/CoinClickTest_Bot/play`.

## 4. Статика (кликер + сайты)

```bash
mkdir -p /var/www/coinclick /var/www/landing

# Только файлы Mini App
cp /opt/coinclick/app/{index.html,style.css,game.js,i18n.js,config.js,admin.js,version.json} /var/www/coinclick/

# лендинг — положишь свои файлы в /var/www/landing (пока заглушка)
echo '<h1>Landing — скоро</h1>' > /var/www/landing/index.html

chown -R caddy:caddy /var/www
```

В кликере пропиши адрес API — в `/var/www/coinclick/config.js` поставь
`apiUrl: 'https://game.твойдомен'` (без слэша в конце).

## 5. Caddy

```bash
cp /opt/coinclick/vps/Caddyfile /etc/caddy/Caddyfile
nano /etc/caddy/Caddyfile          # замени example.com на свои домены
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

Caddy сам выпустит HTTPS-сертификаты (нужно, чтобы DNS уже указывал на сервер).

## 6. Node-сервис

```bash
cp /opt/coinclick/vps/coinclick.service /etc/systemd/system/coinclick.service
chown -R coinclick:coinclick /opt/coinclick/app/vps
systemctl daemon-reload
systemctl enable --now coinclick
journalctl -u coinclick -f          # смотри лог запуска (Ctrl+C — выйти)
```

## 7. Проверка

```bash
curl https://game.твойдомен/health      # {"ok":true}
```

- Открой кликер по `https://game.твойдомен` (или через мини-апп в Telegram).
- В @BotFather (`/setdomain` или `/newapp`) укажи адрес мини-аппа `https://game.твойдомен`.
- Нажми «Написать менеджеру» **не будучи подписанным** → должно блокировать;
  подпишись на канал → открывается чат. Это и есть настоящая проверка (getChatMember).

## Обновление кода

```bash
cd /opt/coinclick/app && git pull
cd vps && npm install --omit=dev
cp /opt/coinclick/app/{index.html,style.css,game.js,i18n.js,admin.js,version.json} /var/www/coinclick/
# не затирай config.js с боевым apiUrl, если правил его на сервере
systemctl restart coinclick
systemctl reload caddy
```

## Бэкап базы

```bash
sqlite3 /opt/coinclick/vps/data/coinclick.db ".backup '/root/coinclick-$(date +%F).db'"
```

---

### Заметки

- Node слушает только `127.0.0.1:8787` — снаружи недоступен, весь трафик идёт через Caddy.
- Токен бота живёт только в `/opt/coinclick/vps/.env` (права 600, владелец `coinclick`).
  В git он не попадает (`.gitignore`).
- Если `CHANNEL_ID` пуст или бот не админ канала — `/api/sub` вернёт ошибку, и игра
  откатится на мягкий гейт (флаг «нажал Подписаться»).
- Cloudflare-вариант (`server/`) остаётся в репо как альтернатива; на VPS он не нужен.

## Панель AvenorClick

1. Установите Node и зависимости VPS по инструкции выше. Укажите BOT_TOKEN, APP_URL, PUBLIC_URL и WEBHOOK_SECRET в vps/.env. Сам файл .env никогда не размещайте в публичном каталоге.
2. Запустите обновлённого бота. В личном чате отправьте /id. Укажите полученный числовой идентификатор в ADMIN_IDS в vps/.env. Несколько ID разделяются запятыми. Без списка доступ закрыт. Перезапустите службу coinclick.
3. Откройте Mini App в Telegram, затем «Профиль» → «Управление AvenorClick». Админка рассчитана на VPS API, не на старый Cloudflare Worker. По умолчанию API расположен на том же домене. Если меняли config.js отдельно, проверьте apiUrl.
4. В списке есть игроки из users и контакты бота после /start. Снимки игровых монет приходят при открытии игры, каждые 30 секунд на активном экране и при сворачивании. До первой синхронизации отображается прочерк. Снимок передаёт клиент, его нельзя использовать как подтверждённый финансовый баланс.
5. Подписка в личном чате через /notify или кнопку под /start, отписка через /stop. Сначала подпишитесь сами и проверьте число адресатов. Предпросмотр действует 10 минут. Отправка начинается только по отдельному подтверждению. Если сервис перезапустился во время отправки, неподтверждённое сообщение автоматически не дублируется.
6. Тест без подключения к Telegram из каталога vps выполняется командой node --test control.test.js.
