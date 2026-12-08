// Новый номер версии перед каждым коммитом с изменениями игры:
//   node tools/bump-version.mjs
// Меняет его в трёх местах: version.json, BUILD в game.js и ?v= у файлов в index.html.
// Так Telegram, закэшировавший старую страницу, сам перезагрузится на новую.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const d = new Date();
const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

let prev = '';
try { prev = JSON.parse(readFileSync(new URL('version.json', root), 'utf8')).v || ''; } catch {}
// та же дата → следующая буква (a, b, c …), иначе начинаем с a
const letter = prev.startsWith(day) ? String.fromCharCode(prev.charCodeAt(day.length) + 1) : 'a';
const v = day + letter;

const edit = (file, re, to) => {
  const p = new URL(file, root);
  const s = readFileSync(p, 'utf8');
  if (!s.match(re)) throw new Error(`${file}: не нашёл, что заменить`);
  writeFileSync(p, s.replace(re, to));
};
writeFileSync(new URL('version.json', root), JSON.stringify({ v }) + '\n');
edit('game.js', /const BUILD = '[^']*';/, `const BUILD = '${v}';`);
edit('index.html', /\?v=[0-9a-z]+"/g, `?v=${v}"`);
console.log('version', v);
