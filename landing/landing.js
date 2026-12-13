'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>document.querySelectorAll(s);
// Static illustration, using the rate per displayed coin from game.js.
const previewCoins = 30000000;
const chfPerCoin = 0.0001;
const copy = {
 ru: {
  title:'AvenorClick — игра в Telegram',menu:'Меню',close:'Закрыть',bonus:'Бонусы',scan:'Открыть на телефоне',
  line1:'Тапай и копи',line2:'монеты.',lead:'Чем быстрее тапаешь,\nтем больше зарабатываешь.',
  open:'Открыть бота',balance:'Игровой баланс',gain:'+0,28',multi:'×2,8',figure:'Иллюстрация игрового баланса AvenorClick',first:'Монет за первый вход',each:'Монет за задание',max:'×3,5',full:'При полном нагреве',
  reward:'К бонусам в Telegram',start:'Играть в Telegram',
  scanText:'Наведи камеру телефона на QR-код, чтобы открыть AvenorClick в Telegram.',
  login:'Ежедневный вход',daily:'Заходи семь дней подряд и забирай награду каждые 24 часа. В таблице — базовая награда в монетах.',taskTitle:'2 400 монет за задание',tasks:'Например, сделай 100 тапов или открой первый бизнес. Награду за каждое задание можно забрать один раз в разделе «Бонусы».',day:'Д'
 },
 de: {
  title:'AvenorClick — Spiel auf Telegram',menu:'Menü',close:'Schließen',bonus:'Boni',scan:'Auf dem Handy öffnen',
  line1:'Tippen und',line2:'sammeln.',lead:'Je schneller du tippst, desto mehr Münzen verdienst du.',
  open:'Bot öffnen',balance:'Spielstand',gain:'+0,28',multi:'×2,8',figure:'Abbildung des Spielstands in AvenorClick',first:'Münzen am ersten Tag',each:'Münzen pro Aufgabe',max:'×3,5',full:'Bei voller Hitze',
  reward:'Boni in Telegram',start:'In Telegram spielen',
  scanText:'Scanne den QR-Code mit deiner Handykamera, um AvenorClick in Telegram zu öffnen.',
  login:'Täglicher Bonus',daily:'Spiele sieben Tage in Folge. Alle 24 Stunden wartet eine Belohnung. Hier siehst du die Grundbeträge in Münzen.',taskTitle:'2.400 Münzen pro Aufgabe',tasks:'Tippe zum Beispiel 100 Mal oder eröffne dein erstes Unternehmen. Hol dir die Belohnung für jede Aufgabe einmal unter „Boni“.',day:'T'
 },
 it: {
  title:'AvenorClick — Gioco su Telegram',menu:'Menu',close:'Chiudi',bonus:'Bonus',scan:'Apri sul telefono',
  line1:'Tocca e vinci',line2:'monete.',lead:'Più velocemente tocchi, più monete guadagni.',
  open:'Apri il bot',balance:'Saldo di gioco',gain:'+0,28',multi:'×2,8',figure:'Esempio di saldo in AvenorClick',first:'Monete al primo accesso',each:'Monete per missione',max:'×3,5',full:'Con Heat al massimo',
  reward:'Vedi i bonus su Telegram',start:'Gioca su Telegram',
  scanText:'Inquadra il codice QR con la fotocamera del telefono per aprire AvenorClick su Telegram.',
  login:'Accesso giornaliero',daily:'Accedi per sette giorni di fila e ritira un premio ogni 24 ore. La tabella mostra i premi base in monete.',taskTitle:'2.400 monete per missione',tasks:'Prova a fare 100 tocchi o ad aprire la tua prima attività. Puoi ritirare il premio di ogni missione una sola volta nella sezione Bonus.',day:'G'
 },
 fr: {
  title:'AvenorClick — Jeu sur Telegram',menu:'Menu',close:'Fermer',bonus:'Bonus',scan:'Ouvrir sur le téléphone',
  line1:'Tape et gagne',line2:'des pièces.',lead:'Plus tu tapes vite, plus tu gagnes de pièces.',
  open:'Ouvrir le bot',balance:'Solde du jeu',gain:'+0,28',multi:'×2,8',figure:'Exemple de solde dans AvenorClick',first:'Pièces à la première connexion',each:'Pièces par mission',max:'×3,5',full:'Quand la jauge Heat est pleine',
  reward:'Voir les bonus sur Telegram',start:'Jouer sur Telegram',
  scanText:'Scanne le code QR avec ton téléphone pour ouvrir AvenorClick sur Telegram.',
  login:'Connexion quotidienne',daily:'Connecte-toi sept jours de suite et récupère une récompense toutes les 24 heures. Le tableau indique les récompenses de base en pièces.',taskTitle:'2 400 pièces par mission',tasks:'Essaie de taper 100 fois ou de lancer ta première entreprise. Récupère la récompense de chaque mission une seule fois dans la rubrique Bonus.',day:'J'
 },
 en: {
  title:'AvenorClick — a Telegram game',menu:'Menu',close:'Close',bonus:'Bonuses',scan:'Open on your phone',
  line1:'Tap to collect',line2:'coins.',lead:'The faster you tap, the more coins you earn.',
  open:'Open bot',balance:'Game balance',gain:'+0.28',multi:'×2.8',figure:'Illustration of the AvenorClick game balance',first:'Coins on your first day',each:'Coins per task',max:'×3.5',full:'At full Heat',
  reward:'See bonuses in Telegram',start:'Play in Telegram',
  scanText:'Scan the QR code with your phone camera to open AvenorClick in Telegram.',
  login:'Daily check-in',daily:'Play seven days in a row and collect a reward every 24 hours. The numbers below show the base reward in coins.',taskTitle:'2,400 coins per task',tasks:'Try tapping 100 times or opening your first business. Claim each task reward once in the Bonuses tab.',day:'D'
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
