# SEO ölçüm planı ve sonraki iterasyon

Hazırlanma: 31 Aralık 2026. İlk ölçüm: **28 Ocak 2027** (4 hafta sonra), sonra ayda bir.

## 1. Bu iterasyonda yapılanlar

| Faz | Ne | Adres örnekleri |
|---|---|---|
| 1 | İstanbul yaka sayfaları | /il/istanbul/anadolu-yakasi, /il/istanbul/avrupa-yakasi |
| 1 | İlçe ve yaka kurs sayfaları (≥3 kayıt dizinde) | /masa-tenisi-kursu/ankara/cankaya, /masa-tenisi-kursu/istanbul/anadolu-yakasi (16 sayfa) |
| 1 | Konu sayfaları | /ucretsiz-masa-tenisi, /cocuklar-icin-masa-tenisi |
| 1 | İl ücret sayfaları (≥3 ücret notu dizinde) | /masa-tenisi-ucretleri/ankara … (8 il) |
| 1 | Başlık kalıpları | il, ilçe, kurs/ilçe, kayıt; sığmazsa kısa yedek başlık |
| 2 | Yapılandırılmış çalışma saatleri | 84 kayıttan 70'inde openingHoursSpecification |
| 2 | Site haritası dizini | /sitemap.xml → genel, iller, tur-il, kayitlar, rehber |
| 2 | Yetim sayfa denetimi | `pnpm seo:yetim [taban-adres]` (820 adres, yetim 0) |
| 3 | Kaynaklı rehber yazıları | /rehber/… (Directus ttt_pages) |

## 2. Search Console'da bakılacaklar (28 Ocak 2027)

1. **Dizine ekleme, harita bazında** (Site haritaları → her alt harita → "Dizine eklenen sayfalar"):

   | Harita | Adres | Hedef dizin oranı |
   |---|---|---|
   | genel | 55 | ≥ %90 |
   | iller | 115 | ≥ %80 |
   | tur-il | 54 | ≥ %70 |
   | kayitlar | 590 | ≥ %50 (ilk ayda düşük olması normal) |
   | rehber | 6+ | ≥ %90 |

   "Tarandı, dizine eklenmedi" çoksa: o gruptaki sayfaların içeriği ince demektir; eşiği yükselt ya da sayfaları zenginleştir.
2. **Performans → Sorgular**, şu filtrelerle (sorgu "içerir"):
   - `kurs`, `özel ders` → kurs sayfaları
   - `ücret`, `fiyat` → ücret sayfaları
   - `ücretsiz`, `belediye`, `halk eğitim` → /ucretsiz-masa-tenisi
   - `çocuk` → /cocuklar-icin-masa-tenisi
   - `anadolu yakası`, `avrupa yakası`, ilçe adları → ilçe ve yaka sayfaları
   - `lisans`, `hakem`, `antrenör`, `kural` → rehber yazıları

   Her küme için gösterim, tıklama, ortalama sıra ve ilk 10'daki sorgu sayısını not et.
3. **Sayfalar raporu**: en çok gösterim alan 20 sayfa; tıklama oranı %1'in altında olanların başlık ve açıklamasını yeniden yaz.
4. **Geliştirmeler**: Yerel işletme / breadcrumb / SSS raporlarında hata ya da uyarı var mı?
5. **Site adı**: arama sonuçlarında "Masa Tenisi Rehberi" görünüyor mu?

## 3. Veri doluluğu (31 Aralık 2026, yayındaki 590 kayıt)

| Tür | Kayıt | Telefon | Saat | Ücret | Yaş/seviye | İlçe | Adres |
|---|---|---|---|---|---|---|---|
| Kulüp | 258 | %15 | %11 | %3 | %6 | %34 | %18 |
| Koç | 97 | %2 | %2 | %97* | %2 | %97 | %2 |
| Federasyon il temsilciliği | 82 | %96 | %1 | %0 | %0 | %1 | %1 |
| Kamu tesisi | 68 | %25 | %18 | %6 | %18 | %59 | %40 |
| Özel salon | 46 | %63 | %50 | %2 | %4 | %100 | %98 |
| Üniversite / okul | 18 | %17 | %6 | %6 | %0 | %33 | %22 |
| Kafe / mekan | 14 | %86 | %100 | %0 | %0 | %100 | %100 |
| Mağaza | 7 | %86 | %43 | %0 | %0 | %100 | %100 |
| **Toplam** | **590** | **%32** | **%14** | **%18** | **%5** | **%50** | **%25** |

\* Koç ücretlerinin çoğu ilan platformunun il geneli aralığıdır, koçun kendi ücreti değildir.

En büyük boşluklar: kulüplerin ilçe, adres ve telefon bilgisi; İstanbul'da 19, Ankara'da 14, İzmir'de 9 kaydın ilçesi yok. İlçesi olmayan kayıtlar ilçe ve yaka sayfalarına giremiyor.

## 4. Sonraki iterasyon (öncelik sırasıyla)

1. **Kulüplerin ilçe ve adresleri**: TMTF kulüp listesi, Google Haritalar ve kulüp sitelerinden kaynaklı doldurma (önce İstanbul, Ankara, İzmir). Bu, ilçe ve yaka sayfalarının kapsamını doğrudan büyütür.
2. **İlk ekran yanıt bloğu**: liste sayfalarında H1 altında "kaç yer, kaçı ücretsiz, en çok hangi ilçede, fiyat aralığı" özeti ve en iyi 3 seçenek.
3. **Ana sayfayı kısaltma ve Core Web Vitals**: ana sayfa ~14.600 kelime; ilk 20 kaydı sunucuda çiz, gerisini sayfala. Lighthouse mobilde LCP < 2,5 s, CLS < 0,1.
4. **Kitle sayfaları**: /yetiskinler-icin-masa-tenisi ve /veteran-masa-tenisi; yaş/seviye alanı %5 dolu olduğu için önce veri.
5. **Sahiplenme akışına saat ve fotoğraf**: onaylı düzenleme formuna çalışma saati (yapılandırılmış) ve fotoğraf alanı.
6. **Rehber kümesi devamı**: kulüp nasıl kurulur, salon açmak, lig ve turnuva takvimi, antrenman programı.
7. **Site dışı** (kullanıcı onayıyla): listelenen kulüp ve salonlara bilgilendirme e-postası; il temsilcilikleri, belediyeler ve üniversite kulüplerinden bağlantı; kanallar listesindeki üreticilerle iş birliği.
8. Her ay `pnpm seo:yetim https://www.masatenisirehberi.xyz` çalıştır; yetim sayfa çıkarsa iç bağlantı ekle.
