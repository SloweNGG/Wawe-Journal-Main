// Where the importer writes: a local folder (offline runs, tests) or the Supabase Storage REST API.
// Both stores have the same small interface: get(path) -> Buffer | null, put(path, buf, contentType), remove(path).
import fs from 'node:fs';
import path from 'node:path';

export function createLocalStore(dir) {
  const root = path.resolve(dir);
  const full = (p) => {
    const f = path.resolve(root, p);
    if (f !== root && !f.startsWith(root + path.sep)) throw new Error(`path escapes the local dir: ${p}`);
    return f;
  };
  return {
    kind: 'local',
    describe: () => `local:${root}`,
    async get(p) {
      try { return fs.readFileSync(full(p)); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    },
    async put(p, buf) {
      const f = full(p);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const tmp = f + '.tmp-' + process.pid;
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, f);
    },
    async remove(p) { try { fs.unlinkSync(full(p)); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
  };
}

// o: { url, key (service role / secret key), bucket = 'candles', fetch = globalThis.fetch, timeoutMs = 60000 }
export function createSupabaseStore(o) {
  const base = String(o.url || '').replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(base)) throw new Error('SUPABASE_URL must be an https origin');
  if (!o.key) throw new Error('SUPABASE_SECRET_KEY is missing');
  const bucket = o.bucket || 'candles', doFetch = o.fetch || globalThis.fetch, timeoutMs = o.timeoutMs || 60000;
  const headers = (extra) => Object.assign({ Authorization: `Bearer ${o.key}`, apikey: o.key }, extra || {});
  const objUrl = (p) => `${base}/storage/v1/object/${bucket}/${p.split('/').map(encodeURIComponent).join('/')}`;

  async function call(url, init, attempt = 0) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await doFetch(url, Object.assign({}, init, { signal: ctrl.signal }));
      if ((res.status === 429 || res.status >= 500) && attempt < 3) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
        return call(url, init, attempt + 1);
      }
      return res;
    } catch (e) {
      if (attempt < 3) { await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt)); return call(url, init, attempt + 1); }
      throw e;
    } finally { clearTimeout(timer); }
  }
  // Storage answers a missing object with 404, or 400 + {"statusCode":"404","error":"not_found"} on older servers
  async function isNotFound(res) {
    if (res.status === 404) return true;
    if (res.status !== 400) return false;
    const txt = await res.clone().text().catch(() => '');
    return /not[_ ]found|"statusCode"\s*:\s*"404"/i.test(txt);
  }

  return {
    kind: 'supabase',
    describe: () => `supabase:${bucket}`,
    async get(p) {
      const res = await call(objUrl(p), { method: 'GET', headers: headers() });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if (await isNotFound(res)) return null;
      throw new Error(`storage GET ${p}: HTTP ${res.status}`);
    },
    async put(p, buf, contentType) {
      const res = await call(objUrl(p), {
        method: 'POST',
        headers: headers({ 'Content-Type': contentType || 'application/octet-stream', 'x-upsert': 'true', 'cache-control': 'max-age=300' }),
        body: buf
      });
      if (!res.ok) throw new Error(`storage PUT ${p}: HTTP ${res.status}`);
    },
    async remove(p) {
      const res = await call(`${base}/storage/v1/object/${bucket}`, {
        method: 'DELETE', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: [p] })
      });
      if (!res.ok && !(await isNotFound(res))) throw new Error(`storage DELETE ${p}: HTTP ${res.status}`);
    }
  };
}
