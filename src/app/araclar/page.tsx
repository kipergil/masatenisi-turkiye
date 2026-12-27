import type { Metadata } from "next";
import { Crumbs, JsonLd, OutIcon, SiteFooter, SiteNav } from "@/components/chrome";
import { ARACLAR, ARAC_PATH, TUM_ARACLAR_URL, type Arac } from "@/lib/araclar";
import { breadcrumbJsonLd, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE, abs } from "@/lib/site";

const BASLIK = "Diğer masa tenisi araçları";
const ACIKLAMA = "Skor kartı okuyucu, hakem skor tabelası, kural çalışma, kamp bulucu, ekipman karşılaştırma ve turnuva yönetimi: ücretsiz masa tenisi araçları.";

export const metadata: Metadata = {
  title: seoTitle("Ücretsiz masa tenisi araçları: skor, hakemlik, kamp"),
  description: ACIKLAMA,
  alternates: { canonical: ARAC_PATH },
  openGraph: { ...OG, url: ARAC_PATH, title: BASLIK, description: ACIKLAMA, images: [OG_IMAGE] },
};

const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");

function Kart({ a }: { a: Arac }) {
  return (
    <article className={`tool${a.oneCikan ? " tool--wide" : ""}`}>
      <a className="tool-shot" href={a.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        <img src={`/img/araclar/${a.slug}.jpg`} alt="" width={640} height={430} loading={a.oneCikan ? "eager" : "lazy"} decoding="async" />
      </a>
      <div className="tool-main">
        <div className="tool-body">
          <span className={`tool-tag${a.oneCikan ? " tool-tag--hot" : ""}`}>{a.etiket}</span>
          <h2><a href={a.url} target="_blank" rel="noopener">{a.ad}</a></h2>
          <p>{a.aciklama}</p>
        </div>
        <div className="tool-foot">
          <span className="tool-host">{a.adres ?? host(a.url)}</span>
          <a className="tool-open" href={a.url} target="_blank" rel="noopener">{a.dugme ?? "Aç"}<span className="visually-hidden">: {a.ad}</span><OutIcon /></a>
        </div>
      </div>
    </article>
  );
}

export default function AraclarPage() {
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: BASLIK, path: ARAC_PATH }];
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "ItemList", name: BASLIK, url: abs(ARAC_PATH), numberOfItems: ARACLAR.length,
          itemListElement: ARACLAR.map((a, i) => ({
            "@type": "ListItem", position: i + 1,
            item: { "@type": "WebApplication", name: a.ad, url: a.url, description: a.aciklama, applicationCategory: "SportsApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } },
          })),
        },
        breadcrumbJsonLd(crumbs),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="tools-head">
          <div className="wrap">
            <Crumbs items={[crumbs[0]!, { name: BASLIK }]} />
            <h1>{BASLIK}</h1>
            <p className="lede">Masa Tenisi Türkiye, ligim, kulüp arkadaşlarım ve masa tenisi oynayan herkes için yaptığım uygulamalardan biri. Hepsi ücretsiz, açık kaynak ve reklamsız; ihtiyacınız olanı seçin. Araçların arayüzü şimdilik İngilizce.</p>
          </div>
        </div>
        <div className="tools-area">
          <div className="wrap">
            <div className="tools">{ARACLAR.map((a) => <Kart a={a} key={a.slug} />)}</div>
            <aside className="tools-more">
              <h2>Sadece masa tenisi değil</h2>
              <p>Londra gezi planlamasından Türk topluluğu rehberlerine kadar yaptığım bütün araçları tek sayfada görün.</p>
              <a className="tools-more-btn" href={TUM_ARACLAR_URL} target="_blank" rel="noopener">Tüm araçlarım<OutIcon /></a>
            </aside>
            <p className="tools-back"><a href="/">← Türkiye&apos;de masa tenisi oynanacak yerlere dön</a></p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
