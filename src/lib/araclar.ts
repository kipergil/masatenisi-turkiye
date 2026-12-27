/** /araclar: aynı yapımcının diğer masa tenisi siteleri ve araçları. */
export interface Arac {
  slug: string;
  ad: string;
  url: string;
  grup: "Maç günü" | "Keşfet" | "Öğren" | "Ekipman";
  kisa: string;
  aciklama: string;
  ozellikler: string[];
  dil: string;
}

export const ARAC_PATH = "/araclar";

export const ARACLAR: Arac[] = [
  {
    slug: "snapscorecard", ad: "SnapScoreCard", url: "https://www.snapscorecard.xyz/", grup: "Maç günü", dil: "İngilizce",
    kisa: "Skor kartının fotoğrafını çekin, sonucu paylaşın.",
    aciklama: "Lig ya da maç skor kartını fotoğraflayın veya yükleyin; yapay zekâ el yazısı dahil okur. Dijital kopyayı kontrol edip düzeltin, PDF, Word ya da CSV olarak indirin, Instagram için sonuç görseli hazırlayın.",
    ozellikler: ["El yazısını okur", "PDF · Word · CSV", "Instagram görseli", "Paylaşım bağlantısı"],
  },
  {
    slug: "scoreboard", ad: "TT Scoreboard", url: "https://table-tennis-scoreboard-zeta.vercel.app/", grup: "Maç günü", dil: "İngilizce",
    kisa: "Telefonda hakem skor tabelası.",
    aciklama: "Skor, servis sırası, süreler, kartlar ve maç geçmişi; çevrimdışı da çalışır. Basit görünümde yalnızca skor ve servis, gelişmiş görünümde kartlar ve süreler.",
    ozellikler: ["Servis sırası", "Süre ve kartlar", "Maç geçmişi", "Çevrimdışı"],
  },
  {
    slug: "turnuva", ad: "Tournament desk", url: "https://tt-batts-tournament.vercel.app/", grup: "Maç günü", dil: "İngilizce",
    kisa: "Masa tenisi turnuvası yönetimi.",
    aciklama: "Kayıtlar, kuralar, skorlar, eleme tabloları ve çıktılar: turnuva gününü ilk kayıttan ödüllere kadar adım adım yürütür. Uydurma oyuncularla deneme turnuvası da açılabilir.",
    ozellikler: ["Kayıt ve kura", "Grup ve eleme", "Skor girişi", "Çıktılar"],
  },
  {
    slug: "rally-track", ad: "RallyTrack", url: "https://table-tennis-rally-track.vercel.app/", grup: "Maç günü", dil: "İngilizce",
    kisa: "Tek telefon kamerasıyla ralli analizi.",
    aciklama: "Video yükleyin ya da masanın başında canlı kaydedin: vuruşlar, top hızı, topun düştüğü yerler, skor ve teknik ipuçları telefonda hesaplanır, hiçbir şey sunucuya yüklenmez.",
    ozellikler: ["Video ya da canlı kamera", "Top hızı", "Düşme noktaları", "Cihazda çalışır"],
  },
  {
    slug: "table-tennis-camps", ad: "Table Tennis Camps", url: "https://www.tabletenniscamps.com/", grup: "Keşfet", dil: "İngilizce",
    kisa: "Dünyadaki masa tenisi kamplarının haftalık listesi.",
    aciklama: "Tatil kampları, yetişkin ve kulüp kampları, yüksek performans ve yatılı kamplar ile teknik klinikler. Liste, takvim ya da harita olarak bakın; her ilan düzenleyicinin kayıt sayfasına bağlanır.",
    ozellikler: ["Liste · Takvim · Harita", "Her hafta güncellenir", "Ülkeye göre süzme"],
  },
  {
    slug: "awesome-table-tennis", ad: "Awesome Table Tennis", url: "https://awesome-table-tennis.vercel.app/", grup: "Keşfet", dil: "İngilizce",
    kisa: "En iyi masa tenisi içeriklerinin seçkisi.",
    aciklama: "İçerik üreticileri, topluluklar, ekipman kaynakları, öğretici videolar ve oynanacak yerler: masa tenisiyle ilgili en faydalı kaynaklar tek dizinde.",
    ozellikler: ["Kanallar ve topluluklar", "Ekipman kaynakları", "Öğretici içerik"],
  },
  {
    slug: "umpire-study", ad: "TT Umpire Study", url: "https://table-tennis-umpire-study.vercel.app/", grup: "Öğren", dil: "İngilizce",
    kisa: "Hakemler ve oyuncular için masa tenisi kuralları.",
    aciklama: "ITTF masa tenisi kuralları ve maç görevlileri el kitabı üzerine aralıklı tekrar kartları, deneme sınavları ve çiftlerde servis sırası alıştırması.",
    ozellikler: ["Aralıklı tekrar kartları", "Deneme sınavları", "Çiftlerde servis sırası"],
  },
  {
    slug: "tt-bench", ad: "TT Bench", url: "https://table-tennis-bench.vercel.app/", grup: "Ekipman", dil: "İngilizce",
    kisa: "Masa tenisi ekipmanı karşılaştırma.",
    aciklama: "Lastik, tahta, raket, masa, top ve robotları arayın, süzün ve karşılaştırın; fotoğraflar, inceleme videoları ve satın alınabilecek yerlerle.",
    ozellikler: ["Lastik ve tahta", "Hazır raket ve masa", "Karşılaştırma", "İnceleme videoları"],
  },
];

export const ARAC_HUB = { ad: "Table Tennis Tools", url: "https://table-tennis-tools.vercel.app/" };
