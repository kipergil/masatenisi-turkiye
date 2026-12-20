/** Kayıt türleri. Sıra, renk sınıfını (cat-0 … cat-7) ve filtrelerdeki dizilişi belirler. */
export interface Tip {
  key: string;
  /** URL: /<slug> */
  slug: string;
  /** Kart etiketindeki tekil ad */
  ad: string;
  /** Sayfa başlığındaki çoğul ad, cümle başı için */
  cogul: string;
  /** "… bulunuyor" cümleleri için küçük harfli çoğul */
  kucuk: string;
  /** Tür sayfasının girişi */
  giris: string;
  /** schema.org türü */
  schema: string;
}

export const TIPLER: Tip[] = [
  {
    key: "ozel_salon", slug: "ozel-salonlar", ad: "Özel salon / akademi", cogul: "Masa tenisi salonları ve akademileri", kucuk: "özel salon ve akademi",
    giris: "Saatlik masa kiralayabileceğiniz, kursa yazılabileceğiniz ya da özel ders alabileceğiniz özel masa tenisi salonları ve akademileri. Çoğu, üyelik gerektirmeden gidip oynayabileceğiniz yerlerdir.",
    schema: "SportsActivityLocation",
  },
  {
    key: "kulup", slug: "kulupler", ad: "Kulüp", cogul: "Masa tenisi kulüpleri", kucuk: "kulüp",
    giris: "Lisanslı sporcu yetiştiren, liglere ve il müsabakalarına katılan masa tenisi kulüpleri. Listenin büyük bölümü Türkiye Masa Tenisi Federasyonu'nun kulüp kayıtlarına dayanır; düzenli antrenman ve yarışma için ilk bakılacak yer burasıdır.",
    schema: "SportsClub",
  },
  {
    key: "koc", slug: "koclar", ad: "Bireysel koç", cogul: "Masa tenisi koçları ve özel ders verenler", kucuk: "bireysel koç",
    giris: "Birebir ya da küçük grup dersi veren masa tenisi antrenörleri. Kayıtların çoğu herkese açık ilanlardan derlenmiştir; isimler ilanda göründüğü biçimde yazılır ve iletişim, ilanın yayınlandığı sayfa üzerinden kurulur.",
    schema: "Person",
  },
  {
    key: "kamu_tesisi", slug: "kamu-tesisleri", ad: "Kamu tesisi", cogul: "Belediye ve ücretsiz masa tenisi kursları ve salonları", kucuk: "kamu tesisi",
    giris: "Belediyelerin, gençlik merkezlerinin, halk eğitim merkezlerinin ve Gençlik ve Spor İl Müdürlüklerinin masa tenisi salonları ve kursları. Kurslar genellikle ücretsiz ya da düşük ücretlidir; kayıt dönemleri ve koşulları tesise göre değişir.",
    schema: "SportsActivityLocation",
  },
  {
    key: "federasyon", slug: "il-temsilcilikleri", ad: "Federasyon / il temsilciliği", cogul: "TMTF il temsilcilikleri", kucuk: "il temsilciliği",
    giris: "Türkiye Masa Tenisi Federasyonu'nun (TMTF) il temsilcilikleri. Lisans, kulüp işlemleri, il birincilikleri ve bulunduğunuz ildeki kulüp ya da antrenörlere yönlendirme için resmi başvuru noktasıdır.",
    schema: "SportsOrganization",
  },
  {
    key: "kafe_mekan", slug: "kafe-ve-mekanlar", ad: "Kafe / mekan", cogul: "Masa tenisi oynanan kafeler ve mekanlar", kucuk: "kafe ve mekan",
    giris: "Arkadaşlarla gidip keyif için oynayabileceğiniz, masa tenisi masası bulunan kafeler, oyun salonları ve sosyal mekanlar.",
    schema: "EntertainmentBusiness",
  },
  {
    key: "universite_okul", slug: "universite-ve-okullar", ad: "Üniversite / okul", cogul: "Masa tenisi olan üniversiteler ve okullar", kucuk: "üniversite ve okul",
    giris: "Masa tenisi takımı, topluluğu ya da salonu bulunan üniversiteler ve okullar. Tesislerin çoğu yalnızca öğrencilere ve mensuplara açıktır.",
    schema: "SportsActivityLocation",
  },
  {
    key: "magaza", slug: "magazalar", ad: "Mağaza", cogul: "Masa tenisi malzemesi satan mağazalar", kucuk: "mağaza",
    giris: "Raket, lastik, top ve masa gibi masa tenisi malzemesi satan mağazalar.",
    schema: "SportingGoodsStore",
  },
];

export const TIP_BY_KEY = new Map(TIPLER.map((t) => [t.key, t]));
export const TIP_BY_SLUG = new Map(TIPLER.map((t) => [t.slug, t]));
export const tipIndex = (key: string) => Math.max(0, TIPLER.findIndex((t) => t.key === key));

export const ETIKETLER: { key: string; ad: string }[] = [
  { key: "ozel-ders", ad: "Özel ders" },
  { key: "kurs", ad: "Kurs / grup dersi" },
  { key: "masa-kiralama", ad: "Masa kiralama / serbest oyun" },
  { key: "turnuva", ad: "Turnuva / müsabaka" },
  { key: "lisansli", ad: "Lisanslı sporcu" },
  { key: "cocuk", ad: "Çocuklara uygun" },
];
export const ETIKET_AD = new Map(ETIKETLER.map((e) => [e.key, e.ad]));

export const BOLGELER = ["Marmara", "Ege", "Akdeniz", "İç Anadolu", "Karadeniz", "Doğu Anadolu", "Güneydoğu Anadolu"];
