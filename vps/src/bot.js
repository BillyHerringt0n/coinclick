// Telegram-бот на grammY: команда /start и проверка подписки через getChatMember.

import { Bot } from 'grammy';

export function makeBot(cfg) {
  const bot = new Bot(cfg.BOT_TOKEN);

  bot.command('start', async ctx => {
    const kb = cfg.APP_URL
      ? { inline_keyboard: [[{ text: '🎮 Играть', url: cfg.APP_URL }]] }
      : undefined;
    await ctx.reply('Добро пожаловать в CoinClick! Открой игру кнопкой ниже.', { reply_markup: kb });
  });

  bot.catch(err => console.error('[bot]', err.error?.description || err.message || err));
  return bot;
}

// Подписан ли пользователь на канал. Бот должен быть админом канала.
export async function isSubscribed(bot, chatId, userId) {
  if (!chatId) return { subscribed: false, error: 'no_channel' };
  try {
    const m = await bot.api.getChatMember(chatId, userId);
    const st = m.status;
    const subscribed =
      st === 'creator' || st === 'administrator' || st === 'member' ||
      (st === 'restricted' && m.is_member === true);
    return { subscribed };
  } catch (e) {
    return { subscribed: false, error: 'tg', desc: e.description || String(e) };
  }
}
