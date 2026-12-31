import type { Kayit } from "@/lib/data";
import { ucretParcalari } from "@/lib/ucret";

/** Konu sayfaları: ücretsiz seçenekler ve çocuklar için masa tenisi. */
export const UCRETSIZ_PATH = "/ucretsiz-masa-tenisi";
export const COCUK_PATH = "/cocuklar-icin-masa-tenisi";
export const VETERAN_PATH = "/veteran-masa-tenisi";

/** Ücretsiz ya da düşük ücretli olması beklenen yer: kamu tesisleri ve ücretinde "ücretsiz" geçenler. */
export const ucretsizMi = (k: Kayit) => k.tip === "kamu_tesisi" || ucretParcalari(k).some((p) => /ücretsiz/i.test(p));
/** Çocuklara uygun olduğu belirtilen yer ya da koç. */
export const cocukMu = (k: Kayit) => k.etiketler.includes("cocuk") || /çocuk|minik|küçük|7'den|her yaş/i.test(k.yasSeviye);

/** İl başına sayım, çoktan aza. */
export function ilSayim(list: Kayit[]) {
  const m = new Map<string, { ad: string; slug: string; n: number }>();
  for (const k of list) {
    const e = m.get(k.ilSlug) ?? { ad: k.il, slug: k.ilSlug, n: 0 };
    e.n++;
    m.set(k.ilSlug, e);
  }
  return [...m.values()].sort((a, b) => b.n - a.n || a.ad.localeCompare(b.ad, "tr"));
}

/** Veteran ve yetişkinlere yönelik olduğu adında, notlarında ya da yaş bilgisinde geçen yerler. */
export const veteranMi = (k: Kayit) => /veteran|master|yetişkin/i.test(`${k.ad} ${k.notlar} ${k.yasSeviye} ${k.hizmetler}`);
