#!/usr/bin/env node
// Havana önizleme: videoyu not kutusuyla açar. Bağımlılık yok (Node 18+).
//   node onizleme.mjs ac <video|html|klasör>... [--port 4747] [--notlar <klasör>]
//   node onizleme.mjs oku <adres|notlar-klasörü>
//   node onizleme.mjs tamam <adres|notlar-klasörü> <video-id> <not-id>...
//   node onizleme.mjs paket <çıkış-klasörü> <video|klasör>...
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAYFA = path.join(KOK, 'sayfa.html');
const PHP = path.join(KOK, 'notlar.php');
const VIDEO = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const HTML = new Set(['.html', '.htm']);
const MIME = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };

const dur = (m) => { console.error('Hata: ' + m); process.exit(1); };
const slug = (s) => s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'video';

function topla(girdiler) {
  const dosyalar = [];
  for (const g of girdiler) {
    const p = path.resolve(g);
    if (!fs.existsSync(p)) dur('bulunamadı: ' + g);
    if (fs.statSync(p).isDirectory()) {
      // Klasörde sadece videolar alınır; HTML önizleme açıkça verilir.
      for (const f of fs.readdirSync(p).sort((a, b) => a.localeCompare(b, 'tr', { numeric: true })))
        if (VIDEO.has(path.extname(f).toLowerCase())) dosyalar.push(path.join(p, f));
    } else dosyalar.push(p);
  }
  const gorulen = new Set();
  const liste = dosyalar.map((dosya) => {
    const uz = path.extname(dosya).toLowerCase();
    if (!VIDEO.has(uz) && !HTML.has(uz)) dur('video ya da HTML değil: ' + dosya);
    const ad = path.basename(dosya, path.extname(dosya));
    const taban = slug(ad);
    let id = taban;
    for (let i = 2; gorulen.has(id); i++) id = `${taban}-${i}`;
    gorulen.add(id);
    return { id, ad, dosya, tur: HTML.has(uz) ? 'html' : 'video' };
  });
  if (!liste.length) dur('gösterilecek video yok.');
  return liste;
}

// ---- not dosyaları
const notYolu = (dir, id) => path.join(dir, id + '.json');
const notOku = (dir, id) => {
  const f = notYolu(dir, id);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
};
function notIsle(dir, id, g) {
  let l = notOku(dir, id);
  if (g.op === 'add' && typeof g.x === 'string' && g.x.trim() && l.length < 1000)
    l.push({ id: crypto.randomBytes(6).toString('hex'), t: Number.isFinite(g.t) ? Math.round(g.t * 100) / 100 : null, x: g.x.trim().slice(0, 4000), z: new Date().toISOString() });
  else if (g.op === 'del') l = l.filter((n) => n.id !== g.id);
  else if (g.op === 'done') l.forEach((n) => { if (n.id === g.id) n.ok = !!g.ok; });
  fs.mkdirSync(dir, { recursive: true });
  const gecici = notYolu(dir, id) + '.tmp';
  fs.writeFileSync(gecici, JSON.stringify(l, null, 2));
  fs.renameSync(gecici, notYolu(dir, id));
  return l;
}

// ---- yerel sunucu
function dosyaGonder(req, res, f) {
  let st;
  try { st = fs.statSync(f); } catch { st = null; }
  if (!st?.isFile()) { res.writeHead(404).end(); return; }
  const h = { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  let bas = 0, son = st.size - 1, kod = 200;
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (r && (r[1] || r[2])) {
    if (r[1]) { bas = +r[1]; if (r[2]) son = Math.min(+r[2], son); } else bas = Math.max(0, st.size - +r[2]);
    if (bas > son) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; }
    kod = 206; h['Content-Range'] = `bytes ${bas}-${son}/${st.size}`;
  }
  h['Content-Length'] = st.size ? son - bas + 1 : 0;
  res.writeHead(kod, h);
  if (req.method === 'HEAD' || !st.size) { res.end(); return; }
  pipeline(fs.createReadStream(f, { start: bas, end: son }), res, () => {});
}

function ac(girdiler, port, notDir) {
  const liste = topla(girdiler);
  const dir = path.resolve(notDir || path.join(path.dirname(liste[0].dosya), 'onizleme-notlar'));
  const json = (res, v, kod = 200) => res.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(v));
  const srv = http.createServer((req, res) => {
    try {
      // Yalnız bu bilgisayardan ve bu sayfadan gelen istekler
      if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host)) { res.writeHead(403).end(); return; }
      const u = new URL(req.url, 'http://localhost');
      if (u.pathname === '/') return dosyaGonder(req, res, SAYFA);
      if (u.pathname === '/liste.json') return json(res, { api: 'notlar', videolar: liste.map((v, i) => ({ id: v.id, ad: v.ad, tur: v.tur, src: `d/${i}/${encodeURIComponent(path.basename(v.dosya))}` })) });
      if (u.pathname === '/notlar') {
        const v = liste.find((x) => x.id === u.searchParams.get('v'));
        if (!v) return json(res, { hata: 'video' }, 400);
        if (req.method !== 'POST') return json(res, notOku(dir, v.id));
        if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, { hata: 'tur' }, 415);
        const parca = []; let boy = 0;
        req.on('data', (c) => { boy += c.length; if (boy > 65536) req.destroy(); else parca.push(c); });
        req.on('end', () => { try { json(res, notIsle(dir, v.id, JSON.parse(Buffer.concat(parca).toString('utf8')))); } catch (e) { console.error(e.message); json(res, { hata: 'kayit' }, 500); } });
        return;
      }
      const m = /^\/d\/(\d+)\/(.+)$/.exec(u.pathname);
      const v = m && liste[+m[1]];
      if (v) {
        const kok = path.dirname(v.dosya);
        const f = path.resolve(kok, decodeURIComponent(m[2]));
        // Videoda yalnız dosyanın kendisi, HTML'de yanındaki dosyalar açılır
        if (v.tur === 'video' ? f === v.dosya : f.startsWith(kok + path.sep)) return dosyaGonder(req, res, f);
      }
      res.writeHead(404).end();
    } catch (e) { console.error(e.message); if (!res.headersSent) res.writeHead(500); res.end(); }
  });
  srv.on('error', (e) => dur(e.code === 'EADDRINUSE' ? `${port} portu dolu; --port ile başka bir port ver.` : e.message));
  srv.listen(port, '127.0.0.1', () => {
    console.log(`Önizleme: http://localhost:${port}/`);
    console.log(`Notlar:   ${dir}`);
    liste.forEach((v) => console.log(`  ${v.id}  ←  ${v.dosya}`));
  });
}

// ---- notları okuma / işaretleme (adres ya da klasör)
const adresMi = (s) => /^https?:\/\//.test(s);
async function istek(url, sec) {
  const r = await fetch(url, sec).catch(() => dur('ulaşılamadı: ' + url));
  if (!r.ok) dur(`${url} → ${r.status}`);
  return r.json();
}
const tabanUrl = (s) => new URL(s.endsWith('/') ? s : s + '/');
async function apiUrl(s, id) {
  const l = await istek(new URL('liste.json', tabanUrl(s)));
  const f = (v) => { const u = new URL(l.api, tabanUrl(s)); u.searchParams.set('v', v); return u; };
  return id ? f(id) : l.videolar.map((v) => [v.id, f(v.id)]);
}
const sure = (t) => (t == null ? 'genel' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} (${t.toFixed(1)} sn)`);
async function oku(k) {
  let hepsi;
  if (adresMi(k)) { hepsi = []; for (const [id, u] of await apiUrl(k)) hepsi.push([id, await istek(u)]); }
  else {
    if (!fs.existsSync(k)) dur('not klasörü yok: ' + k);
    hepsi = fs.readdirSync(k).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), notOku(k, f.slice(0, -5))]);
  }
  let n = 0;
  for (const [id, l] of hepsi) {
    if (!l.length) continue;
    n += l.length;
    console.log(`=== ${id} · ${l.length} not`);
    for (const x of [...l].sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9))) console.log(`  ${x.ok ? '✓' : '•'} [${x.id}] ${sure(x.t)}  ${x.x.replace(/\n/g, ' / ')}`);
  }
  if (!n) console.log('Not yok.');
}
async function tamam(k, id, notlar) {
  if (!/^[a-z0-9-]+$/.test(id || '') || !notlar.length) dur('kullanım: tamam <adres|klasör> <video-id> <not-id>...');
  let l;
  for (const n of notlar) {
    const g = { op: 'done', id: n, ok: true };
    if (adresMi(k)) l = await istek(await apiUrl(k, id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) });
    else { if (!fs.existsSync(notYolu(k, id))) dur('not dosyası yok: ' + id); l = notIsle(k, id, g); }
    if (!l.some((x) => x.id === n)) dur('not bulunamadı: ' + n);
  }
  console.log(`${notlar.length} not ✓ işaretlendi.`);
}

// ---- PHP'li bir sunucuya elle yüklenecek klasör
function paket(cikis, girdiler) {
  const liste = topla(girdiler);
  if (liste.some((v) => v.tur === 'html')) dur('paket sadece video alır; HTML önizlemeyi önce render et.');
  const out = path.resolve(cikis);
  if (fs.existsSync(out) && fs.readdirSync(out).length) dur('çıkış klasörü boş değil: ' + out);
  fs.mkdirSync(path.join(out, 'video'), { recursive: true });
  const videolar = liste.map((v) => {
    const src = 'video/' + v.id + path.extname(v.dosya).toLowerCase();
    fs.copyFileSync(v.dosya, path.join(out, src));
    return { id: v.id, ad: v.ad, tur: 'video', src };
  });
  fs.copyFileSync(SAYFA, path.join(out, 'index.html'));
  fs.copyFileSync(PHP, path.join(out, 'notlar.php'));
  fs.writeFileSync(path.join(out, 'liste.json'), JSON.stringify({ api: 'notlar.php', videolar }, null, 2));
  console.log('Paket hazır: ' + out);
}

const a = process.argv.slice(2);
const al = (ad) => { const i = a.indexOf(ad); if (i < 0) return null; const v = a[i + 1]; if (!v) dur(ad + ' değer ister.'); a.splice(i, 2); return v; };
const port = Number(al('--port') || 4747), notDir = al('--notlar');
if (!Number.isInteger(port) || port < 1 || port > 65535) dur('geçersiz port.');
const [komut, ...k] = a;
if (komut === 'ac' && k.length) ac(k, port, notDir);
else if (komut === 'oku' && k.length === 1) await oku(k[0]);
else if (komut === 'tamam' && k.length >= 3) await tamam(k[0], k[1], k.slice(2));
else if (komut === 'paket' && k.length >= 2) paket(k[0], k.slice(1));
else dur('kullanım: ac | oku | tamam | paket (dosyanın başındaki açıklamaya bak)');
