# B2B bayi siparişi (deneme)

Bayi koduyla açılan toptan fiyat listesi + sepet + WhatsApp siparişi. Tema değişmez; tek bir Blogger sayfasına iki satır konur:

```html
<div id="ao-b2b"></div>
<script src="https://cdn.jsdelivr.net/gh/cagataygulumser/arikan-gozluk-katalog@SURUM/b2b/b2b.js"></script>
```

- `b2b.js`, `b2b.css` — sayfa modülü (giriş, fiyatlı katalog, renk/adet seçimi, sepet, WhatsApp mesajı; sipariş ayrıca temadaki `AO_CONFIG.order` Google Form'una yazılır).
- `fiyat.enc` — fiyat listesi, AES-GCM ile şifreli. Depoda ve sayfada düz metin fiyat yoktur.
- `bayiler.json` — her aktif bayi için, bayi koduyla (PBKDF2-SHA256, 310.000 tur) şifrelenmiş anahtar + mağaza adı, il, iskonto.
- `yonet.mjs` — yönetim betiği. Düz metin `bayiler.csv` ve `fiyatlar.csv` depo dışındaki özel klasörde durur:

```
node b2b/yonet.mjs ../arikan-b2b-ozel        # şifreli dosyaları yeniden üretir
git add b2b/bayiler.json b2b/fiyat.enc && git commit -m "B2B: bayi/fiyat güncellemesi" && git push
```

Yeni bayi: `bayiler.csv`'ye `;Mağaza;İl;iskonto;1` satırı ekle (kod boş bırakılırsa üretilir). Bayi kapatma: `aktif` sütununu `0` yap. Fiyat değişikliği: `fiyatlar.csv`. Her çalıştırmada anahtar yenilenir; kapatılan bayi yeni listeyi açamaz. Veri dosyaları sayfada raw.githubusercontent.com'dan okunur, değişiklik birkaç dakikada yansır.

Bayi kodu `ARK-XXXXX-XXXXX` biçimindedir (10 rastgele karakter); kısaltmayın, güvenlik kodun uzunluğuna dayanır.
