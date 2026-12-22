import { DatabaseSync } from 'node:sqlite';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

type Table = 'runs'|'previews'|'approvals'|'audit';
export let local: ReturnType<typeof createWorkspace> | undefined;

// Only the explicit loopback entry point opens a workspace. Hosted processes
// have no credential or database fallback when Firebase is unavailable.
export function openWorkspace(dir = join(homedir(),'.aetherflow')) {
  if (local) throw Error('Workspace already open');
  local = createWorkspace(dir);
  return local;
}

function createWorkspace(dir:string) {
  mkdirSync(dir,{recursive:true,mode:0o700});
  const keyPath = join(dir,'workspace.key');
  if (!existsSync(keyPath)) writeFileSync(keyPath,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600});
  const key = readFileSync(keyPath,'utf8').trim();
  if (!/^[0-9a-f]{64}$/.test(key)) throw Error('Invalid workspace key file.');
  const db = new DatabaseSync(join(dir,'workspace.sqlite'));
  db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (
      kind TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL,
      PRIMARY KEY (kind,id)
    );`);
  function read<T>(kind:Table,id:string):T|undefined {
    const row = db.prepare('SELECT body FROM records WHERE kind=? AND id=?').get(kind,id);
    return row ? JSON.parse(String(row.body)) as T : undefined;
  }
  function insert(kind:Table,id:string,body:object) {
    db.prepare('INSERT INTO records VALUES(?,?,?)').run(kind,id,JSON.stringify(body));
  }
  function update(kind:Table,id:string,body:object) {
    db.prepare('UPDATE records SET body=? WHERE kind=? AND id=?').run(JSON.stringify(body),kind,id);
  }
  function atomic<T>(operation:()=>T) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = operation();
      db.exec('COMMIT');
      return result;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
  function list<T>(kind:'runs'|'approvals',uid:string) {
    const rows = db.prepare(`SELECT body FROM records WHERE kind=? AND json_extract(body,'$.userId')=?
      ORDER BY rowid DESC LIMIT 25`).all(kind,uid);
    return rows.map(row=>JSON.parse(String(row.body)) as T);
  }
  function due() {
    db.prepare(`DELETE FROM records WHERE kind IN ('runs','previews') AND json_extract(body,'$.expiresAt') <= ?`)
      .run(new Date().toISOString());
    return db.prepare(`SELECT id FROM records WHERE kind='runs' AND json_extract(body,'$.due') <= ?
      ORDER BY rowid LIMIT 5`).all(Date.now()).map(row=>String(row.id));
  }
  return {
    keyPath,key,uid:'local-owner',atomic,insert,update,read,list,due,
    accepts(token:string) {
      return /^[0-9a-f]{64}$/.test(token) && timingSafeEqual(Buffer.from(token),Buffer.from(key));
    },
    close(){db.close();local=undefined;},
  };
}
