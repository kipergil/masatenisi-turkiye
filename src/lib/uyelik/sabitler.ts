/** Üyelik ve kayıt sahiplenme: istemci ve sunucunun ortak kullandığı sabitler. */

/** Sahiplenilebilen kayıt türleri: işletmeler ve antrenörler. Kamu tesisleri, okullar ve federasyon temsilcilikleri hariç. */
export const SAHIPLENILEBILIR = ["kulup", "ozel_salon", "koc", "kafe_mekan", "magaza"] as const;
export const sahiplenilebilir = (tip: string) => (SAHIPLENILEBILIR as readonly string[]).includes(tip);

/** Bir üyenin aynı anda bekleyen en fazla talep sayısı: birkaç işletmesi olana yeter, toplu sahiplenmeyi frenler. */
export const MAX_BEKLEYEN_TALEP = 5;

export type TalepDurumu = "bekliyor" | "onaylandi" | "reddedildi" | "kaldirildi" | "birakildi" | "geri_cekildi";
export const TALEP_DURUM_ETIKET: Record<TalepDurumu, string> = {
  bekliyor: "İnceleniyor",
  onaylandi: "Onaylandı",
  reddedildi: "Onaylanmadı",
  kaldirildi: "Yetki kaldırıldı",
  birakildi: "Bırakıldı",
  geri_cekildi: "Geri çekildi",
};

export type DuzenlemeDurumu = "bekliyor" | "onaylandi" | "reddedildi" | "geri_cekildi";
export const DUZENLEME_DURUM_ETIKET: Record<DuzenlemeDurumu, string> = {
  bekliyor: "Onay bekliyor",
  onaylandi: "Yayında",
  reddedildi: "Yayına alınmadı",
  geri_cekildi: "Geri çekildi",
};

export type Iliski = "sahibi" | "yonetici" | "kendim" | "kulup_yonetimi";
export const ILISKI_ETIKET: Record<Iliski, string> = {
  sahibi: "İşletmenin sahibiyim",
  yonetici: "İşletmede yöneticiyim ya da çalışıyorum",
  kendim: "Bu benim (antrenör)",
  kulup_yonetimi: "Kulübün yönetimindeyim",
};
/** Türe göre anlamlı cevaplar. */
export function iliskiSecenekleri(tip: string): Iliski[] {
  if (tip === "koc") return ["kendim", "yonetici"];
  if (tip === "kulup") return ["kulup_yonetimi", "sahibi", "yonetici"];
  return ["sahibi", "yonetici"];
}

export type AlanTuru = "metin" | "uzun" | "telefon" | "eposta" | "url";
export interface Alan {
  /** Directus'taki alan adı */
  alan: string;
  etiket: string;
  tur: AlanTuru;
  max: number;
  ipucu?: string;
  /** Yalnızca bu türlerde gösterilir */
  tipler?: string[];
}
/** Sahibin düzenleyebileceği alanlar. Tür, il/ilçe, konum, Google puanı ve sponsorluk alanları yönetimde kalır. */
export const ALANLAR: Alan[] = [
  { alan: "ad", etiket: "Ad", tur: "metin", max: 120, ipucu: "Tabelada ve resmi kayıtlarda geçen ad." },
  { alan: "adres", etiket: "Adres", tur: "uzun", max: 300, ipucu: "Mahalle, cadde, numara. İl ya da ilçe değiştiyse bize yazın." },
  { alan: "telefon", etiket: "Telefon", tur: "telefon", max: 80, ipucu: "Birden fazlaysa ; ile ayırın." },
  { alan: "email", etiket: "E-posta", tur: "eposta", max: 120 },
  { alan: "web", etiket: "Web sitesi", tur: "url", max: 300, ipucu: "https:// ile başlayan adres." },
  { alan: "instagram", etiket: "Instagram", tur: "url", max: 300, ipucu: "https://www.instagram.com/hesabiniz" },
  { alan: "calisma_saatleri", etiket: "Çalışma saatleri", tur: "uzun", max: 400, ipucu: "Bu biçimde yazın: Pzt-Cum 10:00-22:00; Cmt-Paz 10:00-18:00 (her gün açıksa: Her gün 09:00-23:00)" },
  { alan: "hizmetler", etiket: "Hizmetler", tur: "uzun", max: 600, ipucu: "Masa kiralama, grup dersi, özel ders, turnuva… ; ile ayırın." },
  { alan: "koc_adlari", etiket: "Antrenörler", tur: "uzun", max: 400, ipucu: "Ders veren antrenörlerin adları.", tipler: ["kulup", "ozel_salon", "kafe_mekan"] },
  { alan: "ucret_bilgisi", etiket: "Ücretler", tur: "uzun", max: 600, ipucu: "Örn. Masa saati 300 TL; Özel ders 800 TL. ; ile ayırın." },
  { alan: "yas_seviye", etiket: "Yaş / seviye", tur: "metin", max: 160, ipucu: "Örn. 6 yaş ve üzeri; başlangıç ve ileri seviye" },
  { alan: "notlar", etiket: "Açıklama", tur: "uzun", max: 1500, ipucu: "İşletmenizi birkaç cümleyle tanıtın: masa sayısı, otopark, kampanyalar…" },
];
export const alanlarFor = (tip: string) => ALANLAR.filter((a) => !a.tipler || a.tipler.includes(tip));

export const GIRIS_YOLU = "/giris";
export const girisYolu = (donus: string) => `${GIRIS_YOLU}?redirect_url=${encodeURIComponent(donus)}`;
export const sahiplenYolu = (slug: string) => `/sahiplen/${encodeURIComponent(slug)}`;
