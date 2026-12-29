import "server-only";
import { cache } from "react";
import { readItems, readSingleton } from "@directus/sdk";
import { REVALIDATE, directus } from "@/lib/directus";
import { TIPLER, TIP_BY_KEY, tipIndex } from "@/lib/tipler";
import { PAKET_SIRA, type SponsorBilgi, type SponsorPaket, gunlukSira, sponsorUrl, youtubeId } from "@/lib/sponsor";

export type Hassasiyet = "adres" | "mahalle" | "ilce" | "il" | null;

/** Sitenin ve tarayıcı betiklerinin kullandığı biçimiyle bir kayıt. */
export interface Kayit {
  slug: string;
  tip: string;
  ad: string;
  bolge: string;
  il: string;
  ilSlug: string;
  ilce: string;
  ilceSlug: string;
  adres: string;
  telefon: string;
  email: string;
  web: string;
  instagram: string;
  hizmetler: string;
  etiketler: string[];
  kocAdlari: string;
  ucret: string;
  yasSeviye: string;
  saatler: string;
  puan: number | null;
  yorum: number | null;
  mapsUrl: string;
  lat: number | null;
  lng: number | null;
  hassasiyet: Hassasiyet;
  notlar: string;
  kaynakUrl: string;
  kaynakTuru: string;
  /** "Önerilen" sıralaması: bilgi doluluğu ve puan */
  skor: number;
  /** Süresi geçmemiş ücretli öne çıkarma */
  sponsor: boolean;
  sponsorMetni: string;
  /** Etkin sponsorluğun paketi ve içeriği; sponsor değilse null */
  sp: SponsorBilgi | null;
  /** Onaylı bir sahibi var; bilgileri sahibi güncelliyor */
  sahipDogrulandi: boolean;
  updated: string | null;
}

export interface Il {
  slug: string;
  ad: string;
  bolge: string;
  lat: number | null;
  lng: number | null;
  aciklama: string | null;
}

export interface Page {
  slug: string;
  tur: "rehber" | "sayfa";
  title: string;
  description: string | null;
  body: string;
  date_updated: string | null;
}

export interface Settings {
  veri_guncelleme: string | null;
  kayit_sayisi: number | null;
}

/** href/src'ye yalnızca web bağlantıları ulaşır, Directus'a ne yazılmış olursa olsun. */
export function safeUrl(u: unknown): string {
  try {
    const x = new URL(String(u ?? ""));
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch {
    return "";
  }
}

function skor(r: Omit<Kayit, "skor" | "sponsor" | "sponsorMetni" | "sp" | "sahipDogrulandi">): number {
  let s = 0;
  if (r.telefon) s += 3;
  if (r.adres) s += 3;
  if (r.hassasiyet === "adres") s += 1;
  if (r.web) s += 1;
  if (r.instagram) s += 1;
  if (r.saatler) s += 1;
  if (r.ucret) s += 1;
  if (r.kocAdlari) s += 1;
  if (r.ilce) s += 1;
  if (r.puan != null) s += r.puan * Math.min(Math.log10((r.yorum ?? 0) + 1), 2.5) * 0.6;
  return Math.round(s * 100) / 100;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toKayit(r: any): Kayit {
  const s = (v: unknown) => (v == null ? "" : String(v).trim());
  const base = {
    slug: r.slug,
    tip: TIP_BY_KEY.has(r.tip) ? r.tip : "kulup",
    ad: s(r.ad),
    bolge: s(r.bolge),
    il: s(r.il),
    ilSlug: s(r.il_slug),
    ilce: s(r.ilce),
    ilceSlug: s(r.ilce_slug),
    adres: s(r.adres),
    telefon: s(r.telefon),
    email: s(r.email),
    web: safeUrl(r.web),
    instagram: safeUrl(r.instagram),
    hizmetler: s(r.hizmetler),
    etiketler: Array.isArray(r.etiketler) ? r.etiketler.map(String) : [],
    kocAdlari: s(r.koc_adlari),
    ucret: s(r.ucret_bilgisi),
    yasSeviye: s(r.yas_seviye),
    saatler: s(r.calisma_saatleri),
    puan: typeof r.google_puan === "number" ? r.google_puan : null,
    yorum: typeof r.google_yorum_sayisi === "number" ? r.google_yorum_sayisi : null,
    mapsUrl: safeUrl(r.google_maps_url),
    lat: typeof r.lat === "number" ? r.lat : null,
    lng: typeof r.lng === "number" ? r.lng : null,
    hassasiyet: (["adres", "mahalle", "ilce", "il"].includes(r.konum_hassasiyeti) ? r.konum_hassasiyeti : null) as Hassasiyet,
    notlar: s(r.notlar),
    kaynakUrl: safeUrl(r.kaynak_url),
    kaynakTuru: s(r.kaynak_turu),
    updated: r.date_updated ?? null,
  };
  const aktif = r.sponsorlu === true && (!r.sponsor_bitis || String(r.sponsor_bitis).slice(0, 10) >= new Date().toISOString().slice(0, 10));
  const paket: SponsorPaket = r.sponsor_paket in PAKET_SIRA ? r.sponsor_paket : "temel";
  const ctaUrl = s(r.sponsor_cta_url).startsWith("tel:") ? s(r.sponsor_cta_url) : safeUrl(r.sponsor_cta_url);
  const sp: SponsorBilgi | null = aktif
    ? {
        paket,
        metin: s(r.sponsor_metni).slice(0, 160),
        kampanya: s(r.sponsor_kampanya).slice(0, 60),
        gorsel: safeUrl(r.sponsor_gorsel),
        galeri: (Array.isArray(r.sponsor_galeri) ? r.sponsor_galeri : []).map(safeUrl).filter(Boolean).slice(0, 8),
        aciklama: s(r.sponsor_aciklama).slice(0, 2000),
        video: youtubeId(s(r.sponsor_video)),
        cta: ctaUrl ? { metin: s(r.sponsor_cta_metni).slice(0, 30) || "İletişime geç", url: ctaUrl } : null,
      }
    : null;
  return { ...base, skor: skor(base), sponsor: aktif, sponsorMetni: sp?.metin ?? "", sp, sahipDogrulandi: r.sahip_dogrulandi === true };
}

const tr = new Intl.Collator("tr");
export const adSirasi = (a: { ad: string }, b: { ad: string }) => tr.compare(a.ad, b.ad);
/** Varsayılan sıra: bilgisi en dolu ve en iyi puanlı kayıtlar önce. */
const spSira = (k: Kayit) => (k.sp ? PAKET_SIRA[k.sp.paket] : 0);
export const onerilenSira = (a: Kayit, b: Kayit) => spSira(b) - spSira(a) || b.skor - a.skor || tr.compare(a.ad, b.ad);

/**
 * Süreç başına tek okuma. Site binden fazla sayfa üretir ve hepsi aynı dört listeyi kullanır; her sayfa
 * için Directus'a gitmek paylaşımlı sunucuyu yorar. Sonuç REVALIDATE saniye bellekte tutulur, hata
 * saklanmaz ve geçici 5xx yanıtlarında birkaç kez yeniden denenir.
 */
const memo = new Map<string, { at: number; value: Promise<unknown> }>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < REVALIDATE * 1000) return hit.value as Promise<T>;
  const value = (async () => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await load();
      } catch (e) {
        if (attempt >= 4) throw e;
        await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
      }
    }
  })();
  memo.set(key, { at: Date.now(), value });
  value.catch(() => memo.delete(key));
  return value;
}

/** Bir kayıt değiştiğinde (sahip düzenlemesi onaylanınca) bu süreçteki bellek kopyasını bırakır. */
export function kayitBelleginiBosalt() {
  memo.delete("kayitlar");
}

/** Yayındaki bütün kayıtlar (önerilen sırada). Sayfalar bunu süzer; Directus'a tek okuma gider. */
export const getKayitlar = cache((): Promise<Kayit[]> =>
  once("kayitlar", async () => {
    const rows = await directus.request(readItems("ttt_kayitlar", { filter: { status: { _eq: "published" } }, limit: -1 }));
    return rows.map(toKayit).sort(onerilenSira);
  }),
);

export const getKayit = cache(async (slug: string): Promise<Kayit | null> => {
  return (await getKayitlar()).find((k) => k.slug === slug) ?? null;
});

export const getIller = cache((): Promise<Il[]> =>
  once("iller", async () => {
    const rows = await directus.request(readItems("ttt_iller", { limit: -1 }));
    return (rows as Il[]).sort(adSirasi);
  }),
);

export const getPages = cache((): Promise<Page[]> =>
  once("pages", async () => {
    const rows = await directus.request(readItems("ttt_pages", { filter: { status: { _eq: "published" } }, sort: ["sira", "title"], limit: -1 }));
    return rows as Page[];
  }),
);

export const getPage = cache(async (slug: string): Promise<Page | null> => {
  return (await getPages()).find((p) => p.slug === slug) ?? null;
});

export interface Kanal {
  slug: string;
  platform: string;
  ad: string;
  url: string;
  kullaniciAdi: string;
  kategori: string;
  il: string;
  ilSlug: string;
  aciklama: string;
  takipci: number | null;
  takipciTarihi: string;
}

/** Türkçe masa tenisi yayını yapan hesaplar ve siteler: takipçisi çok olan önce, sonra ada göre. */
export const getKanallar = cache((): Promise<Kanal[]> =>
  once("kanallar", async () => {
    const rows = await directus.request(readItems("ttt_kanallar", { filter: { status: { _eq: "published" } }, limit: -1 }));
    const s = (v: unknown) => (v == null ? "" : String(v).trim());
    return (rows as Record<string, unknown>[])
      .map((r) => ({
        slug: s(r.slug), platform: s(r.platform), ad: s(r.ad), url: safeUrl(r.url), kullaniciAdi: s(r.kullanici_adi), kategori: s(r.kategori),
        il: s(r.il), ilSlug: s(r.il_slug), aciklama: s(r.aciklama), takipci: typeof r.takipci === "number" ? r.takipci : null, takipciTarihi: s(r.takipci_tarihi),
      }))
      .filter((k) => k.url && k.ad)
      .sort((a, b) => (b.takipci ?? -1) - (a.takipci ?? -1) || tr.compare(a.ad, b.ad));
  }),
);

export const getSettings = cache((): Promise<Settings> =>
  once("settings", async () => (await directus.request(readSingleton("ttt_settings"))) as Settings),
);

/** Bir listedeki kayıtların türlere göre sayımı, TIPLER sırasında ve yalnızca dolu olanlar. */
export function tipSayim(list: Kayit[]) {
  return TIPLER.map((t) => ({ tip: t, n: list.filter((k) => k.tip === t.key).length })).filter((x) => x.n > 0);
}

export function ilceSayim(list: Kayit[]) {
  const m = new Map<string, { ad: string; slug: string; n: number }>();
  for (const k of list) {
    if (!k.ilce) continue;
    const e = m.get(k.ilceSlug) ?? { ad: k.ilce, slug: k.ilceSlug, n: 0 };
    e.n++;
    m.set(k.ilceSlug, e);
  }
  return [...m.values()].sort((a, b) => b.n - a.n || tr.compare(a.ad, b.ad));
}

/** Tarayıcının kayıt başına ihtiyaç duyduğu alanlar (uzun notlar ve kaynak bilgisi hariç). */
export function publicKayit(k: Kayit) {
  return {
    slug: k.slug, tip: k.tip, c: tipIndex(k.tip), ad: k.ad, bolge: k.bolge, il: k.il, ilSlug: k.ilSlug, ilce: k.ilce, ilceSlug: k.ilceSlug,
    adres: k.adres, telefon: k.telefon, web: k.web, instagram: k.instagram, hizmetler: k.hizmetler, etiketler: k.etiketler,
    kocAdlari: k.kocAdlari, ucret: k.ucret, yasSeviye: k.yasSeviye, saatler: k.saatler, puan: k.puan, yorum: k.yorum,
    lat: k.lat, lng: k.lng, hassasiyet: k.hassasiyet, skor: k.skor,
    // Sponsor: sp = paket düzeyi (1 temel, 2 plus, 3 premium); Plus ve üstünde kart için görsel, kampanya ve düğme.
    ...(k.sp ? { sp: PAKET_SIRA[k.sp.paket] } : {}),
    ...(k.sp && k.sp.paket !== "temel"
      ? { spImg: k.sp.gorsel, spKmp: k.sp.kampanya, spMetin: k.sp.metin, ...(k.sp.cta ? { spCta: { metin: k.sp.cta.metin, url: sponsorUrl(k.sp.cta.url, "liste-kart") } } : {}) }
      : {}),
  };
}

/** Tarayıcı betikleri ve /data/*.json için akış. `tip` verilirse yalnızca o türün kayıtları gelir. */
export async function getFeed(tip?: string) {
  const [all, settings] = await Promise.all([getKayitlar(), getSettings()]);
  const list = tip ? all.filter((k) => k.tip === tip) : all;
  return {
    guncelleme: settings.veri_guncelleme ?? null,
    tip: tip ?? null,
    sayi: list.length,
    tipler: TIPLER.map((t) => ({ key: t.key, slug: t.slug, ad: t.ad, cogul: t.cogul, kucuk: t.kucuk })),
    kayitlar: list.map(publicKayit),
  };
}

/** Vitrin adayları: süresi geçmemiş Premium sponsorlar, her gün dönen sırayla. */
export function vitrinSec(list: Kayit[], tuz: string, n = 3): Kayit[] {
  return gunlukSira(list.filter((k) => k.sp?.paket === "premium"), tuz).slice(0, n);
}
