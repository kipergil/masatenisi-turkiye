import "server-only";
import { createDirectus, createItem, readItem, readItems, rest, staticToken, updateItem } from "@directus/sdk";
import type { DuzenlemeDurumu, Iliski, TalepDurumu } from "@/lib/uyelik/sabitler";

/**
 * Üyelik işlemleri için Directus istemcisi. "TT Türkiye Üyelik" hesabının token'ıyla (DIRECTUS_WRITE_TOKEN) yazar;
 * bu hesap yalnızca üyelik koleksiyonlarına ve kayıtların sahip tarafından düzenlenebilen alanlarına yazabilir.
 * Önbellek yok: her okuma günceldir.
 */
const url = process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app";
function client() {
  const token = process.env.DIRECTUS_WRITE_TOKEN;
  if (!token) throw new Error('DIRECTUS_WRITE_TOKEN eksik: "TT Türkiye Üyelik" token\'ı gerekli (pnpm directus:apply-uyelik).');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return createDirectus<any>(url)
    .with(rest({ onRequest: (o) => ({ ...o, cache: "no-store" }) as RequestInit }))
    .with(staticToken(token));
}
let _c: ReturnType<typeof client> | null = null;
const d = () => (_c ??= client());

const nul = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v ?? undefined])) as T;

// ---------- üyeler ----------
export interface UyeGirdi { id: string; email: string; ad?: string | null; soyad?: string | null; gorsel?: string | null }
/** Clerk üyesini ttt_uyeler'e yazar ya da günceller. Talep ve düzenlemelerin ilişkisi bu kayda bağlanır. */
export async function uyeyiEsle(u: UyeGirdi): Promise<void> {
  const veri = { email: u.email, ad: u.ad ?? null, soyad: u.soyad ?? null, gorsel: u.gorsel ?? null, son_giris: new Date().toISOString() };
  const var_ = await d().request(readItem("ttt_uyeler", u.id, { fields: ["id"] })).then(() => true).catch(() => false);
  if (var_) await d().request(updateItem("ttt_uyeler", u.id, veri));
  else await d().request(createItem("ttt_uyeler", { id: u.id, ...veri }));
}

// ---------- sahiplik talepleri ----------
export interface Talep {
  id: number;
  durum: TalepDurumu;
  iliski: Iliski | null;
  kayit_slug: string;
  kayit_ad: string;
  kayit_tip: string;
  kayit_il: string;
  kayit_url: string;
  uye: string;
  ad_soyad: string | null;
  iletisim_eposta: string;
  iletisim_telefon: string | null;
  kanit: string;
  yonetici_notu: string | null;
  incelendi: string | null;
  date_created: string;
}
const TALEP_ALANLARI = ["id", "durum", "iliski", "kayit_slug", "kayit_ad", "kayit_tip", "kayit_il", "kayit_url", "uye", "ad_soyad", "iletisim_eposta", "iletisim_telefon", "kanit", "yonetici_notu", "incelendi", "date_created"];

export async function uyeninTalepleri(uye: string): Promise<Talep[]> {
  return (await d().request(readItems("ttt_sahiplik_talepleri", { filter: { uye: { _eq: uye } }, sort: ["-date_created"], fields: TALEP_ALANLARI, limit: -1 }))) as Talep[];
}
export async function talepGetir(id: number): Promise<Talep | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  return ((await d().request(readItem("ttt_sahiplik_talepleri", id, { fields: TALEP_ALANLARI })).catch(() => null)) as Talep | null);
}
/** Kaydın onaylı sahiplik talepleri (normalde en fazla bir tane). */
export async function kaydinSahipleri(slug: string): Promise<Talep[]> {
  return (await d().request(readItems("ttt_sahiplik_talepleri", { filter: { kayit_slug: { _eq: slug }, durum: { _eq: "onaylandi" } }, fields: TALEP_ALANLARI, limit: -1 }))) as Talep[];
}
export async function talepleriDurumla(durumlar: TalepDurumu[], limit = -1): Promise<Talep[]> {
  return (await d().request(readItems("ttt_sahiplik_talepleri", { filter: { durum: { _in: durumlar } }, sort: durumlar.includes("bekliyor") ? ["date_created"] : ["-incelendi"], fields: TALEP_ALANLARI, limit }))) as Talep[];
}
export async function talepOlustur(t: Omit<Talep, "id" | "durum" | "yonetici_notu" | "incelendi" | "date_created">): Promise<void> {
  await d().request(createItem("ttt_sahiplik_talepleri", nul({ ...t, durum: "bekliyor" })));
}
export async function talepGuncelle(id: number, veri: Partial<Pick<Talep, "durum" | "yonetici_notu" | "incelendi">> & { birakildi_tarih?: string }): Promise<void> {
  await d().request(updateItem("ttt_sahiplik_talepleri", id, veri));
}

// ---------- sahip düzenlemeleri ----------
export type Degisiklikler = Record<string, { eski: string; yeni: string }>;
export interface Duzenleme {
  id: number;
  durum: DuzenlemeDurumu;
  talep: number | null;
  kayit_slug: string;
  kayit_ad: string;
  kayit_url: string;
  uye: string;
  eposta: string;
  degisiklikler: Degisiklikler;
  ozet: string;
  yonetici_notu: string | null;
  incelendi: string | null;
  date_created: string;
  date_updated: string | null;
}
const DUZENLEME_ALANLARI = ["id", "durum", "talep", "kayit_slug", "kayit_ad", "kayit_url", "uye", "eposta", "degisiklikler", "ozet", "yonetici_notu", "incelendi", "date_created", "date_updated"];

export async function talebinDuzenlemeleri(talep: number): Promise<Duzenleme[]> {
  return (await d().request(readItems("ttt_sahip_duzenlemeleri", { filter: { talep: { _eq: talep } }, sort: ["-date_created"], fields: DUZENLEME_ALANLARI, limit: 20 }))) as Duzenleme[];
}
export async function uyeninDuzenlemeleri(uye: string): Promise<Duzenleme[]> {
  return (await d().request(readItems("ttt_sahip_duzenlemeleri", { filter: { uye: { _eq: uye } }, sort: ["-date_created"], fields: DUZENLEME_ALANLARI, limit: 100 }))) as Duzenleme[];
}
export async function duzenlemeGetir(id: number): Promise<Duzenleme | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  return ((await d().request(readItem("ttt_sahip_duzenlemeleri", id, { fields: DUZENLEME_ALANLARI })).catch(() => null)) as Duzenleme | null);
}
export async function duzenlemeleriDurumla(durumlar: DuzenlemeDurumu[], limit = -1): Promise<Duzenleme[]> {
  return (await d().request(readItems("ttt_sahip_duzenlemeleri", { filter: { durum: { _in: durumlar } }, sort: durumlar.includes("bekliyor") ? ["date_created"] : ["-incelendi"], fields: DUZENLEME_ALANLARI, limit }))) as Duzenleme[];
}
export async function duzenlemeOlustur(x: Pick<Duzenleme, "talep" | "kayit_slug" | "kayit_ad" | "kayit_url" | "uye" | "eposta" | "degisiklikler" | "ozet">): Promise<void> {
  await d().request(createItem("ttt_sahip_duzenlemeleri", { ...x, durum: "bekliyor" }));
}
export async function duzenlemeGuncelle(id: number, veri: Partial<Pick<Duzenleme, "durum" | "degisiklikler" | "ozet" | "yonetici_notu" | "incelendi" | "eposta">>): Promise<void> {
  await d().request(updateItem("ttt_sahip_duzenlemeleri", id, veri));
}

// ---------- kayıtlar ----------
/** Kaydın Directus'taki güncel ham alanları (site önbelleği değil). */
export async function kayitHam(slug: string): Promise<Record<string, unknown> | null> {
  return d().request(readItem("ttt_kayitlar", slug)).catch(() => null);
}
export async function kayitGuncelle(slug: string, veri: Record<string, unknown>): Promise<void> {
  await d().request(updateItem("ttt_kayitlar", slug, veri));
}
