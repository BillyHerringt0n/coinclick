# CoinClick API — реферальная система

Cloudflare Worker + база D1. Бесплатного тарифа Cloudflare хватает с запасом.

## Как это работает

1. Ссылка-приглашение: `https://t.me/<бот>/<app>?startapp=r<telegram id>`.
2. Telegram открывает мини-аппку и передаёт `start_param` внутри подписанного `initData`.
3. Игра отправляет `initData` на `/api/me`. Сервер проверяет подпись токеном бота,
   поэтому подделать пользователя или пригласившего нельзя.
4. Если игрок **новый** (его ещё нет в базе), пригласивший существует и это не он сам:
   пригласившему начисляется `REF_REWARD`, новому игроку — `WELCOME_BONUS`.
5. Игра забирает начисления через `/api/claim`: каждое выдаётся ровно один раз.

Награды и разрешённый адрес игры настраиваются в `wrangler.toml` → `[vars]`.

## Развёртывание (один раз)

Нужен аккаунт Cloudflare (бесплатный): https://dash.cloudflare.com/sign-up

```powershell
cd server
npm install
npx wrangler login                      # откроется браузер, вход в Cloudflare
npx wrangler d1 create coinclick        # выдаст database_id → вставь его в wrangler.toml
npm run db:remote                       # создаёт таблицы
npx wrangler secret put BOT_TOKEN       # вставь токен бота (новый, после /revoke в @BotFather)
npm run deploy                          # выдаст адрес вида https://coinclick-api.<аккаунт>.workers.dev
```

Затем в корне проекта, в `config.js`:

- `apiUrl` — адрес воркера из последней команды;
- `appUrl` — прямая ссылка на мини-аппку из @BotFather (`/newapp`), например `https://t.me/CoinClickTest_Bot/play`.

Закоммить и запушь — GitHub Pages обновится сам.

**Токен бота никогда не кладётся в файлы проекта** — только через `wrangler secret put`.

## Локальная проверка

```powershell
cd server
node dev/local-server.mjs      # тот же воркер на http://127.0.0.1:8787, база в памяти
npm test                       # 21 проверка: подпись, начисления, защита от повторов и подделок
```

Для локального запуска токен берётся из `server/.dev.vars` (фиктивный, в git не попадает).
