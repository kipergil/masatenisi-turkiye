import type { MetadataRoute } from "next";
import { getIller, getKayitlar, getPages, getSettings } from "@/lib/data";
import { ilHref, ilceHref, kayitHref, tipHref, tipIlHref } from "@/lib/seo";
import { abs } from "@/lib/site";
import { PLATFORMLAR } from "@/lib/kanal";
import { TIPLER, TIP_BY_KEY } from "@/lib/tipler";

export const revalidate = 900; // saniye

/** Her sayfa: liste sayfaları, 81 il, ilçeler, tür + il birleşimleri, her kayıt ve rehber yazıları. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [all, iller, pages, settings] = await Promise.all([getKayitlar(), getIller(), getPages(), getSettings()]);
  const updated = settings.veri_guncelleme ? new Date(settings.veri_guncelleme) : new Date();
  const out: MetadataRoute.Sitemap = [
    { url: abs("/"), lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: abs("/harita"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    { url: abs("/iller"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    { url: abs("/kanallar"), lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    ...PLATFORMLAR.map((p) => ({ url: abs(`/kanallar/${p.slug}`), lastModified: updated, changeFrequency: "weekly" as const, priority: 0.6 })),
    { url: abs("/rehber"), changeFrequency: "monthly", priority: 0.6 },
    { url: abs("/hakkinda"), changeFrequency: "monthly", priority: 0.3 },
  ];
  for (const t of TIPLER) out.push({ url: abs(tipHref(t)), lastModified: updated, changeFrequency: "weekly", priority: 0.8 });
  for (const i of iller) out.push({ url: abs(ilHref(i.slug)), lastModified: updated, changeFrequency: "weekly", priority: 0.8 });
  // 3'ten az kaydı olan tür + il ve ilçe sayfaları dizine kapalı (noindex); site haritasına da girmez.
  const sayi = new Map<string, number>();
  for (const k of all) {
    const t = TIP_BY_KEY.get(k.tip)!;
    for (const path of [tipIlHref(t, k.ilSlug), ...(k.ilceSlug ? [ilceHref(k.ilSlug, k.ilceSlug)] : [])]) sayi.set(path, (sayi.get(path) ?? 0) + 1);
  }
  const seen = new Set<string>();
  for (const k of all) {
    const t = TIP_BY_KEY.get(k.tip)!;
    for (const path of [tipIlHref(t, k.ilSlug), ...(k.ilceSlug ? [ilceHref(k.ilSlug, k.ilceSlug)] : [])]) {
      if (seen.has(path) || (sayi.get(path) ?? 0) < 3) continue;
      seen.add(path);
      out.push({ url: abs(path), lastModified: updated, changeFrequency: "weekly", priority: 0.6 });
    }
  }
  for (const p of pages) if (p.tur === "rehber") out.push({ url: abs(`/rehber/${p.slug}`), ...(p.date_updated ? { lastModified: new Date(p.date_updated) } : {}), changeFrequency: "monthly", priority: 0.6 });
  for (const k of all) out.push({ url: abs(kayitHref(k)), ...(k.updated ? { lastModified: new Date(k.updated) } : {}), changeFrequency: "monthly", priority: 0.5 });
  return out;
}
