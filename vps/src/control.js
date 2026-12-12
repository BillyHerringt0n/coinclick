import { randomUUID } from 'node:crypto';

export function control(db, api, admins) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS audience(
      id INTEGER PRIMARY KEY, name TEXT, handle TEXT, joined INTEGER,
      subscribed INTEGER DEFAULT 0, coins REAL, taps INTEGER, level INTEGER, seen INTEGER
    );
    INSERT OR IGNORE INTO audience(id,name,handle,joined)
      SELECT id,first_name,username,created_at FROM users;
    CREATE TABLE IF NOT EXISTS campaigns(
      id TEXT PRIMARY KEY, owner INTEGER, message TEXT, created INTEGER, started INTEGER
    );
    CREATE TABLE IF NOT EXISTS deliveries(
      job TEXT REFERENCES campaigns(id) ON DELETE CASCADE, recipient INTEGER, status TEXT DEFAULT 'queued',
      PRIMARY KEY(job,recipient)
    );
    CREATE INDEX IF NOT EXISTS send_queue ON deliveries(status,job);
    UPDATE deliveries SET status='unknown' WHERE status='sending';
  `);
  const now = () => Math.floor(Date.now()/1000);
  db.function('fold',value=>String(value||'').toLowerCase());
  const admin = id => admins.has(String(id));
  function contact(user, subscribed) {
    db.prepare(`INSERT INTO audience(id,name,handle,joined) VALUES(?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name,handle=excluded.handle`)
      .run(user.id,String(user.first_name||'').slice(0,64),user.username||null,now());
    if (subscribed !== undefined) {
      db.prepare('UPDATE audience SET subscribed=? WHERE id=?').run(+subscribed,user.id);
      if (!subscribed) db.prepare("UPDATE deliveries SET status='skipped' WHERE recipient=? AND status='queued'").run(user.id);
    }
  }
  function snapshot(id, stats) {
    if (!stats || !Number.isFinite(stats.coins) || stats.coins<0 || stats.coins>1e100 ||
      ![stats.taps,stats.level].every(n=>Number.isSafeInteger(n)&&n>=0)) return false;
    return !!db.prepare('UPDATE audience SET coins=?,taps=?,level=?,seen=? WHERE id=?')
      .run(stats.coins,stats.taps,stats.level,now(),id).changes;
  }
  function list({search,page}) {
    const term=String(search||'').trim().toLowerCase().slice(0,80).replace(/^@/,'');
    const where=" WHERE instr(fold(a.name),?) OR instr(lower(coalesce(a.handle,'')),?) OR instr(cast(a.id as text),?)";
    const args=[term,term,term];
    const total=db.prepare('SELECT count(*) n FROM audience a'+where).get(...args).n;
    const index=Math.min(Math.max(0,Math.ceil(total/20)-1),Number.isSafeInteger(page)&&page>0?page:0);
    const users=db.prepare(`SELECT a.*,u.ref_count,u.ref_earned,u.pending FROM audience a LEFT JOIN users u ON a.id=u.id`
      +where+' ORDER BY a.seen DESC,a.joined DESC,a.id DESC LIMIT 20 OFFSET ?').all(...args,index*20);
    const summary=db.prepare('SELECT count(*) players,coalesce(sum(subscribed),0) subscribers,count(seen) synced FROM audience').get();
    const history=db.prepare(`SELECT c.id,c.message,c.started,count(*) total,sum(status='sent') sent,
      sum(status IN ('failed','skipped','unknown')) missed FROM campaigns c JOIN deliveries d ON d.job=c.id
      WHERE started IS NOT NULL GROUP BY c.id ORDER BY started DESC LIMIT 10`).all();
    return {users,total,page:index,summary,history};
  }
  const preview=db.transaction((owner,text)=>{
    if(typeof text!=='string'||!text.trim()||text.length>3500) return {error:'invalid'};
    db.prepare('DELETE FROM campaigns WHERE started IS NULL AND (created<? OR owner=?)').run(now()-600,owner);
    const id=randomUUID();
    db.prepare('INSERT INTO campaigns VALUES(?,?,?,?,NULL)').run(id,owner,text.trim(),now());
    const count=db.prepare('INSERT INTO deliveries(job,recipient) SELECT ?,id FROM audience WHERE subscribed=1').run(id).changes;
    return {id,count,message:text.trim()};
  });
  function launch(owner,id){
    if(typeof id!=='string') return false;
    return !!db.prepare('UPDATE campaigns SET started=? WHERE id=? AND owner=? AND started IS NULL AND created>=?').run(now(),id,owner,now()-600).changes;
  }
  let busy=false, resume=0;
  async function step(){
    if(busy||Date.now()<resume)return;
    const item=db.prepare(`SELECT job,recipient,message,owner FROM deliveries d JOIN campaigns c ON c.id=d.job
      WHERE d.status='queued' AND c.started IS NOT NULL ORDER BY c.started LIMIT 1`).get();
    if(!item)return;
    const update=status=>db.prepare('UPDATE deliveries SET status=? WHERE job=? AND recipient=?').run(status,item.job,item.recipient);
    if(!admin(item.owner)||!db.prepare('SELECT subscribed FROM audience WHERE id=?').get(item.recipient)?.subscribed)return update('skipped');
    busy=true;
    try {
      update('sending');
      await api.sendMessage(item.recipient,item.message,{link_preview_options:{is_disabled:true}});
      update('sent');
    }catch(e){
      if(e.error_code===429){
        resume=Date.now()+1000*Math.max(1,Number(e.parameters?.retry_after)||30);
        update('queued');
      }else{
        update('failed');
        if(e.error_code===403)db.prepare('UPDATE audience SET subscribed=0 WHERE id=?').run(item.recipient);
      }
    }finally{busy=false}
  }
  return {admin,contact,snapshot,list,preview,launch,step};
}
