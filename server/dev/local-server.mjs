// Локальный запуск воркера без wrangler: тот же src/index.js, база — встроенный SQLite Node 24
// (тонкая обёртка с API как у Cloudflare D1). Только для разработки и тестов.
//   node dev/local-server.mjs            → http://127.0.0.1:8787
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';

const root = new URL('..', import.meta.url);
const db = new DatabaseSync(process.env.DB_FILE || ':memory:');
db.exec(readFileSync(new URL('schema.sql', root), 'utf8'));

// D1-совместимая обёртка: prepare().bind().first() / .run() / .all()
const D1 = {
  prepare(sql) {
    let args = [];
    const st = db.prepare(sql);
    const api = {
      bind: (...a) => { args = a; return api; },
      first: async () => st.get(...args) ?? null,
      run: async () => { const r = st.run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
      all: async () => ({ success: true, results: st.all(...args) })
    };
    return api;
  }
};

const vars = Object.fromEntries(
  [...readFileSync(new URL('wrangler.toml', root), 'utf8').matchAll(/^([A-Z_]+)\s*=\s*"([^"]*)"/gm)].map(m => [m[1], m[2]])
);
const devVars = new URL('.dev.vars', root);
if (existsSync(devVars)) for (const m of readFileSync(devVars, 'utf8').matchAll(/^([A-Z_]+)=(.*)$/gm)) vars[m[1]] = m[2].trim();
const env = { ...vars, DB: D1 };

const port = Number(process.env.PORT) || 8787;
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const request = new Request(`http://127.0.0.1:${port}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body
  });
  const out = await worker.fetch(request, env);
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}).listen(port, '127.0.0.1', () => console.log(`coinclick-api (local) http://127.0.0.1:${port}`));
