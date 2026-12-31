import { HARITA_GRUPLARI, haritaAdresleri, type HaritaGrubu } from "@/lib/site-haritasi";

export const revalidate = 900;
export const dynamicParams = false;
export const generateStaticParams = () => HARITA_GRUPLARI.map((g) => ({ grup: `${g}.xml` }));

const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(_: Request, { params }: { params: Promise<{ grup: string }> }) {
  const grup = (await params).grup.replace(/\.xml$/, "") as HaritaGrubu;
  if (!HARITA_GRUPLARI.includes(grup)) return new Response("Bulunamadı", { status: 404 });
  const adresler = (await haritaAdresleri()).filter((a) => a.grup === grup);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresler
    .map((a) => `<url><loc>${kac(a.url)}</loc>${a.lastModified ? `<lastmod>${a.lastModified.toISOString()}</lastmod>` : ""}${a.changeFrequency ? `<changefreq>${a.changeFrequency}</changefreq>` : ""}${a.priority != null ? `<priority>${a.priority}</priority>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
