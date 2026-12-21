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
    <li className={`kanal p-${k.platform}`} data-kat={k.kategori} data-takipci={k.takipci ?? ""} data-ad={k.ad} data-ara={`${k.ad} ${k.kullaniciAdi} ${k.il} ${k.aciklama}`}>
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
            {/* Ana sayfadaki gibi açılır menüler. Betik yoksa da <details> açılır: platformlar ayrı sayfalara,
                kategoriler sayfadaki bölümlere bağlanır. */}
            <div className="filters" id="filters">
              <details className={`dd${platform ? " is-set" : ""}`} data-dd="platform">
                <summary className="dd-btn">{platform ? <span className={`dot p-${platform.key}`} style={{ background: "var(--c)" }} aria-hidden="true" /> : null}<span className="dd-l">{platform ? platform.ad : "Platform"}</span><svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <div className="dd-panel" role="menu" aria-label="Platform">
                  <div className="dd-head"><b>Platform</b><button type="button" className="icon-btn" data-dd-close="1" aria-label="Kapat">×</button></div>
                  <div className="opts">
                    <a className="opt radio" href="/kanallar" role="menuitemradio" aria-checked={!platform}><span className="box" aria-hidden="true" /><span className="opt-l">Hepsi</span><span className="count">{all.length}</span></a>
                    {PLATFORMLAR.map((p) => (
                      <a className={`opt radio p-${p.key}`} href={platformHref(p)} role="menuitemradio" aria-checked={platform?.key === p.key} key={p.key}>
                        <span className="dot" aria-hidden="true" /><span className="opt-l">{p.ad}</span><span className="count">{all.filter((k) => k.platform === p.key).length}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </details>
              <details className="dd" data-dd="kategori" id="dd-kat">
                <summary className="dd-btn"><span className="dd-l" id="kat-face">Kategori</span><svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <div className="dd-panel" role="menu" aria-label="Kategori">
                  <div className="dd-head"><b>Kategori</b><button type="button" className="icon-btn" data-dd-close="1" aria-label="Kapat">×</button></div>
                  <div className="opts" id="kat-opts">
                    <a className="opt radio" href="#content" data-kat="" role="menuitemradio" aria-checked="true"><span className="box" aria-hidden="true" /><span className="opt-l">Tüm kategoriler</span><span className="count">{list.length}</span></a>
                    {katlar.map(({ kat, list: l }) => (
                      <a className="opt radio" href={`#kat-${kat.key}`} data-kat={kat.key} data-ad={kat.cogul} role="menuitemradio" aria-checked="false" key={kat.key}>
                        <span className="box" aria-hidden="true" /><span className="opt-l">{kat.cogul}</span><span className="count">{l.length}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </details>
              <details className="dd dd-sort" data-dd="sira" id="dd-sira" hidden>
                <summary className="dd-btn"><span className="dd-l" id="sira-face">Sırala</span><svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                <div className="dd-panel" role="menu" aria-label="Sıralama">
                  <div className="dd-head"><b>Sıralama</b><button type="button" className="icon-btn" data-dd-close="1" aria-label="Kapat">×</button></div>
                  <div className="opts" id="sira-opts">
                    <button type="button" className="opt radio" data-sira="kategori" data-kisa="Sırala" role="menuitemradio" aria-checked="true"><span className="box" aria-hidden="true" /><span className="opt-l">Kategoriye göre</span></button>
                    <button type="button" className="opt radio" data-sira="takipci" data-kisa="Takipçi" role="menuitemradio" aria-checked="false"><span className="box" aria-hidden="true" /><span className="opt-l">Takipçi / abone sayısına göre</span></button>
                    <button type="button" className="opt radio" data-sira="ad" data-kisa="A–Z" role="menuitemradio" aria-checked="false"><span className="box" aria-hidden="true" /><span className="opt-l">Ada göre (A–Z)</span></button>
                  </div>
                </div>
              </details>
            </div>
          </div>
          <div className="pills" id="pills" hidden />
        </div>
      </div>

      <main id="content" tabIndex={-1}>
        <div className="wrap">
          <div className="results-head">
            <h2 id="k-heading">{baslik}</h2>
            <p className="results-sub" id="k-sub" aria-live="polite">{list.length} kayıt</p>
          </div>
          <ul className="kanallar" id="k-flat" hidden />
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


