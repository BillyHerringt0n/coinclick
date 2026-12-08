(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'coinclick-save-v2';
  const CHF_PER_COIN = 0.001;       // справочный пересчёт, не деньги
  const OFFLINE_CAP_H = 3;         // оффлайн-доход максимум за 3 часа
  const WITHDRAW_MIN = 5000;       // порог "вывода" (демо)
  const HEAT_DECAY_PER_S = 9;
  const LEVEL_BASE = 250;

  // ---------- модели данных ----------
  const UPGRADES = [
    { id: 'tap', name: 'Сила тапа', icon: '✊', desc: '+1 к тапу за уровень', base: 20, mult: 1.35, lvl: 0, unlockLvl: 1, apply: s => { s.tapPower += 1; } },
    { id: 'crit', name: 'Критический удар', icon: '⚡', desc: '+2% шанса крита', base: 120, mult: 1.55, lvl: 0, unlockLvl: 2, apply: s => { s.critChance += 0.02; } },
    { id: 'multi', name: 'Мультитач', icon: '👆', desc: '+1 палец = больше тапов', base: 400, mult: 1.6, lvl: 0, unlockLvl: 4, apply: s => { s.multitouch += 1; } },
    { id: 'grip', name: 'Хватка', icon: '🖐', desc: '+15% к силе тапа', base: 900, mult: 1.7, lvl: 0, unlockLvl: 7, apply: s => { s.tapMult += 0.15; } }
  ];
  const BUSINESSES = [
    { id: 'savings', name: 'Сберегательный счёт', icon: '🏦', perHour: 12, base: 1200, lvl: 0, unlockLvl: 1 },
    { id: 'deposit', name: 'Депозит', icon: '💳', perHour: 24, base: 4000, lvl: 0, unlockLvl: 3 },
    { id: 'fund', name: 'Инвестфонд', icon: '📈', perHour: 60, base: 14000, lvl: 0, unlockLvl: 5 },
    { id: 'bank', name: 'Мини-банк', icon: '🏛', perHour: 150, base: 48000, lvl: 0, unlockLvl: 7 }
  ];
  const INVESTMENTS = [
    { id: 'inv1', name: 'Глобальный бонус', desc: '+2% ко всему доходу', base: 5000, lvl: 0, unlockLvl: 7 },
    { id: 'inv2', name: 'Сила Heat', desc: '+0.5 к множителю Heat', base: 15000, lvl: 0, unlockLvl: 9 }
  ];
  const SKINS = {
    coins: [
      { id: 'c-red', name: 'Scarlet', cls: 'pv-red', price: 0, letter: 'C', color: '#e5323d' },
      { id: 'c-obs', name: 'Obsidian', cls: 'pv-obsidian', price: 2500, letter: 'C', color: '#9a9aa6' },
      { id: 'c-gold', name: 'Aurum', cls: 'pv-gold', price: 9000, letter: 'C', color: '#f5c451' },
      { id: 'c-green', name: 'Emerald', cls: 'pv-emerald', price: 18000, letter: 'C', color: '#4ade80' }
    ],
    button: [
      { id: 'b-red', name: 'Scarlet', cls: 'pv-red', price: 0, letter: 'C' },
      { id: 'b-obs', name: 'Obsidian', cls: 'pv-obsidian', price: 4000, letter: 'C' },
      { id: 'b-gold', name: 'Aurum', cls: 'pv-gold', price: 12000, letter: 'C' },
      { id: 'b-azure', name: 'Azure', cls: 'pv-azure', price: 20000, letter: 'C' }
    ],
    interface: [
      { id: 'i-dark', name: 'Night', cls: 'pv-obsidian', price: 0, letter: '◐' },
      { id: 'i-crimson', name: 'Crimson', cls: 'pv-red', price: 6000, letter: '◑' },
      { id: 'i-violet', name: 'Violet', cls: 'pv-violet', price: 15000, letter: '◒' }
    ],
    effect: [
      { id: 'e-coins', name: 'Монеты', cls: 'pv-gold', price: 0, letter: '✦' },
      { id: 'e-sparks', name: 'Искры', cls: 'pv-red', price: 3500, letter: '✧' },
      { id: 'e-stars', name: 'Звёзды', cls: 'pv-azure', price: 10000, letter: '★' }
    ]
  };
  const TASKS = [
    { id: 't1', name: 'Подписаться на канал', reward: 25000, done: false },
    { id: 't2', name: 'Заглянуть в магазин', reward: 8000, done: false },
    { id: 't3', name: 'Сделать 100 тапов', reward: 12000, done: false }
  ];
  const DAILY = [10, 20, 30, 45, 65, 90, 150];

  const freshState = () => ({
    coins: 0, totalEarned: 0, taps: 0,
    tapPower: 1, critChance: 0, multitouch: 1, tapMult: 1,
    heat: 0, heatOn: false, heatBonus: false,
    upgrades: {}, businesses: {}, investments: {},
    prestigeMult: 0, prestigeCount: 0, runEarned: 0,
    dailyDay: 0, lastDaily: 0, streak: 0,
    refs: 0,
    owned: ['c-red', 'b-red', 'i-dark', 'e-coins'],
    equipped: { coins: 'c-red', button: 'b-red', interface: 'i-dark', effect: 'e-coins' },
    tasks: TASKS.map(t => ({ ...t })),
    sound: true, lang: 'ru',
    lastSeen: Date.now()
  });
  const UP_IDS = UPGRADES.map(u => u.id), BIZ_IDS = BUSINESSES.map(b => b.id), INV_IDS = INVESTMENTS.map(i => i.id);
  const ALL_SKINS = Object.values(SKINS).flat();

  let state = freshState();
  load();
  let screen = 'play', finSub = 'tap', shopCat = 'coins';
  let toastTimer, rainTimer, lastTick = Date.now(), dirty = false;

  // ---------- сохранение ----------
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return;
      const s = freshState();
      for (const k of Object.keys(s)) if (raw[k] !== undefined) {
        if (typeof s[k] === 'object' && s[k] !== null && !Array.isArray(s[k]) && typeof raw[k] === 'object' && raw[k] !== null && !Array.isArray(raw[k])) s[k] = { ...s[k], ...raw[k] };
        else s[k] = raw[k];
      }
      for (const k of Object.keys(s)) { if (typeof s[k] === 'number' && !Number.isFinite(s[k])) s[k] = freshState()[k]; }
      if (Array.isArray(raw.owned)) {
        const valid = raw.owned.filter(id => ALL_SKINS.some(x => x.id === id));
        s.owned = Array.from(new Set([...freshState().owned, ...valid]));
      }
      for (const cat of Object.keys(s.equipped)) {
        if (!s.owned.includes(s.equipped[cat])) s.equipped[cat] = freshState().equipped[cat];
      }
      state = s;
    } catch (_) { state = freshState(); }
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {} }

  const num = n => {
    if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 2).replace(/\.?0+$/, '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(Math.floor(n));
  };
  const fmtInt = n => Math.floor(n).toLocaleString('ru-RU').replace(/,/g, ' ');

  // ---------- расчёты ----------
  const prestigeFactor = () => 1 + state.prestigeMult / 100;
  const invIncome = () => 1 + (state.investments.inv1 || 0) * 0.02;
  const tapValueBase = () => state.tapPower * state.tapMult;
  const heatMult = () => (state.heat >= 100 ? 1.5 : 1 + Math.min(state.heat, 100) / 100 * 0.5);
  const perTap = () => tapValueBase() * prestigeFactor() * invIncome();
  const perHour = () => {
    let h = 0;
    for (const b of BUSINESSES) h += b.perHour * (state.businesses[b.id] || 0);
    return h * prestigeFactor() * invIncome();
  };
  const perSecond = () => perHour() / 3600;
  const tapUpCost = u => Math.ceil(u.base * Math.pow(u.mult, state.upgrades[u.id] || 0));
  const bizCost = b => Math.ceil(b.base * Math.pow(1.42, state.businesses[b.id] || 0));
  const invCost = i => Math.ceil(i.base * Math.pow(1.8, state.investments[i.id] || 0));
  const playerLevel = () => 1 + Math.floor(Math.sqrt(state.totalEarned / LEVEL_BASE) / 1);
  const levelProgress = () => {
    const lvl = playerLevel();
    const cur = Math.pow(lvl - 1, 2) * LEVEL_BASE;
    const next = Math.pow(lvl, 2) * LEVEL_BASE;
    return Math.min(1, Math.max(0, (state.totalEarned - cur) / (next - cur)));
  };
  const prestigesNeeded = () => 5_000_000, runProgress = () => Math.min(1, state.runEarned / prestigesNeeded());

  // ---------- звук ----------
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
    const el = $('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ---------- Telegram Mini App ----------
  const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
  function initTelegram() {
    if (!tg) return;
    try {
      tg.ready();
      tg.expand();
      try { tg.isClosingConfirmationEnabled = false; } catch (_) {}
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tg.setHeaderColor) tg.setHeaderColor('#0b0b0e');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#0b0b0e');
      const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
      if (u) {
        const name = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Игрок';
        const initial = ((u.first_name || u.username || 'C').trim()[0] || 'C').toUpperCase();
        const pn = $('profileName'); if (pn) pn.textContent = name;
        document.querySelectorAll('.avatar-face, .profile-avatar').forEach(el => { el.textContent = initial; });
      }
    } catch (_) {}
  }
  function haptic(kind) {
    if (!tg || !tg.HapticFeedback) return;
    try {
      if (kind === 'crit') tg.HapticFeedback.impactOccurred('medium');
      else if (kind === 'success') tg.HapticFeedback.notificationOccurred('success');
      else if (kind === 'buy') tg.HapticFeedback.impactOccurred('rigid');
      else tg.HapticFeedback.impactOccurred('light');
    } catch (_) {}
  }
  function tgShare(link) {
    if (!tg || !tg.openTelegramLink) return false;
    const url = 'https://t.me/share/url?url=' + encodeURIComponent(link) +
      '&text=' + encodeURIComponent('Играй в CoinClick и зарабатывай монеты! 🪙');
    try { tg.openTelegramLink(url); return true; } catch (_) { return false; }
  }

  // ---------- навигация ----------
  function go(name) {
    screen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    render();
  }
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => go(t.dataset.tab)));

  // ---------- Heat ----------
  function addHeat(amount) {
    const before = state.heat;
    state.heat = Math.min(100, state.heat + amount);
    if (before < 100 && state.heat >= 100) {
      goldenRain();
      haptic('success');
      toast('HEAT 100% — множитель ×1.5!');
    }
  }
  function tickHeat(dt) {
    if (state.heat > 0) {
      state.heat = Math.max(0, state.heat - HEAT_DECAY_PER_S * dt);
    }
  }

  // ---------- эффекты ----------
  function spawnTapFx(crit, gain) {
    const p = $('particles');
    const txt = document.createElement('span');
    txt.className = 'p-fx' + (crit ? ' crit' : '');
    txt.textContent = (crit ? 'КРИТ +' : '+') + num(Math.max(1, Math.round(gain)));
    txt.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
    txt.style.setProperty('--dy', (-70 - Math.random() * 40) + 'px');
    txt.style.left = (50 + (Math.random() * 12 - 6)) + '%';
    p.appendChild(txt);
    setTimeout(() => txt.remove(), 900);
    const n = crit ? 7 : 3;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'coin-burst';
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 70;
      c.style.setProperty('--dx', Math.cos(a) * d + 'px');
      c.style.setProperty('--dy', Math.sin(a) * d + 'px');
      p.appendChild(c);
      setTimeout(() => c.remove(), 850);
    }
    const btn = $('tapBtn');
    btn.classList.remove('pressed'); void btn.offsetWidth; btn.classList.add('pressed');
  }
  function goldenRain() {
    const rain = $('rain');
    clearInterval(rainTimer);
    let i = 0;
    rainTimer = setInterval(() => {
      if (i++ > 26) { clearInterval(rainTimer); return; }
      const c = document.createElement('span');
      c.className = 'r-coin';
      const t = 1.1 + Math.random() * 0.9;
      c.style.left = (Math.random() * 96) + '%';
      c.style.setProperty('--t', t + 's');
      c.style.setProperty('--s', (0.7 + Math.random() * 0.6).toFixed(2));
      c.addEventListener('animationend', () => c.remove());
      rain.appendChild(c);
      setTimeout(() => c.remove(), t * 1000 + 200);
    }, 70);
  }

  // ---------- тап ----------
  function doTap() {
    const crit = Math.random() < state.critChance;
    const gain = perTap() * (crit ? 7 : 1) * heatMult();
    state.coins += gain; state.totalEarned += gain; state.runEarned += gain; state.taps++;
    addHeat(8);
    spawnTapFx(crit, gain);
    haptic(crit ? 'crit' : 'tap');
    tickSound(crit ? 760 : 480 + Math.random() * 60);
    dirty = true;
    renderPlay();
  }
  const tapBtn = $('tapBtn');
  // один тап = одно нажатие; удержание ничего не даёт
  tapBtn.addEventListener('pointerdown', e => { e.preventDefault(); doTap(); });
  tapBtn.addEventListener('contextmenu', e => e.preventDefault());
  tapBtn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); doTap(); } });

  // ---------- рендер ----------
  function renderPlay() {
    $('balanceMain').textContent = fmtInt(state.coins);
    document.querySelectorAll('.js-bal').forEach(el => { el.textContent = num(state.coins); });
    $('balanceFiat').textContent = (state.coins * CHF_PER_COIN).toFixed(2) + ' CHF';
    $('statPerTap').textContent = '+' + num(perTap());
    $('statPerHour').textContent = num(perHour());
    $('statCrit').textContent = Math.round(state.critChance * 100) + '%';
    const heat = Math.round(state.heat);
    $('heatFill').style.width = heat + '%';
    $('heatFill').parentElement.classList.toggle('full', heat >= 100);
    document.querySelector('.heat-wrap').classList.toggle('warm', heat > 0);
    $('heatMult').textContent = 'x' + heatMult().toFixed(1);
    $('heatMult').classList.toggle('hot', heat >= 100);
    $('heatCaption').textContent = heat >= 100 ? 'перегрев! множитель ×1.5' : heat > 0 ? 'нагрев ' + heat + '%' : 'кликай, чтобы разогреться';
    const lvl = playerLevel();
    $('levelBadge').textContent = lvl;
    $('levelName').textContent = 'Уровень ' + lvl;
    const lp = Math.round(levelProgress() * 100);
    $('levelFill').style.width = lp + '%';
    $('levelPct').textContent = lp + '%';
    const wb = $('withdrawBtn');
    const canWithdraw = state.coins >= WITHDRAW_MIN;
    wb.classList.toggle('locked', !canWithdraw);
    wb.querySelector('span').textContent = canWithdraw ? 'Вывести средства' : 'Нужно ' + num(WITHDRAW_MIN) + ' ¢';
    applySkins();
  }
  function applySkins() {
    const btn = $('tapBtn');
    const sc = ALL_SKINS.find(s => s.id === state.equipped.button) || SKINS.button[0];
    btn.style.background = builtBtnBg(sc.cls);
  }
  const BG = {
    'pv-red': 'radial-gradient(circle at 34% 26%,#ff7b83,#e5323d 46%,#8e161e 100%)',
    'pv-obsidian': 'radial-gradient(circle at 34% 26%,#5a5a6e,#23232c 55%,#101014 100%)',
    'pv-gold': 'radial-gradient(circle at 34% 26%,#ffe29a,#e8a920 48%,#8a5f00 100%)',
    'pv-emerald': 'radial-gradient(circle at 34% 26%,#7ff0b2,#0f9d58 48%,#075c33 100%)',
    'pv-azure': 'radial-gradient(circle at 34% 26%,#8ec9ff,#1d6fd1 48%,#0c3f80 100%)',
    'pv-violet': 'radial-gradient(circle at 34% 26%,#cfa9ff,#7b3fd1 48%,#3f1d70 100%)'
  };
  const builtBtnBg = cls => BG[cls] || BG['pv-red'];

  function renderFinance() {
    const lvl = playerLevel();
    $('fsPerTap').textContent = '+' + num(perTap());
    $('fsPerHour').textContent = num(perHour());
    $('fsCrit').textContent = Math.round(state.critChance * 100) + '%';
    renderUpgrades(lvl); renderBusinesses(lvl); renderCapital();
  }
  function renderUpgrades(lvl) {
    const list = $('upgradeList'); list.replaceChildren();
    for (const u of UPGRADES) {
      const level = state.upgrades[u.id] || 0;
      const locked = lvl < u.unlockLvl;
      const cost = tapUpCost(u);
      const row = document.createElement('div');
      row.className = 'up-row' + (locked ? ' locked' : '');
      row.innerHTML = `<div class="up-ico">${u.icon}</div>
        <div class="up-body"><strong>${u.name}<span class="lvl-pill">ур. ${level}</span></strong>
        <span class="desc">${locked ? 'откроется на уровне ' + u.unlockLvl : u.desc}</span></div>`;
      const b = document.createElement('button');
      b.className = 'up-buy';
      if (locked) { b.textContent = '🔒'; b.disabled = true; }
      else {
        b.innerHTML = `<span class="price-coin"></span>${num(cost)}`;
        if (state.coins < cost) b.disabled = true; else b.classList.add('can');
        b.addEventListener('click', () => {
          if (state.coins < cost) return toast('Недостаточно монет');
          haptic('buy');
          state.coins -= cost; state.upgrades[u.id] = level + 1; u.apply(state);
          save(); renderFinance(); renderPlay(); tickSound(640);
        });
      }
      row.appendChild(b); list.appendChild(row);
    }
  }
  function renderBusinesses(lvl) {
    const unlocked = BUSINESSES.filter(b => lvl >= b.unlockLvl).length;
    $('bizUnlocked').textContent = unlocked;
    $('bizTotal').textContent = BUSINESSES.length;
    $('bizFill').style.width = (unlocked / BUSINESSES.length * 100) + '%';
    const list = $('bizList'); list.replaceChildren();
    for (const b of BUSINESSES) {
      const level = state.businesses[b.id] || 0;
      const locked = lvl < b.unlockLvl;
      const cost = bizCost(b);
      const row = document.createElement('div');
      row.className = 'up-row' + (locked ? ' locked' : '');
      row.innerHTML = `<div class="up-ico gold">${b.icon}</div>
        <div class="up-body"><strong>${b.name}<span class="lvl-pill">ур. ${level}</span></strong>
        <span class="desc">${locked ? 'откроется на уровне ' + b.unlockLvl : '+' + num(b.perHour * prestigeFactor() * invIncome()) + ' ¢/час за уровень'}</span></div>`;
      const buy = document.createElement('button');
      buy.className = 'up-buy';
      if (locked) { buy.textContent = '🔒'; buy.disabled = true; }
      else {
        buy.innerHTML = `<span class="price-coin"></span>${num(cost)}`;
        if (state.coins < cost) buy.disabled = true; else buy.classList.add('can');
        buy.addEventListener('click', () => {
          if (state.coins < cost) return toast('Недостаточно монет');
          haptic('buy');
          state.coins -= cost; state.businesses[b.id] = level + 1;
          save(); renderFinance(); renderPlay(); tickSound(700);
        });
      }
      row.appendChild(buy); list.appendChild(row);
    }
  }
  function renderCapital() {
    $('prestigeMult').textContent = '+' + state.prestigeMult + '%';
    $('prestigeProg').textContent = Math.floor(runProgress() * 100) + '%';
    $('prestigeFill').style.width = (runProgress() * 100) + '%';
    const btn = $('prestigeBtn');
    btn.disabled = runProgress() < 1 || state.prestigeCount >= 10;
    btn.textContent = state.prestigeCount >= 10 ? 'Максимум престижа' : runProgress() >= 1 ? 'Переродиться (+' + Math.ceil(state.prestigeMult) + '%)' : 'Нужно ' + num(prestigesNeeded()) + ' ¢ за забег';
    const list = $('investmentList'); list.replaceChildren();
    const lvl = playerLevel();
    for (const inv of INVESTMENTS) {
      const level = state.investments[inv.id] || 0;
      const locked = lvl < inv.unlockLvl;
      const cost = invCost(inv);
      const row = document.createElement('div');
      row.className = 'up-row' + (locked ? ' locked' : '');
      row.innerHTML = `<div class="up-ico green">${inv.id === 'inv1' ? '📊' : '🔥'}</div>
        <div class="up-body"><strong>${inv.name}<span class="lvl-pill">ур. ${level}</span></strong>
        <span class="desc">${locked ? 'откроется на уровне ' + inv.unlockLvl : inv.desc}</span></div>`;
      const b = document.createElement('button');
      b.className = 'up-buy';
      if (locked) { b.textContent = '🔒'; b.disabled = true; }
      else {
        b.innerHTML = `<span class="price-coin"></span>${num(cost)}`;
        if (state.coins < cost) b.disabled = true; else b.classList.add('can');
        b.addEventListener('click', () => {
          if (state.coins < cost) return toast('Недостаточно монет');
          haptic('buy');
          state.coins -= cost; state.investments[inv.id] = level + 1;
          save(); renderFinance(); renderPlay(); tickSound(620);
        });
      }
      row.appendChild(b); list.appendChild(row);
    }
  }
  $('prestigeBtn').addEventListener('click', () => {
    if (runProgress() < 1) return;
    const gain = Math.max(5, Math.round(5 + state.prestigeCount * 3));
    state.prestigeMult += gain; state.prestigeCount++;
    const keep = { prestigeMult: state.prestigeMult, prestigeCount: state.prestigeCount, equipped: state.equipped, owned: state.owned, tasks: state.tasks, dailyDay: state.dailyDay, lastDaily: state.lastDaily, streak: state.streak, refs: state.refs, sound: state.sound, lang: state.lang, totalEarned: state.totalEarned, taps: state.taps };
    const fresh = { ...freshState(), ...keep };
    state = fresh;
    save(); render(); toast('Перерождение: +' + gain + '% к доходу');
  });

  function renderBonus() {
    const now = Date.now();
    const canClaim = now - state.lastDaily >= 24 * 3600 * 1000 || state.lastDaily === 0;
    $('dailyStatus').textContent = 'Стрик ' + state.streak;
    const grid = $('dailyGrid'); grid.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const cell = document.createElement('div');
      cell.className = 'daily-cell' + (i < state.dailyDay ? ' done' : i === state.dailyDay && canClaim ? ' today' : '');
      cell.innerHTML = `<small>${i < state.dailyDay ? '✓' : 'Д' + (i + 1)}</small><b>+${DAILY[i]}</b>`;
      grid.appendChild(cell);
    }
    const db = $('dailyBtn');
    db.disabled = !canClaim;
    db.textContent = canClaim ? 'Забрать награду' : 'Уже получено сегодня';
    $('refCount').textContent = state.refs;
    const tl = $('taskList'); tl.replaceChildren();
    for (const t of state.tasks) {
      const row = document.createElement('div');
      row.className = 'up-row' + (t.done ? ' locked' : '');
      row.innerHTML = `<div class="up-ico gold">${t.done ? '✅' : '🎯'}</div>
        <div class="up-body"><strong>${t.name}</strong><span class="desc">награда +${fmtInt(t.reward)} ¢</span></div>`;
      const b = document.createElement('button');
      b.className = 'up-buy' + (t.done ? ' owned' : ' can');
      b.textContent = t.done ? 'Готово' : 'Открыть';
      if (!t.done) b.addEventListener('click', () => {
        t.done = true; state.coins += t.reward; state.totalEarned += t.reward; state.runEarned += t.reward;
        save(); renderBonus(); renderPlay(); toast('+' + fmtInt(t.reward) + ' ¢');
      });
      row.appendChild(b); tl.appendChild(row);
    }
  }
  $('dailyBtn').addEventListener('click', () => {
    const now = Date.now();
    if (now - state.lastDaily < 24 * 3600 * 1000 && state.lastDaily !== 0) return;
    const reward = DAILY[state.dailyDay % 7];
    if (state.lastDaily && now - state.lastDaily > 48 * 3600 * 1000) { state.dailyDay = 0; state.streak = 0; }
    state.coins += reward; state.totalEarned += reward; state.runEarned += reward;
    state.dailyDay = (state.dailyDay + 1) % 7; state.streak++; state.lastDaily = now;
    save(); renderBonus(); renderPlay(); toast('+' + reward + ' ¢ за вход');
  });
  $('refInvite').addEventListener('click', () => {
    const link = 'https://t.me/CoinClickBot?start=ref' + Math.floor(Math.random() * 1e6);
    const actions = [];
    if (tg && tg.openTelegramLink) actions.push({ label: 'Поделиться в Telegram', primary: true, fn: () => tgShare(link) });
    actions.push({ label: 'Скопировать', primary: !tg, fn: () => copyRef(link, false) });
    actions.push({ label: 'Пригласить +1 (демо)', fn: () => { state.refs++; save(); renderBonus(); toast('Демо-приглашение учтено'); } });
    actions.push({ label: 'Закрыть' });
    openSheet('Пригласить друга', `<p>Твоя ссылка (демо, реального бота нет):</p><p style="word-break:break-all;color:var(--txt);font-family:monospace;font-size:12px">${link}</p><p>+5 000 ¢ за каждого друга и 10% его дохода.</p>`, actions);
  });
  $('refCopy').addEventListener('click', () => copyRef('https://t.me/CoinClickBot?start=ref' + Math.floor(Math.random() * 1e6), false));
  function copyRef(link, countAsInvite = true) {
    try { navigator.clipboard.writeText(link).then(() => toast('Ссылка скопирована'), () => toast('Скопируй вручную: ' + link)); } catch (_) { toast('Скопируй вручную: ' + link); }
    if (countAsInvite) { state.refs++; save(); renderBonus(); }
  }

  function renderShop() {
    const grid = $('shopGrid'); grid.replaceChildren();
    const items = SKINS[shopCat] || [];
    for (const item of items) {
      const owned = state.owned.includes(item.id);
      const equipped = state.equipped[shopCat] === item.id;
      const card = document.createElement('div');
      card.className = 'skin-card' + (equipped ? ' equipped' : '');
      card.innerHTML = `${equipped ? '<span class="eq-flag">ЭКИП.</span>' : ''}
        <div class="skin-preview ${item.cls}"><span style="color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.35)">${item.letter}</span></div>
        <div class="skin-name">${item.name}</div>
        <div class="skin-sub">${SKINS[shopCat].length} в коллекции</div>`;
      const btn = document.createElement('button');
      if (equipped) { btn.className = 'skin-btn equipped-btn'; btn.textContent = 'Надето'; btn.disabled = true; }
      else if (owned) {
        btn.className = 'skin-btn buy'; btn.textContent = 'Надеть';
        btn.addEventListener('click', () => { state.equipped[shopCat] = item.id; save(); renderShop(); renderPlay(); });
      } else {
        btn.className = 'skin-btn buy';
        btn.innerHTML = `<span class="price-coin"></span>${num(item.price)}`;
        if (state.coins < item.price) btn.disabled = true; else btn.classList.add('can');
        btn.addEventListener('click', () => {
          if (state.coins < item.price) return;
          haptic('buy');
          state.coins -= item.price; state.owned.push(item.id); state.equipped[shopCat] = item.id;
          save(); renderShop(); renderPlay(); toast(item.name + ' куплено');
        });
      }
      card.appendChild(btn); grid.appendChild(card);
    }
  }

  function renderProfile() {
    $('profileLevel').textContent = 'Уровень ' + playerLevel() + ' · ' + Math.round(levelProgress() * 100) + '% до следующего';
    $('pLevelFill').style.width = Math.round(levelProgress() * 100) + '%';
    $('pTotal').textContent = num(state.totalEarned);
    $('pTaps').textContent = fmtInt(state.taps);
    $('pHour').textContent = num(perHour()) + ' ¢';
    $('pSkins').textContent = state.owned.length + '/' + ALL_SKINS.length;
    $('langLabel').textContent = { ru: 'Русский', en: 'English', de: 'Deutsch' }[state.lang] || 'Русский';
    $('soundLabel').textContent = state.sound ? 'Вкл' : 'Выкл';
  }

  function render() {
    renderPlay();
    if (screen === 'finance') renderFinance();
    if (screen === 'bonus') renderBonus();
    if (screen === 'shop') renderShop();
    if (screen === 'profile') renderProfile();
  }

  // ---------- subtabs ----------
  document.querySelectorAll('#finSubtabs .subtab').forEach(b => b.addEventListener('click', () => {
    finSub = b.dataset.sub;
    document.querySelectorAll('#finSubtabs .subtab').forEach(x => x.classList.toggle('active', x === b));
    document.querySelectorAll('#screen-finance .subpanel').forEach(p => p.classList.toggle('active', p.dataset.panel === finSub));
  }));
  document.querySelectorAll('#shopTabs .subtab').forEach(b => b.addEventListener('click', () => {
    shopCat = b.dataset.cat;
    document.querySelectorAll('#shopTabs .subtab').forEach(x => x.classList.toggle('active', x === b));
    renderShop();
  }));

  // ---------- sheet ----------
  let sheetActions = [];
  function openSheet(title, bodyHtml, actions) {
    $('sheetTitle').textContent = title;
    $('sheetBody').innerHTML = bodyHtml;
    const box = $('sheetActions'); box.replaceChildren();
    (actions || []).forEach(a => {
      const b = document.createElement('button');
      b.className = a.primary ? 'primary' : 'ghost';
      b.textContent = a.label;
      b.addEventListener('click', () => { closeSheet(); a.fn && a.fn(); });
      box.appendChild(b);
    });
    $('sheet').hidden = false;
  }
  function closeSheet() { $('sheet').hidden = true; }
  document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeSheet));

  // ---------- top actions ----------
  $('avatarBtn').addEventListener('click', () => go('profile'));
  $('shareBtn').addEventListener('click', () => $('refInvite').click());
  $('bellBtn').addEventListener('click', () => {
    $('bellDot').style.display = 'none';
    openSheet('Уведомления', '<p>• Ежедневная награда доступна</p><p>• Новые скины в магазине</p><p>• Heat 100% даёт ×1.5 к тапу</p>', [{ label: 'Ок', primary: true }]);
  });
  $('promoCta').addEventListener('click', () => openSheet('Рост без выплат', '<p>Это игровой прототип: здесь нет реальных вкладов, брокерских счетов и выплат. CHF — только справочный пересчёт.</p>', [{ label: 'Понятно', primary: true }]));
  $('withdrawBtn').addEventListener('click', () => {
    if (state.coins < WITHDRAW_MIN) return toast('Нужно минимум ' + num(WITHDRAW_MIN) + ' ¢');
    openSheet('Вывод недоступен', '<p><b>Демо-режим.</b> Выплаты в этой игре не производятся. В ТЗ экран вывода ведёт к менеджеру — такую схему я не реализую.</p>', [{ label: 'Закрыть', primary: true }]);
  });
  $('langBtn').addEventListener('click', () => {
    const order = ['ru', 'en', 'de']; state.lang = order[(order.indexOf(state.lang) + 1) % 3]; save(); renderProfile(); toast('Язык: ' + state.lang.toUpperCase());
  });
  $('soundBtn').addEventListener('click', () => { state.sound = !state.sound; save(); renderProfile(); });
  $('resetBtn').addEventListener('click', () => openSheet('Сбросить прогресс?', '<p>Все монеты, улучшения и скины будут удалены.</p>', [{ label: 'Сбросить', primary: true, fn: () => { state = freshState(); save(); go('play'); } }, { label: 'Отмена' }]));

  // ---------- оффлайн и тик ----------
  function appliedOffline() {
    const now = Date.now();
    const elapsed = Math.min((now - state.lastSeen) / 1000, OFFLINE_CAP_H * 3600);
    if (elapsed > 60 && perSecond() > 0) {
      const earn = perSecond() * elapsed;
      state.coins += earn; state.totalEarned += earn; state.runEarned += earn;
      toast('Пока тебя не было: +' + num(earn) + ' ¢');
    }
    state.lastSeen = now;
  }
  setInterval(() => {
    tickHeat(1); renderPlay();
    if (screen === 'finance') renderFinance();
    if (screen === 'bonus') renderBonus();
  }, 1000);
  setInterval(() => {
    const dt = (Date.now() - lastTick) / 1000; lastTick = Date.now();
    state.coins += perSecond() * dt; state.totalEarned += perSecond() * dt; state.runEarned += perSecond() * dt;
    state.lastSeen = Date.now(); save();
  }, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { appliedOffline(); render(); }
    else { state.lastSeen = Date.now(); save(); }
  });
  window.addEventListener('pagehide', () => { state.lastSeen = Date.now(); save(); });

  initTelegram();
  appliedOffline();
  go('play');
})();
