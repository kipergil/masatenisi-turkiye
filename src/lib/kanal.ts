/** Türkçe masa tenisi yayını yapan hesaplar ve siteler (/kanallar). */
export interface Platform {
  key: "instagram" | "youtube" | "web";
  /** URL: /kanallar/<slug> */
  slug: string;
  ad: string;
  cogul: string;
  /** Takipçi sayısının adı */
  sayac: string;
  giris: string;
}

export const PLATFORMLAR: Platform[] = [
  {
    key: "youtube", slug: "youtube", ad: "YouTube", cogul: "Türkçe masa tenisi YouTube kanalları", sayac: "abone",
    giris: "Teknik anlatımlar, antrenman videoları, malzeme incelemeleri ve maç yayınları: masa tenisi üzerine Türkçe içerik üreten YouTube kanalları.",
  },
  {
    key: "instagram", slug: "instagram", ad: "Instagram", cogul: "Türkçe masa tenisi Instagram hesapları", sayac: "takipçi",
    giris: "Antrenörler, sporcular, kulüpler, akademiler ve topluluk sayfaları: masa tenisi üzerine Türkçe paylaşım yapan Instagram hesapları.",
  },
  {
    key: "web", slug: "siteler", ad: "Web sitesi", cogul: "Türkçe masa tenisi siteleri", sayac: "",
    giris: "Federasyon ve lig sayfaları, haber ve blog siteleri, topluluklar ve masa tenisi malzemesi satan mağazalar: masa tenisi üzerine Türkçe yayın yapan siteler.",
  },
];
export const PLATFORM_BY_KEY = new Map(PLATFORMLAR.map((p) => [p.key as string, p]));
export const PLATFORM_BY_SLUG = new Map(PLATFORMLAR.map((p) => [p.slug, p]));

/** Sıra, sayfadaki bölümlerin sırasıdır. */
export const KANAL_KATEGORILERI: { key: string; ad: string; cogul: string }[] = [
  { key: "kisi_antrenor", ad: "Antrenör", cogul: "Antrenörler" },
  { key: "icerik_uretici", ad: "İçerik üretici", cogul: "İçerik üreticiler" },
  { key: "kisi_sporcu", ad: "Sporcu", cogul: "Sporcular" },
  { key: "kulup", ad: "Kulüp", cogul: "Kulüpler" },
  { key: "akademi_salon", ad: "Akademi / salon", cogul: "Akademiler ve salonlar" },
  { key: "federasyon_kurum", ad: "Federasyon / kurum", cogul: "Federasyon ve kurumlar" },
  { key: "yayin_haber", ad: "Yayın / haber", cogul: "Yayın ve haber" },
  { key: "egitim", ad: "Eğitim", cogul: "Eğitim" },
  { key: "topluluk_forum", ad: "Topluluk / forum", cogul: "Topluluklar ve forumlar" },
  { key: "lig_turnuva", ad: "Lig / turnuva", cogul: "Ligler ve turnuvalar" },
  { key: "magaza_marka", ad: "Mağaza / marka", cogul: "Mağazalar ve markalar" },
];
export const KANAL_KATEGORI = new Map(KANAL_KATEGORILERI.map((k) => [k.key, k]));
