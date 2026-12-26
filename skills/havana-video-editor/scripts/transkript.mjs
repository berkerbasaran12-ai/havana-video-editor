#!/usr/bin/env node
// OpenAI Whisper API ile kelime zamanlı transkript. Sadece mono ses gönderilir, görüntü bilgisayardan çıkmaz.
//   node transkript.mjs <video|ses> <çıktı-klasörü> [--dil tr] [--ipucu "özel isimler…"] [--anahtar <dosya>] [--parca 1500]
// Çıktı: transkript.json ({kelimeler:[{text,start,end}], cumleler:[…]}) ve transkript.srt
// Anahtar sırası: --anahtar · OPENAI_API_KEY · HAVANA_OPENAI_KEY_FILE · ~/.havana/openai-key.txt
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function anahtarBul(dosya) {
  const oku = (f) => {
    const k = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim();
    if (!k || /\s/.test(k)) throw new Error('anahtar dosyasında yalnızca anahtar olmalı: ' + f);
    return k;
  };
  if (dosya) return oku(dosya);
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY.trim();
  if (process.env.HAVANA_OPENAI_KEY_FILE) return oku(process.env.HAVANA_OPENAI_KEY_FILE);
  const f = path.join(os.homedir(), '.havana', 'openai-key.txt');
  return fs.existsSync(f) ? oku(f) : null;
}

function calistir(bin, a) {
  const r = spawnSync(bin, a, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) throw new Error(`${bin} çalıştırılamadı (${r.error.code})`);
  if (r.status !== 0) throw new Error(`${bin}: ` + r.stderr.trim().split('\n').slice(-2).join(' | '));
  return r;
}

// API sınırı 25 MB. Uzun ses, hedef noktaya en yakın sessizliğin ortasından bölünür; kelime ortadan kesilmez.
function sinirlar(ses, sure, parca) {
  if (sure <= parca) return [0, sure];
  const log = calistir('ffmpeg', ['-hide_banner', '-i', ses, '-af', 'silencedetect=noise=-35dB:d=0.3', '-f', 'null', '-']).stderr;
  const bas = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const son = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const orta = son.map((e, i) => (bas[i] + e) / 2);
  const s = [0];
  while (sure - s.at(-1) > parca) {
    const once = s.at(-1), hedef = once + parca;
    const aday = orta.filter((t) => t > once + parca / 2 && t <= hedef);
    s.push(aday.length ? aday.at(-1) : hedef);
  }
  return [...s, sure];
}

async function gonder(dosya, anahtar, dil, ipucu) {
  for (let deneme = 1; ; deneme++) {
    const f = new FormData();
    f.set('file', new Blob([fs.readFileSync(dosya)], { type: 'audio/mpeg' }), 'ses.mp3');
    f.set('model', 'whisper-1');
    f.set('response_format', 'verbose_json');
    f.append('timestamp_granularities[]', 'word');
    f.append('timestamp_granularities[]', 'segment');
    f.set('temperature', '0');
    if (dil && dil !== 'auto') f.set('language', dil);
    if (ipucu) f.set('prompt', ipucu);
    let r = null;
    try {
      r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${anahtar}` }, body: f, signal: AbortSignal.timeout(600000) });
    } catch (e) { if (deneme >= 3) throw new Error('OpenAI bağlantısı kurulamadı: ' + (e.cause?.code || e.name)); }
    if (r?.ok) return r.json();
    if (r?.status === 401) throw new Error('OpenAI anahtarı kabul edilmedi (401)');
    if (r && (deneme >= 3 || (r.status !== 429 && r.status < 500))) {
      const j = await r.json().catch(() => null);
      throw new Error(`OpenAI HTTP ${r.status}: ${(j?.error?.message || '').slice(0, 200)}`);
    }
    await new Promise((c) => setTimeout(c, 2000 * deneme));
  }
}

const srtZaman = (t) => new Date(Math.max(0, Math.round(t * 1000))).toISOString().slice(11, 23).replace('.', ',');

export async function transkript(video, cikti, { dil = 'tr', ipucu, anahtar, parca = 1500 } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'havana-ses-'));
  try {
    const ses = path.join(tmp, 'ses.mp3');
    // aresample: ses akışı videodan geç başlıyorsa zamanlar kaymasın
    calistir('ffmpeg', ['-v', 'error', '-y', '-i', video, '-map', '0:a:0', '-vn', '-af', 'aresample=async=1:first_pts=0', '-ac', '1', '-ar', '16000', '-b:a', '64k', ses]);
    const sure = +calistir('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ses]).stdout;
    const s = sinirlar(ses, sure, parca);
    const kelimeler = [], cumleler = [];
    for (let i = 0; i + 1 < s.length; i++) {
      let dosya = ses;
      if (s.length > 2) {
        dosya = path.join(tmp, `p${i}.mp3`);
        calistir('ffmpeg', ['-v', 'error', '-y', '-ss', String(s[i]), '-t', String(s[i + 1] - s[i]), '-i', ses, '-b:a', '64k', dosya]);
      }
      const j = await gonder(dosya, anahtar, dil, ipucu);
      const z = (x) => ({ start: +(x.start + s[i]).toFixed(3), end: +(x.end + s[i]).toFixed(3) });
      for (const w of j.words || []) kelimeler.push({ text: w.word.trim(), ...z(w) });
      for (const c of j.segments || []) cumleler.push({ text: c.text.trim(), ...z(c) });
    }
    fs.mkdirSync(cikti, { recursive: true });
    fs.writeFileSync(path.join(cikti, 'transkript.json'), JSON.stringify({ sure, kelimeler, cumleler }, null, 1));
    fs.writeFileSync(path.join(cikti, 'transkript.srt'), cumleler.map((c, i) => `${i + 1}\n${srtZaman(c.start)} --> ${srtZaman(c.end)}\n${c.text}\n`).join('\n'));
    return { sure, kelime: kelimeler.length, parca: s.length - 1 };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const a = process.argv.slice(2), o = {}, k = [];
  while (a.length) { const x = a.shift(); if (x.startsWith('--')) o[x.slice(2)] = a.shift(); else k.push(x); }
  try {
    if (k.length !== 2 || !fs.existsSync(k[0])) throw new Error('kullanım: transkript.mjs <video|ses> <çıktı-klasörü> [--dil tr] [--ipucu "…"] [--anahtar <dosya>]');
    const parca = o.parca === undefined ? undefined : Number(o.parca);
    if (parca !== undefined && !(parca >= 5 && parca <= 3000)) throw new Error('--parca 5 ile 3000 saniye arasında olmalı');
    const anahtar = anahtarBul(o.anahtar);
    if (!anahtar) throw new Error('OpenAI anahtarı yok. ~/.havana/openai-key.txt dosyasına koy ya da OPENAI_API_KEY tanımla.');
    const r = await transkript(k[0], k[1], { dil: o.dil, ipucu: o.ipucu, anahtar, parca });
    console.log(`${r.kelime} kelime · ${r.sure.toFixed(1)} sn · ${r.parca} parça → ${path.resolve(k[1])}`);
  } catch (e) { console.error('HATA: ' + e.message); process.exitCode = 1; }
}
