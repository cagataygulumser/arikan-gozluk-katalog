/* Arıkan Optik — Optik Araçlar yükleyicisi
   Sayfa içeriğine şu iki satır konur, gerisini bu dosya kurar:
     <div class="so-arac" data-arac="olcer"></div>      (olcer | simulator | studyo | merkez)
     <script src="…/araclar/yukle.js"></script>
   Araçların aslı: cagataygulumser.com (blog-font deposu). Burada Arıkan Optik kimliğiyle sunulur. */
(function () {
  'use strict';
  var cs = document.currentScript;
  var KOK = ((cs && cs.src) || '').replace(/araclar\/[^\/]*$/, '');           /* …/arikan-gozluk-katalog@SURUM/ */
  var BF = 'https://cdn.jsdelivr.net/gh/cagataygulumser/blog-font@eb3557ff4c40b4b1cbc334acc04b8df04f01c43d/cam-gosterim/';
  var SAYFA = {
    merkez: '/p/optik-araclar.html',
    olcer: '/p/pd-ve-montaj-yuksekligi-olcer.html',
    simulator: '/p/gozluk-cam-simulatoru.html',
    studyo: '/p/cam-gosterim-studyosu.html',
    bayi: '/p/yetkili-sats-noktalar_5.html',
    modeller: '/search'
  };
  try { if (window.AO_ARAC_SAYFA) for (var k in window.AO_ARAC_SAYFA) SAYFA[k] = window.AO_ARAC_SAYFA[k]; } catch (e) {}

  var ARAC = {
    olcer: {
      ad: 'PD ve Montaj Yüksekliği Ölçer', kisa: 'PD Ölçer', foto: 'slazenger-p001-hero.jpg', konum: '50% 22%',
      ozet: 'Gözlüğünüz yüzünüzdeyken kameranıza bakın; göz bebeği mesafenizi (PD) ve montaj yüksekliğinizi birkaç adımda ön ölçüm olarak görün.',
      kart: 'Kamerayla, gözlük yüzdeyken göz bebeği mesafesini ve montaj yüksekliğini ön ölçüm olarak görün.',
      cta: ['Kesin ölçüm yetkili satış noktasında', 'Buradaki sonuç bir ön ölçümdür. Cam sipariş edilmeden önce ölçü, yetkili satış noktasında optisyen tarafından alınır ve doğrulanır.']
    },
    simulator: {
      ad: 'Gözlük Camı Simülatörü', kisa: 'Cam Simülatörü', foto: 'belmond-p001-hero.jpg', konum: '50% 18%',
      ozet: 'Cam merkezi göz bebeğinden kaydığında ne olur? Merkezleme, prizmatik etki, kenar kalınlığı ve ağırlığı kendi değerlerinizle deneyin.',
      kart: 'Merkezleme, prizmatik etki, kenar kalınlığı ve ağırlığı kendi değerlerinizle deneyin; 3 boyutlu önizleyin.',
      cta: ['Çerçeve ve cam birlikte seçilir', 'Ekartman, köprü ve cam yüksekliği kalınlığı doğrudan etkiler. Modellerin ölçülerini katalogda, uygulamasını yetkili satış noktalarında görebilirsiniz.']
    },
    studyo: {
      ad: 'Cam Gösterim Stüdyosu', kisa: 'Cam Stüdyosu', foto: 'quantum-p063-hero.jpg', konum: '50% 14%',
      ozet: 'Cam tasarımı, numara, kalınlık, kaplama ve renk farkını tek ekranda gösterin; gözlüğü 3 boyutlu olarak yüzde inceleyin. Mağazada tablette sunum için tam ekran çalışır.',
      kart: 'Tasarım, kalınlık, kaplama ve renk farkını tek ekranda gösterin; gözlüğü 3 boyutlu olarak yüzde inceleyin.',
      cta: ['Farkı çerçevede görün', 'Ekrandaki karşılaştırmalar fikir verir. Çerçeveleri ve cam örneklerini yetkili satış noktalarında deneyebilirsiniz.']
    }
  };
  var SIRA = ['olcer', 'simulator', 'studyo'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gorsel(d) { return KOK + 'img/hero/' + d; }
  var LOGO = KOK + 'img/logo/arikan-480.png';

  function stil() {
    if (document.getElementById('so-arac-css')) return;
    var l = document.createElement('link'); l.id = 'so-arac-css'; l.rel = 'stylesheet'; l.href = KOK + 'araclar/arac.css';
    document.head.appendChild(l);
  }
  function ust(kimlik) {
    var a = ARAC[kimlik], h = '<header class="sa-ust"><div class="sa-ust-ic">' +
      '<img class="sa-logo" alt="Arıkan" width="137" height="36" src="' + LOGO + '"/>' +
      '<p class="sa-etiket">Optik Araçlar</p><h1>' + esc(a.ad) + '</h1><p class="sa-ozet">' + esc(a.ozet) + '</p>' +
      '<div class="sa-satir"><nav class="sa-gecis" aria-label="Diğer araçlar">';
    SIRA.forEach(function (k) { h += '<a href="' + SAYFA[k] + '"' + (k === kimlik ? ' class="on" aria-current="page"' : '') + '>' + esc(ARAC[k].kisa) + '</a>'; });
    h += '<a href="' + SAYFA.merkez + '">Tüm araçlar</a></nav>' +
      (kimlik === 'olcer' ? '' : '<button class="sa-tam" type="button" data-so-tam="' + kimlik + '">Tam ekran sunum</button>') + '</div></div>' +
      '<div class="sa-ust-foto" style="background-image:url(' + gorsel(a.foto) + ');background-position:' + a.konum + '"></div></header>';
    return h;
  }
  function alt(kimlik, baslik, metin) {
    var c = ARAC[kimlik].cta;
    return '<aside class="sa-alt"><div class="sa-alt-foto" style="background-image:url(' + gorsel('lee-cooper-p001-hero.jpg') + ')"></div>' +
      '<div class="sa-alt-ic"><p class="sa-etiket">Arıkan Optik</p><h2>' + esc(baslik || c[0]) + '</h2><p>' + esc(metin || c[1]) + '</p>' +
      '<p class="sa-btnler"><a class="sa-btn" href="' + SAYFA.bayi + '">Satış noktaları</a>' +
      '<a class="sa-btn acik" href="' + SAYFA.modeller + '">Tüm modeller</a></p></div></aside>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-so-tam]'); if (!b) return;
    var d = b.getAttribute('data-so-tam') === 'studyo' ? document.getElementById('cgsApp') : document.querySelector('#pdsim-app .pd-fsb');
    if (d) d.click();
  });
  function hata(el) { el.querySelector('.sa-govde').innerHTML = '<p class="sa-hata">Araç yüklenemedi. Sayfayı yenileyin.</p>'; }

  /* innerHTML ile gelen <script> etiketleri çalışmaz; sırayla yeniden oluşturulur */
  function betikler(kap) {
    var liste = [].slice.call(kap.querySelectorAll('script')), i = 0;
    (function sonraki() {
      if (i >= liste.length) return;
      var eski = liste[i++], yeni = document.createElement('script');
      if (eski.src) { yeni.src = eski.src; yeni.charset = 'utf-8'; yeni.async = false; yeni.onload = yeni.onerror = sonraki; eski.parentNode.replaceChild(yeni, eski); }
      else { yeni.textContent = eski.textContent; eski.parentNode.replaceChild(yeni, eski); sonraki(); }
    })();
  }
  function parca(el, kimlik) {
    fetch(KOK + 'araclar/' + kimlik + '.html').then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (h) { var g = el.querySelector('.sa-govde'); g.innerHTML = h; betikler(g); })
      .catch(function () { hata(el); });
  }

  /* Cam Gösterim Stüdyosu: asıl kod blog-font deposundan alınır, Arıkan Optik kimliği uygulanır */
  function studyo(el) {
    var g = el.querySelector('.sa-govde');
    g.innerHTML = '<div id="cgs"></div>';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BF + 'cgs.css';
    var kendi = document.getElementById('so-arac-css'); document.head.insertBefore(l, kendi || null);
    fetch(BF + 'cgs.js').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (kod) {
      function degis(a, b, hepsi) { if (kod.indexOf(a) < 0) { try { console.warn('[so-arac] eşleşmedi:', a.slice(0, 50)); } catch (e) {} return; } kod = hepsi ? kod.split(a).join(b) : kod.replace(a, b); }
      degis("var BASE=((document.currentScript&&document.currentScript.src)||'').replace(/[^\\/]*$/,'');", 'var BASE=' + JSON.stringify(BF) + ';');
      degis('cagataygulumser.com · Cam Gösterim Stüdyosu', 'Arıkan Optik · Cam Gösterim Stüdyosu', true);
      degis("gr.addColorStop(0,'#004aad');gr.addColorStop(1,'#2f86ff')", "gr.addColorStop(0,'#111827');gr.addColorStop(1,'#374151')", true);
      degis("theme_color:'#004aad'", "theme_color:'#111827'");
      degis('/p/pd-ve-montaj-yuksekligi-olcer.html', SAYFA.olcer, true);
      degis('/p/pd-ve-montaj-yuksekligi-simulatoru.html', SAYFA.simulator, true);
      degis('/p/cam-gosterim-studyosu.html', SAYFA.studyo, true);
      degis("'#004aad'", "'#DC2626'", true);
      var s = document.createElement('script'); s.textContent = kod; document.body.appendChild(s);
      /* etkin sekmeyi ve tam ekran durumunu dışarı yaz (arac.css bunlara göre logo ve sabit düğmeleri ayarlar) */
      var kok = document.getElementById('cgs'), tb = document.getElementById('cgsTabs');
      if (kok && tb) {
        var sekme = function () { var on = tb.querySelector('.cgs-tab.on'), d = on ? on.getAttribute('data-t') : ''; if (kok.getAttribute('data-so-sekme') !== d) kok.setAttribute('data-so-sekme', d); };
        sekme(); new MutationObserver(sekme).observe(tb, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        var tam = function () { document.body.classList.toggle('so-tam', kok.classList.contains('cgs-app') || kok.classList.contains('cgs-fs')); };
        tam(); new MutationObserver(tam).observe(kok, { attributes: true, attributeFilter: ['class'] });
      }
    }).catch(function () { hata(el); });
  }

  function merkez(el) {
    var h = '<header class="sa-ust buyuk"><div class="sa-ust-ic">' +
      '<img class="sa-logo" alt="Arıkan" width="137" height="36" src="' + LOGO + '"/>' +
      '<p class="sa-etiket">Arıkan Optik</p><h1>Optik Araçlar</h1>' +
      '<p class="sa-ozet">Yetkili satış noktalarımız ve gözlük kullananlar için ücretsiz araçlar. Üyelik gerekmez; telefonda, tablette ve bilgisayarda çalışır.</p>' +
      '<div class="sa-satir"><a class="sa-tam" href="' + SAYFA.studyo + '?app=1">Cam Gösterim Stüdyosu\'nu tam ekran aç</a></div></div>' +
      '<div class="sa-ust-foto" style="background-image:url(' + gorsel('lee-cooper-p001-hero.jpg') + ');background-position:50% 20%"></div></header>' +
      '<div class="sa-kartlar">';
    SIRA.forEach(function (k, i) {
      h += '<a class="sa-kart" href="' + SAYFA[k] + '"><span class="sa-kart-g" style="background-image:url(' + gorsel(ARAC[k].foto) + ');background-position:' + ARAC[k].konum + '"></span>' +
        '<span class="sa-kart-ic"><span class="sa-no">0' + (i + 1) + '</span><b>' + esc(ARAC[k].ad) + '</b><span>' + esc(ARAC[k].kart) + '</span><em>Aracı aç</em></span></a>';
    });
    h += '</div><p class="sa-not">Araçlardaki sonuçlar bilgilendirme amaçlıdır; göz muayenesinin ve optisyen ölçümünün yerini tutmaz.</p>';
    el.innerHTML = h;
  }

  function kur() {
    var el = document.querySelector('.so-arac[data-arac]'); if (!el || el.getAttribute('data-kuruldu')) return;
    var kimlik = el.getAttribute('data-arac'); if (kimlik !== 'merkez' && !ARAC[kimlik]) return;
    el.setAttribute('data-kuruldu', '1'); stil();
    document.body.classList.add('so-arac-sayfa');
    if (kimlik === 'merkez') { merkez(el); return; }
    el.innerHTML = ust(kimlik) + '<div class="sa-govde"><p class="sa-bekle">Araç yükleniyor…</p></div>' + alt(kimlik);
    if (kimlik === 'studyo') studyo(el); else parca(el, kimlik);
  }
  kur();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
})();
