import { Crumbs, JsonLd, OutIcon, SiteFooter, SiteNav } from "@/components/chrome";
import { LegacyScripts } from "@/components/legacy-scripts";
import { LinkGrid } from "@/components/sss";
import type { Kanal } from "@/lib/data";
import { KANAL_KATEGORI, KANAL_KATEGORILERI, PLATFORMLAR, PLATFORM_BY_KEY, type Platform } from "@/lib/kanal";
import { breadcrumbJsonLd, ilHref } from "@/lib/seo";

const sayi = (n: number) => n.toLocaleString("tr-TR");
export const platformHref = (p: Platform) => `/kanallar/${p.slug}`;

function KanalKart({ k }: { k: Kanal }) {
  const p = PLATFORM_BY_KEY.get(k.platform);
  const host = (() => { try { return new URL(k.url).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  return (
    <li className={`kanal p-${k.platform}`} data-kat={k.kategori} data-ara={`${k.ad} ${k.kullaniciAdi} ${k.il} ${k.aciklama}`}>
      <div className="kanal-head">
        <span className="tag">{p?.ad ?? k.platform}</span>
        <span className="kanal-kat">{KANAL_KATEGORI.get(k.kategori)?.ad ?? ""}</span>
      </div>
      <h3><a href={k.url} target="_blank" rel="noopener nofollow">{k.ad}<OutIcon /></a></h3>
      <p className="kanal-meta">
        {k.platform === "web" ? host : k.kullaniciAdi}
        {k.takipci != null && p?.sayac ? <> · {sayi(k.takipci)} {p.sayac}</> : null}
        {k.il ? <> · {k.ilSlug ? <a href={ilHref(k.ilSlug)}>{k.il}</a> : k.il}</> : null}
      </p>
      {k.aciklama ? <p className="kanal-desc">{k.aciklama}</p> : null}
    </li>
  );
}

/** /kanallar ve /kanallar/<platform>: kategorilere bölünmüş düz HTML liste; kanal.js arama ve süzme ekler. */
export function KanalSayfa({ all, platform }: { all: Kanal[]; platform?: Platform }) {
  const list = platform ? all.filter((k) => k.platform === platform.key) : all;
  const path = platform ? platformHref(platform) : "/kanallar";
  const baslik = platform ? platform.cogul : "Türkçe masa tenisi kanalları, hesapları ve siteleri";
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Kanallar", path: "/kanallar" }, ...(platform ? [{ name: platform.ad, path }] : [])];
  const katlar = KANAL_KATEGORILERI.map((kat) => ({ kat, list: list.filter((k) => k.kategori === kat.key) })).filter((x) => x.list.length);
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "ItemList", name: baslik, numberOfItems: list.length,
          itemListElement: list.slice(0, 100).map((k, i) => ({ "@type": "ListItem", position: i + 1, name: k.ad, url: k.url })),
        },
        breadcrumbJsonLd(crumbs),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header">
        <SiteNav active="kanallar" />
        <div className="hero hero--compact">
          <div className="wrap hero-inner">
            <Crumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
            <h1 className="hero-title">{baslik}</h1>
            <p className="tagline">
              {platform ? platform.giris : "Masa tenisi üzerine Türkçe içerik üreten YouTube kanalları, Instagram hesapları ve siteler: antrenörler, sporcular, kulüpler, topluluklar ve mağazalar."}
            </p>
          </div>
          <span className="hero-ball" aria-hidden="true" />
        </div>
      </header>

      <div className="controls" id="controls">
        <div className="wrap">
          <div className="controls-row">
            <div className="search" role="search">
              <label htmlFor="kq" className="visually-hidden">Kanallarda ara</label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input id="kq" type="search" placeholder="Kanal, hesap, kişi ya da il ara" autoComplete="off" enterKeyHint="search" />
            </div>
          </div>
          <div className="filters">
            <div className="chips" role="group" aria-label="Platform">
              <a className="chip" href="/kanallar" aria-current={platform ? undefined : "page"}><span>Hepsi</span><span className="count">{all.length}</span></a>
              {PLATFORMLAR.map((p) => (
                <a className={`chip p-${p.key}`} href={platformHref(p)} aria-current={platform?.key === p.key ? "page" : undefined} key={p.key}>
                  <span className="dot" aria-hidden="true" /><span>{p.ad}</span><span className="count">{all.filter((k) => k.platform === p.key).length}</span>
                </a>
              ))}
            </div>
            <div className="chips wrap-chips" role="group" aria-label="Kategori" id="kat-chips">
              {katlar.map(({ kat, list: l }) => (
                <button type="button" className="chip" data-kat={kat.key} aria-pressed="false" key={kat.key}><span>{kat.cogul}</span><span className="count">{l.length}</span></button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <main id="content" tabIndex={-1}>
        <div className="wrap">
          <div className="results-head">
            <h2 id="k-heading">{baslik}</h2>
            <p className="results-sub" id="k-sub" aria-live="polite">{list.length} kayıt</p>
          </div>
          {list.length ? katlar.map(({ kat, list: l }) => (
            <section className="kanal-grup" id={`kat-${kat.key}`} key={kat.key} aria-labelledby={`kh-${kat.key}`}>
              <h2 className="bolge-h" id={`kh-${kat.key}`}>{kat.cogul} <span className="muted" style={{ fontWeight: 500, fontSize: ".95rem" }}>· {l.length}</span></h2>
              <ul className="kanallar">{l.map((k) => <KanalKart k={k} key={k.slug} />)}</ul>
            </section>
          )) : <div className="empty"><p>Bu bölümde henüz kayıt yok.</p></div>}
          <div className="empty" id="k-empty" hidden><p>Aramanıza uyan kanal yok.</p></div>

          <div className="info">
            <h2>Bu liste nasıl derlendi?</h2>
            <p>
              Hesaplar ve siteler herkese açık kaynaklardan derlendi; yalnızca masa tenisini ana konu edinen ve Türkçe yayın yapanlar alındı.
              Takipçi ve abone sayıları görüldükleri tarihe aittir ve değişir. Liste eksiksiz değildir; hesaplar ad değiştirebilir ya da kapanabilir.
            </p>
            <h2>Platforma göre</h2>
            <LinkGrid items={[{ href: "/kanallar", ad: "Tüm kanallar", n: all.length }, ...PLATFORMLAR.map((p) => ({ href: platformHref(p), ad: p.cogul, n: all.filter((k) => k.platform === p.key).length }))]} />
            <p style={{ marginTop: 14 }}>Oynayacak yer mi arıyorsunuz? <a href="/">Kulüplere, salonlara ve koçlara</a> ya da <a href="/iller">il listesine</a> bakın.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
      <LegacyScripts src={["/js/kanal.js"]} />
    </>
  );
}


