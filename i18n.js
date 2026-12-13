/* AvenorClick — переводы интерфейса.
   Исходный текст игры на русском; этот модуль переводит текст прямо на странице.
   Числа, суммы и @каналы в строках подставляются автоматически, поэтому
   «Уровень 25» и «Уровень 3» — одна строка словаря. Строки без перевода остаются на русском. */
(function () {
  'use strict';
  const LANGS = ['ru', 'en', 'de', 'fr', 'es', 'nl'];
  const LABELS = { ru: 'RU', en: 'EN', de: 'DE', fr: 'FR', es: 'ES', nl: 'NL' };

  // [ru, en, de, fr, es, nl]
  const ROWS = [
    // ---- шапка, навигация ----
    ['AvenorClick — игра', 'AvenorClick — game', 'AvenorClick — Spiel', 'AvenorClick — jeu', 'AvenorClick — juego', 'AvenorClick — spel'],
    ['Профиль', 'Profile', 'Profil', 'Profil', 'Perfil', 'Profiel'],
    ['Подписаться на канал', 'Subscribe to the channel', 'Kanal abonnieren', "S'abonner à la chaîne", 'Suscribirse al canal', 'Abonneren op het kanaal'],
    ['Уведомления', 'Notifications', 'Benachrichtigungen', 'Notifications', 'Notificaciones', 'Meldingen'],
    ['Заработать монеты', 'Earn coins', 'Münzen verdienen', 'Gagner des pièces', 'Ganar monedas', 'Munten verdienen'],
    ['Уровень 1', 'Level 1', 'Level 1', 'Niveau 1', 'Nivel 1', 'Level 1'],
    ['Игра', 'Play', 'Spiel', 'Jeu', 'Jugar', 'Spelen'],
    ['Финансы', 'Finance', 'Finanzen', 'Finances', 'Finanzas', 'Financiën'],
    ['Бонусы', 'Bonus', 'Bonus', 'Bonus', 'Bonos', 'Bonus'],
    ['Магазин', 'Shop', 'Shop', 'Boutique', 'Tienda', 'Winkel'],

    // ---- игра ----
    ['Баланс', 'Balance', 'Guthaben', 'Solde', 'Saldo', 'Saldo'],
    ['кликай, чтобы разогреться', 'tap to heat up', 'tippe zum Aufheizen', 'tape pour chauffer', 'toca para calentar', 'tik om op te warmen'],
    ['нагрев 75%', 'heat 75%', 'Hitze 75%', 'chaleur 75%', 'calor 75%', 'hitte 75%'],
    ['перегрев! множитель ×1.5', 'overheat! multiplier ×1.5', 'Überhitzung! Multiplikator ×1.5', 'surchauffe ! multiplicateur ×1.5', '¡sobrecalentado! multiplicador ×1.5', 'oververhit! vermenigvuldiger ×1.5'],
    ['HEAT 100% — множитель ×1.5!', 'HEAT 100% — multiplier ×1.5!', 'HEAT 100% — Multiplikator ×1.5!', 'HEAT 100% — multiplicateur ×1.5 !', 'HEAT 100% — ¡multiplicador ×1.5!', 'HEAT 100% — vermenigvuldiger ×1.5!'],
    ['Разогрев', 'Heat', 'Hitze', 'Chaleur', 'Calor', 'Hitte'],
    ['за тап', 'per tap', 'pro Tipp', 'par tap', 'por toque', 'per tik'],
    ['в час', 'per hour', 'pro Stunde', 'par heure', 'por hora', 'per uur'],
    ['крит', 'crit', 'Krit', 'crit', 'crítico', 'crit'],
    ['КРИТ +0,7', 'CRIT +0,7', 'KRIT +0,7', 'CRIT +0,7', 'CRÍTICO +0,7', 'CRIT +0,7'],
    ['Вывести средства', 'Withdraw', 'Auszahlen', 'Retirer', 'Retirar', 'Opnemen'],
    ['Нужно 500 ¢', 'Need 500 ¢', '500 ¢ nötig', 'Il faut 500 ¢', 'Necesitas 500 ¢', 'Nodig: 500 ¢'],
    ['Нужно минимум 500 ¢', 'You need at least 500 ¢', 'Mindestens 500 ¢ nötig', 'Il faut au moins 500 ¢', 'Necesitas al menos 500 ¢', 'Minimaal 500 ¢ nodig'],
    ['Игровые монеты не являются деньгами. CHF показан только для справки.', 'Game coins are not money. CHF is shown for reference only.', 'Spielmünzen sind kein Geld. CHF dient nur zur Orientierung.', "Les pièces du jeu ne sont pas de l'argent. Le CHF est indiqué à titre indicatif.", 'Las monedas del juego no son dinero. El CHF es solo orientativo.', 'Spelmunten zijn geen geld. CHF is alleen ter indicatie.'],
    ['Вывод недоступен', 'Withdrawal unavailable', 'Auszahlung nicht verfügbar', 'Retrait indisponible', 'Retiro no disponible', 'Opnemen niet beschikbaar'],
    ['Это игровой прототип: монеты нельзя обменять на деньги, выплаты не производятся. CHF показан только для справки.', 'This is a game prototype: coins cannot be exchanged for money and there are no payouts. CHF is shown for reference only.', 'Dies ist ein Spielprototyp: Münzen können nicht in Geld getauscht werden, es gibt keine Auszahlungen. CHF dient nur zur Orientierung.', "C'est un prototype de jeu : les pièces ne s'échangent pas contre de l'argent et aucun paiement n'est effectué. Le CHF est indiqué à titre indicatif.", 'Es un prototipo de juego: las monedas no se cambian por dinero y no hay pagos. El CHF es solo orientativo.', 'Dit is een spelprototype: munten zijn niet in geld om te wisselen en er zijn geen uitbetalingen. CHF is alleen ter indicatie.'],
    ['Понятно', 'Got it', 'Verstanden', 'Compris', 'Entendido', 'Begrepen'],
    ['Пока тебя не было: +100 ¢', 'While you were away: +100 ¢', 'Während du weg warst: +100 ¢', 'Pendant ton absence : +100 ¢', 'Mientras no estabas: +100 ¢', 'Terwijl je weg was: +100 ¢'],
    ['Недостаточно монет', 'Not enough coins', 'Nicht genug Münzen', 'Pas assez de pièces', 'Monedas insuficientes', 'Niet genoeg munten'],

    // ---- финансы ----
    ['Улучшения, бизнесы и престиж', 'Upgrades, businesses and prestige', 'Upgrades, Unternehmen und Prestige', 'Améliorations, entreprises et prestige', 'Mejoras, negocios y prestigio', 'Upgrades, bedrijven en prestige'],
    ['Улучшения', 'Upgrades', 'Upgrades', 'Améliorations', 'Mejoras', 'Upgrades'],
    ['Портфель', 'Portfolio', 'Portfolio', 'Portefeuille', 'Cartera', 'Portefeuille'],
    ['Капитал', 'Capital', 'Kapital', 'Capital', 'Capital', 'Kapitaal'],
    ['комбо ×2', 'combo ×2', 'Kombo ×2', 'combo ×2', 'combo ×2', 'combo ×2'],
    ['Канал AvenorClick', 'AvenorClick channel', 'AvenorClick-Kanal', 'Chaîne AvenorClick', 'Canal de AvenorClick', 'AvenorClick-kanaal'],
    ['Новости, промокоды и бонус за подписку', 'News, promo codes and a subscription bonus', 'News, Promocodes und Abo-Bonus', "Actus, codes promo et bonus d'abonnement", 'Noticias, códigos promo y bono por suscribirte', 'Nieuws, promocodes en een abonneebonus'],
    ['Новости, ивенты и промокоды', 'News, events and promo codes', 'News, Events und Promocodes', 'Actus, événements et codes promo', 'Noticias, eventos y códigos promo', 'Nieuws, events en promocodes'],
    ['Подпишись и получи +500 ¢', 'Subscribe and get +500 ¢', 'Abonnieren und +500 ¢ erhalten', 'Abonne-toi et reçois +500 ¢', 'Suscríbete y recibe +500 ¢', 'Abonneer en krijg +500 ¢'],
    ['Улучшения тапа', 'Tap upgrades', 'Tipp-Upgrades', 'Améliorations du tap', 'Mejoras de toque', 'Tik-upgrades'],
    ['Пассивный доход', 'Passive income', 'Passives Einkommen', 'Revenu passif', 'Ingresos pasivos', 'Passief inkomen'],
    ['100 ¢/час', '100 ¢/h', '100 ¢/Std.', '100 ¢/h', '100 ¢/h', '100 ¢/u'],
    ['Копится и оффлайн — до 3 часов', 'Keeps growing offline — up to 3 hours', 'Wächst auch offline — bis zu 3 Stunden', 'Continue hors ligne — jusqu’à 3 heures', 'Sigue sumando sin conexión — hasta 3 horas', 'Loopt offline door — tot 3 uur'],
    ['Открыто бизнесов', 'Businesses unlocked', 'Freigeschaltete Unternehmen', 'Entreprises débloquées', 'Negocios desbloqueados', 'Ontgrendelde bedrijven'],
    ['Бизнесы', 'Businesses', 'Unternehmen', 'Entreprises', 'Negocios', 'Bedrijven'],
    ['ПРЕСТИЖ', 'PRESTIGE', 'PRESTIGE', 'PRESTIGE', 'PRESTIGIO', 'PRESTIGE'],
    ['Сбрось забег и получи постоянный бонус ко всему доходу. Скины, достижения и статистика сохраняются.', 'Reset your run for a permanent bonus to all income. Skins, achievements and stats are kept.', 'Setze den Lauf zurück und erhalte einen dauerhaften Bonus auf alle Einnahmen. Skins, Erfolge und Statistiken bleiben.', 'Recommence ta partie pour un bonus permanent sur tous tes revenus. Skins, succès et statistiques sont conservés.', 'Reinicia la partida y obtén un bono permanente a todos los ingresos. Skins, logros y estadísticas se conservan.', 'Reset je run voor een permanente bonus op alle inkomsten. Skins, prestaties en statistieken blijven.'],
    ['Заработано за забег', 'Earned this run', 'In diesem Lauf verdient', 'Gagné cette partie', 'Ganado en esta partida', 'Verdiend deze run'],
    ['Переродиться', 'Rebirth', 'Wiedergeburt', 'Renaître', 'Renacer', 'Herboren worden'],
    ['Переродиться (+50%)', 'Rebirth (+50%)', 'Wiedergeburt (+50%)', 'Renaître (+50%)', 'Renacer (+50%)', 'Herboren worden (+50%)'],
    ['Переродиться?', 'Rebirth?', 'Wiedergeburt?', 'Renaître ?', '¿Renacer?', 'Herboren worden?'],
    ['Следующий бонус: +50%', 'Next bonus: +50%', 'Nächster Bonus: +50%', 'Prochain bonus : +50%', 'Próximo bono: +50%', 'Volgende bonus: +50%'],
    ['Максимум престижа', 'Max prestige', 'Maximales Prestige', 'Prestige maximum', 'Prestigio máximo', 'Maximale prestige'],
    ['Перерождений: 0/10', 'Rebirths: 0/10', 'Wiedergeburten: 0/10', 'Renaissances : 0/10', 'Renacimientos: 0/10', 'Wedergeboortes: 0/10'],
    ['Перерождение: +50% к доходу', 'Rebirth: +50% income', 'Wiedergeburt: +50% Einkommen', 'Renaissance : +50% de revenus', 'Renacimiento: +50% de ingresos', 'Wedergeboorte: +50% inkomen'],
    ['Монеты, улучшения, бизнесы и инвестиции обнулятся. Взамен ты получишь', 'Coins, upgrades, businesses and investments will be reset. In return you get', 'Münzen, Upgrades, Unternehmen und Investitionen werden zurückgesetzt. Dafür erhältst du', 'Pièces, améliorations, entreprises et investissements seront remis à zéro. En échange tu obtiens', 'Las monedas, mejoras, negocios e inversiones se reiniciarán. A cambio obtienes', 'Munten, upgrades, bedrijven en investeringen worden gereset. In ruil krijg je'],
    ['ко всему доходу навсегда.', 'to all income forever.', 'auf alle Einnahmen für immer.', 'sur tous les revenus, pour toujours.', 'a todos los ingresos para siempre.', 'op alle inkomsten, voor altijd.'],
    ['Скины, достижения, задания и статистика сохранятся.', 'Skins, achievements, tasks and stats are kept.', 'Skins, Erfolge, Aufgaben und Statistiken bleiben erhalten.', 'Skins, succès, missions et statistiques sont conservés.', 'Skins, logros, tareas y estadísticas se conservan.', 'Skins, prestaties, taken en statistieken blijven bewaard.'],
    ['Инвестиции', 'Investments', 'Investitionen', 'Investissements', 'Inversiones', 'Investeringen'],
    ['Откроется на уровне 12', 'Unlocks at level 12', 'Ab Level 12', 'Débloqué au niveau 12', 'Se desbloquea en el nivel 12', 'Ontgrendelt op level 12'],
    ['ур. 5', 'lvl 5', 'Lvl. 5', 'niv. 5', 'nv. 5', 'lvl 5'],
    ['+240 ¢/час за уровень', '+240 ¢/h per level', '+240 ¢/Std. pro Level', '+240 ¢/h par niveau', '+240 ¢/h por nivel', '+240 ¢/u per level'],
    ['сейчас 829K', 'now 829K', 'aktuell 829K', 'actuel 829K', 'ahora 829K', 'nu 829K'],
    ['×2 на 25 ур.', '×2 at lvl 25', '×2 ab Lvl. 25', '×2 au niv. 25', '×2 en nv. 25', '×2 op lvl 25'],

    // улучшения
    ['Сила тапа', 'Tap power', 'Tipp-Kraft', 'Force du tap', 'Fuerza de toque', 'Tikkracht'],
    ['+0,1 к тапу за уровень', '+0,1 per tap per level', '+0,1 pro Tipp je Level', '+0,1 par tap par niveau', '+0,1 por toque por nivel', '+0,1 per tik per level'],
    ['Критический удар', 'Critical hit', 'Kritischer Treffer', 'Coup critique', 'Golpe crítico', 'Kritieke treffer'],
    ['+2% шанса крита (×7 монет)', '+2% crit chance (×7 coins)', '+2% Krit-Chance (×7 Münzen)', '+2% de chance de critique (×7 pièces)', '+2% de probabilidad de crítico (×7 monedas)', '+2% kritieke kans (×7 munten)'],
    ['Комбо', 'Combo', 'Kombo', 'Combo', 'Combo', 'Combo'],
    ['+4% шанса двойного тапа', '+4% chance of a double tap', '+4% Chance auf Doppeltipp', '+4% de chance de double tap', '+4% de probabilidad de doble toque', '+4% kans op dubbele tik'],
    ['Хватка', 'Grip', 'Griff', 'Poigne', 'Agarre', 'Grip'],
    ['×1,5 к силе тапа за уровень', '×1,5 tap power per level', '×1,5 Tipp-Kraft pro Level', '×1,5 force du tap par niveau', '×1,5 fuerza de toque por nivel', '×1,5 tikkracht per level'],
    ['Синергия', 'Synergy', 'Synergie', 'Synergie', 'Sinergia', 'Synergie'],
    ['Каждый тап: +1% дохода бизнесов в секунду', 'Each tap: +1% of business income per second', 'Jeder Tipp: +1% des Unternehmenseinkommens pro Sekunde', 'Chaque tap : +1% du revenu des entreprises par seconde', 'Cada toque: +1% de los ingresos de negocios por segundo', 'Elke tik: +1% van het bedrijfsinkomen per seconde'],
    // бизнесы
    ['Сберегательный счёт', 'Savings account', 'Sparkonto', "Compte d'épargne", 'Cuenta de ahorro', 'Spaarrekening'],
    ['Депозит', 'Deposit', 'Festgeld', 'Dépôt', 'Depósito', 'Deposito'],
    ['Инвестфонд', 'Investment fund', 'Investmentfonds', "Fonds d'investissement", 'Fondo de inversión', 'Beleggingsfonds'],
    ['Мини-банк', 'Mini bank', 'Mini-Bank', 'Mini-banque', 'Minibanco', 'Minibank'],
    ['Биржа', 'Stock exchange', 'Börse', 'Bourse', 'Bolsa', 'Beurs'],
    ['Холдинг', 'Holding', 'Holding', 'Holding', 'Holding', 'Holding'],
    ['Финтех-корпорация', 'Fintech corporation', 'Fintech-Konzern', 'Groupe fintech', 'Corporación fintech', 'Fintech-concern'],
    ['Мировой банк', 'World bank', 'Weltbank', 'Banque mondiale', 'Banco mundial', 'Wereldbank'],
    // инвестиции
    ['Глобальный бонус', 'Global bonus', 'Globaler Bonus', 'Bonus global', 'Bono global', 'Globale bonus'],
    ['+10% ко всему доходу', '+10% to all income', '+10% auf alle Einnahmen', '+10% sur tous les revenus', '+10% a todos los ingresos', '+10% op alle inkomsten'],
    ['Сила Heat', 'Heat power', 'Heat-Kraft', 'Puissance Heat', 'Poder Heat', 'Heat-kracht'],
    ['+0,1 к множителю Heat', '+0,1 to the Heat multiplier', '+0,1 auf den Heat-Multiplikator', '+0,1 au multiplicateur Heat', '+0,1 al multiplicador Heat', '+0,1 op de Heat-vermenigvuldiger'],

    // ---- бонусы ----
    ['Заходи каждый день и выполняй задания', 'Come back daily and complete tasks', 'Komm täglich zurück und erledige Aufgaben', 'Reviens chaque jour et accomplis des missions', 'Vuelve cada día y completa tareas', 'Kom dagelijks terug en voltooi taken'],
    ['Ежедневный вход', 'Daily login', 'Täglicher Login', 'Connexion quotidienne', 'Entrada diaria', 'Dagelijkse login'],
    ['Стрик 3', 'Streak 3', 'Serie 3', 'Série 3', 'Racha 3', 'Reeks 3'],
    ['Д1', 'D1', 'T1', 'J1', 'D1', 'D1'],
    ['Забрать награду', 'Claim reward', 'Belohnung abholen', 'Récupérer la récompense', 'Reclamar recompensa', 'Beloning ophalen'],
    ['Забрать +100 ¢', 'Claim +100 ¢', '+100 ¢ abholen', 'Récupérer +100 ¢', 'Reclamar +100 ¢', '+100 ¢ ophalen'],
    ['Следующая награда через 5 ч 3 мин', 'Next reward in 5 h 3 min', 'Nächste Belohnung in 5 Std. 3 Min.', 'Prochaine récompense dans 5 h 3 min', 'Próxima recompensa en 5 h 3 min', 'Volgende beloning over 5 u 3 min'],
    ['+100 ¢ за вход', '+100 ¢ for logging in', '+100 ¢ für den Login', '+100 ¢ pour la connexion', '+100 ¢ por entrar', '+100 ¢ voor inloggen'],
    ['Ежедневная награда ждёт тебя', 'Your daily reward is waiting', 'Deine tägliche Belohnung wartet', 'Ta récompense quotidienne t’attend', 'Tu recompensa diaria te espera', 'Je dagelijkse beloning wacht'],
    ['Промокод', 'Promo code', 'Promocode', 'Code promo', 'Código promo', 'Promocode'],
    ['коды публикуются в канале', 'codes are posted in the channel', 'Codes erscheinen im Kanal', 'les codes sont publiés sur la chaîne', 'los códigos se publican en el canal', 'codes verschijnen in het kanaal'],
    ['Введи код', 'Enter code', 'Code eingeben', 'Saisis le code', 'Introduce el código', 'Voer code in'],
    ['Активировать', 'Activate', 'Aktivieren', 'Activer', 'Activar', 'Activeren'],
    ['Введи промокод', 'Enter a promo code', 'Gib einen Promocode ein', 'Saisis un code promo', 'Introduce un código promo', 'Voer een promocode in'],
    ['Промокод не найден', 'Promo code not found', 'Promocode nicht gefunden', 'Code promo introuvable', 'Código promo no encontrado', 'Promocode niet gevonden'],
    ['Этот промокод уже активирован', 'This promo code is already used', 'Dieser Promocode wurde bereits eingelöst', 'Ce code promo est déjà utilisé', 'Este código promo ya está usado', 'Deze promocode is al gebruikt'],
    ['Промокод активирован: +100 ¢', 'Promo code activated: +100 ¢', 'Promocode aktiviert: +100 ¢', 'Code promo activé : +100 ¢', 'Código promo activado: +100 ¢', 'Promocode geactiveerd: +100 ¢'],
    ['Приглашай друзей', 'Invite friends', 'Lade Freunde ein', 'Invite des amis', 'Invita a amigos', 'Nodig vrienden uit'],
    ['Отправь ссылку на игру друзьям в Telegram', 'Send the game link to friends on Telegram', 'Schicke Freunden den Spiellink in Telegram', 'Envoie le lien du jeu à tes amis sur Telegram', 'Envía el enlace del juego a tus amigos en Telegram', 'Stuur de spellink naar vrienden op Telegram'],
    ['отправлено', 'sent', 'gesendet', 'envoyés', 'enviados', 'verstuurd'],
    ['приглашено', 'invited', 'eingeladen', 'invités', 'invitados', 'uitgenodigd'],
    ['+1.000 ¢ за каждого друга', '+1.000 ¢ per friend', '+1.000 ¢ pro Freund', '+1.000 ¢ par ami', '+1.000 ¢ por amigo', '+1.000 ¢ per vriend'],
    ['другу +500 ¢', 'friend gets +500 ¢', 'Freund erhält +500 ¢', "l'ami reçoit +500 ¢", 'tu amigo recibe +500 ¢', 'vriend krijgt +500 ¢'],
    ['Приглашения работают в Telegram', 'Invites work inside Telegram', 'Einladungen funktionieren in Telegram', 'Les invitations fonctionnent dans Telegram', 'Las invitaciones funcionan en Telegram', 'Uitnodigingen werken in Telegram'],
    ['Реферальный сервер ещё не подключён', 'Referral server is not connected yet', 'Empfehlungsserver ist noch nicht verbunden', "Le serveur de parrainage n'est pas encore connecté", 'El servidor de referidos aún no está conectado', 'Verwijzingsserver is nog niet verbonden'],
    ['Приглашать друзей можно в Telegram', 'You can invite friends in Telegram', 'Freunde einladen geht in Telegram', 'Invite des amis depuis Telegram', 'Puedes invitar amigos en Telegram', 'Vrienden uitnodigen kan in Telegram'],
    ['Бонус за приглашение', 'Invite bonus', 'Einladungsbonus', "Bonus d'invitation", 'Bono de invitación', 'Uitnodigingsbonus'],
    ['Награда за друзей', 'Friend reward', 'Freundesbelohnung', 'Récompense parrainage', 'Recompensa por amigos', 'Vriendenbeloning'],
    ['Пригласить', 'Invite', 'Einladen', 'Inviter', 'Invitar', 'Uitnodigen'],
    ['Ссылка', 'Link', 'Link', 'Lien', 'Enlace', 'Link'],
    ['Скопируй вручную', 'Copy manually', 'Manuell kopieren', 'Copie manuellement', 'Copia manualmente', 'Handmatig kopiëren'],
    ['Ссылка скопирована', 'Link copied', 'Link kopiert', 'Lien copié', 'Enlace copiado', 'Link gekopieerd'],
    ['Играй в AvenorClick — тапай, качай бизнесы и собирай скины!', 'Play AvenorClick — tap, grow businesses and collect skins!', 'Spiel AvenorClick — tippe, baue Unternehmen aus und sammle Skins!', 'Joue à AvenorClick — tape, développe des entreprises et collectionne des skins !', 'Juega a AvenorClick: toca, haz crecer negocios y colecciona skins.', 'Speel AvenorClick — tik, laat bedrijven groeien en verzamel skins!'],
    ['Задания', 'Tasks', 'Aufgaben', 'Missions', 'Tareas', 'Taken'],
    ['Готово к получению заданий: 2', 'Tasks ready to claim: 2', 'Aufgaben zum Abholen: 2', 'Missions à récupérer : 2', 'Tareas listas para reclamar: 2', 'Taken klaar om op te halen: 2'],
    ['Забрать', 'Claim', 'Abholen', 'Récupérer', 'Reclamar', 'Ophalen'],
    ['Перейти', 'Go', 'Los', 'Aller', 'Ir', 'Ga'],
    ['Подписаться на канал', 'Subscribe to the channel', 'Kanal abonnieren', "S'abonner à la chaîne", 'Suscribirse al canal', 'Abonneren op het kanaal'],
    ['Сделать 100 тапов', 'Make 100 taps', '100 Mal tippen', 'Faire 100 taps', 'Hacer 100 toques', '100 keer tikken'],
    ['Заглянуть в магазин', 'Visit the shop', 'Den Shop besuchen', 'Visiter la boutique', 'Visitar la tienda', 'De winkel bezoeken'],
    ['Купить 5 улучшений', 'Buy 5 upgrades', '5 Upgrades kaufen', 'Acheter 5 améliorations', 'Comprar 5 mejoras', '5 upgrades kopen'],
    ['Разогреть Heat до 100%', 'Heat up to 100%', 'Heat auf 100% bringen', 'Monter le Heat à 100%', 'Calentar el Heat al 100%', 'Heat tot 100% opwarmen'],
    ['Открыть первый бизнес', 'Open your first business', 'Erstes Unternehmen eröffnen', 'Ouvrir ta première entreprise', 'Abrir tu primer negocio', 'Je eerste bedrijf openen'],
    ['Пригласить друга', 'Invite a friend', 'Einen Freund einladen', 'Inviter un ami', 'Invitar a un amigo', 'Een vriend uitnodigen'],
    ['Сделать 1.000 тапов', 'Make 1.000 taps', '1.000 Mal tippen', 'Faire 1.000 taps', 'Hacer 1.000 toques', '1.000 keer tikken'],

    // ---- магазин ----
    ['Скины меняют вид игры сразу после покупки', 'Skins change the look right after purchase', 'Skins ändern das Aussehen sofort nach dem Kauf', 'Les skins changent le look dès l’achat', 'Las skins cambian el aspecto al comprarlas', 'Skins veranderen het uiterlijk direct na aankoop'],
    ['Монеты', 'Coins', 'Münzen', 'Pièces', 'Monedas', 'Munten'],
    ['Кнопка', 'Button', 'Button', 'Bouton', 'Botón', 'Knop'],
    ['Тема', 'Theme', 'Thema', 'Thème', 'Tema', 'Thema'],
    ['Эффекты', 'Effects', 'Effekte', 'Effets', 'Efectos', 'Effecten'],
    ['Под тему', 'Match theme', 'Wie Thema', 'Selon le thème', 'Según el tema', 'Zoals thema'],
    ['Без эффекта', 'No effect', 'Kein Effekt', 'Sans effet', 'Sin efecto', 'Geen effect'],
    ['Искры', 'Sparks', 'Funken', 'Étincelles', 'Chispas', 'Vonken'],
    ['Звёзды', 'Stars', 'Sterne', 'Étoiles', 'Estrellas', 'Sterren'],
    ['Цвет монет', 'Coin color', 'Münzfarbe', 'Couleur des pièces', 'Color de monedas', 'Muntkleur'],
    ['Меняет монеты в балансе, ценах и при тапе', 'Changes coins in balance, prices and taps', 'Ändert Münzen im Guthaben, bei Preisen und beim Tippen', 'Change les pièces du solde, des prix et des taps', 'Cambia las monedas del saldo, precios y toques', 'Verandert munten in saldo, prijzen en tikken'],
    ['Главная кнопка', 'Main button', 'Hauptbutton', 'Bouton principal', 'Botón principal', 'Hoofdknop'],
    ['«Под тему» красит кнопку в цвет темы, остальные — свой цвет', '“Match theme” uses the theme color, others have their own', '„Wie Thema“ nutzt die Themenfarbe, die anderen ihre eigene', '« Selon le thème » prend la couleur du thème, les autres ont la leur', '«Según el tema» usa el color del tema, los demás el suyo', '“Zoals thema” gebruikt de themakleur, de rest een eigen kleur'],
    ['Цвет темы', 'Theme color', 'Themenfarbe', 'Couleur du thème', 'Color del tema', 'Themakleur'],
    ['Перекрашивает весь интерфейс и главную кнопку', 'Recolors the whole interface and the main button', 'Färbt die ganze Oberfläche und den Hauptbutton um', "Recolore toute l'interface et le bouton principal", 'Cambia el color de toda la interfaz y el botón principal', 'Kleurt de hele interface en de hoofdknop'],
    ['Частицы при тапе', 'Tap particles', 'Tipp-Partikel', 'Particules du tap', 'Partículas al tocar', 'Tikdeeltjes'],
    ['Что вылетает из кнопки при каждом тапе', 'What flies out of the button on every tap', 'Was bei jedem Tipp aus dem Button fliegt', 'Ce qui sort du bouton à chaque tap', 'Lo que sale del botón en cada toque', 'Wat er bij elke tik uit de knop vliegt'],
    ['Надето', 'Equipped', 'Ausgerüstet', 'Équipé', 'Equipado', 'Uitgerust'],
    ['Надеть', 'Equip', 'Ausrüsten', 'Équiper', 'Equipar', 'Uitrusten'],
    ['куплено и надето', 'bought and equipped', 'gekauft und ausgerüstet', 'acheté et équipé', 'comprado y equipado', 'gekocht en uitgerust'],

    // ---- профиль ----
    ['Игрок', 'Player', 'Spieler', 'Joueur', 'Jugador', 'Speler'],
    ['До 2: 250 ¢', 'To 2: 250 ¢', 'Bis 2: 250 ¢', "Jusqu'au 2 : 250 ¢", 'Hasta el 2: 250 ¢', 'Tot 2: 250 ¢'],
    ['Статистика', 'Statistics', 'Statistiken', 'Statistiques', 'Estadísticas', 'Statistieken'],
    ['Всего тапов', 'Total taps', 'Tipps gesamt', 'Taps au total', 'Toques totales', 'Totaal tikken'],
    ['Всего заработано', 'Total earned', 'Insgesamt verdient', 'Gagné au total', 'Total ganado', 'Totaal verdiend'],
    ['Лучший забег', 'Best run', 'Bester Lauf', 'Meilleure partie', 'Mejor partida', 'Beste run'],
    ['Критов', 'Crits', 'Krits', 'Critiques', 'Críticos', 'Crits'],
    ['Дней в игре', 'Days played', 'Spieltage', 'Jours de jeu', 'Días jugados', 'Dagen gespeeld'],
    ['Лучший стрик', 'Best streak', 'Beste Serie', 'Meilleure série', 'Mejor racha', 'Beste reeks'],
    ['Достижения', 'Achievements', 'Erfolge', 'Succès', 'Logros', 'Prestaties'],
    ['Все достижения', 'All achievements', 'Alle Erfolge', 'Tous les succès', 'Todos los logros', 'Alle prestaties'],
    ['Достижение «Перегрев» · +30 ¢', 'Achievement “Перегрев” · +30 ¢', 'Erfolg „Перегрев“ · +30 ¢', 'Succès « Перегрев » · +30 ¢', 'Logro «Перегрев» · +30 ¢', 'Prestatie “Перегрев” · +30 ¢'],
    ['Новых достижений: 3 · +700 ¢', 'New achievements: 3 · +700 ¢', 'Neue Erfolge: 3 · +700 ¢', 'Nouveaux succès : 3 · +700 ¢', 'Nuevos logros: 3 · +700 ¢', 'Nieuwe prestaties: 3 · +700 ¢'],
    ['Настройки', 'Settings', 'Einstellungen', 'Paramètres', 'Ajustes', 'Instellingen'],
    ['Звук', 'Sound', 'Ton', 'Son', 'Sonido', 'Geluid'],
    ['Вибрация', 'Vibration', 'Vibration', 'Vibration', 'Vibración', 'Trillen'],
    ['Фоновые анимации', 'Background animations', 'Hintergrundanimationen', "Animations d'arrière-plan", 'Animaciones de fondo', 'Achtergrondanimaties'],
    ['Язык', 'Language', 'Sprache', 'Langue', 'Idioma', 'Taal'],
    ['Связаться с менеджером', 'Contact the manager', 'Manager kontaktieren', 'Contacter le manager', 'Contactar al mánager', 'Contact met de manager'],
    ['Вопросы, ошибки, сотрудничество', 'Questions, bugs, partnerships', 'Fragen, Fehler, Kooperationen', 'Questions, bugs, partenariats', 'Preguntas, errores, colaboraciones', 'Vragen, bugs, samenwerkingen'],
    ['Наш канал', 'Our channel', 'Unser Kanal', 'Notre chaîne', 'Nuestro canal', 'Ons kanaal'],
    ['Новости и промокоды', 'News and promo codes', 'News und Promocodes', 'Actus et codes promo', 'Noticias y códigos promo', 'Nieuws en promocodes'],
    ['Подпишись — +500 ¢', 'Subscribe — +500 ¢', 'Abonnieren — +500 ¢', 'Abonne-toi — +500 ¢', 'Suscríbete — +500 ¢', 'Abonneer — +500 ¢'],
    ['Подпишись на канал — +500 ¢', 'Subscribe to the channel — +500 ¢', 'Kanal abonnieren — +500 ¢', 'Abonne-toi à la chaîne — +500 ¢', 'Suscríbete al canal — +500 ¢', 'Abonneer op het kanaal — +500 ¢'],
    ['Сбросить прогресс', 'Reset progress', 'Fortschritt zurücksetzen', 'Réinitialiser la progression', 'Reiniciar progreso', 'Voortgang resetten'],
    ['Сбросить прогресс?', 'Reset progress?', 'Fortschritt zurücksetzen?', 'Réinitialiser la progression ?', '¿Reiniciar el progreso?', 'Voortgang resetten?'],
    ['Все монеты, улучшения, скины и достижения будут удалены без возможности восстановления.', 'All coins, upgrades, skins and achievements will be deleted permanently.', 'Alle Münzen, Upgrades, Skins und Erfolge werden unwiderruflich gelöscht.', 'Toutes les pièces, améliorations, skins et succès seront supprimés définitivement.', 'Todas las monedas, mejoras, skins y logros se borrarán para siempre.', 'Alle munten, upgrades, skins en prestaties worden definitief verwijderd.'],
    ['Сбросить', 'Reset', 'Zurücksetzen', 'Réinitialiser', 'Reiniciar', 'Resetten'],
    ['Прогресс сброшен', 'Progress reset', 'Fortschritt zurückgesetzt', 'Progression réinitialisée', 'Progreso reiniciado', 'Voortgang gereset'],
    ['Версия 1.1 · прогресс хранится на этом устройстве. Игровые монеты не являются деньгами, выплат нет.', 'Version 1.1 · progress is stored on this device. Game coins are not money, there are no payouts.', 'Version 1.1 · der Fortschritt wird auf diesem Gerät gespeichert. Spielmünzen sind kein Geld, es gibt keine Auszahlungen.', "Version 1.1 · la progression est stockée sur cet appareil. Les pièces du jeu ne sont pas de l'argent, aucun paiement.", 'Versión 1.1 · el progreso se guarda en este dispositivo. Las monedas del juego no son dinero, no hay pagos.', 'Versie 1.1 · voortgang wordt op dit apparaat opgeslagen. Spelmunten zijn geen geld, er zijn geen uitbetalingen.'],

    // достижения
    ['Первые шаги', 'First steps', 'Erste Schritte', 'Premiers pas', 'Primeros pasos', 'Eerste stappen'],
    ['Сделай 100 тапов', 'Make 100 taps', 'Tippe 100 Mal', 'Fais 100 taps', 'Haz 100 toques', 'Tik 100 keer'],
    ['Быстрые пальцы', 'Quick fingers', 'Flinke Finger', 'Doigts rapides', 'Dedos rápidos', 'Snelle vingers'],
    ['Сделай 1.000 тапов', 'Make 1.000 taps', 'Tippe 1.000 Mal', 'Fais 1.000 taps', 'Haz 1.000 toques', 'Tik 1.000 keer'],
    ['Машина для тапов', 'Tapping machine', 'Tipp-Maschine', 'Machine à taper', 'Máquina de toques', 'Tikmachine'],
    ['Сделай 10.000 тапов', 'Make 10.000 taps', 'Tippe 10.000 Mal', 'Fais 10.000 taps', 'Haz 10.000 toques', 'Tik 10.000 keer'],
    ['Первый капитал', 'First capital', 'Erstes Kapital', 'Premier capital', 'Primer capital', 'Eerste kapitaal'],
    ['Заработай 1.000 ¢', 'Earn 1.000 ¢', 'Verdiene 1.000 ¢', 'Gagne 1.000 ¢', 'Gana 1.000 ¢', 'Verdien 1.000 ¢'],
    ['Сотня тысяч', 'A hundred thousand', 'Hunderttausend', 'Cent mille', 'Cien mil', 'Honderdduizend'],
    ['Миллионер', 'Millionaire', 'Millionär', 'Millionnaire', 'Millonario', 'Miljonair'],
    ['Миллиардер', 'Billionaire', 'Milliardär', 'Milliardaire', 'Multimillonario', 'Miljardair'],
    ['Растущий', 'Rising', 'Aufsteiger', 'En progression', 'En ascenso', 'Groeier'],
    ['Достигни 5 уровня', 'Reach level 5', 'Erreiche Level 5', 'Atteins le niveau 5', 'Alcanza el nivel 5', 'Bereik level 5'],
    ['Опытный', 'Experienced', 'Erfahren', 'Expérimenté', 'Experimentado', 'Ervaren'],
    ['Меткий', 'Sharpshooter', 'Treffsicher', 'Précis', 'Certero', 'Scherpschutter'],
    ['Нанеси 50 критов', 'Land 50 crits', 'Erziele 50 Krits', 'Réussis 50 critiques', 'Consigue 50 críticos', 'Scoor 50 crits'],
    ['Перегрев', 'Overheat', 'Überhitzung', 'Surchauffe', 'Sobrecalentamiento', 'Oververhit'],
    ['Разогрей Heat до 100%', 'Heat up to 100%', 'Bringe Heat auf 100%', 'Monte le Heat à 100%', 'Calienta el Heat al 100%', 'Warm Heat op tot 100%'],
    ['Горячая рука', 'Hot hand', 'Heiße Hand', 'Main chaude', 'Mano caliente', 'Hete hand'],
    ['Перегрей Heat 25 раз', 'Overheat 25 times', 'Überhitze 25 Mal', 'Surchauffe 25 fois', 'Sobrecalienta 25 veces', 'Oververhit 25 keer'],
    ['Апгрейдер', 'Upgrader', 'Upgrader', 'Améliorateur', 'Mejorador', 'Upgrader'],
    ['Купи 10 улучшений', 'Buy 10 upgrades', 'Kaufe 10 Upgrades', 'Achète 10 améliorations', 'Compra 10 mejoras', 'Koop 10 upgrades'],
    ['Предприниматель', 'Entrepreneur', 'Unternehmer', 'Entrepreneur', 'Emprendedor', 'Ondernemer'],
    ['Открой первый бизнес', 'Open your first business', 'Eröffne dein erstes Unternehmen', 'Ouvre ta première entreprise', 'Abre tu primer negocio', 'Open je eerste bedrijf'],
    ['Магнат', 'Tycoon', 'Magnat', 'Magnat', 'Magnate', 'Magnaat'],
    ['Набери 15 уровней бизнесов', 'Reach 15 business levels', 'Sammle 15 Unternehmenslevel', "Atteins 15 niveaux d'entreprises", 'Consigue 15 niveles de negocios', 'Haal 15 bedrijfslevels'],
    ['Коллекционер', 'Collector', 'Sammler', 'Collectionneur', 'Coleccionista', 'Verzamelaar'],
    ['Собери 6 скинов', 'Collect 6 skins', 'Sammle 6 Skins', 'Collectionne 6 skins', 'Colecciona 6 skins', 'Verzamel 6 skins'],
    ['Постоянство', 'Consistency', 'Beständigkeit', 'Régularité', 'Constancia', 'Volharding'],
    ['Стрик входа 3 дня', '3-day login streak', '3 Tage Login-Serie', 'Série de connexion de 3 jours', 'Racha de 3 días', '3 dagen inlogreeks'],
    ['Неделя подряд', 'A whole week', 'Eine ganze Woche', 'Une semaine entière', 'Una semana seguida', 'Een hele week'],
    ['Стрик входа 7 дней', '7-day login streak', '7 Tage Login-Serie', 'Série de connexion de 7 jours', 'Racha de 7 días', '7 dagen inlogreeks'],
    ['Старожил', 'Veteran', 'Veteran', 'Vétéran', 'Veterano', 'Veteraan'],
    ['Играй 5 разных дней', 'Play on 5 different days', 'Spiele an 5 verschiedenen Tagen', 'Joue 5 jours différents', 'Juega 5 días distintos', 'Speel op 5 verschillende dagen'],
    ['Перерождение', 'Rebirth', 'Wiedergeburt', 'Renaissance', 'Renacimiento', 'Wedergeboorte'],
    ['Переродись в первый раз', 'Rebirth for the first time', 'Erlebe deine erste Wiedergeburt', 'Renais pour la première fois', 'Renace por primera vez', 'Word voor het eerst herboren'],
    ['Амбассадор', 'Ambassador', 'Botschafter', 'Ambassadeur', 'Embajador', 'Ambassadeur'],
    ['Пригласи друга в игру', 'Invite a friend to the game', 'Lade einen Freund ins Spiel ein', 'Invite un ami dans le jeu', 'Invita a un amigo al juego', 'Nodig een vriend uit voor het spel'],

    // ---- шторки: канал, менеджер, уведомления ----
    ['Новости игры, промокоды на монеты, ивенты и розыгрыши скинов — всё в канале', 'Game news, coin promo codes, events and skin giveaways — all in the channel', 'Spiel-News, Münz-Promocodes, Events und Skin-Verlosungen — alles im Kanal', 'Actus du jeu, codes promo, événements et skins à gagner — tout est sur la chaîne', 'Noticias del juego, códigos de monedas, eventos y sorteos de skins: todo en el canal', 'Spelnieuws, promocodes, events en skin-winacties — alles in het kanaal'],
    ['+500 ¢ за подписку', '+500 ¢ for subscribing', '+500 ¢ fürs Abonnieren', "+500 ¢ pour l'abonnement", '+500 ¢ por suscribirte', '+500 ¢ voor abonneren'],
    ['Промокоды на монеты', 'Coin promo codes', 'Münz-Promocodes', 'Codes promo de pièces', 'Códigos promo de monedas', 'Promocodes voor munten'],
    ['Ивенты и розыгрыши скинов', 'Events and skin giveaways', 'Events und Skin-Verlosungen', 'Événements et skins à gagner', 'Eventos y sorteos de skins', 'Events en skin-winacties'],
    ['Подписаться', 'Subscribe', 'Abonnieren', "S'abonner", 'Suscribirse', 'Abonneren'],
    ['Открыть канал', 'Open channel', 'Kanal öffnen', 'Ouvrir la chaîne', 'Abrir canal', 'Kanaal openen'],
    ['Позже', 'Later', 'Später', 'Plus tard', 'Más tarde', 'Later'],
    ['Менеджер ответит на вопросы по игре, поможет с ошибками и обсудит сотрудничество.', 'The manager answers game questions, helps with bugs and discusses partnerships.', 'Der Manager beantwortet Fragen zum Spiel, hilft bei Fehlern und bespricht Kooperationen.', 'Le manager répond aux questions sur le jeu, aide avec les bugs et discute des partenariats.', 'El mánager responde preguntas del juego, ayuda con errores y habla de colaboraciones.', 'De manager beantwoordt vragen over het spel, helpt bij bugs en bespreekt samenwerkingen.'],
    ['Монеты — игровая валюта. Менеджер не принимает оплату и не проводит выплаты.', 'Coins are an in-game currency. The manager does not take payments or make payouts.', 'Münzen sind eine Spielwährung. Der Manager nimmt keine Zahlungen an und zahlt nichts aus.', "Les pièces sont une monnaie du jeu. Le manager n'accepte aucun paiement et n'effectue aucun versement.", 'Las monedas son moneda del juego. El mánager no acepta pagos ni realiza pagos.', 'Munten zijn spelgeld. De manager neemt geen betalingen aan en doet geen uitbetalingen.'],
    ['Связь с менеджером', 'Contact the manager', 'Kontakt zum Manager', 'Contacter le manager', 'Contacto con el mánager', 'Contact met de manager'],
    ['Сначала подпишись на канал @your_channel — после этого откроется чат с менеджером.', 'First subscribe to @your_channel — then the chat with the manager opens.', 'Abonniere zuerst @your_channel — danach öffnet sich der Chat mit dem Manager.', "Abonne-toi d'abord à @your_channel — ensuite le chat avec le manager s'ouvrira.", 'Primero suscríbete a @your_channel y luego se abrirá el chat con el mánager.', 'Abonneer eerst op @your_channel — daarna opent de chat met de manager.'],
    ['Написать менеджеру', 'Message the manager', 'Dem Manager schreiben', 'Écrire au manager', 'Escribir al mánager', 'De manager berichten'],
    ['Отмена', 'Cancel', 'Abbrechen', 'Annuler', 'Cancelar', 'Annuleren'],
    ['Закрыть', 'Close', 'Schließen', 'Fermer', 'Cerrar', 'Sluiten'],
    ['Ок', 'OK', 'OK', 'OK', 'OK', 'OK'],
    ['Пока всё забрано. Загляни позже — ежедневная награда обновляется каждые 24 часа.', 'All claimed for now. Check back later — the daily reward refreshes every 24 hours.', 'Alles abgeholt. Schau später wieder vorbei — die tägliche Belohnung erneuert sich alle 24 Stunden.', 'Tout est récupéré. Reviens plus tard — la récompense quotidienne se renouvelle toutes les 24 heures.', 'Todo reclamado. Vuelve más tarde: la recompensa diaria se renueva cada 24 horas.', 'Alles opgehaald. Kom later terug — de dagelijkse beloning ververst elke 24 uur.'],
    ['Доступно перерождение', 'Rebirth available', 'Wiedergeburt verfügbar', 'Renaissance disponible', 'Renacimiento disponible', 'Wedergeboorte beschikbaar'],

    // ---- вывод средств ----
    ['Вывод средств', 'Withdraw funds', 'Geld auszahlen', 'Retrait de fonds', 'Retirar fondos', 'Geld opnemen'],
    ['Доступно к выводу', 'Available to withdraw', 'Verfügbar zur Auszahlung', 'Disponible au retrait', 'Disponible para retirar', 'Beschikbaar om op te nemen'],
    ['Получатель', 'Recipient', 'Empfänger', 'Destinataire', 'Destinatario', 'Ontvanger'],
    ['Добавить получателя', 'Add a recipient', 'Empfänger hinzufügen', 'Ajouter un destinataire', 'Añadir destinatario', 'Ontvanger toevoegen'],
    ['Нажми, чтобы указать счёт', 'Tap to enter an account', 'Tippe, um ein Konto einzugeben', 'Appuie pour saisir un compte', 'Toca para indicar una cuenta', 'Tik om een rekening in te voeren'],
    ['Сумма', 'Amount', 'Betrag', 'Montant', 'Importe', 'Bedrag'],
    ['Макс', 'Max', 'Max', 'Max', 'Máx', 'Max'],
    ['Минимум 500 ¢', 'Minimum 500 ¢', 'Minimum 500 ¢', 'Minimum 500 ¢', 'Mínimo 500 ¢', 'Minimaal 500 ¢'],
    ['Недостаточно средств', 'Not enough funds', 'Nicht genug Guthaben', 'Fonds insuffisants', 'Fondos insuficientes', 'Onvoldoende saldo'],
    ['Выбрать получателя', 'Choose a recipient', 'Empfänger wählen', 'Choisir un destinataire', 'Elegir destinatario', 'Kies een ontvanger'],
    ['Вывести', 'Withdraw', 'Auszahlen', 'Retirer', 'Retirar', 'Opnemen'],
    ['Получатель удалён', 'Recipient removed', 'Empfänger entfernt', 'Destinataire supprimé', 'Destinatario eliminado', 'Ontvanger verwijderd'],
    ['Получатель сохранён', 'Recipient saved', 'Empfänger gespeichert', 'Destinataire enregistré', 'Destinatario guardado', 'Ontvanger opgeslagen'],
    ['Выберите способ вывода', 'Choose a payout method', 'Auszahlungsmethode auswählen', 'Choisir une méthode de retrait', 'Elige un método de retiro', 'Kies een uitbetaalmethode'],
    ['Банковский счёт или TWINT', 'Bank account or TWINT', 'Bankkonto oder TWINT', 'Compte bancaire ou TWINT', 'Cuenta bancaria o TWINT', 'Bankrekening of TWINT'],
    ['Банковский счёт', 'Bank account', 'Bankkonto', 'Compte bancaire', 'Cuenta bancaria', 'Bankrekening'],
    ['Выбрать банк и ввести IBAN', 'Choose a bank and enter IBAN', 'Bank wählen und IBAN eingeben', "Choisir une banque et saisir l'IBAN", 'Elegir banco e introducir IBAN', 'Bank kiezen en IBAN invoeren'],
    ['Получатель по номеру телефона', 'Recipient by phone number', 'Empfänger per Mobilnummer', 'Destinataire par numéro de téléphone', 'Destinatario por número de teléfono', 'Ontvanger via telefoonnummer'],
    ['Выберите банк получателя', "Select recipient's bank", 'Bank des Empfängers wählen', 'Choisir la banque du destinataire', 'Selecciona el banco del destinatario', 'Kies de bank van de ontvanger'],
    ['Деньги поступят на указанный счёт', 'Funds will be sent to the specified account', 'Das Geld geht auf das angegebene Konto', 'Les fonds seront envoyés sur le compte indiqué', 'Los fondos se enviarán a la cuenta indicada', 'Het geld gaat naar de opgegeven rekening'],
    ['Поиск банка', 'Search bank', 'Bank suchen', 'Rechercher une banque', 'Buscar banco', 'Bank zoeken'],
    ['Ничего не найдено', 'Nothing found', 'Nichts gefunden', 'Aucun résultat', 'Nada encontrado', 'Niets gevonden'],
    ['Другой банк', 'Other bank', 'Andere Bank', 'Autre banque', 'Otro banco', 'Andere bank'],
    ['Банк не найден? Выбери здесь', 'Bank not listed? Choose here', 'Bank nicht dabei? Hier wählen', 'Banque absente ? Choisis ici', '¿No está tu banco? Elígelo aquí', 'Bank er niet bij? Kies hier'],
    ['Новый получатель', 'New recipient', 'Neuer Empfänger', 'Nouveau destinataire', 'Nuevo destinatario', 'Nieuwe ontvanger'],
    ['Имя получателя', 'Recipient name', 'Name des Empfängers', 'Nom du destinataire', 'Nombre del destinatario', 'Naam ontvanger'],
    ['Номер телефона', 'Phone number', 'Telefonnummer', 'Numéro de téléphone', 'Número de teléfono', 'Telefoonnummer'],
    ['IBAN получателя', "Recipient's IBAN", 'IBAN des Empfängers', 'IBAN du destinataire', 'IBAN del destinatario', 'IBAN van de ontvanger'],
    ['Сохранить', 'Save', 'Speichern', 'Enregistrer', 'Guardar', 'Opslaan'],
    ['Укажите имя получателя', "Enter the recipient's name", 'Gib den Namen des Empfängers ein', 'Saisis le nom du destinataire', 'Introduce el nombre del destinatario', 'Voer de naam van de ontvanger in'],
    ['Проверьте номер телефона', 'Check the phone number', 'Prüfe die Telefonnummer', 'Vérifie le numéro de téléphone', 'Comprueba el número de teléfono', 'Controleer het telefoonnummer'],
    ['Проверьте номер счёта', 'Check the account number', 'Prüfe die Kontonummer', 'Vérifie le numéro de compte', 'Comprueba el número de cuenta', 'Controleer het rekeningnummer'],
    ['Активируйте вывод средств', 'Activate withdrawals', 'Auszahlungen aktivieren', 'Activer les retraits', 'Activar los retiros', 'Opnames activeren'],
    ['Чтобы активировать вывод, нужно сделать первую инвестицию в проект. Свяжитесь с менеджером — он поможет пройти процесс инвестирования. После этого вывод станет доступен.', 'To activate withdrawals, you need to make your first investment in our project. Contact a manager — they will help you complete the investment process. After that, withdrawals will become available.', 'Um Auszahlungen zu aktivieren, musst du zuerst in unser Projekt investieren. Wende dich an einen Manager — er hilft dir, den Investitionsprozess abzuschließen. Danach werden Auszahlungen verfügbar.', "Pour activer les retraits, vous devez réaliser votre premier investissement dans notre projet. Contactez un manager — il vous aidera à finaliser le processus d'investissement. Ensuite, les retraits deviendront disponibles.", 'Para activar los retiros, debes realizar tu primera inversión en nuestro proyecto. Contacta con un mánager: te ayudará a completar el proceso de inversión. Después, los retiros estarán disponibles.', 'Om opnames te activeren, moet je eerst in ons project investeren. Neem contact op met een manager — die helpt je het investeringsproces te voltooien. Daarna worden opnames beschikbaar.'],
    ['Монеты — игровая валюта. Выплаты пока не производятся, данные счёта хранятся только на этом устройстве.', 'Coins are an in-game currency. There are no payouts yet, and your account details are stored only on this device.', 'Münzen sind eine Spielwährung. Es gibt noch keine Auszahlungen, und deine Kontodaten werden nur auf diesem Gerät gespeichert.', "Les pièces sont une monnaie du jeu. Aucun versement n'est encore effectué et tes coordonnées bancaires sont stockées uniquement sur cet appareil.", 'Las monedas son moneda del juego. Todavía no hay pagos y los datos de tu cuenta se guardan solo en este dispositivo.', 'Munten zijn spelgeld. Er zijn nog geen uitbetalingen en je rekeninggegevens worden alleen op dit apparaat bewaard.']
  ];

  const CYR = /[А-Яа-яЁё]/;
  // числа (включая 1.630,32 / +5% / ×2 / 12,5K) и @каналы подставляются из исходной строки
  const TOK = /@\w+|[+\-−×x]?\d(?:[\d.,]*\d)?(?:\s?[KMBT](?![A-Za-zÀ-ÿА-яЁё]))?%?/g;
  const QUOTE = /[«“„]([^«»“”„]*)[»”“]/g;
  const SEPS = [' · ', ': ', ' — ', '. '];
  const SUFFIX = /^([\s\S]*?\S)(\s*(?:\([^()А-яЁё]*\)|[✓✔!?.…:]+))$/;

  // разбор строки на «скелет» (ключ словаря), числа и цитаты
  function skel(s) {
    const quotes = [], toks = [];
    let k = s.replace(QUOTE, (_, inner) => { quotes.push(inner); return '\u0002'; });
    k = k.replace(TOK, m => { toks.push(m); return '\u0001'; });
    return { key: k, toks, quotes };
  }

  const DICT = {};
  LANGS.slice(1).forEach((lang, li) => {
    const d = DICT[lang] = new Map();
    ROWS.forEach(row => {
      const src = skel(row[0]), dst = row[li + 1];
      if (!dst) return;
      const v = skel(dst);
      if (v.toks.length !== src.toks.length || v.quotes.length !== src.quotes.length) {
        console.warn('[i18n] placeholders differ', lang, row[0]);
        return;
      }
      // шаблон перевода: исходная строка с маркерами на месте чисел и цитат, кавычки — свои для языка
      let open = '', close = '';
      const m = dst.match(/([«“„])[^«»“”„]*([»”“])/);
      if (m) { open = m[1]; close = m[2]; }
      d.set(src.key, { tpl: v.key, open, close });
    });
  });

  let lang = 'ru';
  const cache = new Map();

  function lookup(core) {
    const s = skel(core);
    const hit = DICT[lang].get(s.key);
    if (!hit) return null;
    let ti = 0, qi = 0;
    return hit.tpl
      .replace(/\u0002/g, () => (hit.open || '«') + translateCore(s.quotes[qi++] || '') + (hit.close || '»'))
      .replace(/\u0001/g, () => s.toks[ti++] || '');
  }

  function translateCore(core) {
    if (!core || !CYR.test(core)) return core;
    const whole = lookup(core);
    if (whole != null) return whole;
    // хвост без кириллицы — « ✓», « (4/6)», «!» — отделяем и переводим остальное
    const sm = core.match(SUFFIX);
    if (sm) {
      const inner = translateCore(sm[1]);
      if (!CYR.test(inner)) return inner + sm[2];
    }
    for (const sep of SEPS) {
      if (core.includes(sep)) {
        const parts = core.split(sep);
        if (parts.length > 1) return parts.map(p => translateCore(p)).join(sep);
      }
    }
    return core;
  }

  function t(text) {
    if (lang === 'ru' || text == null) return text;
    text = String(text);
    if (!CYR.test(text)) return text;
    const c = cache.get(text);
    if (c !== undefined) return c;
    const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const out = m[1] + translateCore(m[2]) + m[3];
    if (cache.size > 3000) cache.clear();
    cache.set(text, out);
    return out;
  }

  // ---- перевод страницы на лету ----
  const seen = new WeakMap(); // текстовый узел → { src, out, lang }
  function doNode(n) {
    // translate="no" — не переводить (например, имена игроков)
    if (n.parentElement && n.parentElement.closest('[translate="no"]')) return;
    const cur = n.data, rec = seen.get(n);
    if (rec && cur === rec.out && rec.lang === lang) return;
    const src = rec && cur === rec.out ? rec.src : cur;
    if (!CYR.test(src) && !(rec && rec.src === src)) { seen.delete(n); return; }
    const out = t(src);
    seen.set(n, { src, out, lang });
    if (out !== cur) n.data = out;
  }
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  function doAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const key = 'data-i18n-' + a;
      let src = el.getAttribute(key);
      if (src == null) { src = el.getAttribute(a); if (!CYR.test(src)) continue; el.setAttribute(key, src); }
      const out = t(src);
      if (el.getAttribute(a) !== out) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doNode(root); return; }
    if (root.nodeType !== 1) return;
    if (root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doNode(n);
      else if (n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') doAttrs(n);
    }
  }
  const obs = new MutationObserver(list => {
    for (const r of list) {
      if (r.type === 'characterData') doNode(r.target);
      else r.addedNodes.forEach(walk);
    }
  });

  let titleSrc = null;
  function setLang(l) {
    lang = LANGS.includes(l) ? l : 'ru';
    cache.clear();
    document.documentElement.lang = lang;
    if (titleSrc == null) titleSrc = document.title;
    document.title = t(titleSrc);
    walk(document.body);
    obs.disconnect();
    obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  window.I18N = { LANGS, LABELS, t, set: setLang, get lang() { return lang; } };
})();
