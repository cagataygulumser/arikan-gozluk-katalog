/* Arıkan Optik · B2B bayi siparişi
   Sayfa içeriğine şu iki satır konur, gerisini bu dosya kurar:
     <div id="ao-b2b"></div>
     <script src="…/b2b/b2b.js"></script>
   Fiyatlar sayfada ya da depoda düz metin durmaz: fiyat.enc, bayi koduyla açılan bir anahtarla şifrelidir
   (PBKDF2-SHA256 + AES-GCM, tarayıcıda çözülür). Bayi kodları ve fiyatlar b2b/yonet.mjs ile yönetilir. */
(function () {
  'use strict';
  var kok = document.getElementById('ao-b2b'); if (!kok) return;
  var cs = document.currentScript;
  var KOK = ((cs && cs.src) || '').replace(/b2b\/[^\/]*$/, '');
  var VERI = kok.getAttribute('data-veri') || 'https://raw.githubusercontent.com/cagataygulumser/arikan-gozluk-katalog/main/b2b/';
  var CFG = window.AO_CONFIG || {};
  var WA = (CFG.order && CFG.order.whatsapp) || CFG.whatsapp || '905074904824';
  var KOD_KEY = 'ao_b2b_kod', SEPET_KEY = 'ao_b2b_sepet';
  var MARKA = ['Lee Cooper', 'Quantum', 'Slazenger', 'Belmond'];

  var bayi = null, fiyat = null, modeller = [], sepet = {}, suz = { q: '', marka: '', tur: '' };

  /* ---------- yardımcılar ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tl(n) { return Math.round(n).toLocaleString('tr-TR') + ' TL'; }
  function norm(s) { return String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hex(u) { return Array.prototype.map.call(u, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function getir(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function izle(ad, p) { try { if (window.gtag && CFG.ga) window.gtag('event', ad, p || {}); } catch (e) { } }
  function gorsel(m, v) { var d = (v && v.images && v.images.front) || (m.images && m.images.front) || ''; return KOK + 'img/' + m.brand_slug + '/' + d; }
  function modelBul(kod) { for (var i = 0; i < modeller.length; i++) if (modeller[i].code === kod) return modeller[i]; return null; }
  function liste(m) { return fiyat && fiyat.f[m.code]; }
  function net(m) { var l = liste(m); return l ? Math.round(l * (100 - bayi.isk) / 100) : 0; }
  function stil() { if (document.getElementById('ao-b2b-css')) return; var l = document.createElement('link'); l.id = 'ao-b2b-css'; l.rel = 'stylesheet'; l.href = KOK + 'b2b/b2b.css'; document.head.appendChild(l); }

  /* ---------- şifre çözme ---------- */
  function coz(anahtarHam, kayit) {
    return crypto.subtle.importKey('raw', anahtarHam, 'AES-GCM', false, ['decrypt']).then(function (k) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(kayit.i) }, k, b64(kayit.d));
    }).then(function (duz) { return JSON.parse(new TextDecoder().decode(duz)); });
  }
  function girisYap(kod) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('tarayici'));
    return getir(VERI + 'bayiler.json').then(function (B) {
      return crypto.subtle.importKey('raw', new TextEncoder().encode(norm(kod)), 'PBKDF2', false, ['deriveBits']).then(function (km) {
        return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(B.tuz), iterations: B.iter, hash: 'SHA-256' }, km, 320);
      }).then(function (bits) {
        var u = new Uint8Array(bits), kayit = B.bayiler[hex(u.slice(32, 40))];
        if (!kayit) throw new Error('kod');
        return coz(u.slice(0, 32), kayit);
      });
    }).then(function (b) {
      return getir(VERI + 'fiyat.enc').then(function (F) { return coz(b64(b.k), F); }).then(function (f) { bayi = { ad: b.ad, il: b.il, isk: b.isk || 0 }; fiyat = f; });
    });
  }

  /* ---------- sepet ---------- */
  function sepetOku() { try { sepet = JSON.parse(localStorage.getItem(SEPET_KEY) || '{}') || {}; } catch (e) { sepet = {}; } }
  function sepetYaz() { try { localStorage.setItem(SEPET_KEY, JSON.stringify(sepet)); } catch (e) { } altCubuk(); }
  function adet(vk) { return sepet[vk] || 0; }
  function adetKoy(vk, n) { n = Math.max(0, Math.min(999, n | 0)); if (n) sepet[vk] = n; else delete sepet[vk]; sepetYaz(); }
  function satirlar() {
    var out = [];
    Object.keys(sepet).forEach(function (vk) {
      var m = modelBul(vk.split('.')[0]) || modeller.filter(function (x) { return x.variants.some(function (v) { return v.code === vk; }); })[0];
      if (!m) return;
      var v = m.variants.filter(function (x) { return x.code === vk; })[0]; if (!v) return;
      out.push({ vk: vk, m: m, v: v, n: sepet[vk], birim: net(m), tutar: net(m) * sepet[vk] });
    });
    out.sort(function (a, b) { return a.vk < b.vk ? -1 : 1; });
    return out;
  }
  function toplam() {
    var s = satirlar(), ara = 0, n = 0; s.forEach(function (x) { ara += x.tutar; n += x.n; });
    var kdv = Math.round(ara * (fiyat.kdv || 0) / 100);
    return { satir: s, adet: n, ara: ara, kdv: kdv, genel: ara + kdv };
  }

  /* ---------- giriş ekranı ---------- */
  function girisEkrani(hata) {
    kok.innerHTML = '<div class="b2b b2b--giris"><form class="b2b-giris" novalidate>' +
      '<p class="b2b-etiket">Bayi Girişi</p><h2>Toptan fiyatlar ve sipariş</h2>' +
      '<p class="b2b-aciklama">Arıkan Optik yetkili satış noktalarına özeldir. Bayi kodunuzu girin; fiyat listeniz ve sipariş ekranınız açılsın.</p>' +
      '<label class="b2b-alan"><span>Bayi kodu</span><input id="b2b-kod" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ARK-XXXXX-XXXXX" maxlength="24"></label>' +
      '<p class="b2b-hata" id="b2b-hata" role="alert">' + esc(hata || '') + '</p>' +
      '<button class="btn btn--red b2b-tam" type="submit">Giriş yap</button>' +
      '<p class="b2b-alt">Bayi kodunuz yok mu? <a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Merhaba, Arıkan Optik bayi kodu almak istiyorum.') + '" target="_blank" rel="noopener">WhatsApp ile başvurun</a></p>' +
      '</form></div>';
    var f = kok.querySelector('form'), inp = kok.querySelector('#b2b-kod'), h = kok.querySelector('#b2b-hata'), btn = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var kod = inp.value.trim();
      if (norm(kod).length < 13) { h.textContent = 'Bayi kodunu eksiksiz girin (ör. ARK-XXXXX-XXXXX).'; return; }
      h.textContent = ''; btn.disabled = true; btn.textContent = 'Kontrol ediliyor…';
      baslat(kod, true);
    });
  }
  function baslat(kod, elle) {
    girisYap(kod).then(function () {
      try { localStorage.setItem(KOD_KEY, kod); } catch (e) { }
      if (elle) izle('b2b_giris', { il: bayi.il || '' });
      return modeller.length ? null : getir(KOK + 'models.json').then(function (d) { modeller = d.models || []; });
    }).then(function () { sepetOku(); katalog(); }).catch(function (err) {
      var msg = err && err.message === 'kod' ? 'Bu bayi kodu geçerli değil. Kodu kontrol edip yeniden deneyin.' :
        err && err.message === 'tarayici' ? 'Tarayıcınız güvenli bağlantıyı desteklemiyor. Sayfayı https ile açın.' :
          (err && err.name === 'OperationError') ? 'Bayi kodunuz güncellenmiş olabilir. Lütfen Arıkan Optik ile iletişime geçin.' :
            'Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin.';
      if (!elle && !(err && (err.message === 'kod' || err.name === 'OperationError'))) msg = '';
      if (err && (err.message === 'kod' || err.name === 'OperationError')) { try { localStorage.removeItem(KOD_KEY); } catch (e) { } }
      girisEkrani(msg);
    });
  }

  /* ---------- katalog ---------- */
  function suzulen() {
    var q = suz.q.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
    return modeller.filter(function (m) {
      if (suz.marka && m.brand !== suz.marka) return false;
      if (suz.tur && m.category !== suz.tur) return false;
      if (!q) return true;
      var metin = (m.brand + ' ' + m.code + ' ' + m.category + ' ' + ((m.materials && m.materials['Çerçeve']) || '') + ' ' + m.variants.map(function (v) { return v.code + ' ' + ((v.attrs && v.attrs.frame_color) || ''); }).join(' ')).toLocaleLowerCase('tr');
      return q.split(' ').every(function (k) { return metin.indexOf(k) > -1; });
    });
  }
  function modelAdet(m) { return m.variants.reduce(function (a, v) { return a + adet(v.code); }, 0); }
  function kart(m) {
    var l = liste(m), n = modelAdet(m);
    return '<button type="button" class="b2b-kart' + (n ? ' var' : '') + '" data-model="' + esc(m.code) + '">' +
      '<span class="b2b-kart__gorsel"><img loading="lazy" alt="" src="' + esc(gorsel(m)) + '"></span>' +
      '<span class="b2b-kart__ust"><b>' + esc(m.code) + '</b><small>' + esc(m.brand) + ' · ' + (m.category === 'Clip-On' ? 'Clip-On' : 'Optik') + '</small></span>' +
      '<span class="b2b-kart__alt"><span class="b2b-fiyat">' + (l ? (bayi.isk ? '<s>' + tl(l) + '</s>' : '') + '<b>' + tl(net(m)) + '</b>' : '<em>Fiyat sorunuz</em>') + '</span>' +
      '<span class="b2b-kart__renk">' + (n ? '<i>' + n + ' adet</i>' : m.variants.length + ' renk') + '</span></span></button>';
  }
  function cip(grup, deger, ad) { return '<button type="button" class="b2b-cip' + (suz[grup] === deger ? ' on' : '') + '" data-suz="' + grup + '" data-deger="' + esc(deger) + '">' + esc(ad) + '</button>'; }
  function katalog() {
    stil();
    kok.innerHTML = '<div class="b2b">' +
      '<header class="b2b-ust"><div><p class="b2b-etiket">Bayi Paneli</p><h2>' + esc(bayi.ad) + '</h2>' +
      '<p class="b2b-ust__bilgi">' + (bayi.il ? esc(bayi.il) + ' · ' : '') + (bayi.isk ? 'İskontonuz %' + bayi.isk + ' · ' : '') + 'Fiyatlara KDV dahil değildir' + (fiyat.ornek ? ' · <span class="b2b-ornek">Örnek fiyatlar</span>' : '') + '</p></div>' +
      '<button type="button" class="b2b-cikis" id="b2b-cikis">Çıkış</button></header>' +
      '<div class="b2b-arac"><input id="b2b-q" type="search" placeholder="Model kodu, marka ya da renk arayın" autocomplete="off" value="' + esc(suz.q) + '">' +
      '<div class="b2b-cipler" id="b2b-cipler"></div></div>' +
      '<p class="b2b-sayi" id="b2b-sayi"></p><div class="b2b-izgara" id="b2b-izgara"></div>' +
      '<div class="b2b-cubuk" id="b2b-cubuk" hidden></div><div class="b2b-katman" id="b2b-katman" hidden></div></div>';
    kok.querySelector('#b2b-cikis').addEventListener('click', function () { try { localStorage.removeItem(KOD_KEY); } catch (e) { } bayi = null; fiyat = null; girisEkrani(''); });
    var zam; kok.querySelector('#b2b-q').addEventListener('input', function (e) { suz.q = e.target.value; clearTimeout(zam); zam = setTimeout(izgara, 120); });
    kok.querySelector('#b2b-izgara').addEventListener('click', function (e) { var k = e.target.closest('[data-model]'); if (k) modelPenceresi(k.getAttribute('data-model')); });
    kok.querySelector('#b2b-cipler').addEventListener('click', function (e) { var c = e.target.closest('[data-suz]'); if (!c) return; suz[c.getAttribute('data-suz')] = c.getAttribute('data-deger'); izgara(); });
    izgara(); altCubuk();
  }
  function izgara() {
    var l = suzulen();
    kok.querySelector('#b2b-cipler').innerHTML = '<div>' + cip('marka', '', 'Tüm markalar') + MARKA.map(function (b) { return cip('marka', b, b); }).join('') + '</div><div>' + cip('tur', '', 'Tümü') + cip('tur', 'Optik', 'Optik') + cip('tur', 'Clip-On', 'Clip-On') + '</div>';
    kok.querySelector('#b2b-sayi').textContent = l.length + ' model';
    kok.querySelector('#b2b-izgara').innerHTML = l.length ? l.map(kart).join('') : '<div class="b2b-bos"><b>Sonuç yok</b>Aramayı ya da filtreleri değiştirin.</div>';
  }
  function kartYenile(kod) { var el = kok.querySelector('.b2b-kart[data-model="' + kod + '"]'), m = modelBul(kod); if (el && m) { var d = document.createElement('div'); d.innerHTML = kart(m); el.parentNode.replaceChild(d.firstChild, el); } }

  /* ---------- pencereler ---------- */
  function pencere(icerik, sinif) {
    var k = kok.querySelector('#b2b-katman');
    k.innerHTML = '<div class="b2b-pencere ' + (sinif || '') + '" role="dialog" aria-modal="true"><button type="button" class="b2b-kapat" aria-label="Kapat">&#10005;</button>' + icerik + '</div>';
    k.hidden = false; document.documentElement.classList.add('b2b-kilit');
    k.querySelector('.b2b-kapat').focus();
    return k.firstChild;
  }
  function kapat() { var k = kok.querySelector('#b2b-katman'); if (!k || k.hidden) return; k.hidden = true; k.innerHTML = ''; document.documentElement.classList.remove('b2b-kilit'); }
  kok.addEventListener('click', function (e) { if (e.target.id === 'b2b-katman' || e.target.closest('.b2b-kapat')) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });

  function sayac(vk) { return '<span class="b2b-sayac" data-vk="' + esc(vk) + '"><button type="button" data-d="-1" aria-label="Azalt">&minus;</button><input type="number" inputmode="numeric" min="0" max="999" value="' + adet(vk) + '" aria-label="Adet"><button type="button" data-d="1" aria-label="Artır">+</button></span>'; }
  function sayacBagla(alan, degisince) {
    alan.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; var s = b.parentNode, vk = s.getAttribute('data-vk'); adetKoy(vk, adet(vk) + (+b.getAttribute('data-d'))); s.querySelector('input').value = adet(vk); degisince(vk); });
    alan.addEventListener('change', function (e) { var s = e.target.closest('.b2b-sayac'); if (!s) return; var vk = s.getAttribute('data-vk'); adetKoy(vk, parseInt(e.target.value, 10) || 0); e.target.value = adet(vk); degisince(vk); });
  }
  function modelPenceresi(kod) {
    var m = modelBul(kod); if (!m) return; var l = liste(m);
    var p = pencere('<div class="b2b-model"><div class="b2b-model__gorsel"><img alt="" src="' + esc(gorsel(m)) + '"></div>' +
      '<p class="b2b-etiket">' + esc(m.brand) + ' · ' + (m.category === 'Clip-On' ? 'Clip-On' : 'Optik Çerçeve') + '</p><h3>' + esc(m.code) + '</h3>' +
      '<p class="b2b-model__bilgi">' + (m.lens || '–') + ' □ ' + (m.bridge || '–') + ' – ' + (m.temple || '–') + ((m.materials && m.materials['Çerçeve']) ? ' · ' + esc(m.materials['Çerçeve']) : '') + ' · <a href="/search?q=' + encodeURIComponent(m.code) + '" target="_blank" rel="noopener">Katalog sayfası</a></p>' +
      '<p class="b2b-model__fiyat">' + (l ? (bayi.isk ? '<s>' + tl(l) + '</s> ' : '') + '<b>' + tl(net(m)) + '</b> <small>+ KDV · adet</small>' : '<em>Bu model için fiyat sorunuz</em>') + '</p>' +
      '<ul class="b2b-renkler">' + m.variants.map(function (v) {
        return '<li><img loading="lazy" alt="" src="' + esc(gorsel(m, v)) + '"><span><b>' + esc(v.code) + '</b><small>' + esc((v.attrs && v.attrs.frame_color) || '') + '</small></span>' + sayac(v.code) + '</li>';
      }).join('') + '</ul><div class="b2b-model__alt"><span id="b2b-model-top"></span><button type="button" class="btn btn--dark b2b-kapat">Tamam</button></div></div>');
    function ozet() { var n = modelAdet(m); p.querySelector('#b2b-model-top').innerHTML = n ? '<b>' + n + ' adet</b> · ' + tl(n * net(m)) : 'Renk seçip adet girin'; }
    sayacBagla(p, function () { ozet(); kartYenile(m.code); });
    ozet(); izle('b2b_model', { model: m.code, marka: m.brand });
  }
  function altCubuk() {
    var c = kok.querySelector('#b2b-cubuk'); if (!c || !bayi) return; var t = toplam();
    c.hidden = !t.adet;
    c.innerHTML = t.adet ? '<span><b>' + t.adet + ' adet</b> · ' + t.satir.length + ' kalem</span><span class="b2b-cubuk__tutar">' + tl(t.ara) + ' <small>+ KDV</small></span><button type="button" class="btn btn--red" id="b2b-sepet-ac">Sepeti gör</button>' : '';
    var b = c.querySelector('#b2b-sepet-ac'); if (b) b.addEventListener('click', sepetPenceresi);
  }
  function mesaj(t, not) {
    return 'ARIKAN OPTİK · BAYİ SİPARİŞİ\n' + bayi.ad + (bayi.il ? ' / ' + bayi.il : '') + '\n\n' +
      t.satir.map(function (x, i) { return (i + 1) + ') ' + x.m.brand + ' ' + x.vk + ((x.v.attrs && x.v.attrs.frame_color) ? ' ' + x.v.attrs.frame_color : '') + ' · ' + x.n + ' adet × ' + tl(x.birim) + ' = ' + tl(x.tutar); }).join('\n') +
      '\n\nToplam: ' + t.adet + ' adet\nAra toplam: ' + tl(t.ara) + '\nKDV (%' + fiyat.kdv + '): ' + tl(t.kdv) + '\nGenel toplam: ' + tl(t.genel) +
      (fiyat.ornek ? '\n(Örnek fiyat listesi)' : '') + (not ? '\n\nNot: ' + not : '');
  }
  function kaydet(t, not) {
    var OC = CFG.order || {}; if (!OC.form || !OC.fields) return;
    try {
      var fd = new FormData(), F = OC.fields;
      var v = { magaza: bayi.ad, yetkili: 'B2B bayi girişi', telefon: '-', il: bayi.il || '', liste: mesaj(t, ''), not: not || '', site: location.host + ' (B2B)' };
      Object.keys(F).forEach(function (k) { if (v[k] != null) fd.append(F[k], v[k]); });
      fetch(OC.form, { method: 'POST', mode: 'no-cors', body: fd }).catch(function () { });
    } catch (e) { }
  }
  function sepetPenceresi() {
    var p = pencere('<div class="b2b-sepet"><p class="b2b-etiket">Sipariş</p><h3>Sepetiniz</h3><div id="b2b-sepet-ic"></div></div>', 'b2b-pencere--sepet');
    function ciz() {
      var t = toplam(), ic = p.querySelector('#b2b-sepet-ic'), not = (ic.querySelector('textarea') || {}).value || '';
      if (!t.adet) { ic.innerHTML = '<div class="b2b-bos"><b>Sepet boş</b>Modellerden renk seçip adet girin.</div>'; return; }
      ic.innerHTML = '<ul class="b2b-satirlar">' + t.satir.map(function (x) {
        return '<li><img loading="lazy" alt="" src="' + esc(gorsel(x.m, x.v)) + '"><span><b>' + esc(x.vk) + '</b><small>' + esc(x.m.brand + ((x.v.attrs && x.v.attrs.frame_color) ? ' · ' + x.v.attrs.frame_color : '')) + '</small><small>' + tl(x.birim) + ' × ' + x.n + ' = <b>' + tl(x.tutar) + '</b></small></span>' + sayac(x.vk) + '</li>';
      }).join('') + '</ul>' +
        '<dl class="b2b-toplam"><dt>Ara toplam (' + t.adet + ' adet)</dt><dd>' + tl(t.ara) + '</dd><dt>KDV %' + fiyat.kdv + '</dt><dd>' + tl(t.kdv) + '</dd><dt class="b">Genel toplam</dt><dd class="b">' + tl(t.genel) + '</dd></dl>' +
        '<label class="b2b-alan"><span>Sipariş notu (isteğe bağlı)</span><textarea rows="2" maxlength="500" placeholder="Teslimat, kargo ya da özel istek">' + esc(not) + '</textarea></label>' +
        '<a class="btn btn--red b2b-tam" id="b2b-wa" href="#" target="_blank" rel="noopener">WhatsApp ile sipariş ver</a>' +
        '<button type="button" class="b2b-temizle" id="b2b-temizle">Sepeti boşalt</button>' +
        '<p class="b2b-alt">Sipariş, Arıkan Optik satış ekibinin stok ve teslimat onayıyla kesinleşir.</p>';
      ic.querySelector('#b2b-wa').addEventListener('click', function () {
        var n = ic.querySelector('textarea').value.trim(), tt = toplam();
        this.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(mesaj(tt, n));
        kaydet(tt, n); izle('b2b_siparis', { adet: tt.adet, kalem: tt.satir.length, tutar: tt.ara, il: bayi.il || '' });
      });
      ic.querySelector('#b2b-temizle').addEventListener('click', function () { sepet = {}; sepetYaz(); ciz(); izgara(); });
    }
    sayacBagla(p, function (vk) { ciz(); kartYenile(vk.split('.')[0]); });
    ciz();
  }

  /* ---------- başlangıç ---------- */
  stil();
  var kayitli = ''; try { kayitli = localStorage.getItem(KOD_KEY) || ''; } catch (e) { }
  if (kayitli) { kok.innerHTML = '<div class="b2b b2b--giris"><p class="b2b-yukleniyor">Bayi paneli açılıyor…</p></div>'; baslat(kayitli, false); } else girisEkrani('');
})();
