import type { Il, Kayit } from "@/lib/data";
import { saatSpec } from "@/lib/saat";
import { OG_IMAGE, SITE_NAME, SITE_URL, abs, SITE_SLOGAN, ESKI_AD } from "@/lib/site";
import { ETIKET_AD, TIP_BY_KEY, type Tip } from "@/lib/tipler";

// ---------- adresler ----------
export const tipOf = (k: Pick<Kayit, "tip">) => TIP_BY_KEY.get(k.tip)!;
export const tipHref = (t: Tip) => `/${t.slug}`;
export const tipIlHref = (t: Tip, ilSlug: string) => `/${t.slug}/${ilSlug}`;
/** Tür sayfalarında sunucuda sayfa başına kayıt; 1. sayfa /<tür>, sonrakiler /<tür>/sayfa/<n> */
export const SAYFA_BOYU = 48;
export const tipSayfaHref = (t: Tip, n: number) => (n <= 1 ? `/${t.slug}` : `/${t.slug}/sayfa/${n}`);
export const ilHref = (ilSlug: string) => `/il/${ilSlug}`;
export const ilceHref = (ilSlug: string, ilceSlug: string) => `/il/${ilSlug}/${ilceSlug}`;
export const kayitHref = (k: Pick<Kayit, "tip" | "ilSlug" | "slug">) => `/${tipOf(k).slug}/${k.ilSlug}/${k.slug}`;

// ---------- Türkçe ----------
/** "Ankara" -> "Ankara'da", "İzmir" -> "İzmir'de", "Sinop" -> "Sinop'ta" */
export function de(ad: string): string {
  const s = ad.toLocaleLowerCase("tr");
  const vowels = [...s].filter((c) => "aıoueiöü".includes(c));
  const last = vowels[vowels.length - 1] ?? "e";
  const back = "aıou".includes(last);
  const hard = "fstkçşhp".includes(s[s.length - 1] ?? "");
  return `${ad}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}
export const buyuk = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
/** Cümle içinde: "Masa tenisi kulüpleri" -> "masa tenisi kulüpleri"; "TMTF il temsilcilikleri" olduğu gibi kalır. */
export const kucukBas = (s: string) => (/^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLocaleLowerCase("tr") + s.slice(1) : s);

export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** "Çankaya, Ankara" ya da yalnızca "Ankara" */
export const yerText = (k: Pick<Kayit, "ilce" | "il">) => [k.ilce, k.il].filter(Boolean).join(", ");

export const hizmetListesi = (k: Pick<Kayit, "hizmetler">) =>
  k.hizmetler.split(/[;]/).map((x) => x.trim()).filter(Boolean);

export const etiketAdlari = (k: Pick<Kayit, "etiketler">) => k.etiketler.map((e) => ETIKET_AD.get(e)).filter(Boolean) as string[];

// ---------- başlık ve açıklama boyları ----------
/** Layout şablonu başlığa " · Masa Tenisi Rehberi" ekler (22 karakter). Google ~60 karakterden sonrasını keser. */
export const TITLE_MAX = 60;
const MARKA_EK = ` · ${SITE_NAME}`.length;
/** Marka eki sığıyorsa başlık şablonla, sığmıyorsa markasız ve en çok 60 karakter olarak döner. */
/** Sığan ilk başlık (marka eki dahil ya da hariç); hiçbiri sığmazsa sonuncusu kısaltılır. */
export function ilkSigan(adaylar: string[]): string | { absolute: string } {
  for (const t of adaylar) if (t.length <= TITLE_MAX) return seoTitle(t);
  return seoTitle(adaylar[adaylar.length - 1]!);
}
export function seoTitle(t: string): string | { absolute: string } {
  const x = t.replace(/\s+/g, " ").trim();
  return x.length + MARKA_EK <= TITLE_MAX ? x : { absolute: clip(x, TITLE_MAX) };
}
/** Açıklama 70–158 karakter: kısa kalanlar genel bir cümleyle tamamlanır. */
export function metaDesc(text: string, ek = `Adres, telefon, hizmetler ve harita: ${SITE_NAME}.`): string {
  let t = clip(text);
  if (t.length < 70) t = clip(`${t} ${ek}`);
  return t;
}

export function kayitDescription(k: Kayit): string {
  const t = tipOf(k);
  const lead = `${k.ad}: ${yerText(k)} konumunda ${t.ad.toLocaleLowerCase("tr")}.`;
  const parts = [
    k.adres ? `Adres: ${k.adres}.` : "",
    k.hizmetler ? `Hizmetler: ${hizmetListesi(k).slice(0, 4).join(", ")}.` : "",
    k.telefon ? `Telefon: ${k.telefon}.` : "",
    k.saatler ? `Saatler: ${k.saatler}.` : "",
  ].filter(Boolean);
  return metaDesc(`${lead} ${parts.join(" ")}`);
}

// ---------- bağlantılar ----------
export const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

export function mapsLink(k: Kayit): string {
  if (k.mapsUrl) return k.mapsUrl;
  if (k.hassasiyet === "adres" && k.lat != null && k.lng != null) return `https://www.google.com/maps/search/?api=1&query=${k.lat},${k.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([k.ad, k.adres, k.ilce, k.il].filter(Boolean).join(", "))}`;
}

export const telHref = (t: string) => {
  const first = t.split(/[;,/]| ve /)[0] ?? "";
  const digits = first.replace(/[^\d+]/g, "");
  return digits.length >= 7 ? `tel:${digits}` : "";
};

/** Kuş uçuşu km */
export function mesafe(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const p = Math.PI / 180;
  const x = (b.lng - a.lng) * p * Math.cos(((a.lat + b.lat) / 2) * p);
  const y = (b.lat - a.lat) * p;
  return 6371 * Math.hypot(x, y);
}

// ---------- yapılandırılmış veri ----------
/** Ücret notlarındaki TL tutarlarından "300–1.750 TL" gibi bir aralık; tutar yoksa boş. */
export function fiyatAraligi(ucret: string): string {
  const n = [...ucret.matchAll(/(\d{1,3}(?:\.\d{3})+|\d+)\s*(?:TL|₺)/gi)].map((m) => Number(m[1]!.replace(/\./g, ""))).filter((x) => x > 0);
  if (!n.length) return "";
  const f = (x: number) => x.toLocaleString("tr-TR");
  const lo = Math.min(...n), hi = Math.max(...n);
  return lo === hi ? `${f(lo)} TL` : `${f(lo)}–${f(hi)} TL`;
}

export function kayitJsonLd(k: Kayit, pageUrl: string) {
  const t = tipOf(k);
  const address = {
    "@type": "PostalAddress",
    ...(k.adres ? { streetAddress: k.adres } : {}),
    ...(k.ilce ? { addressLocality: k.ilce } : {}),
    addressRegion: k.il,
    addressCountry: "TR",
  };
  // Google puanı bilerek yok: başka bir sitenin değerlendirmesini kendi puanımız gibi işaretlemek kurallara aykırı.
  const sameAs = [k.web, k.instagram, k.mapsUrl].filter(Boolean);
  const fiyat = fiyatAraligi(k.ucret);
  const common = {
    "@context": "https://schema.org",
    name: k.ad,
    description: kayitDescription(k),
    url: pageUrl,
    ...(k.telefon ? { telephone: k.telefon.split(/[;,]/)[0]!.trim() } : {}),
    ...(k.email ? { email: k.email.split(/[;,\s]/)[0] } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(k.sp?.gorsel ? { image: [k.sp.gorsel, ...k.sp.galeri].slice(0, 4) } : {}),
  };
  if (t.schema === "Person") {
    return {
      ...common,
      "@type": "Person",
      jobTitle: "Masa tenisi antrenörü",
      knowsAbout: "Masa tenisi",
      workLocation: { "@type": "Place", address },
      makesOffer: {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Masa tenisi özel dersi",
          serviceType: "Masa tenisi antrenmanı",
          areaServed: { "@type": "AdministrativeArea", name: k.ilce ? `${k.ilce}, ${k.il}` : k.il },
        },
        ...(fiyat ? { description: `Ücret: ${clip(k.ucret, 140)}` } : {}),
      },
    };
  }
  return {
    ...common,
    "@type": t.schema,
    address,
    ...(fiyat ? { priceRange: fiyat } : {}),
    ...(saatSpec(k.saatler) ? { openingHoursSpecification: saatSpec(k.saatler) } : {}),
    ...(t.schema === "SportsClub" || t.schema === "SportsActivityLocation" || t.schema === "SportsOrganization" ? { sport: "Masa tenisi" } : {}),
    // Yalnızca adresten bulunan konumlar işaretlenir; il/ilçe merkezleri gerçek konum değildir.
    ...(k.hassasiyet === "adres" && k.lat != null && k.lng != null ? { geo: { "@type": "GeoCoordinates", latitude: k.lat, longitude: k.lng } } : {}),
    image: [abs(`/og/${k.slug}`)],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function siteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      alternateName: ["masatenisirehberi.xyz", SITE_SLOGAN, ESKI_AD],
      url: SITE_URL,
      inLanguage: "tr",
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
    { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  ];
}

export function listJsonLd(name: string, list: Kayit[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.slice(0, 100).map((k, i) => ({ "@type": "ListItem", position: i + 1, url: abs(kayitHref(k)), name: k.ad })),
  };
}

export function faqJsonLd(items: { s: string; c: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.s, acceptedAnswer: { "@type": "Answer", text: x.c } })),
  };
}

export const ilOzet = (il: Pick<Il, "ad">, n: number) => `${de(il.ad)} masa tenisi oynanan ${n} yer ve kişi`;
