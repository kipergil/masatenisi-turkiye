/** Sponsorluk paketleri ve sponsorlu içeriğin yerleşim kuralları. */

export type SponsorPaket = "temel" | "plus" | "premium";
export const PAKET_SIRA: Record<SponsorPaket, number> = { temel: 1, plus: 2, premium: 3 };

export interface SponsorBilgi {
  paket: SponsorPaket;
  /** Detay başlığının altındaki ve kartlardaki tek satır */
  metin: string;
  /** Kampanya şeridi: "İlk ders ücretsiz" gibi */
  kampanya: string;
  /** Kapak / logo görseli (https) */
  gorsel: string;
  galeri: string[];
  /** Detaydaki "İşletmeden" bölümü; boş satırla ayrılmış paragraflar */
  aciklama: string;
  /** YouTube video kimliği */
  video: string;
  cta: { metin: string; url: string } | null;
}

/** Paket bir yerleşimi içeriyor mu? */
export const paketVar = (s: { paket: SponsorPaket } | null | undefined, en: SponsorPaket) => !!s && PAKET_SIRA[s.paket] >= PAKET_SIRA[en];

/** YouTube bağlantısından video kimliği (watch, youtu.be, shorts, embed). */
export function youtubeId(u: string): string {
  const m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1]! : "";
}

/** Sponsorun kendi analitiğinde bu siteden gelen ziyaretleri görebilmesi için UTM ekler. */
export function sponsorUrl(url: string, yer: string): string {
  if (!url || url.startsWith("tel:") || url.startsWith("mailto:")) return url;
  try {
    const x = new URL(url);
    if (/(^|\.)(wa\.me|whatsapp\.com|instagram\.com|google\.[a-z.]+|maps\.app\.goo\.gl)$/.test(x.hostname)) return url;
    x.searchParams.set("utm_source", "masatenisirehberi");
    x.searchParams.set("utm_medium", "sponsor");
    x.searchParams.set("utm_campaign", yer);
    return x.href;
  } catch {
    return url;
  }
}

/** Gün bazında dönen sıra: aynı yerleşimde birden çok sponsor varsa her gün başka biri önde olur. */
export function gunlukSira<T extends { slug: string }>(list: T[], tuz = ""): T[] {
  const gun = new Date().toISOString().slice(0, 10) + tuz;
  const h = (s: string) => { let x = 2166136261; for (const c of s + gun) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  return [...list].sort((a, b) => h(a.slug) - h(b.slug));
}

export const PAKETLER: { key: SponsorPaket; ad: string; ozet: string }[] = [
  { key: "temel", ad: "Temel", ozet: "Listelerde en üstte, Sponsorlu etiketi" },
  { key: "plus", ad: "Plus", ozet: "Zengin kart, altın pin, genişletilmiş profil" },
  { key: "premium", ad: "Premium", ozet: "Plus + vitrinler, rakip sayfalarında ve rehberlerde görünürlük" },
];
