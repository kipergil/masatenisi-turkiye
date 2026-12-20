import type { Metadata } from "next";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { LinkGrid } from "@/components/sss";
import { getIller, getKayitlar } from "@/lib/data";
import { breadcrumbJsonLd, ilHref, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { BOLGELER } from "@/lib/tipler";

export const revalidate = 900;

export const metadata: Metadata = {
  title: seoTitle("İl il masa tenisi: 81 ilde kulüpler, salonlar ve koçlar"),
  description: "Türkiye'nin 81 ilinde masa tenisi oynanan yerler ve koçlar, bölgelere göre. İlinizi seçin; kulüpleri, salonları, tesisleri ve il temsilciliğini görün.",
  alternates: { canonical: "/iller" },
  openGraph: { ...OG, url: "/iller", title: "İl il masa tenisi", images: [OG_IMAGE] },
};

export default async function Iller() {
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const n = new Map<string, number>();
  for (const k of all) n.set(k.ilSlug, (n.get(k.ilSlug) ?? 0) + 1);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: "İller", path: "/iller" }])} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header">
        <SiteNav active="iller" />
        <div className="hero hero--compact">
          <div className="wrap hero-inner">
            <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "İller" }]} />
            <h1 className="hero-title">İl il masa tenisi</h1>
            <p className="tagline">{iller.length} ilde {all.length} kayıt. İlinizi seçin; kulüpleri, salonları, tesisleri, koçları ve il temsilciliğini görün.</p>
          </div>
          <span className="hero-ball" aria-hidden="true" />
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <div className="wrap">
          {BOLGELER.map((b) => {
            const list = iller.filter((i) => i.bolge === b);
            return (
              <section key={b} aria-labelledby={`b-${b}`}>
                <h2 className="bolge-h" id={`b-${b}`}>{b} Bölgesi <span className="muted" style={{ fontWeight: 500, fontSize: ".95rem" }}>· {list.reduce((s, i) => s + (n.get(i.slug) ?? 0), 0)} kayıt</span></h2>
                <LinkGrid items={list.map((i) => ({ href: ilHref(i.slug), ad: i.ad, n: n.get(i.slug) ?? 0 }))} />
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
