import type { Metadata } from "next";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { getPages } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Masa tenisi rehberi: başlangıç, kulüp seçimi, özel ders, ekipman",
  description: "Masa tenisine başlayanlar ve ilerlemek isteyenler için kısa rehberler: nereden başlanır, kulüp ve salon nasıl seçilir, özel ders nasıl alınır, masa ve top ölçüleri.",
  alternates: { canonical: "/rehber" },
  openGraph: { ...OG, url: "/rehber", title: "Masa tenisi rehberi", images: [OG_IMAGE] },
};

export default async function Rehber() {
  const pages = (await getPages()).filter((p) => p.tur === "rehber");
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: "Rehber", path: "/rehber" }])} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header">
        <SiteNav active="rehber" />
        <div className="hero hero--compact">
          <div className="wrap hero-inner">
            <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Rehber" }]} />
            <h1 className="hero-title">Masa tenisi rehberi</h1>
            <p className="tagline">Nereden başlanır, nerede oynanır, nasıl ilerlenir: kısa ve pratik yazılar.</p>
          </div>
          <span className="hero-ball" aria-hidden="true" />
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <div className="wrap">
          {pages.length ? (
            <ul className="cards">
              {pages.map((p) => (
                <li key={p.slug}>
                  <h2><a href={`/rehber/${p.slug}`}>{p.title}</a></h2>
                  <p>{p.description}</p>
                </li>
              ))}
            </ul>
          ) : <div className="empty"><p>Rehber yazıları yakında.</p></div>}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
