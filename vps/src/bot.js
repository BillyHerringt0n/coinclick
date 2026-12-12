// Telegram-бот на grammY: команда /start и проверка подписки через getChatMember.

import { Bot } from 'grammy';

export function makeBot(cfg, contact) {
  const bot = new Bot(cfg.BOT_TOKEN);

  bot.command('id',ctx=>{
    if(ctx.chat.type==='private')return ctx.reply('Ваш Telegram ID: '+ctx.from.id);
  });
  bot.callbackQuery('notify:on', async ctx=>{
    if(ctx.chat?.type!=='private')return ctx.answerCallbackQuery();
    contact(ctx.from,true);
    await ctx.answerCallbackQuery({text:'Напоминания включены. Отписаться — /stop',show_alert:true});
  });
  for (const [command,enabled] of [['notify',true],['stop',false]]) {
    bot.command(command,async ctx=>{
      if(ctx.chat.type!=='private')return;
      contact(ctx.from,enabled);
      await ctx.reply(enabled?'Напоминания включены. Отключить — /stop':'Рассылка отключена. Подписаться — /notify');
    });
  }
  bot.command('start', async ctx => {
    if(ctx.chat.type==='private')contact(ctx.from);
    const kb={inline_keyboard:[]};
    if(cfg.APP_URL)kb.inline_keyboard.push([{text:'🎮 Играть',url:cfg.APP_URL}]);
    if(ctx.chat.type==='private')kb.inline_keyboard.push([{text:'Включить напоминания',callback_data:'notify:on'}]);
    await ctx.reply('Добро пожаловать в AvenorClick! Открой игру кнопкой ниже. Подписаться на напоминания — /notify, отключить — /stop.', { reply_markup: kb });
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
