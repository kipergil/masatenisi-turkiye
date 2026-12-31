import { ILETISIM_EPOSTA } from "@/lib/reklam";
import { getIller, getKayitlar, getPages, getSettings } from "@/lib/data";
import { ilHref, ilceHref, kayitHref, tipHref, tipIlHref } from "@/lib/seo";
import { abs } from "@/lib/site";
import { PLATFORMLAR } from "@/lib/kanal";
import { KURS_ILCE_SINIR, KURS_PATH, kursHref, kursVerir } from "@/lib/kurs";
import { BOLGELER, bolgeninKayitlari } from "@/lib/bolge";
import { COCUK_PATH, UCRETSIZ_PATH, VETERAN_PATH, cocukMu, ucretsizMi, veteranMi } from "@/lib/konu";
import { UCRET_IL_SINIR, UCRET_PATH, ucretHref } from "@/lib/ucret";
import { TIPLER, TIP_BY_KEY } from "@/lib/tipler";

export type HaritaGrubu = "genel" | "iller" | "tur-il" | "kayitlar" | "rehber";
export const HARITA_GRUPLARI: HaritaGrubu[] = ["genel", "iller", "tur-il", "kayitlar", "rehber"];
export interface HaritaAdresi { url: string; lastModified?: Date; changeFrequency?: string; priority?: number; grup: HaritaGrubu }
type Girdi = Omit<HaritaAdresi, "grup">;

/**
 * Site haritasındaki her adres, gruplara ayrılmış: Search Console'da dizine ekleme oranı grup bazında izlenir.
 * genel: sabit sayfalar, türler, kurs/ücret/konu sayfaları · iller: il, ilçe ve yaka · tur-il: tür + il · kayitlar · rehber
 */
export async function haritaAdresleri(): Promise<HaritaAdresi[]> {
  const sonuc: HaritaAdresi[] = [];
  const ekle = (grup: HaritaGrubu, g: Girdi) => sonuc.push({ ...g, grup });
  const [all, iller, pages, settings] = await Promise.all([getKayitlar(), getIller(), getPages(), getSettings()]);
  const updated = settings.veri_guncelleme ? new Date(settings.veri_guncelleme) : new Date();
  // Liste sayfasının tarihi: içindeki kayıtların en yenisi; hiçbirinin tarihi yoksa verinin toplu güncelleme tarihi.
  const enYeni = (list: typeof all) => {
    let m = 0;
    for (const k of list) if (k.updated) m = Math.max(m, new Date(k.updated).getTime() || 0);
    return m ? new Date(m) : updated;
  };
  const out: Girdi[] = [
    { url: abs("/"), lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: abs("/harita"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    { url: abs("/iller"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    { url: abs("/kanallar"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    ...PLATFORMLAR.map((p) => ({ url: abs(`/kanallar/${p.slug}`), lastModified: updated, changeFrequency: "weekly", priority: 0.6 })),
    { url: abs("/hakkinda"), changeFrequency: "monthly", priority: 0.3 },
    { url: abs("/araclar"), changeFrequency: "monthly", priority: 0.4 },
    { url: abs("/gizlilik"), changeFrequency: "yearly", priority: 0.2 },
    ...(ILETISIM_EPOSTA ? [{ url: abs("/reklam"), changeFrequency: "monthly", priority: 0.3 }] : []),
  ];
  out[0]!.lastModified = enYeni(all);
  for (const t of TIPLER) out.push({ url: abs(tipHref(t)), lastModified: enYeni(all.filter((k) => k.tip === t.key)), changeFrequency: "weekly", priority: 0.8 });
  const ilOut: Girdi[] = [];
  for (const i of iller) ilOut.push({ url: abs(ilHref(i.slug)), lastModified: enYeni(all.filter((k) => k.ilSlug === i.slug)), changeFrequency: "weekly", priority: 0.8 });
  const kurslar = all.filter(kursVerir);
  out.push({ url: abs(KURS_PATH), lastModified: enYeni(kurslar), changeFrequency: "weekly", priority: 0.8 });
  out.push({ url: abs(UCRET_PATH), lastModified: enYeni(all.filter((k) => k.ucret)), changeFrequency: "monthly", priority: 0.7 });
  for (const il of new Set(kurslar.map((k) => k.ilSlug))) {
    const l = kurslar.filter((k) => k.ilSlug === il);
    if (l.length >= 3) out.push({ url: abs(kursHref(il)), lastModified: enYeni(l), changeFrequency: "weekly", priority: 0.7 });
  }
  // İlçe ve yaka kurs sayfaları, il ücret sayfaları ve konu sayfaları: eşiği geçenler.
  const kursIlce = new Map<string, typeof all>();
  for (const k of kurslar) if (k.ilceSlug) kursIlce.set(kursHref(k.ilSlug, k.ilceSlug), [...(kursIlce.get(kursHref(k.ilSlug, k.ilceSlug)) ?? []), k]);
  for (const b of BOLGELER) {
    kursIlce.set(kursHref(b.il, b.slug), bolgeninKayitlari(b, kurslar));
    const l = bolgeninKayitlari(b, all);
    if (l.length >= 3) ilOut.push({ url: abs(ilceHref(b.il, b.slug)), lastModified: enYeni(l), changeFrequency: "weekly", priority: 0.7 });
  }
  for (const [path, l] of kursIlce) if (l.length >= KURS_ILCE_SINIR) out.push({ url: abs(path), lastModified: enYeni(l), changeFrequency: "weekly", priority: 0.6 });
  const ucretIl = new Map<string, typeof all>();
  for (const k of all) if (k.ucret) ucretIl.set(k.ilSlug, [...(ucretIl.get(k.ilSlug) ?? []), k]);
  for (const [il, l] of ucretIl) if (l.length >= UCRET_IL_SINIR) out.push({ url: abs(ucretHref(il)), lastModified: enYeni(l), changeFrequency: "monthly", priority: 0.6 });
  out.push({ url: abs(UCRETSIZ_PATH), lastModified: enYeni(all.filter(ucretsizMi)), changeFrequency: "weekly", priority: 0.7 });
  out.push({ url: abs(COCUK_PATH), lastModified: enYeni(all.filter(cocukMu)), changeFrequency: "weekly", priority: 0.7 });
  out.push({ url: abs(VETERAN_PATH), lastModified: enYeni(all.filter(veteranMi)), changeFrequency: "weekly", priority: 0.6 });
  // 3'ten az kaydı olan tür + il ve ilçe sayfaları dizine kapalı (noindex); site haritasına da girmez.
  const sayi = new Map<string, number>();
  for (const k of all) {
    const t = TIP_BY_KEY.get(k.tip)!;
    for (const path of [tipIlHref(t, k.ilSlug), ...(k.ilceSlug ? [ilceHref(k.ilSlug, k.ilceSlug)] : [])]) sayi.set(path, (sayi.get(path) ?? 0) + 1);
  }
  const seen = new Set<string>();
  const turIlOut: Girdi[] = [];
  const yolKayit = new Map<string, typeof all>();
  for (const k of all) {
    const t = TIP_BY_KEY.get(k.tip)!;
    for (const path of [tipIlHref(t, k.ilSlug), ...(k.ilceSlug ? [ilceHref(k.ilSlug, k.ilceSlug)] : [])]) yolKayit.set(path, [...(yolKayit.get(path) ?? []), k]);
  }
  for (const k of all) {
    const t = TIP_BY_KEY.get(k.tip)!;
    for (const path of [tipIlHref(t, k.ilSlug), ...(k.ilceSlug ? [ilceHref(k.ilSlug, k.ilceSlug)] : [])]) {
      if (seen.has(path) || (sayi.get(path) ?? 0) < 3) continue;
      seen.add(path);
      (path.startsWith("/il/") ? ilOut : turIlOut).push({ url: abs(path), lastModified: enYeni(yolKayit.get(path) ?? []), changeFrequency: "weekly", priority: 0.6 });
    }
  }
  for (const g of out) ekle("genel", g);
  for (const g of ilOut) ekle("iller", g);
  for (const g of turIlOut) ekle("tur-il", g);
  ekle("rehber", { url: abs("/rehber"), changeFrequency: "monthly", priority: 0.6 });
  for (const p of pages) if (p.tur === "rehber") ekle("rehber", { url: abs(`/rehber/${p.slug}`), ...(p.date_updated ? { lastModified: new Date(p.date_updated) } : {}), changeFrequency: "monthly", priority: 0.6 });
  for (const k of all) ekle("kayitlar", { url: abs(kayitHref(k)), ...(k.updated ? { lastModified: new Date(k.updated) } : {}), changeFrequency: "monthly", priority: 0.5 });
  return sonuc;
}
