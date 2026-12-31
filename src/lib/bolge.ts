import type { Kayit } from "@/lib/data";

/**
 * İl içi bölgeler: ilçe gibi davranan, birkaç ilçeyi bir araya getiren sayfalar.
 * Şimdilik İstanbul'un iki yakası ("masa tenisi kursu anadolu yakası" gibi aramalar için).
 */
export interface Bolge { il: string; slug: string; ad: string; ilceler: Set<string> }

const ANADOLU = ["adalar", "atasehir", "beykoz", "cekmekoy", "kadikoy", "kartal", "maltepe", "pendik", "sancaktepe", "sultanbeyli", "sile", "tuzla", "umraniye", "uskudar"];
const AVRUPA = [
  "arnavutkoy", "avcilar", "bagcilar", "bahcelievler", "bakirkoy", "basaksehir", "bayrampasa", "besiktas", "beylikduzu", "beyoglu",
  "buyukcekmece", "catalca", "esenler", "esenyurt", "eyupsultan", "fatih", "gaziosmanpasa", "gungoren", "kagithane", "kucukcekmece",
  "sariyer", "silivri", "sultangazi", "sisli", "zeytinburnu",
];

export const BOLGELER: Bolge[] = [
  { il: "istanbul", slug: "anadolu-yakasi", ad: "Anadolu Yakası", ilceler: new Set(ANADOLU) },
  { il: "istanbul", slug: "avrupa-yakasi", ad: "Avrupa Yakası", ilceler: new Set(AVRUPA) },
];

export const bolgeBul = (il: string, slug: string) => BOLGELER.find((b) => b.il === il && b.slug === slug);
export const bolgeninKayitlari = (b: Bolge, list: Kayit[]) => list.filter((k) => k.ilSlug === b.il && b.ilceler.has(k.ilceSlug));
/** Kaydın bağlı olduğu bölge (varsa). */
export const kaydinBolgesi = (k: Pick<Kayit, "ilSlug" | "ilceSlug">) => BOLGELER.find((b) => b.il === k.ilSlug && b.ilceler.has(k.ilceSlug));
/** "Anadolu Yakası'nda" */
export const bolgeDe = (b: Bolge) => `${b.ad}'nda`;
