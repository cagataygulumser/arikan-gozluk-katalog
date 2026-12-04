#!/usr/bin/env node
/* Arıkan Optik · B2B — bayi kodları ve fiyat listesi yönetimi
   Kullanım:  node b2b/yonet.mjs <ozel-klasor> [--ornek]

   <ozel-klasor> DEPOYA KONMAZ (bayi kodları ve fiyatlar düz metin):
     bayiler.csv   kod;magaza;il;iskonto;aktif      (kod boşsa üretilir ve dosyaya yazılır)
     fiyatlar.csv  model;liste_fiyati               (--ornek: models.json'dan örnek fiyat üretir)

   Çıktı (depoya konur, şifrelidir):
     b2b/bayiler.json  her aktif bayi için, bayi koduyla şifrelenmiş anahtar + bayi bilgisi
     b2b/fiyat.enc     fiyat listesi (her çalıştırmada yeni anahtarla şifrelenir)

   Bir bayiyi kapatmak: bayiler.csv'de aktif=0 yap, betiği çalıştır, push et.
   Anahtar her seferinde değiştiği için kapatılan bayi yeni fiyat dosyasını açamaz. */
import { webcrypto as crypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OZEL = process.argv[2];
const ORNEK = process.argv.includes('--ornek');
if (!OZEL) { console.error('Kullanım: node b2b/yonet.mjs <ozel-klasor> [--ornek]'); process.exit(1); }
if (path.resolve(OZEL).startsWith(ROOT + path.sep)) { console.error('Özel klasör deponun içinde olamaz.'); process.exit(1); }
fs.mkdirSync(OZEL, { recursive: true });

const ITER = 310000;
const ALFABE = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';      /* 0 O 1 I L yok */
const enc = new TextEncoder();
const b64 = (u8) => Buffer.from(u8).toString('base64');
const norm = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');

function yeniKod() {
  const r = crypto.getRandomValues(new Uint8Array(40)); let s = '';
  for (const b of r) { if (b < 248 && s.length < 10) s += ALFABE[b % 31]; }   /* 248 = 31*8, sapmasız */
  return 'ARK-' + s.slice(0, 5) + '-' + s.slice(5, 10);
}
async function turet(kod, tuz) {
  const km = await crypto.subtle.importKey('raw', enc.encode(norm(kod)), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: tuz, iterations: ITER, hash: 'SHA-256' }, km, 320));
  return { anahtar: bits.slice(0, 32), kimlik: Buffer.from(bits.slice(32, 40)).toString('hex') };
}
async function sifrele(anahtarHam, veri) {
  const k = await crypto.subtle.importKey('raw', anahtarHam, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(veri))));
  return { i: b64(iv), d: b64(ct) };
}
const csvOku = (f) => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(';').map((x) => x.trim()));

/* ---- fiyatlar ---- */
const modeller = JSON.parse(fs.readFileSync(path.join(ROOT, 'models.json'), 'utf8')).models;
const fiyatDosya = path.join(OZEL, 'fiyatlar.csv');
if (!fs.existsSync(fiyatDosya)) {
  if (!ORNEK) { console.error('fiyatlar.csv yok. Örnek fiyat üretmek için --ornek ekleyin.'); process.exit(1); }
  const TABAN = { 'Lee Cooper': [1450, 1980], 'Quantum': [1690, 2290], 'Slazenger': [1290, 1790], 'Belmond': [1590, 2090] };
  const satir = ['model;liste_fiyati'];
  for (const m of modeller) {
    const t = (TABAN[m.brand] || [1400, 1900])[m.category === 'Clip-On' ? 1 : 0];
    let h = 0; for (const c of m.code) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const malz = (m.materials && m.materials['Çerçeve']) || '';
    const ek = /titan/i.test(malz) ? 350 : /asetat/i.test(malz) ? 120 : 0;
    satir.push(m.code + ';' + (t + ek + (h % 7) * 30));
  }
  fs.writeFileSync(fiyatDosya, satir.join('\n') + '\n');
  fs.writeFileSync(path.join(OZEL, 'ORNEK_FIYAT'), 'Bu klasördeki fiyatlar örnektir.\n');
  console.log('örnek fiyat listesi üretildi:', satir.length - 1, 'model');
}
const fiyat = {};
for (const [kod, f] of csvOku(fiyatDosya).slice(1)) { const n = Number(String(f).replace(',', '.')); if (kod && n > 0) fiyat[kod] = n; }
const eksik = modeller.filter((m) => !(m.code in fiyat)).map((m) => m.code);
if (eksik.length) console.warn('fiyatı olmayan modeller (sitede "fiyat sorunuz" görünür):', eksik.join(', '));

/* ---- bayiler ---- */
const bayiDosya = path.join(OZEL, 'bayiler.csv');
if (!fs.existsSync(bayiDosya)) {
  if (!ORNEK) { console.error('bayiler.csv yok.'); process.exit(1); }
  fs.writeFileSync(bayiDosya, 'kod;magaza;il;iskonto;aktif\n;Örnek Optik;Tekirdağ;0;1\n;Deneme Optik;İstanbul;10;1\n');
}
const satirlar = csvOku(bayiDosya);
let degisti = false;
const kodlar = new Set();
for (const s of satirlar.slice(1)) {
  while (s.length < 5) s.push('');
  if (!s[0]) { s[0] = yeniKod(); degisti = true; }
  if (norm(s[0]).length < 13) { console.error('Kod çok kısa (ARK + 10 karakter olmalı):', s[0]); process.exit(1); }
  if (kodlar.has(norm(s[0]))) { console.error('Aynı kod iki kez:', s[0]); process.exit(1); }
  kodlar.add(norm(s[0]));
  if (s[3] === '') s[3] = '0';
  if (s[4] === '') s[4] = '1';
}
if (degisti) fs.writeFileSync(bayiDosya, satirlar.map((s) => s.join(';')).join('\n') + '\n');

/* ---- şifrele ---- */
const K = crypto.getRandomValues(new Uint8Array(32));
const tuz = crypto.getRandomValues(new Uint8Array(16));
const ornek = fs.existsSync(path.join(OZEL, 'ORNEK_FIYAT'));
const bugun = new Date().toISOString().slice(0, 10);
const fiyatEnc = await sifrele(K, { para: 'TRY', kdv: 20, ornek, guncel: bugun, f: fiyat });
const bayiler = {};
let aktif = 0;
for (const [kod, magaza, il, iskonto, akt] of satirlar.slice(1)) {
  if (akt !== '1') continue;
  const { anahtar, kimlik } = await turet(kod, tuz);
  bayiler[kimlik] = await sifrele(anahtar, { k: b64(K), ad: magaza, il, isk: Number(iskonto) || 0 });
  aktif++;
}
fs.writeFileSync(path.join(ROOT, 'b2b', 'fiyat.enc'), JSON.stringify({ v: 1, ...fiyatEnc }) + '\n');
fs.writeFileSync(path.join(ROOT, 'b2b', 'bayiler.json'), JSON.stringify({ v: 1, iter: ITER, tuz: b64(tuz), bayiler }, null, 1) + '\n');
console.log(`tamam: ${aktif} aktif bayi, ${Object.keys(fiyat).length} fiyat${ornek ? ' (ÖRNEK)' : ''}, tarih ${bugun}`);
