export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.masatenisirehberi.xyz").replace(/\/$/, "");
export const SITE_NAME = "Masa Tenisi Rehberi";
/** Kısa açıklama satırı: logonun altında, ana sayfa başlığında ve paylaşım görselinde. Site adı değil. */
export const SITE_SLOGAN = "Türkiye'nin masa tenisi rehberi";
/** Eski ad: Google'ın site adını tanıması için bir süre yapılandırılmış veride ek ad olarak kalır. */
export const ESKI_AD = "Masa Tenisi Türkiye";
export const SITE_TAGLINE = "Türkiye'de masa tenisi oynanan her yer: kulüpler, salonlar, tesisler ve koçlar, il il, ilçe ilçe.";
export const OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "Masa Tenisi Rehberi: Türkiye'de kulüpler, salonlar, tesisler ve koçlar" };

export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Satır içi <script> için JSON: "</script>" ya da "<!--" onu erken bitiremez. */
export const safeJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

/** Her sayfanın openGraph'ına eklenir: sayfa kendi openGraph'ını verdiğinde layout'taki alanlar devralınmaz. */
export const OG = { type: "website" as const, siteName: SITE_NAME, locale: "tr_TR" };
