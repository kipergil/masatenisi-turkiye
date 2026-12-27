/** /araclar: aynı yapımcının diğer masa tenisi araçları (sıra: table-tennis-bench /tools sayfasındaki gibi). */
export interface Arac {
  slug: string;
  ad: string;
  url: string;
  etiket: string;
  aciklama: string;
  /** Kartın altında görünen adres metni; verilmezse URL'nin alan adı. */
  adres?: string;
  dugme?: string;
  oneCikan?: boolean;
}

export const ARAC_PATH = "/araclar";
export const TUM_ARACLAR_URL = "https://kipergil.github.io/tools/";

export const ARACLAR: Arac[] = [
  { slug: "table-tennis-tools", ad: "Table Tennis Tools", url: "https://table-tennis-tools.vercel.app/", etiket: "Buradan başlayın", oneCikan: true,
    aciklama: "Bütün masa tenisi araçlarımın ana sayfası: skor kartından hakemliğe, ekipmana kadar hepsi tek yerde." },
  { slug: "snapscorecard", ad: "SnapScoreCard", url: "https://www.snapscorecard.xyz/", etiket: "Maçlar",
    aciklama: "Kâğıt skor kartının fotoğrafını çekin; temiz bir PDF, paylaşım bağlantısı ve Instagram'a hazır sonuç görseli alın. Padel ve pickleball için de çalışır." },
  { slug: "scoreboard", ad: "TT Scoreboard", url: "https://table-tennis-scoreboard-zeta.vercel.app/", etiket: "Hakemlik",
    aciklama: "Hakemler için çevrimdışı çalışan dijital skor tabelası: skor, servis sırası, süreler, kartlar ve maçın tüm geçmişi." },
  { slug: "umpire-study", ad: "TT Umpire Study", url: "https://table-tennis-umpire-study.vercel.app/", etiket: "Hakemlik",
    aciklama: "ITTF kurallarını bir hakem gibi öğrenin: kaçırdıklarınızı tekrar eden günlük kartlar, deneme sınavları ve çiftlerde servis sırası alıştırması." },
  { slug: "table-tennis-camps", ad: "Table Tennis Camps", url: "https://www.tabletenniscamps.com/", etiket: "Antrenman",
    aciklama: "Dünyadaki masa tenisi kampları, her hafta güncellenir: tatil, yetişkin, yüksek performans ve yatılı kamplar." },
  { slug: "tt-venues", ad: "TT Venues", url: "https://maps.app.goo.gl/BXR7gQ7UMRn5Qdc67", etiket: "Oynanacak yerler", adres: "Google Haritalar listesi", dugme: "Haritayı aç",
    aciklama: "Birleşik Krallık'ta, çoğu Londra ve çevresinde 36 masa tenisi kulübü, merkezi ve pinpon barı; paylaşılan bir Google Haritalar listesinde." },
  { slug: "awesome-table-tennis", ad: "Awesome Table Tennis", url: "https://awesome-table-tennis.vercel.app/", etiket: "Dizin",
    aciklama: "Masa tenisi içerik üreticileri, profesyonel oyuncular, kurslar, ekipman incelemeleri, topluluklar ve oynanacak yerler: elle seçilmiş, güncel bir dizin." },
  { slug: "tt-bench", ad: "TT Bench", url: "https://table-tennis-bench.vercel.app/", etiket: "Ekipman",
    aciklama: "Lastik, tahta, hazır raket, masa, top ve robotları arayın, süzün ve karşılaştırın; fotoğraflar, inceleme videoları ve satın alınacak yerlerle." },
  { slug: "turnuva", ad: "Tournament desk", url: "https://tt-batts-tournament.vercel.app/", etiket: "Turnuvalar",
    aciklama: "Masa tenisi turnuvası yönetimi: kayıtlar, kuralar, skorlar, eleme tabloları ve çıktılar, ilk kayıttan ödüllere adım adım." },
  { slug: "rally-track", ad: "RallyTrack", url: "https://table-tennis-rally-track.vercel.app/", etiket: "Analiz",
    aciklama: "Tek telefon kamerasıyla ralli analizi: vuruşlar, top hızı, düşme noktaları ve skor telefonda hesaplanır, hiçbir şey yüklenmez." },
];
