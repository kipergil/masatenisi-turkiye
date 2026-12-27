/**
 * Reklam ayarları. Hepsi Vercel ortam değişkeninden gelir; NEXT_PUBLIC_ADSENSE_CLIENT boşken sitede
 * hiçbir reklam kodu, çerez bandı ya da ads.txt yoktur.
 */
const id = (v: string | undefined) => (v ?? "").trim();

/** AdSense yayıncı kimliği, ör. ca-pub-1234567890123456 */
export const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/.test(id(process.env.NEXT_PUBLIC_ADSENSE_CLIENT)) ? id(process.env.NEXT_PUBLIC_ADSENSE_CLIENT) : "";
export const REKLAM_ACIK = Boolean(ADSENSE_CLIENT);

const genel = id(process.env.NEXT_PUBLIC_ADSENSE_SLOT);
/** Yerleşime göre reklam birimi kimliği; ayrı birim yoksa genel birim kullanılır. */
export const ADSENSE_SLOT = {
  liste: id(process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE) || genel,
  detay: id(process.env.NEXT_PUBLIC_ADSENSE_SLOT_DETAY) || genel,
  yazi: id(process.env.NEXT_PUBLIC_ADSENSE_SLOT_YAZI) || genel,
};
export type ReklamYeri = keyof typeof ADSENSE_SLOT;

/** Sponsorluk ve reklam talepleri için iletişim adresi; boşken /reklam sayfası dizine girmez ve menüde görünmez. */
export const ILETISIM_EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id(process.env.NEXT_PUBLIC_CONTACT_EMAIL)) ? id(process.env.NEXT_PUBLIC_CONTACT_EMAIL) : "";

export const GITHUB_ISSUES = "https://github.com/kipergil/masatenisi-turkiye/issues";
