# Masa Tenisi Türkiye (tt-turkiye)

Türkiye'de masa tenisi oynanan yerlerin ve özel ders veren koçların il ve ilçeye göre aranabilir rehberi:
kulüpler, özel salonlar, kamu tesisleri, kafeler, üniversiteler, bireysel koçlar, federasyon il temsilcilikleri
ve mağazalar. Yapı ve görünüm `table-tennis-camps` projesinden uyarlanmıştır.

## Mimari

- **Next.js (App Router) + Directus.** Sayfalar sunucuda düz HTML olarak üretilir (ISR, 15 dakika); her sayfanın
  kendi başlığı, açıklaması, canonical adresi ve schema.org verisi vardır.
- **Etkileşim düz JS'tir** (`public/js/`): `app.js` arama, filtreler, sıralama, liste ve Leaflet haritasını;
  `detay.js` kayıt sayfasındaki haritayı ve paylaşımı yönetir. Veri `/data/kayitlar.json` adresinden gelir.
  JavaScript kapalıyken de bütün kayıtlar ve bağlantılar HTML'de durur.
- **Directus'ta `tt-turkiye` klasörü**, `ttt_` önekli koleksiyonlar:
  - `ttt_kayitlar`: her kayıt (tür, il, ilçe, adres, iletişim, hizmetler, etiketler, konum, kaynak)
  - `ttt_iller`: 81 il (bölge, harita merkezi, isteğe bağlı tanıtım yazısı)
  - `ttt_pages`: Hakkında sayfası ve rehber yazıları (HTML gövde)
  - `ttt_settings`: verinin son içe aktarılma zamanı

## Sayfalar

| Adres | İçerik |
|---|---|
| `/`, `/harita` | Tüm kayıtlar: liste ya da harita |
| `/<tür>` | Tür sayfaları: `/kulupler`, `/ozel-salonlar`, `/kamu-tesisleri`, `/kafe-ve-mekanlar`, `/universite-ve-okullar`, `/koclar`, `/il-temsilcilikleri`, `/magazalar` |
| `/<tür>/<il>` | Bir ildeki bir tür, örn. `/kulupler/ankara` |
| `/<tür>/<il>/<slug>` | Kayıt sayfası |
| `/il/<il>`, `/il/<il>/<ilçe>` | İl ve ilçe sayfaları |
| `/iller` | Bölgelere göre il dizini |
| `/rehber`, `/rehber/<slug>` | Rehber yazıları |
| `/hakkinda` | Veri kaynakları ve bilinen eksikler |
| `/data/kayitlar.json`, `/data/<tür>.json` | Tüm kayıtların ve her türün JSON akışı |
| `/sitemap.xml`, `/robots.txt` | Arama motorları için |

Filtreler adrese yazılır (`?q=`, `?ilce=`, `?etiket=`, `?tel=1`, `?adres=1`, `?kesin=1`, `?puan=4`, `?sirala=`,
`?gorunum=harita`); tür ve il seçimi sayfanın kendi adresine taşınır.

## Çalıştırma

```bash
pnpm install
cp .env.example .env.local   # DIRECTUS_TOKEN: "TT Türkiye Site" hesabının salt-okunur token'ı
pnpm dev
```

Ortam değişkenleri: `DIRECTUS_TOKEN` (zorunlu), `DIRECTUS_URL`, `NEXT_PUBLIC_SITE_URL`, `GOOGLE_SITE_VERIFICATION`.

## Directus kurulumu ve veri

```bash
# Koleksiyonları ve salt-okunur "TT Türkiye Site" hesabını oluşturur (tekrar çalıştırmak güvenlidir)
DIRECTUS_TOKEN=<admin> pnpm directus:apply-schema
# Site hesabına yeni bir token üretip dosyaya yazmak için (ekrana basılmaz):
DIRECTUS_TOKEN=<admin> SET_SERVICE_TOKENS_FILE=/güvenli/yol/tokens.env pnpm directus:apply-schema

# data/ içindeki tohum veriyi yazar; yalnızca eksik olanı ekler
DIRECTUS_TOKEN=<admin> pnpm directus:import
# Var olan kayıtları da tohum veriyle güncellemek için: --guncelle (sayfa gövdeleri için ayrıca --sayfalar)
```

`data/kayitlar.json` ve `data/iller.json`, araştırma veritabanından `scripts/prepare_data.py` ile üretilir
(slug, il/ilçe slug'ı, filtre etiketleri ve koordinatlar eklenir). Kayıtlar yayına alındıktan sonra asıl
kaynak Directus'tur: düzeltmeler orada yapılır, site en geç 15 dakika içinde yenilenir.

## Konum hassasiyeti

Her kaydın `konum_hassasiyeti` alanı pinin ne kadar kesin olduğunu söyler: `adres` (adresten ya da işletmenin
harita kaydından bulundu), `mahalle`, `ilce`, `il` (yaklaşık; merkez noktası). Yaklaşık konumlar haritada kesikli
çerçeveli ortak pinlerle, kayıt sayfasında daireyle gösterilir ve schema.org verisine konum olarak yazılmaz.

## Yayın (Vercel)

Framework: Next.js. Ortam değişkenlerine `DIRECTUS_TOKEN` (site token'ı) ve `NEXT_PUBLIC_SITE_URL` eklenir.
Güvenlik başlıkları `vercel.json` içindedir.
