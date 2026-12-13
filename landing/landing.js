'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>document.querySelectorAll(s);
// Static illustration, using the rate per displayed coin from game.js.
const previewCoins = 30000000;
const chfPerCoin = 0.0001;
const copy = {
 ru: {
  title:'AvenorClick — игра в Telegram',menu:'Меню',close:'Закрыть',bonus:'Бонусы',faq:'Вопросы',scan:'Открыть на телефоне',
  line1:'Тапай и копи',line2:'монеты.',lead:'Чем быстрее тапаешь,\nтем больше зарабатываешь.',
  open:'Открыть бота',balance:'Игровой баланс',gain:'+0,28',multi:'×2,8',figure:'Иллюстрация игрового баланса AvenorClick',first:'Монет за первый вход',each:'Монет за задание',max:'×3,5',full:'При полном нагреве',
  reward:'К бонусам в Telegram',start:'Играть в Telegram',
  scanText:'Наведи камеру телефона на QR-код, чтобы открыть AvenorClick в Telegram.',
  notice:'Монеты нужны только для игры. Не переводите деньги за «активацию вывода».',
  login:'Ежедневный вход',daily:'Заходи семь дней подряд и забирай награду каждые 24 часа. В таблице — базовая награда в монетах.',taskTitle:'2 400 монет за задание',tasks:'Например, сделай 100 тапов или открой первый бизнес. Награду за каждое задание можно забрать один раз в разделе «Бонусы».',day:'Д',
  questions:[
   ['Можно играть бесплатно?','Да. Открой мини-приложение через Telegram. Для тапов и улучшений не нужно вносить деньги.'],
   ['Можно вывести монеты?','Нет. Монеты — игровые очки. Значения в CHF в игре справочные. Не передавай платёжные данные и не отправляй деньги за вывод.'],
   ['Как увеличить множитель?','В Telegram открой «Финансы», затем «Капитал». Каждый уровень «Силы Heat» увеличивает максимальный множитель на 0,1, вплоть до ×4,5.']
  ]
 },
 de: {
  title:'AvenorClick — Spiel auf Telegram',menu:'Menü',close:'Schließen',bonus:'Boni',faq:'Fragen',scan:'Auf dem Handy öffnen',
  line1:'Tippen und',line2:'sammeln.',lead:'Je schneller du tippst, desto mehr Münzen verdienst du.',
  open:'Bot öffnen',balance:'Spielstand',gain:'+0,28',multi:'×2,8',figure:'Abbildung des Spielstands in AvenorClick',first:'Münzen am ersten Tag',each:'Münzen pro Aufgabe',max:'×3,5',full:'Bei voller Hitze',
  reward:'Boni in Telegram',start:'In Telegram spielen',
  scanText:'Scanne den QR-Code mit deiner Handykamera, um AvenorClick in Telegram zu öffnen.',
  notice:'Die Münzen gelten nur im Spiel. Überweise kein Geld, um eine Auszahlung freizuschalten.',
  login:'Täglicher Bonus',daily:'Spiele sieben Tage in Folge. Alle 24 Stunden wartet eine Belohnung. Hier siehst du die Grundbeträge in Münzen.',taskTitle:'2.400 Münzen pro Aufgabe',tasks:'Tippe zum Beispiel 100 Mal oder eröffne dein erstes Unternehmen. Hol dir die Belohnung für jede Aufgabe einmal unter „Boni“.',day:'T',
  questions:[
   ['Kann ich kostenlos spielen?','Ja. Starte die Mini-App in Telegram. Für das Spielen und Upgrades ist keine Einzahlung nötig.'],
   ['Kann ich Münzen auszahlen lassen?','Nein. Die Münzen sind Spielpunkte. CHF-Beträge im Spiel dienen nur zur Orientierung. Teile keine Zahlungsdaten und zahle keine Auszahlungsgebühr.'],
   ['Wie erhöhe ich den Multiplikator?','Unter „Finanzen“ und „Kapital“ findest du die Heat-Kraft. Pro Stufe steigt der maximale Multiplikator um 0,1 auf bis zu ×4,5.']
  ]
 },
 it: {
  title:'AvenorClick — Gioco su Telegram',menu:'Menu',close:'Chiudi',bonus:'Bonus',faq:'Domande',scan:'Apri sul telefono',
  line1:'Tocca e vinci',line2:'monete.',lead:'Più velocemente tocchi, più monete guadagni.',
  open:'Apri il bot',balance:'Saldo di gioco',gain:'+0,28',multi:'×2,8',figure:'Esempio di saldo in AvenorClick',first:'Monete al primo accesso',each:'Monete per missione',max:'×3,5',full:'Con Heat al massimo',
  reward:'Vedi i bonus su Telegram',start:'Gioca su Telegram',
  scanText:'Inquadra il codice QR con la fotocamera del telefono per aprire AvenorClick su Telegram.',
  notice:'Le monete servono solo per giocare. Non pagare mai per sbloccare un prelievo.',
  login:'Accesso giornaliero',daily:'Accedi per sette giorni di fila e ritira un premio ogni 24 ore. La tabella mostra i premi base in monete.',taskTitle:'2.400 monete per missione',tasks:'Prova a fare 100 tocchi o ad aprire la tua prima attività. Puoi ritirare il premio di ogni missione una sola volta nella sezione Bonus.',day:'G',
  questions:[
   ['Si gioca gratis?','Sì. Apri la mini app su Telegram. Non servono depositi per giocare o acquistare potenziamenti.'],
   ['Posso prelevare le monete?','No. Le monete sono punti di gioco. Gli importi in CHF sono solo indicativi. Non condividere dati di pagamento e non pagare commissioni di prelievo.'],
   ['Come aumento il moltiplicatore?','Nel gioco vai su Finanze e poi su Capitale. Ogni livello di Potenza Heat aumenta il moltiplicatore massimo di 0,1 fino a ×4,5.']
  ]
 },
 fr: {
  title:'AvenorClick — Jeu sur Telegram',menu:'Menu',close:'Fermer',bonus:'Bonus',faq:'Questions',scan:'Ouvrir sur le téléphone',
  line1:'Tape et gagne',line2:'des pièces.',lead:'Plus tu tapes vite, plus tu gagnes de pièces.',
  open:'Ouvrir le bot',balance:'Solde du jeu',gain:'+0,28',multi:'×2,8',figure:'Exemple de solde dans AvenorClick',first:'Pièces à la première connexion',each:'Pièces par mission',max:'×3,5',full:'Quand la jauge Heat est pleine',
  reward:'Voir les bonus sur Telegram',start:'Jouer sur Telegram',
  scanText:'Scanne le code QR avec ton téléphone pour ouvrir AvenorClick sur Telegram.',
  notice:'Les pièces servent uniquement à jouer. Ne paie jamais pour débloquer un retrait.',
  login:'Connexion quotidienne',daily:'Connecte-toi sept jours de suite et récupère une récompense toutes les 24 heures. Le tableau indique les récompenses de base en pièces.',taskTitle:'2 400 pièces par mission',tasks:'Essaie de taper 100 fois ou de lancer ta première entreprise. Récupère la récompense de chaque mission une seule fois dans la rubrique Bonus.',day:'J',
  questions:[
   ['Le jeu est-il gratuit ?','Oui. Ouvre la mini-app dans Telegram. Aucun dépôt n’est nécessaire pour jouer ou acheter des améliorations.'],
   ['Puis-je retirer mes pièces ?','Non. Les pièces sont des points de jeu. Les montants en CHF sont purement indicatifs. Ne communique pas tes coordonnées bancaires et ne paie pas de frais de retrait.'],
   ['Comment augmenter le multiplicateur ?','Dans le jeu, ouvre Finances, puis Capital. Chaque niveau de Puissance Heat augmente le multiplicateur maximal de 0,1 jusqu’à ×4,5.']
  ]
 },
 en: {
  title:'AvenorClick — a Telegram game',menu:'Menu',close:'Close',bonus:'Bonuses',faq:'FAQ',scan:'Open on your phone',
  line1:'Tap to collect',line2:'coins.',lead:'The faster you tap, the more coins you earn.',
  open:'Open bot',balance:'Game balance',gain:'+0.28',multi:'×2.8',figure:'Illustration of the AvenorClick game balance',first:'Coins on your first day',each:'Coins per task',max:'×3.5',full:'At full Heat',
  reward:'See bonuses in Telegram',start:'Play in Telegram',
  scanText:'Scan the QR code with your phone camera to open AvenorClick in Telegram.',
  notice:'Coins are for gameplay only. Never pay to unlock withdrawals.',
  login:'Daily check-in',daily:'Play seven days in a row and collect a reward every 24 hours. The numbers below show the base reward in coins.',taskTitle:'2,400 coins per task',tasks:'Try tapping 100 times or opening your first business. Claim each task reward once in the Bonuses tab.',day:'D',
  questions:[
   ['Is it free to play?','Yes. Open the mini app in Telegram. Playing and upgrading require no deposits.'],
   ['Can I withdraw my coins?','No. Coins are game points. Any CHF amounts in the game are for reference only. Never share payment details or pay withdrawal fees.'],
   ['How can I raise the multiplier?','Go to Finance, then Capital in the game. Each Heat power upgrade raises the maximum multiplier by 0.1, up to ×4.5.']
  ]
 }
};

const lang=$('#lang'), menu=$('.menu'), nav=$('#nav'), panel=$('#panel');
const requested=new URLSearchParams(location.search).get('lang');
let locale='ru';
const tr=()=>copy[locale];
function toggleMenu(show){
 nav.classList.toggle('visible',show);
 menu.setAttribute('aria-expanded',String(show));
}
function setLanguage(code){
 locale=Object.hasOwn(copy,code)?code:'ru';
 const t=tr();
 choices.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.lang===locale)));
 document.documentElement.lang=locale;
 lang.setAttribute('aria-label',({ru:'Язык',en:'Language',de:'Sprache',it:'Lingua',fr:'Langue'})[locale]);
 document.title=t.title;
 const amount = previewCoins.toLocaleString(locale).replace(/\u00a0/g,'\u202f');
 const francs = (previewCoins * chfPerCoin).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 $('#coinBalance').textContent=amount;
 $('#francBalance').textContent='≈ '+francs+' CHF';
 $('.art').setAttribute('aria-label',t.start+'. '+t.figure+'. '+t.balance+' '+amount+' · '+francs+' CHF');
 $('meta[name=description]').content=t.lead.replace('\n',' ');
 $('#activeLang').textContent=locale.toUpperCase();
 $$('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
 for (const [el,key] of [[menu,'menu'],[nav,'menu'],[$('.close'),'close'],[$('.scan'),'scan']])el.setAttribute('aria-label',t[key]);
 $('.scan').title=t.scan;

}
const languages=$('#languages');
function showLanguages(show){
 languages.hidden=!show;
 lang.setAttribute('aria-expanded',String(show));
 if(show)toggleMenu(false);
}
lang.onclick=()=>showLanguages(languages.hidden);
const choices=[...languages.querySelectorAll('button')];
choices.forEach(btn=>btn.onclick=()=>{
 setLanguage(btn.lang);
 try{localStorage.setItem('avenor-landing-language',locale)}catch{}
 showLanguages(false);
 lang.focus();
});
$('.languages').addEventListener('keydown',e=>{
 if(e.key==='Escape'){showLanguages(false);lang.focus();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;
 e.preventDefault();
 showLanguages(true);
 const i=choices.indexOf(document.activeElement);
 choices[i<0?choices.findIndex(b=>b.lang===locale):(i+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();
});
for(const event of ['click','focusin'])document.addEventListener(event,e=>{
 if(!e.target.closest('.languages'))showLanguages(false);
});
menu.onclick=()=>toggleMenu(!nav.classList.contains('visible'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){toggleMenu(false);menu.focus()}});
function add(parent,type,text){
 const el=document.createElement(type);
 if(text)el.textContent=text;
 parent.append(el);
 return el;
}
function showPanel(key){
 const t=tr(),body=$('#details');
 $('#panelTitle').textContent=t[key];
 body.replaceChildren();
 $('#qrImage').hidden=key!=='scan';
 if(key==='bonus'){
  add(body,'h3',t.login); add(body,'p',t.daily);
  const days=add(body,'div');days.className='days';
  [1500,2200,2900,3600,4400,5100,5800].forEach((value,i)=>{
   const day=add(days,'div');add(day,'small',t.day+(i+1));add(day,'b',String(value));
  });
  add(body,'h3',t.taskTitle); add(body,'p',t.tasks);
 }else if(key==='faq'){
  t.questions.forEach(([q,a],i)=>{
   const item=add(body,'details');item.open=i===0;
   add(item,'summary',q);add(item,'p',a);
  });
 }else add(body,'p',t.scanText);
 if(nav.classList.contains('visible'))menu.focus();
 toggleMenu(false);
 panel.showModal();
 panel.scrollTop=0;
}
$$('[data-panel]').forEach(btn=>btn.onclick=()=>showPanel(btn.dataset.panel));
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};

let pref;
try{pref=localStorage.getItem('avenor-landing-language')}catch{}
setLanguage(requested||pref||'ru');
