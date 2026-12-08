// Ссылки игры — замени на свои и закоммить.
window.COINCLICK_CONFIG = {
  channelUrl: 'https://t.me/your_channel',   // ссылка на канал
  channelName: '@your_channel',              // как канал показывается в тексте
  managerUrl: 'https://t.me/your_manager',   // чат менеджера
  botUrl: 'https://t.me/CoinClickTest_Bot',       // бот с Mini App
  // прямая ссылка на Mini App из BotFather (/newapp): https://t.me/<бот>/<short name>
  // по ней Telegram передаёт приглашение (startapp) в игру
  appUrl: 'https://t.me/CoinClickTest_Bot/play',
  // адрес реферального сервера (Cloudflare Worker), например https://coinclick-api.<аккаунт>.workers.dev
  // пока пусто — приглашения не засчитываются
  apiUrl: ''
};
