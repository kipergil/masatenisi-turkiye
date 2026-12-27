import type { Metadata } from "next";
import { Crumbs, JsonLd, OutIcon, SiteFooter, SiteNav } from "@/components/chrome";
import { ARACLAR, ARAC_HUB, ARAC_PATH, type Arac } from "@/lib/araclar";
import { breadcrumbJsonLd, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE, abs } from "@/lib/site";

const BASLIK = "Diğer masa tenisi araçları";
const ACIKLAMA = "Skor kartı okuyucu, hakem skor tabelası, turnuva yönetimi, ralli analizi, kamp bulucu, kural çalışma ve ekipman karşılaştırma: ücretsiz masa tenisi araçları.";

export const metadata: Metadata = {
  title: seoTitle("Ücretsiz masa tenisi araçları: skor, turnuva, kamp"),
  description: ACIKLAMA,
  alternates: { canonical: ARAC_PATH },
  openGraph: { ...OG, url: ARAC_PATH, title: BASLIK, description: ACIKLAMA, images: [OG_IMAGE] },
};

const GRUPLAR: Arac["grup"][] = ["Maç günü", "Keşfet", "Öğren", "Ekipman"];

function host(u: string) { return new URL(u).hostname.replace(/^www\./, ""); }

function Kart({ a }: { a: Arac }) {
  return (
    <article className="arac">
      <a className="arac-shot" href={a.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        <img src={`/img/araclar/${a.slug}.jpg`} alt="" width={1200} height={750} loading="lazy" decoding="async" />
      </a>
      <div className="arac-body">
        <p className="arac-meta"><span className="arac-host">{host(a.url)}</span><span>{a.dil}</span></p>
        <h3><a href={a.url} target="_blank" rel="noopener">{a.ad}<OutIcon /></a></h3>
        <p className="arac-kisa">{a.kisa}</p>
        <p className="arac-desc">{a.aciklama}</p>
        <ul className="tag-list">{a.ozellikler.map((o) => <li key={o}>{o}</li>)}</ul>
        <p className="arac-go"><a className="btn primary" href={a.url} target="_blank" rel="noopener">Aracı aç<span className="visually-hidden">: {a.ad}</span></a></p>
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
      <header className="site-header">
        <SiteNav active={null} />
        <div className="hero hero--compact">
          <div className="wrap hero-inner">
            <Crumbs items={[crumbs[0]!, { name: BASLIK }]} />
            <h1 className="hero-title">{BASLIK}</h1>
            <p className="tagline">Masa Tenisi Türkiye&apos;yi hazırlayan ekipten oyuncular, hakemler ve kulüpler için ücretsiz araçlar. Reklam yok, hesap açmak gerekmiyor; hepsi telefonda çalışır.</p>
          </div>
          <span className="hero-ball" aria-hidden="true" />
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <div className="wrap">
          <nav className="arac-nav" aria-label="Gruplar">
            {GRUPLAR.map((g) => <a key={g} href={`#${g.toLocaleLowerCase("tr").replace(/\s+/g, "-")}`}>{g} <span className="count">{ARACLAR.filter((a) => a.grup === g).length}</span></a>)}
          </nav>
          {GRUPLAR.map((g) => (
            <section key={g} id={g.toLocaleLowerCase("tr").replace(/\s+/g, "-")} className="arac-grup" aria-labelledby={`g-${g}`}>
              <h2 id={`g-${g}`}>{g}</h2>
              <div className="araclar">{ARACLAR.filter((a) => a.grup === g).map((a) => <Kart a={a} key={a.slug} />)}</div>
            </section>
          ))}
          <div className="info">
            <h2>Hepsi bir arada</h2>
            <p>Bu araçların tamamı ve kulüp fikstür takvimleri <a href={ARAC_HUB.url} target="_blank" rel="noopener">{ARAC_HUB.ad}</a> sayfasında da listelenir. Araçların arayüzü şimdilik İngilizcedir.</p>
            <p>Türkiye&apos;de oynayacak yer mi arıyorsunuz? <a href="/">Kulüplere, salonlara ve koçlara</a>, <a href="/masa-tenisi-kursu">kurslara</a> ya da <a href="/kanallar">Türkçe kanallara</a> bakın.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
