import { HARITA_GRUPLARI, haritaAdresleri } from "@/lib/site-haritasi";
import { abs } from "@/lib/site";

export const revalidate = 900;

/** Site haritası dizini: Search Console'a gönderilen adres aynı kaldı; altında grup başına bir harita. */
export async function GET() {
  const hepsi = await haritaAdresleri();
  const satirlar = HARITA_GRUPLARI.map((g) => {
    const t = hepsi.filter((a) => a.grup === g && a.lastModified).reduce((m, a) => Math.max(m, a.lastModified!.getTime()), 0);
    return `<sitemap><loc>${abs(`/sitemaps/${g}.xml`)}</loc>${t ? `<lastmod>${new Date(t).toISOString()}</lastmod>` : ""}</sitemap>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${satirlar.join("\n")}\n</sitemapindex>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
