# Masa Tenisi Rehberi: SEO araştırması ve uygulama promptu

Hazırlanma: 31 Aralık 2026 · Site: https://www.masatenisirehberi.xyz

## 1. Yöntem ve sınırlar

- **Talep verisi:** Google'ın Türkçe otomatik tamamlama önerileri (`hl=tr`, `gl=tr`). 58 tohum sorgu ve 4 ana kalıbın a–z genişletmesiyle yaklaşık 500 gerçek sorgu toplandı. Öneriler Google'da gerçekten aranan sorgulardır ve sıraları kabaca popülerliği yansıtır. Ancak **aylık arama hacmi değildir**; hacim için Google Search Console (site dizine girdikçe) ya da Keyword Planner gerekir.
- **Rakip verisi:** Ana sorgular için web araması. Bu aramalar ABD'den yapıldığı için Türkiye'deki Google sonuçlarıyla birebir aynı değildir; yalnızca kimlerin içerik ürettiğini gösterir.
- **Sitenin durumu:** Canlı site haritası (yaklaşık 790 adres) ve sayfa başlıkları. Google'da henüz dizine eklenmiş sayfa çok az, bu yüzden sıralama verisi yok.

## 2. Bulgular

### 2.1 Arama kalıpları (önem sırasıyla)

| Kalıp | Gerçek örnekler | Site karşılığı |
|---|---|---|
| **[il] + kurs** | masa tenisi kursu ankara / izmir / istanbul / bursa / antalya / kocaeli / adana / eskişehir / konya / kayseri / samsun / mersin / gaziantep / trabzon / denizli … (neredeyse 81 il) | `/masa-tenisi-kursu/[il]` yalnızca 9 il için var |
| **[ilçe] + kurs** | çankaya, keçiören, batıkent, eryaman, etimesgut, mamak, sincan, yenimahalle; kadıköy, ataşehir, bakırköy, bahçelievler, başakşehir, beylikdüzü, büyükçekmece, kartal, maltepe, pendik, sarıyer, sancaktepe, sultanbeyli, sultangazi, silivri, tuzla, kurtköy; bornova, karşıyaka, gaziemir, urla; nilüfer, inegöl, gemlik; atakum, iskenderun, tarsus, manavgat, fethiye, gebze, izmit, darıca, gölcük | İlçe × kurs sayfası yok; 32 genel ilçe sayfası var |
| **Yaka / bölge** | masa tenisi kursu **anadolu yakası** / **avrupa yakası**, masa tenisi oynanacak yerler istanbul avrupa yakasında | Yok |
| **Oynanacak yer** | masa tenisi oynanacak yerler [ankara, izmir, pendik, istanbul, kayseri, antalya, bursa, kadıköy, ataşehir]; masa tenisi nerede oynanır [kayseri, bursa, diyarbakır, konya, sivas, antalya] | İl sayfaları başlıkta "oynanacak yerler" diyor ✔ |
| **Ücretsiz / kamu** | ücretsiz masa tenisi oynanacak yerler, ücretsiz masa tenisi kursu, istanbul masa tenisi kursu ücretsiz, **belediye** masa tenisi kursu, **halk eğitim** masa tenisi kursu (kaç saat), **gsb** masa tenisi kursu, **ibb** masa tenisi kursu, gençlik merkezi masa tenisi | `/kamu-tesisleri` var, ama bu sorgu kalıplarına özel sayfa yok |
| **Fiyat** | masa tenisi kursu fiyatları (bursa …), masa tenisi özel ders fiyatları, saat ücreti, saatlik ücret, masa kiralama | `/masa-tenisi-ucretleri` var; il kırılımı yok |
| **Kitle** | masa tenisi kursu **yetişkin**, **çocuk** masa tenisi kursu, masa tenisi **kaç yaşında başlanır**, masa tenisi çocuklara faydaları, **veteran** masa tenisi | Yok |
| **Mekân türü** | masa tenisi cafe (antalya), masa tenisi olan kafeler, masa tenisi oynanacak kafeler, **masa tenisi bilardo salonu**, masa tenisi oyun salonu | `/kafe-ve-mekanlar` var (16 kayıt) |
| **Mekân adı + niyet** | "[salon/kulüp adı] **yorumlar**", "**fotoğraflar**", "reviews", "nilüfer yorumları" | Detay sayfalarında puan var; yorum özeti ve fotoğraf yok |
| **Yakınımda / açık** | masa tenisi oynanacak yerler **şu anda açık olanlar**, **en yakın**, masa tenisi kursu en yakın | Harita var; "şu an açık" süzgeci ve yapılandırılmış saat yok |
| **Lisans ve federasyon** | masa tenisi lisans nasıl alınır / sorgulama / **vize ücreti 2026** / gerekli belgeler / yenileme; federasyon iletişim; **il temsilciliği** (ankara, istanbul) | `/il-temsilcilikleri` var (83); lisans rehberi yok |
| **Kariyer** | hakemlik kursu 2026, aday hakem kursu, hakem ücretleri, antrenörlük kursu (1. kademe), **antrenör nasıl olunur**, antrenör maaşı | Yok |
| **İşletme kurma** | masa tenisi **kulübü nasıl kurulur**, masa tenisi **salonu açmak**, kulüp yıllık plan | Yok |
| **Lig ve turnuva** | masa tenisi turnuvası 2026 (istanbul, ankara, izmir, antalya), **şirketler ligi**, kurumlar ligi, dostluk ligi, veteran | Yok |
| **Genel bilgi** (yüksek hacim, rekabetli) | masa tenisi kuralları (21 sayı mı, servis, madde madde), nasıl oynanır, masa ölçüleri, raket tutuşu, faydaları, antrenman drilleri/programı | `/rehber` altında 5 yazı |
| **Ürün** (ticari) | raket (butterfly, decathlon, profesyonel), masa fiyatları, ikinci el masa, top, file, mağaza (ankara, istanbul, kadıköy) | `/magazalar` (9 kayıt) |

Not: "pinpon" kısa kuyruklu ama yerel kalıpları (pinpon salonu …) neredeyse hiç önerilmiyor; yerel sorgular "masa tenisi" ile yapılıyor. "Pinpon" eş anlamlı olarak metinde geçmeli, sayfa başlıklarında değil.

### 2.2 Rakip durumu

- **Sorgulara iyi yanıt veren bir rehber yok.** "masa tenisi kursu istanbul" ve "oynanacak yerler ankara" sonuçları dağınık: Armut (ilçe bazlı özel ders ilanları ve fiyat aralıkları, örneğin Ankara'da 800–2.250 TL), MultiSport tesis sayfaları, Time Out, eski kulüp siteleri, federasyon PDF'leri.
- **Fiyat sorgularında içerik yok:** "kurs fiyatları 2026" aramasında ders ücreti veren sayfa çıkmadı, yalnızca ürün fiyatları çıktı. Bu boşluğu en kolay doldurabilecek sorgu bu.
- **Yerel aramada harita paketi baskın.** Google'ın harita sonuçları işletmelerin Google İşletme profillerine bağlı. Rehberin şansı mekân adı sorgularında değil, "liste" niyetli sorgularda (il/ilçe + kurs/yer/ücretsiz/çocuk). AI Overviews kaynak gösterirken soruyu doğrudan yanıtlayan sayfaları seçiyor; her sayfanın başında net bir yanıt bloğu olmalı.

### 2.3 Sitenin güçlü ve zayıf yanları

- **Güçlü:** 790 dizine eklenebilir sayfa, temiz URL yapısı, canonical, site haritası, JSON-LD, il sayfaları, ücret sayfası, koç ve kamu tesisi verisi, sahiplenme ile güncellenebilen kayıtlar.
- **Zayıf:**
  - Kurs/il sayfaları yalnızca 9 ilde.
  - İlçe × konu ve yaka sayfaları yok.
  - Kitleye (çocuk, yetişkin, veteran) ve ücretsiz/kamu niyetine özel sayfa yok.
  - Rehberde lisans, hakemlik, antrenörlük, kulüp kurma ve turnuva/lig gibi bilgi kümeleri eksik.
  - Detay sayfalarında yorum özeti, fotoğraf ve yapılandırılmış açılış saati yok.
  - Sayfalar çok uzun (ana sayfa 14.600 kelime): yanıt metne gömülüyor, ilk ekranda net bir yanıt yok.
  - Siteye dış bağlantı ve marka araması yok, Google henüz neredeyse hiç dizine eklemedi.

## 3. Uygulama promptu

Aşağıdaki metni olduğu gibi yeni bir Claude Code oturumuna (bu depoyla) verin.

---

```text
Bu depo, https://www.masatenisirehberi.xyz adresindeki "Masa Tenisi Rehberi" sitesidir (Next.js 16 App Router + Directus; veriler ttt_* koleksiyonlarında). Görevin: sitenin SEO'sunu, Türkiye'de masa tenisi oynanacak yer, kurs, kulüp ve koç arayanların Google'da yaptığı sorgularda ilk sıralara çıkacak şekilde yeniden düzenlemek. Araştırma docs/seo/seo-arastirma-ve-prompt.md dosyasında; önce onu oku, sonra mevcut kodu (src/app, src/lib/seo.ts, src/lib/data.ts, src/app/sitemap.ts) incele.

KURALLAR
- Kullanıcıya fayda önce gelir: her yeni sayfa gerçek veriyle dolu, benzersiz ve soruya ilk ekranda yanıt veren bir sayfa olmalı. Kayıt sayısı 0 olan veya yalnızca şablon metinden oluşan sayfa üretme; eşik altı sayfalar noindex olsun ve site haritasına girmesin (eşik: en az 3 kayıt ya da gerçek, özgün içerik).
- Uydurma bilgi yok: fiyat, saat, lisans ücreti, kurs tarihi gibi her rakam bir kaynağa (kayıt, federasyon belgesi, belediye sayfası) dayansın ve kaynağı ile tarihi sayfada yazsın. Bulamadığın bilgiyi "bilinmiyor/kaynağından doğrulayın" diye bırak.
- Anahtar kelime doldurma, gizli metin, kapı sayfası, otomatik eş anlamlı çoğaltma yok. Başlık, H1 ve açıklama doğal Türkçe olsun.
- Mevcut URL'leri değiştirme; değiştirmen gerekirse 308 yönlendirme ekle. Hiçbir şeyi silme (Directus, Vercel, GitHub dahil).
- Her adımdan sonra typecheck ve build çalıştır; Playwright ile masaüstü ve 390 px mobilde kontrol et (taşma, konsol hatası, Lighthouse SEO/performans).
- İşi küçük, gözden geçirilebilir PR'lara böl; her PR'da ne değiştiğini ve hangi sorgu kümesini hedeflediğini yaz.

AŞAMA 1 — Teknik temel ve ölçüm
1. Search Console: site haritası gönderili; sayfa türü başına ayrı site haritası (iller, ilçeler, kayıtlar, rehber, kurs) oluştur ki dizine ekleme oranı tür bazında izlenebilsin. lastmod gerçek güncelleme tarihi olsun.
2. Her sayfa şablonunda: benzersiz <title> (≤60 karakter, ana sorgu başta, marka sonda), açıklama (≤155 karakter, sayı ve somut fayda içersin), tek H1, canonical, hreflang gerekmez (yalnız tr). Başlık kalıpları:
   - İl: "{İl} masa tenisi: kurs, kulüp ve oynanacak yerler ({n})"
   - İlçe: "{İlçe} masa tenisi kursu ve salonları ({n}) – {İl}"
   - Kurs/il: "{İl} masa tenisi kursu: {n} kurs, ücretler ve özel ders"
   - Kayıt: "{Ad} – {İlçe}, {İl}: adres, saat, ücret ve yorumlar"
3. İlk ekran yanıt bloğu: her liste sayfasının H1'inin hemen altında 2–3 cümlelik özet (kaç yer, kaç ücretsiz/kamu, en çok hangi ilçede, fiyat aralığı varsa) ve "En iyi 3 seçenek" kısa listesi. Uzun metin ve SSS sayfanın altına insin.
4. Yapılandırılmış veri: liste sayfalarında ItemList + BreadcrumbList; kayıtlarda SportsActivityLocation / SportsClub / LocalBusiness (alt türü doğru seç), address, geo, telephone, url, sameAs (Instagram/web), openingHoursSpecification (saatler yapılandırılmış alana taşınmalı), priceRange. Google Haritalar puanını aggregateRating olarak işaretleme (başka sitenin puanı; Google kurallarına aykırı), yalnızca metinde kaynağıyla göster. Koçlarda Person + hizmet. Rehber yazılarında Article + FAQPage yalnızca gerçekten SSS içerenlerde. Rich Results Test ile doğrula.
5. Core Web Vitals: LCP < 2,5 s, CLS < 0,1, INP < 200 ms (mobil). Liste sayfalarında ilk 20 kaydı sunucuda çiz, gerisini sayfalayarak/yükleyerek getir; çok uzun sayfaları (ana sayfa ~14.600 kelime) kısalt ve sayfala (rel=next yerine düz sayfa bağlantıları, her sayfa kendi canonical'ı).

AŞAMA 2 — Yeni sayfa türleri (programatik, ama eşikli)
Sorgu kalıpları araştırmadaki tablodadır. Öncelik sırası:
1. /masa-tenisi-kursu/{il}: 9 ilden kurs ya da koç kaydı olan tüm illere genişlet. Kurs veren kulüp/salon/kamu tesisi + koçlar; ücret aralığı; yaş grupları; ücretsiz seçenekler; SSS.
2. /masa-tenisi-kursu/{il}/{ilçe}: eşiği geçen ilçeler için (araştırmadaki ilçe listesiyle başla: Çankaya, Keçiören, Etimesgut/Eryaman, Yenimahalle/Batıkent, Mamak, Sincan; Kadıköy, Ataşehir, Bakırköy, Bahçelievler, Başakşehir, Beylikdüzü, Kartal, Maltepe, Pendik, Sarıyer, Tuzla, Ümraniye; Bornova, Karşıyaka, Buca, Çiğli; Nilüfer, Osmangazi, İnegöl; Muratpaşa; Gebze, İzmit…). Komşu ilçelerden yakın seçenekleri de göster ki ince sayfa olmasın.
3. İstanbul yakaları: /il/istanbul/anadolu-yakasi ve /il/istanbul/avrupa-yakasi (+ kurs sürümleri). İlçe→yaka eşlemesini veriye ekle.
4. Ücretsiz ve kamu: /ucretsiz-masa-tenisi (il kırılımlı): belediye, Gençlik Merkezi (GSB), Halk Eğitim Merkezi, İBB/ABB spor tesisleri, üniversite kulüpleri. Halk Eğitim kurslarının süresi ve başvuru yolu (e-Yaygın) gibi soruları kaynaklı yanıtla.
5. Kitle sayfaları: /cocuklar-icin-masa-tenisi (kaç yaşında başlanır, faydaları, il bazlı çocuk kursları), /yetiskinler-icin-masa-tenisi, /veteran-masa-tenisi. Bunlar kayıtlarda yaş_seviye alanının dolu olmasına dayanır; boşsa önce veriyi zenginleştir (aşama 4).
6. Kafe ve oyun salonları: /masa-tenisi-olan-kafeler (il kırılımlı); bilardo + masa tenisi salonlarını da kapsa.
7. Ücretler: /masa-tenisi-ucretleri/{il} — o ildeki kayıtlardan özel ders, kurs ve saatlik masa kiralama aralıkları; örnek sayısı ve güncelleme tarihiyle. Yıl başlıkta olsun ("2027") ve her yıl güncellensin.

AŞAMA 3 — Bilgi kümeleri (/rehber)
Her küme için bir ana sayfa ve ona bağlanan alt yazılar; hepsi birbirine ve ilgili liste sayfalarına bağlansın:
- Başlangıç: masa tenisi nasıl oynanır, kurallar (11 sayı/21 sayı, servis kuralları, madde madde), masa ve file ölçüleri, raket nasıl tutulur, başlangıç için raket seçimi, faydaları (çocuk/beyin/sağlık).
- Lisans ve resmi süreç: masa tenisi lisansı nasıl alınır, gerekli belgeler, lisans sorgulama, vize ücreti {yıl} (federasyonun güncel belgesine bağlı), il temsilcilikleri.
- Kariyer: antrenör nasıl olunur (kademeler), antrenörlük kursu, hakem nasıl olunur, aday hakem kursu {yıl}, hakem ücretleri.
- Kulüp ve salon: masa tenisi kulübü nasıl kurulur, masa tenisi salonu açmak (masa, alan, maliyet kalemleri — kaynaklı).
- Lig ve turnuvalar: Türkiye ligleri (Süper Lig, 1. Lig…), şirketler/kurumlar ligi, veteran turnuvaları, {yıl} turnuva takvimi (federasyon takvimine bağlı, il il).
- Antrenman: antrenman programı, driller, robot/makine ile çalışma.
Her yazı: en üstte doğrudan yanıt, sonra ayrıntı, kaynaklar, son güncelleme tarihi, yazar/derleyen bilgisi, ilgili yerlere bağlantılar.

AŞAMA 4 — Kayıt sayfaları ve veri kalitesi
1. Detay sayfasına: kısa yorum özeti ("Google'da 4,7 puan, 120 yorum; öne çıkanlar: …" — yalnızca kaynağı belirtilmiş, kendi sözlerimizle), fotoğraflar (yalnızca kullanım izni olan: sahiplerin yüklediği ya da açık lisanslı), yapılandırılmış açılış saatleri ve "şu an açık" rozeti, fiyat aralığı, yaş/seviye, iletişim butonları.
2. Sahiplenme akışını büyüt: sahiplerin fotoğraf ve saat girebilmesi (onaylı düzenleme akışına alan ekleyerek). Detay sayfasındaki "Bu kayıt sizin mi?" kutusu kayıtların güncel kalmasının ana yolu.
3. Veri boşluklarını ölç ve doldur: il/ilçe/tür bazında telefon, saat, ücret, yaş_seviye doluluk oranlarını raporla; boş alanları kaynaklı olarak doldur.
4. Kayıt adları ve slug'lar arama sorgusuyla eşleşsin (ör. "Odak Masa Tenisi Salonu – Nilüfer"), mekân adı sorgularında sayfa çıkabilsin.

AŞAMA 5 — İç bağlantı
- İl → ilçe → kayıt; il ↔ kurs/il ↔ ücretler/il; kayıt → aynı ilçedeki benzerleri ve ilgili rehber yazısı.
- Her liste sayfasında "Yakındaki ilçeler" ve "Bu ilde ayrıca" blokları; bağlantı metni sorgu kalıbını taşısın ("Kadıköy masa tenisi kursu").
- Ana sayfa ve /iller, en çok aranan illere ve kurs sayfalarına doğrudan bağlansın.
- Yetim sayfa bırakma: site haritasındaki her adres en az bir sayfadan bağlantı alsın (bunu test eden bir betik yaz).

AŞAMA 6 — Site dışı (öneri olarak raporla, kendin yapma)
- Kulüp ve salonlara "Masa Tenisi Rehberi'nde listelendiniz" e-postası (leads koleksiyonu ve onaylı şablonlarla, kullanıcı onayıyla).
- Federasyon il temsilcilikleri, belediyeler ve üniversite kulüplerinden bağlantı istemek.
- Kanallar listesindeki YouTube/Instagram üreticileriyle iş birliği.

ÇIKTI
1. Önce bir plan: her aşama için oluşturulacak/değişecek dosyalar, eklenecek URL sayısı (eşiği geçen/geçmeyen), tahmini etki ve risk. Plana göre ilerle; aşama 1 ve 2.1'i ilk PR'larda bitir.
2. Her PR sonunda: yeni/değişen sayfaların örnek adresleri, başlık ve açıklamaları, Rich Results ve Lighthouse sonuçları.
3. İş bitince docs/seo/olcum.md: Search Console'da 4 hafta sonra bakılacak metrikler (tür bazında dizine eklenen sayfa, gösterim, tıklama, ortalama sıra, hedef sorgu kümelerindeki ilk 10 sayısı) ve bir sonraki iterasyon listesi.
```

---

## 4. Kaynaklar

- Google otomatik tamamlama: `suggestqueries.google.com` (Türkçe, Türkiye), 31 Aralık 2026. Ham liste: docs/seo/otomatik-tamamlama-sorgulari.txt (496 sorgu).
- Rakip ve sonuç örnekleri: [Armut – Ankara masa tenisi kursu](https://armut.com/ankara-masa-tenisi-kursu), [MultiSport – Emek Masa Tenisi Kulübü](https://benefitsystems.com.tr/en/facilities/emek-masa-tenisi-kuluebue/), [MultiSport – Hazer Spor](https://benefitsystems.com.tr/en/facilities/hazer-spor-and-ankara-masa-tenisi-and-masatenisi/), [Fenerbahçe Veteran Table Tennis Club](https://www.allabouttabletennis.com/fenerbahce-veteran-table-tennis-club.html), [TMTF 2025–2026 sezon kitapçığı](https://www.tmtf.gov.tr/uploads/haberler/img/2025-2026-sezon-kitapcigi-04.02.2026.pdf).
- Yerel arama ve AI Overviews: [Entrepreneur – AI hasn't cracked local search](https://entrepreneur.com/business-news/tech/ai-hasnt-cracked-local-search-yet-heres-why-thats-an-opportunity-for-local-businesses), [Semrush – AI Overviews and the map pack](https://www.semrush.com/blog/ai-overviews-are-taking-over-the-map-pack/), [TechWyse – Local SEO playbook](https://www.techwyse.com/blog/search-engine-optimization/the-local-seo-playbook-post-googles-ai-overviews-rollout), [Search Engine Journal – AI Overviews and local searches](https://www.searchenginejournal.com/ai-overviews-now-answer-most-local-searches-how-to-get-your-business-cited/).
