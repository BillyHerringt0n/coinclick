// Ссылки игры — замени на свои и закоммить.
window.COINCLICK_CONFIG = {
  channelUrl: 'https://t.me/+qQdkc5TQUENkYzIy',   // ссылка на канал
  channelName: 'AvenorClick',                       // как канал показывается в тексте
  managerUrl: 'https://t.me/dsfgwqasdw',          // чат менеджера
  botUrl: 'https://t.me/CoinClickTest_Bot',       // бот с Mini App
  // прямая ссылка на Mini App из BotFather (/newapp): https://t.me/<бот>/<short name>
  // по ней Telegram передаёт приглашение (startapp) в игру
  appUrl: 'https://t.me/CoinClickTest_Bot/play',
  // адрес реферального сервера (Cloudflare Worker), например https://coinclick-api.<аккаунт>.workers.dev
  // VPS обслуживает API и игру на одном домене
  apiUrl: location.origin
};
