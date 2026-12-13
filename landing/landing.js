'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>document.querySelectorAll(s);
// Static illustration, using the rate per displayed coin from game.js.
const previewCoins = 30000000;
const chfPerCoin = 0.0001;
const copy = {
 ru: {
  title:'AvenorClick — игра в Telegram',close:'Закрыть',scan:'Открыть на телефоне',
  line1:'Тапай и копи',line2:'монеты.',lead:'Чем быстрее тапаешь,\nтем больше зарабатываешь.',
  open:'Открыть бота',balance:'Игровой баланс',gain:'+0,28',multi:'×2,8',figure:'Иллюстрация игрового баланса AvenorClick',first:'Монет за первый вход',each:'Монет за задание',max:'×3,5',full:'При полном нагреве',
  reward:'К бонусам в Telegram',start:'Играть в Telegram',
  scanText:'Наведи камеру телефона на QR-код, чтобы открыть AvenorClick в Telegram.',

 },
 de: {
  title:'AvenorClick — Spiel auf Telegram',close:'Schließen',scan:'Auf dem Handy öffnen',
  line1:'Tippen und',line2:'sammeln.',lead:'Je schneller du tippst, desto mehr Münzen verdienst du.',
  open:'Bot öffnen',balance:'Spielstand',gain:'+0,28',multi:'×2,8',figure:'Abbildung des Spielstands in AvenorClick',first:'Münzen am ersten Tag',each:'Münzen pro Aufgabe',max:'×3,5',full:'Bei voller Hitze',
  reward:'Boni in Telegram',start:'In Telegram spielen',
  scanText:'Scanne den QR-Code mit deiner Handykamera, um AvenorClick in Telegram zu öffnen.',

 },
 it: {
  title:'AvenorClick — Gioco su Telegram',close:'Chiudi',scan:'Apri sul telefono',
  line1:'Tocca e vinci',line2:'monete.',lead:'Più velocemente tocchi, più monete guadagni.',
  open:'Apri il bot',balance:'Saldo di gioco',gain:'+0,28',multi:'×2,8',figure:'Esempio di saldo in AvenorClick',first:'Monete al primo accesso',each:'Monete per missione',max:'×3,5',full:'Con Heat al massimo',
  reward:'Vedi i bonus su Telegram',start:'Gioca su Telegram',
  scanText:'Inquadra il codice QR con la fotocamera del telefono per aprire AvenorClick su Telegram.',

 },
 fr: {
  title:'AvenorClick — Jeu sur Telegram',close:'Fermer',scan:'Ouvrir sur le téléphone',
  line1:'Tape et gagne',line2:'des pièces.',lead:'Plus tu tapes vite, plus tu gagnes de pièces.',
  open:'Ouvrir le bot',balance:'Solde du jeu',gain:'+0,28',multi:'×2,8',figure:'Exemple de solde dans AvenorClick',first:'Pièces à la première connexion',each:'Pièces par mission',max:'×3,5',full:'Quand la jauge Heat est pleine',
  reward:'Voir les bonus sur Telegram',start:'Jouer sur Telegram',
  scanText:'Scanne le code QR avec ton téléphone pour ouvrir AvenorClick sur Telegram.',

 },
 en: {
  title:'AvenorClick — a Telegram game',close:'Close',scan:'Open on your phone',
  line1:'Tap to collect',line2:'coins.',lead:'The faster you tap, the more coins you earn.',
  open:'Open bot',balance:'Game balance',gain:'+0.28',multi:'×2.8',figure:'Illustration of the AvenorClick game balance',first:'Coins on your first day',each:'Coins per task',max:'×3.5',full:'At full Heat',
  reward:'See bonuses in Telegram',start:'Play in Telegram',
  scanText:'Scan the QR code with your phone camera to open AvenorClick in Telegram.',

 }
};

const lang=$('#lang'), panel=$('#panel');
const requested=new URLSearchParams(location.search).get('lang');
let locale='ru';
const tr=()=>copy[locale];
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
 for (const [el,key] of [[$('.close'),'close'],[$('.scan'),'scan']])el.setAttribute('aria-label',t[key]);
 $('.scan').title=t.scan;

}
const languages=$('#languages');
function showLanguages(show){
 languages.hidden=!show;
 lang.setAttribute('aria-expanded',String(show));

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
function showPanel(key){
 const t=tr(),body=$('#details');
 $('#panelTitle').textContent=t[key];
 body.replaceChildren();
 $('#qrImage').hidden=key!=='scan';
 const description=document.createElement('p');
 description.textContent=t.scanText;
 body.append(description);
 panel.showModal();
 panel.scrollTop=0;
}
$$('[data-panel]').forEach(btn=>btn.onclick=()=>showPanel(btn.dataset.panel));
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};

let pref;
try{pref=localStorage.getItem('avenor-landing-language')}catch{}
setLanguage(requested||pref||'ru');
