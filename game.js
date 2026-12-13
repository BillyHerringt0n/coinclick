(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const CFG = Object.assign({
    channelUrl: 'https://t.me/your_channel',
    channelName: '@your_channel',
    managerUrl: 'https://t.me/your_manager',
    botUrl: 'https://t.me/CoinClickTest_Bot'
  }, window.COINCLICK_CONFIG || {});

  // ---------- свежая версия ----------
  const BUILD = '20261213d';
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (!j || !j.v || j.v === BUILD) return;
      const key = 'coinclick-reload-' + j.v;
      try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (_) {}
      try { save(); } catch (_) {}
      const u = new URL(location.href);
      u.searchParams.set('_v', j.v);
      location.replace(u.toString());
    })
    .catch(() => {});

  const legacyKey = 'coinclick-save-v2';
  const account = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
  const SAVE_KEY = account ? legacyKey + ':' + account : legacyKey;
  // Attribute a legacy device save only once, without deleting the original.
  if (account) {
    try {
      const old = localStorage.getItem(legacyKey);
      if (old && !localStorage.getItem(legacyKey+':migrated') && !localStorage.getItem(SAVE_KEY)) {
        localStorage.setItem(SAVE_KEY,old);
        localStorage.setItem(legacyKey+':migrated','1');
      }
    } catch {}
  }
  const CHF_PER_COIN = 0.0001;
  const OFFLINE_CAP_H = 3;
  const WITHDRAW_MIN = 5000;
  const HEAT_DECAY_PER_S = 9;
  const LEVEL_BASE = 2000, LEVEL_GROWTH = 2;
  const PRESTIGE_BASE = 1e7, PRESTIGE_GROW = 5;
  const BIZ_COST_MULT = 1.22;
  const BIZ_MILESTONES = [25, 50, 100, 200];
  const PRESTIGE_MAX = 10;
  const DAY = 864e5;

  const tr = s => (window.I18N ? window.I18N.t(s) : s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const logoSvg = () => '<svg class="logo" aria-hidden="true"><use href="#logo"/></svg>';
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const sumVals = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);

  // ---------- данные ----------
  const UPGRADES = [
    { id: 'tap', name: 'Сила тапа', icon: 'pointer', desc: '+0,1 к тапу за уровень', base: 20, mult: 1.3, unlockLvl: 1, apply: s => { s.tapPower += 1; } },
    { id: 'crit', name: 'Критический удар', icon: 'zap', desc: '+2% шанса крита (×7 монет)', base: 150, mult: 1.9, unlockLvl: 2, max: 25, apply: s => { s.critChance += 0.02; } },
    { id: 'multi', name: 'Комбо', icon: 'hand', desc: '+4% шанса двойного тапа', base: 500, mult: 1.9, unlockLvl: 4, max: 20, apply: s => { s.multitouch += 1; } },
    { id: 'grip', name: 'Хватка', icon: 'dumbbell', desc: '×1,5 к силе тапа за уровень', base: 5000, mult: 10, unlockLvl: 6, apply: s => { s.tapMult *= 1.5; } },
    { id: 'sync', name: 'Синергия', icon: 'sparkles', desc: 'Каждый тап: +1% дохода бизнесов в секунду', base: 5e5, mult: 4, unlockLvl: 10, max: 10, apply: s => { s.sync += 1; } }
  ];
  const BUSINESSES = [
    { id: 'savings', name: 'Сберегательный счёт', icon: 'safe', perHour: 900, base: 1200, unlockLvl: 2 },
    { id: 'deposit', name: 'Депозит', icon: 'card', perHour: 5000, base: 1.6e4, unlockLvl: 4 },
    { id: 'fund', name: 'Инвестфонд', icon: 'trending', perHour: 4.5e4, base: 2.3e5, unlockLvl: 6 },
    { id: 'bank', name: 'Мини-банк', icon: 'landmark', perHour: 4.5e5, base: 3.6e6, unlockLvl: 9 },
    { id: 'exchange', name: 'Биржа', icon: 'chart', perHour: 5e6, base: 6e7, unlockLvl: 12 },
    { id: 'holding', name: 'Холдинг', icon: 'coins', perHour: 6.25e7, base: 1.25e9, unlockLvl: 16 },
    { id: 'fintech', name: 'Финтех-корпорация', icon: 'rocket', perHour: 1e9, base: 3.2e10, unlockLvl: 20 },
    { id: 'world', name: 'Мировой банк', icon: 'crown', perHour: 2e10, base: 9.6e11, unlockLvl: 25 }
  ];
  const INVESTMENTS = [
    { id: 'inv1', name: 'Глобальный бонус', icon: 'percent', desc: '+10% ко всему доходу', base: 5e4, mult: 2.2, unlockLvl: 7 },
    { id: 'inv2', name: 'Сила Heat', icon: 'flame', desc: '+0,1 к множителю Heat', base: 2e5, mult: 2.5, unlockLvl: 9, max: 10 }
  ];
  const THEMES = {
    mint: { acc: '127,212,180', red: '#7fd4b4', red2: '#b5edda', red3: '#4f8f7b', red4: '#255548',
      ui: ['#08090d', '#0e1015', '#12151c', '#171b23', '#262b35', '#333a46'] },
    blue: { acc: '45,127,232', red: '#2d7fe8', red2: '#5aa3ff', red3: '#1c5fc0', red4: '#173e73',
      ui: ['#080b12', '#0e1320', '#121a29', '#182234', '#212c42', '#2c3a55'] },
    violet: { acc: '139,77,230', red: '#8b4de6', red2: '#b07bff', red3: '#6a30c4', red4: '#3f1d70',
      ui: ['#0b0912', '#120f1e', '#181428', '#201a34', '#2a2342', '#362d54'] }
  };
  const UI_VARS = ['--bg', '--bg2', '--card', '--card2', '--line', '--line2'];
  const SKINS = {
    coins: [
      { id: 'c-gold', name: 'Aurum', price: 0, pal: ['#ffe08a', '#e8a920', '#a86f00', '#5c3c00', '#f5c451'] },
      { id: 'c-red', name: 'Scarlet', price: 2500, pal: ['#ff9aa0', '#e5323d', '#8e161e', '#4a0a0f', '#ff5a63'] },
      { id: 'c-obs', name: 'Obsidian', price: 6000, pal: ['#d4d4de', '#7a7a8a', '#2a2a33', '#15151a', '#d4d4de'] },
      { id: 'c-green', name: 'Emerald', price: 18000, pal: ['#a8f7cb', '#22b866', '#0b6b39', '#053d20', '#34d17a'] }
    ],
    button: [
      { id: 'b-red', name: 'Под тему', price: 0, bg: 'theme' },
      { id: 'b-obs', name: 'Obsidian', price: 4000, bg: 'obsidian' },
      { id: 'b-gold', name: 'Aurum', price: 12000, bg: 'gold' },
      { id: 'b-azure', name: 'Azure', price: 20000, bg: 'azure' }
    ],
    interface: [
      { id: 'i-dark', name: 'Mint', price: 0, theme: 'mint' },
      { id: 'i-crimson', name: 'Ocean', price: 6000, theme: 'blue' },
      { id: 'i-violet', name: 'Violet', price: 15000, theme: 'violet' }
    ],
    effect: [
      { id: 'e-coins', name: 'Без эффекта', price: 0, icon: 'coins' },
      { id: 'e-sparks', name: 'Искры', price: 3500, icon: 'sparkles' },
      { id: 'e-stars', name: 'Звёзды', price: 10000, icon: 'star' }
    ]
  };
  const SHOP_INFO = {
    coins: ['Цвет монет', 'Меняет монеты в балансе, ценах и при тапе'],
    button: ['Главная кнопка', '«Под тему» красит кнопку в цвет темы, остальные — свой цвет'],
    interface: ['Цвет темы', 'Перекрашивает весь интерфейс и главную кнопку'],
    effect: ['Частицы при тапе', 'Что вылетает из кнопки при каждом тапе']
  };
  const ALL_SKINS = Object.values(SKINS).flat();
  const DAILY = [100, 200, 300, 500, 800, 1200, 2000];
  const dailyReward = i => Math.round(DAILY[i] + perHour() * (i + 1) * 0.1);
  const PROMO = { COINCLICK: 1000, TAPTAP: 2500, HEAT: 1500 };

  const TASKS = [
    { id: 't1', name: 'Подписаться на канал', icon: 'send', reward: 5000, goal: 1, prog: s => s.channelVisited ? 1 : 0, go: () => openChannel() },
    { id: 't3', name: 'Сделать 100 тапов', icon: 'pointer', reward: 1500, goal: 100, prog: s => s.taps, go: () => go('play') },
    { id: 't2', name: 'Заглянуть в магазин', icon: 'bag', reward: 1000, goal: 1, prog: s => s.visitedShop ? 1 : 0, go: () => go('shop') },
    { id: 't4', name: 'Купить 5 улучшений', icon: 'trending', reward: 1200, goal: 5, prog: s => s.purchases, go: () => { go('finance'); setFinSub('tap'); } },
    { id: 't5', name: 'Разогреть Heat до 100%', icon: 'flame', reward: 800, goal: 1, prog: s => s.heatCount, go: () => go('play') },
    { id: 't6', name: 'Открыть первый бизнес', icon: 'landmark', reward: 2000, goal: 1, prog: s => sumVals(s.businesses), go: () => { go('finance'); setFinSub('portfolio'); } },
    { id: 't7', name: 'Пригласить друга', icon: 'users', reward: 1000, goal: 1, prog: s => s.refs, go: () => invite() },
    { id: 't8', name: 'Сделать 1.000 тапов', icon: 'target', reward: 5000, goal: 1000, prog: s => s.taps, go: () => go('play') }
  ];

  const ACH = [
    { id: 'tap1', icon: 'pointer', name: 'Первые шаги', desc: 'Сделай 100 тапов', m: 'taps', goal: 100, reward: 200 },
    { id: 'tap2', icon: 'pointer', name: 'Быстрые пальцы', desc: 'Сделай 1.000 тапов', m: 'taps', goal: 1000, reward: 1000 },
    { id: 'tap3', icon: 'hand', name: 'Машина для тапов', desc: 'Сделай 10.000 тапов', m: 'taps', goal: 10000, reward: 10000 },
    { id: 'earn1', icon: 'coins', name: 'Первый капитал', desc: 'Заработай 1.000 ¢', m: 'earned', goal: 1e4, reward: 1000 },
    { id: 'earn2', icon: 'coins', name: 'Сотня тысяч', desc: 'Заработай 10.000 ¢', m: 'earned', goal: 1e5, reward: 5000 },
    { id: 'earn3', icon: 'crown', name: 'Миллионер', desc: 'Заработай 1.000.000 ¢', m: 'earned', goal: 1e7, reward: 50000 },
    { id: 'earn4', icon: 'crown', name: 'Миллиардер', desc: 'Заработай 1.000.000.000 ¢', m: 'earned', goal: 1e10, reward: 5e7 },
    { id: 'lvl1', icon: 'trending', name: 'Растущий', desc: 'Достигни 5 уровня', m: 'level', goal: 5, reward: 1000 },
    { id: 'lvl2', icon: 'trending', name: 'Опытный', desc: 'Достигни 15 уровня', m: 'level', goal: 15, reward: 10000 },
    { id: 'crit1', icon: 'zap', name: 'Меткий', desc: 'Нанеси 50 критов', m: 'crits', goal: 50, reward: 1500 },
    { id: 'heat1', icon: 'flame', name: 'Перегрев', desc: 'Разогрей Heat до 100%', m: 'heat', goal: 1, reward: 300 },
    { id: 'heat2', icon: 'flame', name: 'Горячая рука', desc: 'Перегрей Heat 25 раз', m: 'heat', goal: 25, reward: 5000 },
    { id: 'buy1', icon: 'dumbbell', name: 'Апгрейдер', desc: 'Купи 10 улучшений', m: 'purchases', goal: 10, reward: 2000 },
    { id: 'biz1', icon: 'landmark', name: 'Предприниматель', desc: 'Открой первый бизнес', m: 'biz', goal: 1, reward: 500 },
    { id: 'biz2', icon: 'landmark', name: 'Магнат', desc: 'Набери 15 уровней бизнесов', m: 'biz', goal: 15, reward: 15000 },
    { id: 'skin1', icon: 'palette', name: 'Коллекционер', desc: 'Собери 6 скинов', m: 'skins', goal: 6, reward: 3000 },
    { id: 'str1', icon: 'calendar', name: 'Постоянство', desc: 'Стрик входа 3 дня', m: 'streak', goal: 3, reward: 800 },
    { id: 'str2', icon: 'calendar', name: 'Неделя подряд', desc: 'Стрик входа 7 дней', m: 'streak', goal: 7, reward: 5000 },
    { id: 'days1', icon: 'clock', name: 'Старожил', desc: 'Играй 5 разных дней', m: 'days', goal: 5, reward: 2000 },
    { id: 'pres1', icon: 'rocket', name: 'Перерождение', desc: 'Переродись в первый раз', m: 'prestige', goal: 1, reward: 10000 },
    { id: 'share1', icon: 'users', name: 'Амбассадор', desc: 'Пригласи друга в игру', m: 'refs', goal: 1, reward: 1000 }
  ];

  // ---------- состояние ----------
  const freshState = () => ({
    ver: 3,
    coins: 0, totalEarned: 0, taps: 0,
    tapPower: 1, critChance: 0, multitouch: 1, tapMult: 1, sync: 0,
    heat: 0,
    upgrades: {}, businesses: {}, investments: {},
    prestigeMult: 0, prestigeCount: 0, runEarned: 0, bestRun: 0,
    dailyDay: 0, lastDaily: 0, streak: 0, bestStreak: 0,
    refs: 0, shares: 0, crits: 0, heatCount: 0, purchases: 0,
    daysPlayed: 0, lastDayKey: '',
    channelVisited: false, visitedShop: false,
    taskDone: {}, achievements: {}, promoUsed: {}, recipients: [],
    owned: ['c-gold', 'b-red', 'i-dark', 'e-coins'],
    equipped: { coins: 'c-gold', button: 'b-red', interface: 'i-dark', effect: 'e-coins' },
    sound: true, vibration: true, anim: true, lang: 'ru',
    uid: String(Math.floor(1e6 + Math.random() * 9e6)),
    lastSeen: Date.now()
  });
  const RUN_KEYS = ['coins', 'tapPower', 'critChance', 'multitouch', 'tapMult', 'sync', 'heat', 'upgrades', 'businesses', 'investments', 'runEarned'];

  let state = freshState();
  load();
  let screen = 'play', finSub = 'tap', shopCat = 'coins', buyMode = 'x1', effect = 'e-coins';
  let toastTimer, rainTimer;
  const sigs = {};

  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (_) { raw = null; }
    if (!raw || typeof raw !== 'object') return;
    const s = freshState();
    for (const k of Object.keys(s)) {
      const d = s[k], v = raw[k];
      if (v === undefined || v === null) continue;
      if (Array.isArray(d)) { if (Array.isArray(v)) s[k] = v.slice(); }
      else if (typeof d === 'object') { if (typeof v === 'object' && !Array.isArray(v)) s[k] = { ...d, ...v }; }
      else if (typeof d === typeof v) s[k] = (typeof v === 'number' && !Number.isFinite(v)) ? d : v;
    }
    if (Array.isArray(raw.tasks)) raw.tasks.forEach(t => { if (t && t.done && t.id) s.taskDone[t.id] = true; });
    if ((raw.ver || 1) < 2) s.equipped.coins = 'c-gold';
    if ((raw.ver || 1) < 3) s.tapMult = Math.pow(1.5, s.upgrades.grip || 0);
    s.ver = 3;
    s.owned = Array.from(new Set([...freshState().owned, ...s.owned.filter(id => ALL_SKINS.some(x => x.id === id))]));
    for (const cat of Object.keys(SKINS)) {
      if (!s.owned.includes(s.equipped[cat]) || !SKINS[cat].some(x => x.id === s.equipped[cat])) s.equipped[cat] = freshState().equipped[cat];
    }
    state = s;
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {} }

  // ---------- форматирование ----------
  const trimZ = s => s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  const num = n => {
    n = Number(n) || 0;
    if (n >= 1e12) return trimZ((n / 1e12).toFixed(n >= 1e13 ? 0 : 2)) + 'T';
    if (n >= 1e9) return trimZ((n / 1e9).toFixed(n >= 1e10 ? 0 : 2)) + 'B';
    if (n >= 1e6) return trimZ((n / 1e6).toFixed(n >= 1e7 ? 0 : 2)) + 'M';
    if (n >= 1e4) return trimZ((n / 1e3).toFixed(n >= 1e5 ? 0 : 1)) + 'K';
    if (n < 100 && n % 1 > 0.05) return trimZ(n.toFixed(1));
    return String(Math.floor(n));
  };
  const group = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const fmtInt = n => group(String(Math.floor(Number(n) || 0)));
  const UNIT = 0.1;
  const ruDec = (v, d, min = 0) => {
    const [i, f = ''] = (Math.floor(v * 10 ** d + 1e-6) / 10 ** d).toFixed(d).split('.');
    let frac = f.replace(/0+$/, '');
    if (frac.length < min) frac = f.slice(0, min);
    return group(i) + (frac ? ',' + frac : '');
  };
  const fmtCHF = n => {
    const v = (Number(n) || 0) * UNIT * CHF_PER_COIN;
    return (v >= 1000 ? fmtInt(v) : ruDec(v, 2, 2)) + ' CHF';
  };
  const fmtC = n => ruDec((Number(n) || 0) * UNIT, 2, 2);
  const numC = n => { const v = (Number(n) || 0) * UNIT; return v >= 1e4 ? num(v).replace('.', ',') : ruDec(v, v < 10 ? 2 : 1); };
  const COIN = '<span class="price-coin"><svg class="logo"><use href="#logo"/></svg></span>';

  // ---------- расчёты ----------
  const prestigeFactor = () => 1 + state.prestigeMult / 100;
  const invIncome = () => 1 + (state.investments.inv1 || 0) * 0.10;
  const bizBoost = lvl => Math.pow(2, BIZ_MILESTONES.filter(m => lvl >= m).length);
  const nextMilestone = lvl => BIZ_MILESTONES.find(m => lvl < m);
  const heatBonus = () => 0.5 + (state.investments.inv2 || 0) * 0.1;
  const heatMult = () => 1 + Math.min(state.heat, 100) / 100 * heatBonus();
  const comboChance = () => Math.min(0.8, (state.multitouch - 1) * 0.04);
  const bizHour = b => { const l = state.businesses[b.id] || 0; return b.perHour * l * bizBoost(l); };
  const perHour = () => BUSINESSES.reduce((h, b) => h + bizHour(b), 0) * prestigeFactor() * invIncome();
  const perSecond = () => perHour() / 3600;
  const perTap = () => state.tapPower * state.tapMult * prestigeFactor() * invIncome() + perSecond() * state.sync * 0.01;
  const levelNeed = l => LEVEL_BASE * (Math.pow(LEVEL_GROWTH, l - 1) - 1);
  const playerLevel = () => 1 + Math.floor(Math.log(1 + state.totalEarned / LEVEL_BASE) / Math.log(LEVEL_GROWTH) + 1e-9);
  const levelBounds = () => { const l = playerLevel(); return [levelNeed(l), levelNeed(l + 1)]; };
  const levelProgress = () => { const [a, b] = levelBounds(); return Math.min(1, Math.max(0, (state.totalEarned - a) / (b - a))); };
  const toNextLevel = () => Math.max(0, levelBounds()[1] - state.totalEarned);
  const prestigeNeed = () => PRESTIGE_BASE * Math.pow(PRESTIGE_GROW, state.prestigeCount);
  const runProgress = () => Math.min(1, state.runEarned / prestigeNeed());
  const prestigeGain = () => 20 * (state.prestigeCount + 1);
  const lvlCost = (base, mult, l) => Math.ceil(base * Math.pow(mult, l));
  function bulk(base, mult, lvl, max, mode = buyMode) {
    const cap = max != null ? Math.max(0, max - lvl) : Infinity;
    if (cap === 0) return { n: 0, cost: 0, maxed: true };
    if (mode === 'max') {
      let n = 0, cost = 0;
      while (n < cap && n < 500) { const c = lvlCost(base, mult, lvl + n); if (cost + c > state.coins) break; cost += c; n++; }
      return n ? { n, cost } : { n: 1, cost: lvlCost(base, mult, lvl) };
    }
    const want = Math.min(mode === 'x10' ? 10 : 1, cap);
    let cost = 0; for (let i = 0; i < want; i++) cost += lvlCost(base, mult, lvl + i);
    return { n: want, cost };
  }
  const upQuote = u => bulk(u.base, u.mult, state.upgrades[u.id] || 0, u.max);
  const bizQuote = b => bulk(b.base, BIZ_COST_MULT, state.businesses[b.id] || 0, null);
  const invQuote = i => bulk(i.base, i.mult, state.investments[i.id] || 0, i.max, 'x1');
  const metric = {
    taps: () => state.taps, earned: () => state.totalEarned, level: () => playerLevel(), crits: () => state.crits,
    heat: () => state.heatCount, purchases: () => state.purchases, biz: () => sumVals(state.businesses),
    skins: () => state.owned.length, streak: () => state.bestStreak, days: () => state.daysPlayed,
    prestige: () => state.prestigeCount, shares: () => state.shares, refs: () => state.refs
  };

  function earn(x) {
    state.coins += x; state.totalEarned += x; state.runEarned += x;
    if (state.runEarned > state.bestRun) state.bestRun = state.runEarned;
  }

  // ---------- Telegram ----------
  const tg = (window.Telegram && window.Telegram.WebApp) || null;
  const inTG = !!(tg && tg.initData);
  const tgUser = inTG && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
  function initTelegram() {
    if (!inTG) return;
    try {
      tg.ready(); tg.expand();
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tg.setHeaderColor) tg.setHeaderColor(THEMES.mint.ui[0]);
      if (tg.setBackgroundColor) tg.setBackgroundColor(THEMES.mint.ui[0]);
      fitScreen();
      if (tg.onEvent) tg.onEvent('viewportChanged', fitScreen);
    } catch (_) {}
  }
  const DESIGN_W = 390, DESIGN_H = 740, Z_MIN = 0.88, Z_MAX = 1.15;
  let uiZ = 1;
  function fitScreen() {
    const root = document.documentElement;
    const h = (inTG && (tg.viewportStableHeight || tg.viewportHeight)) || window.innerHeight;
    const w = Math.min(window.innerWidth || DESIGN_W, 450);
    uiZ = Math.max(Z_MIN, Math.min(Z_MAX, w / DESIGN_W, h / DESIGN_H));
    uiZ = Math.round(uiZ * 100) / 100;
    root.style.setProperty('--z', uiZ);
    root.style.setProperty('--app-h', h + 'px');
    fitPlay();
  }
  function fitPlay() {
    const root = document.documentElement, play = document.getElementById('screen-play');
    if (!play || !play.classList.contains('active')) return;
    const LV = ['c1', 'c2', 'c3'];
    LV.forEach(c => root.classList.remove(c));
    for (const c of LV) {
      if (play.scrollHeight <= play.clientHeight + 1) break;
      root.classList.add(c);
    }
  }
  fitScreen();
  window.addEventListener('resize', fitScreen);
  function haptic(kind) {
    if (!state.vibration) return;
    try {
      if (!inTG || !tg.HapticFeedback) return;
      if (kind === 'crit') tg.HapticFeedback.impactOccurred('medium');
      else if (kind === 'success') tg.HapticFeedback.notificationOccurred('success');
      else if (kind === 'buy') tg.HapticFeedback.impactOccurred('rigid');
      else tg.HapticFeedback.impactOccurred('light');
    } catch (_) {}
  }
  function openLink(url) {
    try {
      if (inTG && /^https:\/\/t\.me\//.test(url)) return tg.openTelegramLink(url);
      if (inTG) return tg.openLink(url);
    } catch (_) {}
    window.open(url, '_blank', 'noopener');
  }
  const userName = () => tgUser ? ([tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || tgUser.username || 'Игрок') : 'Игрок';
  const userId = () => String(tgUser ? tgUser.id : state.uid);
  function fillAvatar(box) {
    box.replaceChildren();
    if (tgUser && tgUser.photo_url) {
      const img = el('img'); img.src = tgUser.photo_url; img.alt = ''; img.referrerPolicy = 'no-referrer';
      img.onerror = () => { box.innerHTML = logoSvg(); };
      box.appendChild(img);
    } else if (tgUser && (tgUser.first_name || tgUser.username)) {
      box.textContent = (tgUser.first_name || tgUser.username).trim().charAt(0).toUpperCase();
    } else box.innerHTML = logoSvg();
  }

  // ---------- звук / тост ----------
  let audioCtx = null;
  function tickSound(freq = 520) {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.05, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
      o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.1);
    } catch (_) {}
  }
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ---------- навигация ----------
  function go(name) {
    screen = name;
    if (name === 'shop' && !state.visitedShop) { state.visitedShop = true; save(); }
    if (name === 'bonus') syncRefs();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    closeSheet();
    render(true);
    if (name === 'play') fitPlay();
  }
  function setFinSub(sub) {
    finSub = sub;
    document.querySelectorAll('#finSubtabs .subtab').forEach(x => x.classList.toggle('active', x.dataset.sub === sub));
    document.querySelectorAll('#screen-finance .subpanel').forEach(p => p.classList.toggle('active', p.dataset.panel === sub));
  }
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => go(t.dataset.tab)));
  document.querySelectorAll('#finSubtabs .subtab').forEach(b => b.addEventListener('click', () => setFinSub(b.dataset.sub)));
  document.querySelectorAll('#shopTabs .subtab').forEach(b => b.addEventListener('click', () => {
    shopCat = b.dataset.cat;
    document.querySelectorAll('#shopTabs .subtab').forEach(x => x.classList.toggle('active', x === b));
    renderShop(true);
  }));
  document.querySelectorAll('.buy-seg button').forEach(b => b.addEventListener('click', () => {
    buyMode = b.dataset.mode;
    document.querySelectorAll('.buy-seg button').forEach(x => x.classList.toggle('active', x.dataset.mode === buyMode));
    renderFinance(true);
  }));

  // ---------- скины ----------
  function applySkins() {
    const root = document.documentElement.style;
    const find = cat => SKINS[cat].find(x => x.id === state.equipped[cat]) || SKINS[cat][0];
    const th = THEMES[find('interface').theme];
    document.documentElement.toggleAttribute('data-mint', th === THEMES.mint);
    root.setProperty('--acc', th.acc); root.setProperty('--red', th.red); root.setProperty('--red2', th.red2);
    root.setProperty('--red3', th.red3); root.setProperty('--red4', th.red4);
    UI_VARS.forEach((v, i) => root.setProperty(v, th.ui[i]));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = th.ui[0];
    if (inTG) { try { tg.setHeaderColor && tg.setHeaderColor(th.ui[0]); tg.setBackgroundColor && tg.setBackgroundColor(th.ui[0]); } catch (_) {} }
    const c = find('coins').pal;
    root.setProperty('--coin-hi', c[0]); root.setProperty('--coin', c[1]); root.setProperty('--coin-lo', c[2]); root.setProperty('--coin-ink', c[3]); root.setProperty('--coin-sym', c[4]);
    const bs = find('button');
    $('tapBtn').dataset.finish = bs.bg;
    $('tapBtn').querySelector('.main-btn').innerHTML = keyFace('play');
    effect = find('effect').id;
  }
  function applyPrefs() { document.body.classList.toggle('no-anim', !state.anim); }

  // ---------- Heat ----------
  function addHeat(amount) {
    const before = state.heat;
    state.heat = Math.min(100, state.heat + amount);
    if (before < 100 && state.heat >= 100) {
      state.heatCount++;
      haptic('success');
      toast('HEAT 100% — множитель ×' + (1 + heatBonus()).toFixed(1) + '!');
    }
  }
  const tickHeat = dt => { if (state.heat > 0) state.heat = Math.max(0, state.heat - HEAT_DECAY_PER_S * dt); };

  // ---------- эффекты ----------
  function spawnTapFx(kind, gain, pt) {
    const p = $('particles');
    const oldest = p.querySelectorAll('.p-fx');
    if (oldest.length >= 2) oldest[0].remove();
    const r = p.getBoundingClientRect();
    const side = p.lastSide ? -p.lastSide : pt ? (pt.x - r.left < r.width / 2 ? 1 : -1) : (Math.random() < 0.5 ? -1 : 1);
    p.lastSide = side;
    const cx = p.offsetWidth / 2, cy = p.offsetHeight / 2;
    const x = cx + side * cx * .43, y = cy * .79;
    const txt = el('span', 'p-fx' + (kind ? ' ' + kind : ''));
    txt.textContent = (kind === 'crit' ? 'КРИТ +' : kind === 'double' ? '×2 +' : '+') + numC(gain);
    txt.style.left = x + 'px'; txt.style.top = y + 'px';
    txt.style.setProperty('--dx', (side * (6 + Math.random() * 14)) + 'px');
    txt.style.setProperty('--dy', -cy * .34 + 'px');
    p.appendChild(txt);
    txt.addEventListener('animationend', () => txt.remove());
    setTimeout(() => txt.remove(), 1700);
    const cls = effect === 'e-sparks' ? 'fx-spark' : effect === 'e-stars' ? 'fx-star' : '';
    const n = !cls ? 0 : kind === 'crit' ? 9 : kind === 'double' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const c = el('div', cls);
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 70;
      c.style.setProperty('--dx', Math.cos(a) * d + 'px');
      c.style.setProperty('--dy', Math.sin(a) * d + 'px');
      c.style.setProperty('--rot', (a * 180 / Math.PI + 90) + 'deg');
      p.appendChild(c);
      setTimeout(() => c.remove(), 950);
    }
  }
  const RAIN_AFTER = 3, RAIN_HEAT = 95;
  let hotFor = 0, rainAcc = 0;
  let coinTpl = null;
  function dropCoin() {
    const rain = $('rain');
    if (rain.childElementCount >= 24) return;
    if (!coinTpl) {
      coinTpl = el('span', 'r-coin');
      coinTpl.innerHTML = `<span class="r-spin"><i class="r-edge e1"></i><i class="r-edge e2"></i><i class="r-edge e3"></i><span class="r-side back">${logoSvg()}</span><span class="r-side front">${logoSvg()}</span></span>`;
    }
    const c = coinTpl.cloneNode(true);
    const t = 1.6 + Math.random() * 1.1;
    c.style.left = (Math.random() * 92) + '%';
    c.style.setProperty('--t', t.toFixed(2) + 's');
    c.style.setProperty('--s', (0.7 + Math.random() * 0.45).toFixed(2));
    c.style.setProperty('--f', (0.7 + Math.random() * 0.9).toFixed(2) + 's');
    c.style.setProperty('--sway', (Math.random() * 60 - 30).toFixed(0) + 'px');
    c.style.setProperty('--r0', (Math.random() * 40 - 20).toFixed(0) + 'deg');
    c.style.setProperty('--r1', (Math.random() * 120 - 60).toFixed(0) + 'deg');
    c.addEventListener('animationend', e => { if (e.target === c) c.remove(); });
    rain.appendChild(c);
    setTimeout(() => c.remove(), t * 1000 + 300);
  }
  function rainStep(dt) {
    hotFor = state.heat >= RAIN_HEAT ? hotFor + dt : 0;
    if (hotFor < RAIN_AFTER || !state.anim || screen !== 'play') return;
    rainAcc += dt;
    while (rainAcc >= 0.15) { rainAcc -= 0.15; dropCoin(); }
  }

  // ---------- тап ----------
  const TAP_LIMIT = 12, tapTimes = [];
  function doTap(pt) {
    const now = performance.now();
    while (tapTimes.length && now - tapTimes[0] > 1000) tapTimes.shift();
    if (tapTimes.length >= TAP_LIMIT) return;
    tapTimes.push(now);
    const crit = Math.random() < state.critChance;
    const dbl = !crit && Math.random() < comboChance();
    const gain = Math.max(1, Math.round(perTap() * (crit ? 7 : dbl ? 2 : 1) * heatMult() * 10) / 10);
    earn(gain); state.taps++;
    if (crit) state.crits++;
    addHeat(8);
    spawnTapFx(crit ? 'crit' : dbl ? 'double' : '', gain, pt);
    haptic(crit ? 'crit' : 'tap');
    tickSound(crit ? 760 : dbl ? 640 : 480 + Math.random() * 60);
    renderPlay();
  }
  const tapBtn = $('tapBtn');
  const heldInputs = new Set();
  let pressStart, releaseTimer;
  function press(input) {
    clearTimeout(releaseTimer);
    heldInputs.add(input);
    pressStart = performance.now();
    tapBtn.classList.add('pressed');
  }
  function release(input) {
    if (!heldInputs.delete(input) || heldInputs.size) return;
    // Keep even a very short tap visible for the full downstroke.
    releaseTimer = setTimeout(() => tapBtn.classList.remove('pressed'),
      Math.max(0, 60 - (performance.now() - pressStart)));
  }
  function resetPress() {
    clearTimeout(releaseTimer);
    heldInputs.clear();
    tapBtn.classList.remove('pressed');
  }
  window.addEventListener('blur', resetPress);
  tapBtn.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    tapBtn.setPointerCapture(e.pointerId);
    press(e.pointerId);
    doTap({ x: e.clientX, y: e.clientY });
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    tapBtn.addEventListener(event, e => release(e.pointerId));
  }
  tapBtn.addEventListener('contextmenu', e => e.preventDefault());
  tapBtn.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (e.repeat) return;
    press(e.key);
    doTap();
  });
  tapBtn.addEventListener('keyup', e => release(e.key));
  tapBtn.addEventListener('blur', resetPress);
  // Screen readers activate a button without a pointer event.
  tapBtn.addEventListener('click', e => { if (e.detail === 0) doTap(); });

  // ---------- уведомления ----------
  const dailyBroken = () => state.lastDaily && Date.now() - state.lastDaily > 2 * DAY;
  const dailyReady = () => !state.lastDaily || Date.now() - state.lastDaily >= DAY;
  const taskReady = t => !state.taskDone[t.id] && t.prog(state) >= t.goal;
  function notices() {
    const out = [];
    if (dailyReady()) out.push({ icon: 'calendar', text: 'Ежедневная награда ждёт тебя', fn: () => go('bonus') });
    const ready = TASKS.filter(taskReady).length;
    if (ready) out.push({ icon: 'target', text: `Готово к получению заданий: ${ready}`, fn: () => go('bonus') });
    if (!state.taskDone.t1) out.push({ icon: 'send', text: `Подпишись на канал — +${numC(TASKS[0].reward)} ¢`, fn: openChannel });
    if (runProgress() >= 1 && state.prestigeCount < PRESTIGE_MAX) out.push({ icon: 'rocket', text: 'Доступно перерождение', fn: () => { go('finance'); setFinSub('capital'); } });
    return out;
  }

  // ---------- рендер: игра ----------
  function renderPlay() {
    const balTxt = fmtC(state.coins), balEl = $('balanceMain');
    if (balEl.textContent !== balTxt) {
      const parts = balTxt.split(',');
      const decimals = document.createElement('span');
      decimals.textContent = parts.length > 1 ? ',' + parts[1] : '';
      balEl.replaceChildren(parts[0], decimals);
      balEl.parentElement.style.fontSize = Math.min(40, Math.floor(392 / (balTxt.length + 1))) + 'px';
    }
    document.querySelectorAll('.js-bal').forEach(e => { e.textContent = numC(state.coins); });
    $('balanceFiat').textContent = fmtCHF(state.coins);
    $('statPerTap').textContent = '+' + numC(Math.max(1, Math.round(perTap() * 10) / 10));
    $('statPerHour').textContent = numC(perHour());
    $('statCrit').textContent = Math.round(state.critChance * 100) + '%';
    const heat = Math.round(state.heat);
    $('btnStage').classList.toggle('hot', heat >= 100);
    $('heatWrap').classList.toggle('warm', heat > 0);
    $('heatWrap').classList.toggle('hot', heat >= 100);
    $('heatMult').textContent = '×' + heatMult().toFixed(1).replace('.', ',');
    $('heatMult').classList.toggle('hot', heat >= 100);
    const lvl = playerLevel(), lp = Math.round(levelProgress() * 100);
    $('levelBadge').textContent = lvl;
    $('levelName').textContent = 'Уровень ' + lvl;
    $('levelFill').style.width = lp + '%';
    $('levelPct').textContent = lp + '%';
    $('avatarRing').style.background = `conic-gradient(var(--red) 0 ${lp}%, var(--line2) ${lp}% 100%)`;
    const can = state.coins >= WITHDRAW_MIN;
    $('withdrawBtn').classList.toggle('locked', !can);
    $('withdrawLabel').textContent = can ? 'Вывести' : 'Нужно ' + numC(WITHDRAW_MIN) + ' ¢';
    const n = notices();
    $('bellDot').classList.toggle('on', n.length > 0);
    $('channelDot').classList.toggle('on', !state.taskDone.t1);
    $('bonusDot').classList.toggle('on', dailyReady() || TASKS.some(taskReady));
  }

  // ---------- рендер: финансы ----------
  function rowHTML(icon, tone, name, level, desc) {
    return `<div class="up-ico ${tone}">${ic(icon)}</div><div class="up-body"><strong>${name}${level != null ? `<span class="lvl-pill">ур. ${level}</span>` : ''}</strong><span class="desc">${desc}</span></div>`;
  }
  function buyBtn(locked, q, apply, freq) {
    const b = el('button', 'up-buy');
    if (locked) { b.innerHTML = ic('lock'); b.disabled = true; return b; }
    if (q.maxed) { b.textContent = 'MAX'; b.classList.add('owned'); b.disabled = true; return b; }
    b.innerHTML = `${COIN}${numC(q.cost)}${q.n > 1 ? `<em>×${q.n}</em>` : ''}`;
    if (state.coins < q.cost) b.disabled = true; else b.classList.add('can');
    b.addEventListener('click', () => {
      if (state.coins < q.cost) return toast('Недостаточно монет');
      state.coins -= q.cost; state.purchases += q.n;
      apply(); haptic('buy'); tickSound(freq); save();
      renderFinance(true); renderPlay();
    });
    return b;
  }
  function finSig() {
    const p = [playerLevel(), buyMode, state.prestigeCount, Math.floor(runProgress() * 100)];
    UPGRADES.forEach(u => { const q = upQuote(u); p.push(q.n, q.cost <= state.coins ? 1 : 0); });
    BUSINESSES.forEach(b => { const q = bizQuote(b); p.push(q.n, q.cost <= state.coins ? 1 : 0); });
    INVESTMENTS.forEach(i => { const q = invQuote(i); p.push(q.cost <= state.coins ? 1 : 0); });
    return p.join(',');
  }
  function renderFinance(force) {
    $('fsPerTap').textContent = '+' + numC(Math.max(1, Math.round(perTap() * 10) / 10));
    $('fsCrit').textContent = Math.round(state.critChance * 100) + '%';
    $('fsCombo').textContent = Math.round(comboChance() * 100) + '%';
    $('incomeHour').textContent = numC(perHour()) + ' ¢/час';
    $('promoText').textContent = state.taskDone.t1 ? 'Новости, ивенты и промокоды' : `Подпишись и получи +${numC(TASKS[0].reward)} ¢`;
    const sig = finSig();
    if (!force && sig === sigs.fin) return;
    sigs.fin = sig;
    const lvl = playerLevel();

    const ul = $('upgradeList'); ul.replaceChildren();
    for (const u of UPGRADES) {
      const level = state.upgrades[u.id] || 0, locked = lvl < u.unlockLvl, q = upQuote(u);
      const row = el('div', 'up-row' + (locked ? ' locked' : ''));
      row.innerHTML = rowHTML(u.icon, '', u.name, level, locked ? `Откроется на уровне ${u.unlockLvl}` : u.desc);
      row.appendChild(buyBtn(locked, q, () => { state.upgrades[u.id] = level + q.n; for (let i = 0; i < q.n; i++) u.apply(state); }, 640));
      ul.appendChild(row);
    }

    const unlocked = BUSINESSES.filter(b => lvl >= b.unlockLvl).length;
    $('bizUnlocked').textContent = unlocked;
    $('bizTotal').textContent = BUSINESSES.length;
    $('bizFill').style.width = (unlocked / BUSINESSES.length * 100) + '%';
    const bl = $('bizList'); bl.replaceChildren();
    for (const b of BUSINESSES) {
      const level = state.businesses[b.id] || 0, locked = lvl < b.unlockLvl, q = bizQuote(b);
      const f = prestigeFactor() * invIncome(), unit = b.perHour * bizBoost(level) * f, nm = nextMilestone(level);
      const row = el('div', 'up-row' + (locked ? ' locked' : ''));
      row.innerHTML = rowHTML(b.icon, 'gold', b.name, level, locked ? `Откроется на уровне ${b.unlockLvl}` : `+${numC(unit)} ¢/час за уровень${level ? ` · сейчас ${numC(bizHour(b) * f)}` : ''}${nm ? ` · ×2 на ${nm} ур.` : ''}`);
      row.appendChild(buyBtn(locked, q, () => { state.businesses[b.id] = level + q.n; }, 700));
      bl.appendChild(row);
    }

    $('prestigeMult').textContent = '+' + state.prestigeMult + '%';
    $('prestigeProg').textContent = numC(state.runEarned) + ' / ' + numC(prestigeNeed());
    $('prestigeFill').style.width = (runProgress() * 100) + '%';
    const pb = $('prestigeBtn');
    const maxed = state.prestigeCount >= PRESTIGE_MAX;
    pb.disabled = runProgress() < 1 || maxed;
    pb.textContent = maxed ? 'Максимум престижа' : runProgress() >= 1 ? `Переродиться (+${prestigeGain()}%)` : `Следующий бонус: +${prestigeGain()}%`;
    $('prestigeNote').textContent = `Перерождений: ${state.prestigeCount}/${PRESTIGE_MAX}`;
    const il = $('investmentList'); il.replaceChildren();
    for (const inv of INVESTMENTS) {
      const level = state.investments[inv.id] || 0, locked = lvl < inv.unlockLvl, q = invQuote(inv);
      const row = el('div', 'up-row' + (locked ? ' locked' : ''));
      row.innerHTML = rowHTML(inv.icon, 'green', inv.name, level, locked ? `Откроется на уровне ${inv.unlockLvl}` : inv.desc);
      row.appendChild(buyBtn(locked, q, () => { state.investments[inv.id] = level + 1; }, 620));
      il.appendChild(row);
    }
  }
  $('prestigeBtn').addEventListener('click', () => {
    if (runProgress() < 1 || state.prestigeCount >= PRESTIGE_MAX) return;
    openSheet('Переродиться?', `<p>Монеты, улучшения, бизнесы и инвестиции обнулятся. Взамен ты получишь <b>+${prestigeGain()}%</b> ко всему доходу навсегда.</p><p class="note">${ic('info')}Скины, достижения, задания и статистика сохранятся.</p>`,
      [{ label: 'Переродиться', primary: true, fn: () => {
        const gain = prestigeGain();
        const fresh = freshState();
        RUN_KEYS.forEach(k => { state[k] = fresh[k]; });
        state.prestigeMult += gain; state.prestigeCount++;
        save(); haptic('success'); render(true); toast('Перерождение: +' + gain + '% к доходу');
      } }, { label: 'Отмена' }], 'rocket');
  });
  $('promoCta').addEventListener('click', () => openChannel());

  // ---------- рендер: бонусы ----------
  function bonusSig() {
    return [dailyReady(), dailyBroken(), state.dailyDay, state.streak, state.refs, refInfo ? refInfo.friends.length : -1,
      ...TASKS.map(t => state.taskDone[t.id] ? 'd' : Math.min(t.goal, Math.floor(t.prog(state))))].join();
  }
  function renderBonus(force) {
    const sig = bonusSig();
    if (!force && sig === sigs.bonus) return;
    sigs.bonus = sig;
    const ready = dailyReady(), day = dailyBroken() ? 0 : state.dailyDay;
    $('dailyStatus').textContent = 'Стрик ' + (dailyBroken() ? 0 : state.streak);
    const grid = $('dailyGrid'); grid.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const c = el('div', 'daily-cell' + (i < day ? ' done' : i === day && ready ? ' today' : ''));
      c.innerHTML = `<small>${i < day ? ic('check') : 'Д' + (i + 1)}</small><b>+${numC(dailyReward(i))}</b>`;
      grid.appendChild(c);
    }
    const db = $('dailyBtn');
    db.disabled = !ready;
    if (ready) db.textContent = `Забрать +${numC(dailyReward(day))} ¢`;
    else {
      const left = DAY - (Date.now() - state.lastDaily);
      const h = Math.floor(left / 36e5), m = Math.floor(left % 36e5 / 6e4);
      db.textContent = `Следующая награда через ${h} ч ${m} мин`;
    }
    renderRefs();

    const tl = $('taskList'); tl.replaceChildren();
    const order = [...TASKS].sort((a, b) => (state.taskDone[a.id] ? 1 : 0) - (state.taskDone[b.id] ? 1 : 0) || (taskReady(b) ? 1 : 0) - (taskReady(a) ? 1 : 0));
    for (const t of order) {
      const done = !!state.taskDone[t.id], p = Math.min(t.goal, t.prog(state)), rdy = taskReady(t);
      const row = el('div', 'up-row' + (done ? ' locked' : ''));
      row.innerHTML = `<div class="up-ico gold">${ic(done ? 'check' : t.icon)}</div><div class="up-body"><strong>${t.name}</strong><span class="desc">+${numC(t.reward)} ¢${t.goal > 1 ? ` · ${fmtInt(p)}/${fmtInt(t.goal)}` : ''}</span>${!done && t.goal > 1 ? `<div class="mini-track"><i style="width:${p / t.goal * 100}%"></i></div>` : ''}</div>`;
      const b = el('button', 'up-buy');
      if (done) { b.className = 'up-buy owned'; b.innerHTML = ic('check'); b.disabled = true; }
      else if (rdy) { b.classList.add('can'); b.textContent = 'Забрать'; b.addEventListener('click', () => claimTask(t)); }
      else { b.classList.add('go'); b.textContent = 'Перейти'; b.addEventListener('click', () => t.go()); }
      row.appendChild(b); tl.appendChild(row);
    }
    $('taskCount').textContent = `${TASKS.filter(t => state.taskDone[t.id]).length}/${TASKS.length}`;
  }
  function claimTask(t) {
    if (!taskReady(t)) return;
    state.taskDone[t.id] = true; earn(t.reward);
    save(); haptic('success'); tickSound(820);
    toast(`${t.name}: +${numC(t.reward)} ¢`);
    render(true);
  }
  $('dailyBtn').addEventListener('click', () => {
    if (!dailyReady()) return;
    if (dailyBroken()) { state.dailyDay = 0; state.streak = 0; }
    const reward = dailyReward(state.dailyDay % 7);
    earn(reward);
    state.dailyDay = (state.dailyDay + 1) % 7; state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastDaily = Date.now();
    save(); haptic('success'); tickSound(820); render(true); toast('+' + numC(reward) + ' ¢ за вход');
  });
  $('promoForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('promoInput'), code = input.value.trim().toUpperCase();
    if (!code) return toast('Введи промокод');
    if (!PROMO[code]) { haptic('crit'); return toast('Промокод не найден'); }
    if (state.promoUsed[code]) return toast('Этот промокод уже активирован');
    state.promoUsed[code] = true; earn(PROMO[code]); input.value = ''; input.blur();
    save(); haptic('success'); renderPlay(); toast(`Промокод активирован: +${numC(PROMO[code])} ¢`);
  });

  // ---------- рефералы ----------
  const API = String(CFG.apiUrl || '').replace(/\/+$/, '');
  const REF_DEF = 10000, WELCOME_DEF = 5000;
  const refOn = () => !!(API && inTG && tgUser);
  let refInfo = null, refBusy = false, refLast = 0;
  const stats = () => ({coins:state.coins,taps:state.taps,level:playerLevel()});
  async function refApi(path, data={}) {
    const r = await fetch(API + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, initData: tg.initData }), keepalive:true
    });
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  }
  async function checkSub() { return refApi('/api/sub'); }
  async function syncRefs(force) {
    if (!refOn() || refBusy || (!force && Date.now() - refLast < 15000)) return;
    refBusy = true; refLast = Date.now();
    try {
      refInfo = await refApi('/api/me',{stats:stats()});
      if(refInfo.admin && !document.getElementById('ccAdmin')) window.openControlPanel(refApi);
      state.refs = refInfo.refCount;
      if (refInfo.pending > 0) {
        const { granted } = await refApi('/api/claim');
        if (granted > 0) {
          earn(granted); haptic('success'); tickSound(820);
          toast((refInfo.isNew && refInfo.invited ? 'Бонус за приглашение: +' : 'Награда за друзей: +') + numC(granted) + ' ¢');
        }
      }
      save(); render(true);
    } catch (e) { console.warn('[ref]', e.message); }
    finally { refBusy = false; }
  }
  function renderRefs() {
    const rr = refInfo ? refInfo.refReward : REF_DEF, wb = refInfo ? refInfo.welcome : WELCOME_DEF;
    $('refCount').textContent = fmtInt(state.refs);
    $('refSub').textContent = `+${numC(rr)} ¢ за каждого друга · другу +${numC(wb)} ¢`;
    const note = $('refNote');
    note.hidden = refOn();
    note.textContent = !inTG ? 'Приглашения работают в Telegram' : 'Реферальный сервер ещё не подключён';
    const list = $('refFriends'), fr = refInfo ? refInfo.friends : [];
    list.hidden = !fr.length; list.replaceChildren();
    for (const f of fr) {
      const name = String(f.name || '').trim() || 'Игрок';
      const row = el('div', 'ref-friend');
      row.innerHTML = `<span class="ref-av" translate="no">${esc(name.charAt(0).toUpperCase())}</span><span class="ref-name" translate="no">${esc(name)}</span><span class="ref-plus">+${numC(rr)} ¢</span>`;
      list.appendChild(row);
    }
  }
  const inviteLink = () => (tgUser ? `${String(CFG.appUrl || CFG.botUrl).replace(/\/+$/, '')}?startapp=r${tgUser.id}` : '');
  function copyText(text) {
    const fallback = () => toast('Скопируй вручную: ' + text);
    try { navigator.clipboard.writeText(text).then(() => toast('Ссылка скопирована'), fallback); } catch (_) { fallback(); }
  }
  function invite() {
    const link = inviteLink(), text = tr('Играй в AvenorClick — тапай, качай бизнесы и собирай скины!');
    if (!link) return toast('Приглашать друзей можно в Telegram');
    state.shares++; save(); render(true);
    if (inTG) { openLink('https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text)); return; }
    if (navigator.share) { navigator.share({ title: 'AvenorClick', text, url: link }).catch(() => {}); return; }
    copyText(link);
  }
  $('refInvite').addEventListener('click', invite);
  $('refCopy').addEventListener('click', () => { const l = inviteLink(); if (l) copyText(l); else toast('Приглашать друзей можно в Telegram'); });

  // ---------- рендер: магазин ----------
  // A separate paint server per instance lets each preview inherit its own finish.
  function keyFace(id) {
    return `<span class="btn-face"></span>
      <svg class="mint-mark" viewBox="-53 -53 106 106" aria-hidden="true">
        <defs>
          <linearGradient id="tone-${id}" gradientUnits="userSpaceOnUse" x1="-12" y1="-44" x2="9" y2="44">
            <stop style="stop-color:var(--tone-hi)"/><stop offset=".52" style="stop-color:var(--tone)"/>
            <stop offset="1" style="stop-color:var(--tone-lo)"/>
          </linearGradient>
        </defs>
        <g transform="translate(2.24 -1.49)">
          <use href="#mintStamp" y="1.2" stroke="var(--tone-edge)"/>
          <use href="#mintStamp" y="-.5" stroke="var(--tone-hi)"/>
          <use href="#mintStamp" stroke="url(#tone-${id})"/>
        </g>
      </svg>`;
  }
  function previewHTML(cat, item) {
    if (cat === 'coins') return `<div class="skin-preview fx coin-pv" style="color:${item.pal[4]}">${logoSvg()}</div>`;
    if (cat === 'button') {
      return `<div class="main-btn tap-key key-sample" data-finish="${item.bg}" aria-hidden="true">
        ${keyFace(item.id)}
      </div>`;
    }
    if (cat === 'interface') {
      const t = THEMES[item.theme];
      return `<div class="skin-preview fx theme-pv" style="color:${t.red2};background:radial-gradient(circle at 50% 40%,${t.ui[3]},${t.ui[1]});box-shadow:0 8px 22px rgba(0,0,0,.45),inset 0 0 0 1px ${t.ui[5]}">${ic('palette')}</div>`;
    }
    return `<div class="skin-preview fx">${ic(item.icon)}</div>`;
  }
  function renderShop(force) {
    const items = SKINS[shopCat];
    const sig = [shopCat, state.equipped[shopCat], state.owned.length, ...items.map(i => state.coins >= i.price ? 1 : 0)].join();
    if (!force && sig === sigs.shop) return;
    sigs.shop = sig;
    $('shopHint').textContent = SHOP_INFO[shopCat][1];
    const grid = $('shopGrid'); grid.replaceChildren();
    for (const item of items) {
      const owned = state.owned.includes(item.id), equipped = state.equipped[shopCat] === item.id;
      const card = el('div', 'skin-card' + (equipped ? ' equipped' : ''));
      card.innerHTML = `${equipped ? `<span class="eq-flag">${ic('check')}</span>` : ''}${previewHTML(shopCat, item)}
        <div class="skin-name">${item.name}</div><div class="skin-sub">${SHOP_INFO[shopCat][0]}</div>`;
      const btn = el('button', 'skin-btn');
      if (equipped) { btn.classList.add('equipped-btn'); btn.textContent = 'Надето'; btn.disabled = true; }
      else if (owned) {
        btn.classList.add('buy'); btn.textContent = 'Надеть';
        btn.addEventListener('click', () => { state.equipped[shopCat] = item.id; if (shopCat === 'interface') state.equipped.button = 'b-red'; applySkins(); save(); haptic('buy'); renderShop(true); renderPlay(); });
      } else {
        btn.classList.add('buy');
        btn.innerHTML = `${COIN}${numC(item.price)}`;
        if (state.coins < item.price) btn.disabled = true; else btn.classList.add('can');
        btn.addEventListener('click', () => {
          if (state.coins < item.price) return;
          state.coins -= item.price; state.owned.push(item.id); state.equipped[shopCat] = item.id;
          if (shopCat === 'interface') state.equipped.button = 'b-red';
          applySkins(); save(); haptic('success'); tickSound(820);
          renderShop(true); renderPlay(); toast(item.name + ' — куплено и надето');
        });
      }
      card.appendChild(btn); grid.appendChild(card);
    }
  }

  // ---------- рендер: профиль ----------
  function renderProfile(force) {
    $('profileName').textContent = userName();
    const id = userId();
    $('profileId').textContent = 'ID ••• ' + id.slice(-4);
    const lvl = playerLevel();
    $('pLevelName').textContent = 'Уровень ' + lvl;
    $('pLevelNext').textContent = `До ${lvl + 1}: ${numC(toNextLevel())} ¢`;
    $('pLevelFill').style.width = Math.round(levelProgress() * 100) + '%';
    $('pTaps').textContent = fmtInt(state.taps);
    $('pTotal').textContent = numC(state.totalEarned);
    $('pBestRun').textContent = numC(state.bestRun);
    $('pCrits').textContent = fmtInt(state.crits);
    $('pDays').textContent = state.daysPlayed;
    $('pStreak').textContent = state.bestStreak;
    document.querySelectorAll('[data-toggle]').forEach(b => b.setAttribute('aria-pressed', String(!!state[b.dataset.toggle])));
    $('channelRowSub').textContent = state.taskDone.t1 ? 'Новости и промокоды' : `Подпишись — +${numC(TASKS[0].reward)} ¢`;

    const prog = a => Math.min(1, metric[a.m]() / a.goal);
    const sig = ACH.map(a => state.achievements[a.id] ? 'x' : Math.floor(prog(a) * 5)).join('');
    if (!force && sig === sigs.prof) return;
    sigs.prof = sig;
    const got = ACH.filter(a => state.achievements[a.id]).length;
    $('achCount').textContent = `${got}/${ACH.length}`;
    $('achAll').textContent = `Все достижения · ${got}/${ACH.length}`;
    const top = [...ACH].sort((a, b) => (state.achievements[b.id] ? 2 : prog(b)) - (state.achievements[a.id] ? 2 : prog(a))).slice(0, 10);
    const grid = $('achGrid'); grid.replaceChildren();
    for (const a of top) {
      const on = !!state.achievements[a.id];
      const t = el('button', 'ach' + (on ? ' on' : ''));
      t.title = a.name;
      t.innerHTML = `${ic(a.icon)}<span class="ach-bar"><i style="width:${prog(a) * 100}%"></i></span>`;
      t.addEventListener('click', () => toast(`${a.name} — ${a.desc}${on ? ' ✓' : ` (${achVal(a, Math.min(metric[a.m](), a.goal))}/${achVal(a, a.goal)})`}`));
      grid.appendChild(t);
    }
  }
  const achVal = (a, v) => a.m === 'earned' ? numC(v) : num(v);
  function openAchievements() {
    const list = el('div', 'ach-list');
    const sorted = [...ACH].sort((a, b) => (state.achievements[b.id] ? 1 : 0) - (state.achievements[a.id] ? 1 : 0));
    for (const a of sorted) {
      const on = !!state.achievements[a.id], cur = Math.min(metric[a.m](), a.goal);
      const r = el('div', 'ach-row' + (on ? ' on' : ''));
      r.innerHTML = `<div class="up-ico">${ic(on ? a.icon : 'lock')}</div><div class="up-body"><strong>${a.name}</strong><span class="desc">${a.desc}${on ? '' : ` · ${achVal(a, cur)}/${achVal(a, a.goal)}`}</span>${on ? '' : `<div class="mini-track"><i style="width:${cur / a.goal * 100}%"></i></div>`}</div><span class="rw">${on ? ic('check') : '+' + numC(a.reward)}</span>`;
      list.appendChild(r);
    }
    openSheet('Достижения', list, [{ label: 'Закрыть', primary: true }], 'trophy');
  }
  function checkAchievements() {
    const got = [];
    for (const a of ACH) if (!state.achievements[a.id] && metric[a.m]() >= a.goal) { state.achievements[a.id] = Date.now(); earn(a.reward); got.push(a); }
    if (!got.length) return;
    save(); haptic('success'); tickSound(880);
    toast(got.length === 1 ? `Достижение «${got[0].name}» · +${numC(got[0].reward)} ¢` : `Новых достижений: ${got.length} · +${numC(got.reduce((s, a) => s + a.reward, 0))} ¢`);
  }
  $('achAll').addEventListener('click', openAchievements);
  document.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.toggle; state[k] = !state[k];
    save(); applyPrefs(); renderProfile(true);
    if (k === 'vibration' && state[k]) haptic('buy');
    if (k === 'sound' && state[k]) tickSound(640);
  }));

  // ---------- канал и менеджер ----------
  function subscribeThen(next) {
    openLink(CFG.channelUrl);
    state.channelVisited = true; save();
    setTimeout(() => { render(true); next(); }, 800);
  }
  function openChannel() {
    const t = TASKS[0];
    const body = `<p>Новости игры, промокоды на монеты, ивенты и розыгрыши скинов — всё в канале <b>${esc(CFG.channelName)}</b>.</p>
      <ul class="perks"><li>${ic('gift')}+${numC(t.reward)} ¢ за подписку</li><li>${ic('ticket')}Промокоды на монеты</li><li>${ic('trophy')}Ивенты и розыгрыши скинов</li></ul>`;
    const actions = [];
    if (!state.channelVisited) actions.push({ label: 'Подписаться', primary: true, fn: () => subscribeThen(openChannel) });
    else if (!state.taskDone.t1) actions.push({ label: `Забрать +${numC(t.reward)} ¢`, primary: true, fn: () => claimTask(t) });
    else actions.push({ label: 'Открыть канал', primary: true, fn: () => openLink(CFG.channelUrl) });
    actions.push({ label: 'Позже' });
    openSheet('Канал AvenorClick', body, actions, 'send');
  }
  
  let subBusy = false;
  // soft=true — без сервера: «Я подписался» верит игроку и ставит флаг.
  // soft=false — с сервером: «Я подписался» перепроверяет членство через getChatMember.
  function managerGate(soft) {
    openSheet('Связь с менеджером', `<p>Сначала подпишись на канал <b>${esc(CFG.channelName)}</b> — после этого откроется чат с менеджером.</p>`,
      [{ label: 'Открыть канал', primary: true, fn: () => openLink(CFG.channelUrl) },
       { label: 'Я подписался', outline: true, fn: soft ? () => { state.channelVisited = true; save(); openManager(); } : openManager },
       { label: 'Отмена', text: true }], 'headset', { stack: true });
  }
  async function openManager() {
    // если сервер подключён и мы внутри Telegram — реальная проверка членства в канале
    if (refOn()) {
      if (subBusy) return;
      subBusy = true;
      let ok = null;
      try { ok = !!(await checkSub()).subscribed; }
      catch (e) { console.warn('[sub]', e.message); ok = null; } // сервер недоступен → мягкий откат
      finally { subBusy = false; }
      if (ok === true) { state.channelVisited = true; save(); openLink(CFG.managerUrl); return; }
      if (ok === false) { managerGate(false); return; }
    }
    // запасной путь: без сервера проверяем только флаг «нажал Подписаться»
    if (!state.channelVisited) managerGate(true);
    else openLink(CFG.managerUrl);
  }
  $('channelBtn').addEventListener('click', openChannel);
  $('channelRow').addEventListener('click', openChannel);
  $('managerBtn').addEventListener('click', openManager);

  // ---------- sheet ----------
  function openSheet(title, body, actions, icon, opts) {
    opts = opts || {};
    $('sheetTitle').textContent = title;
    $('sheetIcon').innerHTML = icon ? ic(icon) : '';
    $('sheetIcon').className = 'sheet-ico' + (opts.tone ? ' ' + opts.tone : '');
    const sb = $('sheetBody');
    if (typeof body === 'string') sb.innerHTML = body; else sb.replaceChildren(body);
    const box = $('sheetActions'); box.replaceChildren();
    box.className = 'sheet-actions' + (opts.stack ? ' stack' : '');
    (actions || []).forEach(a => {
      const b = el('button', a.primary ? 'primary' : a.outline ? 'outline' : a.text ? 'text' : 'ghost');
      b.textContent = a.label;
      b.addEventListener('click', () => { closeSheet(); if (a.fn) a.fn(); });
      box.appendChild(b);
    });
    $('sheet').hidden = false;
  }
  function closeSheet() { $('sheet').hidden = true; }
  document.querySelectorAll('[data-close]').forEach(e => e.addEventListener('click', closeSheet));

  // ---------- верхние кнопки ----------
  $('avatarBtn').addEventListener('click', () => go('profile'));
  $('bellBtn').addEventListener('click', () => {
    const n = notices();
    if (!n.length) return openSheet('Уведомления', `<p>Пока всё забрано. Загляни позже — ежедневная награда обновляется каждые 24 часа.</p>`, [{ label: 'Ок', primary: true }], 'bell');
    const list = el('div', 'notice-list');
    n.forEach(x => {
      const b = el('button', 'notice');
      b.innerHTML = `<div class="up-ico">${ic(x.icon)}</div><span>${esc(x.text)}</span>${ic('chevron', 'chev')}`;
      b.addEventListener('click', () => { closeSheet(); x.fn(); });
      list.appendChild(b);
    });
    openSheet('Уведомления', list, [{ label: 'Закрыть' }], 'bell');
  });
  
  // ---------- вывод средств ----------
  const MAX_RECIPIENTS = 3;
  let wdSel = -1, wdAmt = '';
  const BANKS = [
    { name: 'Raiffeisen', badge: 'R', color: '#e30613' },
    { name: 'UBS', badge: 'UBS', color: '#e4002b' },
    { name: 'Revolut', badge: 'R', color: '#191c2b' },
    { name: 'PostFinance', badge: 'P', color: '#ffcc00', ink: '#1a1a1a' },
    { name: 'Zürcher Kantonalbank', badge: 'ZKB', color: '#0a4ea2' },
    { name: 'BCV', badge: 'BCV', color: '#0a8f3c' },
    { name: 'Migros Bank', badge: 'M', color: '#ff6a00' },
    { name: 'Yuh', badge: 'Y', color: '#12b5a8' },
    { name: 'Swissquote', badge: 'SQ', color: '#e2001a' },
    { name: 'Neon', badge: 'N', color: '#ff2e63' },
    { name: 'Bank Cler', badge: 'C', color: '#00a3b4' },
    { name: 'Luzerner Kantonalbank', badge: 'LUKB', color: '#1f4e79' },
    { name: 'Banque Cantonale de Genève', badge: 'BCGE', color: '#6b2c6b' },
    { name: 'Berner Kantonalbank', badge: 'BEKB', color: '#d2a000', ink: '#1a1a1a' }
  ];
  const parseC = v => { const n = parseFloat(String(v).replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
  const bankOf = n => BANKS.find(b => b.name === n) || null;
  const mask = s => { s = String(s || '').replace(/\s+/g, ''); return s.length > 4 ? '•••• ' + s.slice(-4) : s; };
  function badgeStyle(b) { return b ? ('--bc:' + b.color + (b.ink ? ';--bc-ink:' + b.ink : '')) : '--bc:var(--red3)'; }
  const bankBadge = b => '<span class="wd-badge" data-len="' + b.badge.length + '" style="' + badgeStyle(b) + '">' + b.badge + '</span>';

  function openWithdraw() {
    const node = el('div');
    const bal = el('div', 'wd-bal');
    bal.innerHTML = '<small>Доступно к выводу</small><b><span class="coin-ico"><svg class="logo"><use href="#logo"/></svg></span>' + fmtC(state.coins) + '</b><span class="wd-fiat">' + fmtCHF(state.coins) + '</span>';
    node.appendChild(bal);
    node.insertAdjacentHTML('beforeend', '<div class="wd-sec">Получатель</div>');
    const list = el('div', 'wd-list');
    for (let i = 0; i < MAX_RECIPIENTS; i++) {
      const r = state.recipients[i];
      if (r) {
        const row = el('button', 'wd-rcp' + (wdSel === i ? ' sel' : ''));
        const b = r.method === 'bank' ? bankOf(r.bank) : null;
        const badge = el('span', 'wd-badge');
        if (r.method === 'twint') { badge.style.cssText = '--bc:#111'; badge.innerHTML = ic('phone'); }
        else if (b) { badge.style.cssText = badgeStyle(b); badge.dataset.len = b.badge.length; badge.textContent = b.badge; }
        else { badge.style.cssText = '--bc:var(--red3)'; badge.innerHTML = ic('bank'); }
        const sub = r.method === 'twint' ? 'TWINT · ' + mask(r.phone) : esc(r.bank) + ' · ' + mask(r.iban);
        const body = el('div', 'wd-rbody'); body.innerHTML = '<b>' + esc(r.name) + '</b><span>' + sub + '</span>';
        const del = el('span', 'wd-del'); del.innerHTML = ic('x');
        const radio = el('span', 'wd-radio');
        row.append(badge, body, del, radio);
        del.addEventListener('click', e => { e.stopPropagation(); state.recipients.splice(i, 1); if (wdSel === i) wdSel = -1; else if (wdSel > i) wdSel--; save(); openWithdraw(); toast('Получатель удалён'); });
        row.addEventListener('click', () => { wdSel = i; openWithdraw(); });
        list.appendChild(row);
      } else {
        const row = el('button', 'wd-rcp add');
        row.innerHTML = '<span class="wd-badge">' + ic('plus') + '</span><div class="wd-rbody"><b>Добавить получателя</b><span>Нажми, чтобы указать счёт</span></div>';
        row.addEventListener('click', () => openPayoutMethod(i));
        list.appendChild(row);
      }
    }
    node.appendChild(list);
    node.insertAdjacentHTML('beforeend', '<div class="wd-sec">Сумма</div>');
    const amt = el('div', 'wd-amount');
    amt.innerHTML = '<input id="wdAmtInput" type="text" inputmode="decimal" placeholder="0"><span class="wd-cur">¢</span><button class="wd-max">Макс</button>';
    node.appendChild(amt);
    const hint = el('div', 'wd-hint'); node.appendChild(hint);
    const actions = el('div', 'sheet-actions');
    const go = el('button', 'primary'), cancel = el('button', 'ghost');
    cancel.textContent = 'Отмена'; cancel.addEventListener('click', closeSheet);
    actions.append(go, cancel); node.appendChild(actions);

    const input = amt.querySelector('#wdAmtInput'); input.value = wdAmt;
    const maxC = Math.floor(state.coins) / 10;
    function refresh() {
      const internal = Math.round(parseC(wdAmt) * 10), hasR = wdSel >= 0 && state.recipients[wdSel];
      let ok = false; hint.className = 'wd-hint'; hint.textContent = '';
      if (!hasR) { go.textContent = 'Выбрать получателя'; }
      else {
        go.textContent = 'Вывести';
        if (!wdAmt) hint.textContent = 'Минимум ' + numC(WITHDRAW_MIN) + ' ¢';
        else if (internal < WITHDRAW_MIN) { hint.textContent = 'Минимум ' + numC(WITHDRAW_MIN) + ' ¢'; hint.className = 'wd-hint err'; }
        else if (internal > Math.floor(state.coins)) { hint.textContent = 'Недостаточно средств'; hint.className = 'wd-hint err'; }
        else { hint.textContent = '≈ ' + fmtCHF(internal); ok = true; }
      }
      go.disabled = !ok;
    }
    input.addEventListener('input', () => { wdAmt = input.value; refresh(); });
    amt.querySelector('.wd-max').addEventListener('click', () => { wdAmt = String(maxC).replace('.', ','); input.value = wdAmt; refresh(); });
    go.addEventListener('click', () => { if (!go.disabled) openWithdrawFinal(parseC(wdAmt)); });
    refresh();
    openSheet('Вывод средств', node, [], 'landmark');
  }

  function openPayoutMethod(i) {
    const node = el('div');
    node.insertAdjacentHTML('beforeend', '<p>Банковский счёт или TWINT</p>');
    const bank = el('button', 'wd-method');
    bank.innerHTML = '<span class="wd-badge" style="--bc:var(--red3)">' + ic('bank') + '</span><div><b>Банковский счёт</b><span>Выбрать банк и ввести IBAN</span></div>' + ic('chevron', 'chev');
    bank.addEventListener('click', () => openBankSelect(i));
    const twint = el('button', 'wd-method');
    twint.innerHTML = '<span class="wd-badge" style="--bc:#111">' + ic('phone') + '</span><div><b>TWINT</b><span>Получатель по номеру телефона</span></div>' + ic('chevron', 'chev');
    twint.addEventListener('click', () => openAddRecipient(i, { method: 'twint' }));
    node.append(bank, twint);
    openSheet('Выберите способ вывода', node, [{ label: 'Отмена', fn: openWithdraw }], 'wallet');
  }

  function openBankSelect(i) {
    const node = el('div');
    node.insertAdjacentHTML('beforeend', '<p>Деньги поступят на указанный счёт</p>');
    const search = el('div', 'wd-search');
    search.innerHTML = ic('search') + '<input type="text" placeholder="Поиск банка" spellcheck="false">';
    const box = el('div', 'wd-banks'); node.append(search, box);
    function draw(q) {
      box.replaceChildren();
      const f = BANKS.filter(b => b.name.toLowerCase().includes(q.trim().toLowerCase()));
      if (!f.length) box.insertAdjacentHTML('beforeend', '<div class="wd-hint" style="padding:8px 2px">Ничего не найдено</div>');
      f.forEach(b => {
        const row = el('button', 'wd-bank');
        row.innerHTML = bankBadge(b) + '<span>' + b.name + '</span>' + ic('chevron', 'chev');
        row.addEventListener('click', () => openAddRecipient(i, { method: 'bank', bank: b.name }));
        box.appendChild(row);
      });
      const other = el('button', 'wd-bank other');
      other.innerHTML = '<span class="wd-badge" style="background:var(--card2);color:var(--txt2)">' + ic('bank') + '</span><span>Другой банк<small>Банк не найден? Выбери здесь</small></span>' + ic('chevron', 'chev');
      other.addEventListener('click', () => openAddRecipient(i, { method: 'bank', bank: 'Другой банк' }));
      box.appendChild(other);
    }
    draw('');
    search.querySelector('input').addEventListener('input', e => draw(e.target.value));
    openSheet('Выберите банк получателя', node, [{ label: 'Отмена', fn: () => openPayoutMethod(i) }], 'bank');
  }

  function openAddRecipient(i, info) {
    const node = el('div');
    const chip = el('div', 'wd-chip');
    if (info.method === 'twint') chip.innerHTML = '<span class="wd-badge" style="--bc:#111">' + ic('phone') + '</span><b>TWINT</b>';
    else { const b = bankOf(info.bank); chip.innerHTML = (b ? bankBadge(b) : '<span class="wd-badge" style="--bc:var(--red3)">' + ic('bank') + '</span>') + '<b>' + esc(info.bank) + '</b>'; }
    node.appendChild(chip);
    const nf = el('div', 'wd-field');
    nf.innerHTML = '<label>Имя получателя</label><input id="wdName" type="text" placeholder="Hans Muster" maxlength="60" autocomplete="off">';
    const af = el('div', 'wd-field');
    if (info.method === 'twint') af.innerHTML = '<label>Номер телефона</label><input id="wdAcct" type="tel" inputmode="tel" placeholder="+41 79 000 00 00" autocomplete="off">';
    else af.innerHTML = '<label>IBAN получателя</label><input id="wdAcct" type="text" placeholder="CH00 0000 0000 0000 0000 0" autocomplete="off"><div class="wd-count"><span id="wdCount">0</span> / 8–34</div>';
    node.append(nf, af);
    const actions = el('div', 'sheet-actions');
    const saveB = el('button', 'primary'), closeB = el('button', 'ghost');
    saveB.textContent = 'Сохранить'; closeB.textContent = 'Закрыть';
    actions.append(saveB, closeB); node.appendChild(actions);
    const nameI = nf.querySelector('#wdName'), acctI = af.querySelector('#wdAcct');
    if (info.method !== 'twint') { const cnt = af.querySelector('#wdCount'); acctI.addEventListener('input', () => { cnt.textContent = acctI.value.replace(/\s/g, '').length; acctI.classList.remove('bad'); }); }
    else acctI.addEventListener('input', () => acctI.classList.remove('bad'));
    nameI.addEventListener('input', () => nameI.classList.remove('bad'));
    closeB.addEventListener('click', openWithdraw);
    saveB.addEventListener('click', () => {
      const name = nameI.value.trim();
      if (!name) { nameI.classList.add('bad'); return toast('Укажите имя получателя'); }
      if (info.method === 'twint') {
        const ph = acctI.value.replace(/[^\d+]/g, '');
        if (ph.replace(/\D/g, '').length < 9) { acctI.classList.add('bad'); return toast('Проверьте номер телефона'); }
        state.recipients[i] = { method: 'twint', name, phone: ph };
      } else {
        const iban = acctI.value.replace(/\s/g, '').toUpperCase();
        if (iban.length < 8 || iban.length > 34) { acctI.classList.add('bad'); return toast('Проверьте номер счёта'); }
        state.recipients[i] = { method: 'bank', name, bank: info.bank, iban };
      }
      wdSel = i; save(); toast('Получатель сохранён'); openWithdraw();
    });
    openSheet('Новый получатель', node, [], 'user');
  }

  function openWithdrawFinal(amountC) {
    const r = state.recipients[wdSel], internal = Math.round(amountC * 10);
    const sub = !r ? '' : (r.method === 'twint' ? 'TWINT · ' + mask(r.phone) : esc(r.bank) + ' · ' + mask(r.iban));
    const b = r && r.method !== 'twint' ? bankOf(r.bank) : null;
    const chipBadge = !r ? '' : (r.method === 'twint'
      ? '<span class="wd-badge" style="--bc:#111">' + ic('phone') + '</span>'
      : (b ? bankBadge(b) : '<span class="wd-badge" style="--bc:var(--red3)">' + ic('bank') + '</span>'));
      
    const body = '<div class="wd-chip" style="margin-bottom:10px"><span class="wd-badge" style="--bc:var(--red3)">' + ic('landmark') + '</span><b>' + numC(internal) + ' ¢ · ' + fmtCHF(internal) + '</b></div>'
      + (r ? '<div class="wd-chip">' + chipBadge + '<div class="wd-rbody"><b style="display:block;font-size:13.5px">' + esc(r.name) + '</b><span style="display:block;font-size:11.5px;color:var(--txt3)">' + sub + '</span></div></div>' : '')
      + '<p>Чтобы активировать вывод, нужно сделать первую инвестицию в проект. Свяжитесь с менеджером — он поможет пройти процесс инвестирования. После этого вывод станет доступен.</p>';
      
    openSheet('Активируйте вывод средств', body,
      [{ label: 'Написать менеджеру', primary: true, fn: openManager },
       { label: 'Наш канал', outline: true, fn: () => openLink(CFG.channelUrl) },
       { label: 'Закрыть', text: true }],
      'alert', { tone: 'warn', stack: true });
  }

  $('withdrawBtn').addEventListener('click', () => {
    if (state.coins < WITHDRAW_MIN) return toast('Нужно минимум ' + numC(WITHDRAW_MIN) + ' ¢');
    wdAmt = ''; if (wdSel >= 0 && !state.recipients[wdSel]) wdSel = -1;
    openWithdraw();
  });
  $('resetBtn').addEventListener('click', () => openSheet('Сбросить прогресс?', '<p>Все монеты, улучшения, скины и достижения будут удалены без возможности восстановления.</p>',
    [{ label: 'Сбросить', primary: true, fn: () => { state = freshState(); save(); applySkins(); applyPrefs(); go('play'); toast('Прогресс сброшен'); } }, { label: 'Отмена' }], 'reset'));

  // ---------- общий рендер и тики ----------
  function render(force) {
    renderPlay();
    if (screen === 'finance') renderFinance(force);
    if (screen === 'bonus') renderBonus(force);
    if (screen === 'shop') renderShop(force);
    if (screen === 'profile') renderProfile(force);
  }
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function trackDay() { const k = dayKey(); if (state.lastDayKey !== k) { state.lastDayKey = k; state.daysPlayed++; save(); } }

  let lastTick = Math.min(Date.now(), state.lastSeen || Date.now());
  function passiveTick(announce) {
    const now = Date.now();
    const dt = Math.min(Math.max(0, now - lastTick), OFFLINE_CAP_H * 36e5) / 1000;
    lastTick = now;
    const income = perSecond() * dt;
    if (income > 0) earn(income);
    if (announce && dt > 60 && income >= 1) toast('Пока тебя не было: +' + numC(income) + ' ¢');
    state.lastSeen = now;
  }
  let tickN = 0;
  setInterval(() => {
    if (document.hidden) tickHeat(0.25);
    renderPlay();
    if (++tickN % 4) return;
    passiveTick(false); trackDay(); checkAchievements(); render(false);
  }, 250);
  setInterval(save, 5000);
  const ticks = Array.from({length: 72}, (_, i) => {
    const tick = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tick.setAttribute('d', 'M0 -147v9');
    tick.setAttribute('transform', 'rotate(' + i * 5 + ')');
    $('heatDial').appendChild(tick);
    return tick;
  });
  let heatShown = state.heat, lastFrame = performance.now();
  (function heatFrame(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
    tickHeat(dt);
    rainStep(dt);
    heatShown += (state.heat - heatShown) * (1 - Math.exp(-dt * 9));
    if (Math.abs(state.heat - heatShown) < 0.05) heatShown = state.heat;
    const lit = Math.round(heatShown * ticks.length / 100);
    if (lit !== heatFrame.last) {
      ticks.forEach((tick, i) => tick.classList.toggle('lit', i < lit));
      heatFrame.last = lit;
    }
    requestAnimationFrame(heatFrame);
  })(lastFrame);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { passiveTick(true); render(true); syncRefs(); }
    else { state.lastSeen = Date.now(); save(); }
  });
  window.addEventListener('pagehide', () => { state.lastSeen = Date.now(); save(); });

  initTelegram();
  function report() {
    if(refInfo) refApi('/api/stats',{stats:stats()}).catch(()=>{});
  }
  setInterval(()=>{if(!document.hidden) report()},30000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)report()});
  syncRefs(true);
  fillAvatar($('avatarFace')); fillAvatar($('pAvatar'));
  // ---------- язык ----------
  function renderLang() {
    const seg = $('langSeg'); if (!seg || !window.I18N) return;
    seg.replaceChildren(...I18N.LANGS.map(l => {
      const b = el('button'); b.textContent = I18N.LABELS[l]; b.dataset.lang = l;
      if (l === state.lang) b.classList.add('active');
      b.addEventListener('click', () => { state.lang = l; save(); I18N.set(l); renderLang(); haptic('tap'); });
      return b;
    }));
  }
  if (window.I18N) { if (!I18N.LANGS.includes(state.lang)) state.lang = 'ru'; I18N.set(state.lang); renderLang(); }

  applySkins(); applyPrefs(); trackDay(); passiveTick(true);
  go('play');
})();