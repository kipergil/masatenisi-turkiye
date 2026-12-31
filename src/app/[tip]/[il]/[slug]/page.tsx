import { ReklamAlani } from "@/components/reklam";
import { saatSpec } from "@/lib/saat";
import { SponsorKart, SponsorProfil } from "@/components/sponsor";
import { sahiplenilebilir, sahiplenYolu } from "@/lib/uyelik/sabitler";
import { gunlukSira, sponsorUrl } from "@/lib/sponsor";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClockIcon, Crumbs, JsonLd, OutIcon, TagIcon, PhoneIcon, PinIcon, ShareIcon, SiteFooter, SiteNav, StarIcon } from "@/components/chrome";
import { LinkGrid, Sss } from "@/components/sss";
import { catClass } from "@/components/kayit-list";
import { LegacyScripts } from "@/components/legacy-scripts";
import { type Kayit, getKanallar, getKayit, getKayitlar, tipSayim } from "@/lib/data";
import { PLATFORM_BY_KEY } from "@/lib/kanal";
import { kursHref, kursVerir } from "@/lib/kurs";
import { noktaliBol } from "@/lib/ucret";
import { kayitParagraflari, kayitSss } from "@/lib/metin";
import { ilkSigan,
  breadcrumbJsonLd, de, faqJsonLd, seoTitle, hizmetListesi, hostOf, ilHref, ilceHref, kayitDescription, kayitHref, kayitJsonLd, mapsLink, mesafe,
  telHref, tipHref, tipIlHref, tipOf, yerText,
} from "@/lib/seo";
import { OG, OG_IMAGE, abs } from "@/lib/site";
import { ETIKET_AD, TIP_BY_SLUG, tipIndex } from "@/lib/tipler";

export const revalidate = 900;
export const dynamicParams = true; // sonradan eklenen kayıtlar ilk ziyarette çizilir

export async function generateStaticParams() {
  return (await getKayitlar()).map((k) => ({ tip: tipOf(k).slug, il: k.ilSlug, slug: k.slug }));
}

type Props = { params: Promise<{ tip: string; il: string; slug: string }> };

async function load(p: Props["params"]): Promise<Kayit | null> {
  const { tip, il, slug } = await p;
  const k = await getKayit(slug);
  // Adres tek olmalı: tür ya da il uyuşmuyorsa sayfa yok.
  if (!k || TIP_BY_SLUG.get(tip)?.key !== k.tip || k.ilSlug !== il) return null;
  return k;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = await load(params);
  if (!k) return { title: "Kayıt bulunamadı", robots: { index: false } };
  const title = ilkSigan([`${k.ad} – ${yerText(k)}: adres ve telefon`, `${k.ad} – ${yerText(k)}`]);
  const description = kayitDescription(k);
  return {
    title,
    description,
    alternates: { canonical: kayitHref(k) },
    openGraph: { ...OG, type: "website", url: kayitHref(k), title: k.ad, description, images: [{ url: `/og/${k.slug}`, width: 1200, height: 630, alt: `${k.ad}, ${yerText(k)}` }] },
    twitter: { card: "summary_large_image", title: k.ad, description, images: [`/og/${k.slug}`] },
  };
}

const HASSASIYET: Record<string, string> = {
  mahalle: "Tam adres haritada bulunamadı; daire mahalle merkezini gösterir.",
  ilce: "Bu kaydın tam adresi bilinmiyor; daire ilçe merkezini gösterir.",
  il: "Bu kaydın adresi ve ilçesi bilinmiyor; daire il merkezini gösterir.",
};

const tarih = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
};
const parcala = (s: string) => noktaliBol(s).map((x) => x.charAt(0).toLocaleUpperCase("tr") + x.slice(1));

export default async function KayitPage({ params }: Props) {
  const k = await load(params);
  if (!k) notFound();
  const t = tipOf(k);
  const url = abs(kayitHref(k));
  const [all, kanalTum] = await Promise.all([getKayitlar(), getKanallar()]);
  // Kayda ait kanal: Instagram ya da web adresi aynı olan veya adı birebir tutan kanallar.
  const norm = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
  const adNorm = (s: string) => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
  const kendi = new Set([k.instagram, k.web].filter(Boolean).map(norm));
  const kanallar = kanalTum.filter((x) => kendi.has(norm(x.url)) || adNorm(x.ad) === adNorm(k.ad)).filter((x) => !(x.platform === "instagram" && k.instagram && norm(x.url) === norm(k.instagram)) && !(k.web && norm(x.url) === norm(k.web)));
  const ilList = all.filter((x) => x.ilSlug === k.ilSlug);
  // Premium: aynı ildeki diğer kayıtların sayfalarında "Bölgede öne çıkan" (önce aynı tür).
  const oneCikan = gunlukSira(ilList.filter((x) => x.slug !== k.slug && x.sp?.paket === "premium"), k.slug)
    .sort((a, b) => Number(b.tip === k.tip) - Number(a.tip === k.tip))
    .slice(0, 2);
  const webHref = k.sponsor ? sponsorUrl(k.web, "detay-web") : k.web;
  const cta = k.sp && k.sp.paket !== "temel" ? k.sp.cta : null;
  const hasPin = k.lat != null && k.lng != null;
  const kesin = k.hassasiyet === "adres";
  const tel = telHref(k.telefon);
  const telefonlar = parcala(k.telefon);
  const email = k.email && /^[^\s;,]+@[^\s;,]+$/.test(k.email) ? k.email : "";
  const paragraflar = kayitParagraflari(k, t.ad, yerText(k));
  const sss = kayitSss(k);
  const ucretler = k.ucret ? parcala(k.ucret) : [];
  const ayniYer = ilList.filter((x) => x.slug !== k.slug && (!k.ilceSlug || x.ilceSlug === k.ilceSlug));
  const yakin = kesin
    ? all
        .filter((x) => x.slug !== k.slug && x.hassasiyet === "adres" && x.lat != null && x.lng != null)
        .map((x) => ({ x, km: mesafe({ lat: k.lat!, lng: k.lng! }, { lat: x.lat!, lng: x.lng! }) }))
        .filter((y) => y.km <= 25)
        .sort((a, b) => a.km - b.km)
        .slice(0, 6)
    : [];
  const ayniTur = ilList.filter((x) => x.slug !== k.slug && x.tip === k.tip).slice(0, 6);
  const diger: [string, React.ReactNode][] = [
    ["Tür", <a href={tipHref(t)} key="t">{t.ad}</a>],
    ["İl / ilçe", <><a href={ilHref(k.ilSlug)}>{k.il}</a>{k.ilce ? <> / <a href={ilceHref(k.ilSlug, k.ilceSlug)}>{k.ilce}</a></> : " (ilçe bilinmiyor)"}</>],
    ["Yaş / seviye", k.yasSeviye],
    ["Bölge", k.bolge],
  ];
  const crumbs = [
    { name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }, { name: k.il, path: tipIlHref(t, k.ilSlug) }, { name: k.ad, path: kayitHref(k) },
  ];

  return (
    <>
      <JsonLd data={[kayitJsonLd(k, url), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]} />
      <a className="skip-link" href="#content">Kayda geç</a>
      <header className="site-header"><SiteNav active={null} /></header>

      <main id="content" tabIndex={-1} className={`detay ${catClass(k)}`}>
        <section className="detail-hero">
          <div className="wrap">
            <Crumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
            <div className="detail-badges">
              <span className="tag">{t.ad}</span>
              {k.sponsor ? <span className="sp-badge" title="Ücretli öne çıkarma">Sponsorlu</span> : null}
              {k.sahipDogrulandi ? <span className="sahip-badge" title="Bu kaydın sahibi doğrulandı; bilgileri kendisi güncelliyor">✓ Sahibi yönetiyor</span> : null}
            </div>
            <h1 className="detail-title">{k.ad}</h1>
            <p className="detail-yer">
              <PinIcon className="org-ico" />
              <a href={k.ilce ? ilceHref(k.ilSlug, k.ilceSlug) : ilHref(k.ilSlug)} title={`${yerText(k)} kayıtlarını göster`}>{yerText(k)}</a>
              {k.puan != null ? (
                <span className="detail-puan"><StarIcon /> <b>{String(k.puan).replace(".", ",")}</b>{k.yorum != null ? <> · {k.yorum} yorum</> : null}{k.mapsUrl ? <> · <a href={k.mapsUrl} target="_blank" rel="noopener nofollow">Google yorumları</a></> : null}</span>
              ) : null}
            </p>
            {k.sponsor && k.sponsorMetni ? <p className="sp-text">{k.sponsorMetni}</p> : null}
            <div className="detail-actions">
              {cta ? (cta.url.startsWith("tel:")
                ? <a className="btn primary sp-cta" href={cta.url}>{cta.metin}</a>
                : <a className="btn primary sp-cta" href={sponsorUrl(cta.url, "detay-cta")} target="_blank" rel="noopener sponsored">{cta.metin}<OutIcon /></a>) : null}
              {tel ? <a className={cta ? "btn" : "btn primary"} href={tel}><PhoneIcon /><span>Ara: {telefonlar[0]}</span></a> : null}
              <a className="btn" href={mapsLink(k)} target="_blank" rel="noopener nofollow"><PinIcon /><span>{kesin || k.mapsUrl ? "Yol tarifi" : "Haritada ara"}</span></a>
              {k.web ? <a className="btn" href={webHref} target="_blank" rel={k.sponsor ? "noopener sponsored" : "noopener nofollow"}><OutIcon /><span>Web sitesi</span></a> : null}
              {email ? <a className="btn" href={`mailto:${email}`}><span>E-posta</span></a> : null}
              {k.instagram ? <a className="btn" href={k.instagram} target="_blank" rel="noopener nofollow"><span>Instagram</span></a> : null}
              <button type="button" className="btn" id="share" data-share="1"><ShareIcon /><span>Paylaş</span></button>
              <span className="share-status" id="share-status" role="status" />
            </div>
          </div>
        </section>

        <div className="wrap">
          <ul className="d-facts" aria-label="Kısa bilgiler">
            <li><span className="d-ico"><PinIcon /></span><span><b>Adres</b><span>{k.adres || `${yerText(k)} (tam adres bilinmiyor)`}</span></span></li>
            {telefonlar.length ? <li><span className="d-ico"><PhoneIcon /></span><span><b>Telefon</b><span>{tel ? <a href={tel}>{telefonlar[0]}</a> : telefonlar[0]}</span></span></li> : null}
            {k.saatler ? <li><span className="d-ico"><ClockIcon /></span><span><b>Çalışma saatleri {saatSpec(k.saatler) ? <span className="acik-rozet" data-saat={JSON.stringify(saatSpec(k.saatler))} hidden /> : null}</b><span className="d-saat">{k.saatler}</span></span></li> : null}
            {ucretler.length ? <li><span className="d-ico">₺</span><span><b>Ücret</b><span>{ucretler[0]}{ucretler.length > 1 ? ` (+${ucretler.length - 1})` : ""}</span></span></li>
              : <li><span className="d-ico"><TagIcon /></span><span><b>Tür</b><span><a href={tipHref(t)}>{t.ad}</a></span></span></li>}
          </ul>
          <article className="detail">
            <div className="detail-layout">
              <div className="detail-main">
                <section className="detail-section" aria-labelledby="about-h">
                  <h2 id="about-h">Hakkında</h2>
                  {paragraflar.map((p, i) => <p className="detail-summary" key={i}>{p}</p>)}
                  {k.etiketler.length ? (
                    <ul className="tag-list" style={{ marginTop: 12 }} aria-label="Hizmet etiketleri">
                      {k.etiketler.map((e) => <li key={e}><a href={`${tipIlHref(t, k.ilSlug)}?etiket=${e}`}>{ETIKET_AD.get(e) ?? e}</a></li>)}
                    </ul>
                  ) : null}
                  {k.notlar ? <p className="detail-note">Not: {k.notlar}</p> : null}
                </section>

                <SponsorProfil k={k} />

                {ucretler.length ? (
                  <section className="detail-section" aria-labelledby="price-h">
                    <h2 id="price-h">Ücretler</h2>
                    <ul className="price-list">{ucretler.map((u) => <li key={u}>{u}</li>)}</ul>
                    <p className="detail-note">Ücretler kaynaktan derlendiği tarihe aittir; güncelini yerden teyit edin. Karşılaştırmak için <a href="/masa-tenisi-ucretleri">masa tenisi ücretleri</a> sayfasına bakın.</p>
                  </section>
                ) : null}

                <ReklamAlani yer="detay" />

                {sss.length ? (
                  <section className="detail-section">
                    <Sss items={sss} baslik="Sık sorulanlar" />
                  </section>
                ) : null}

              </div>

              <div className="detail-alt">
                {yakin.length ? (
                  <section className="detail-section" aria-labelledby="near-h">
                    <h2 id="near-h">Yakınındaki yerler</h2>
                    <ul className="mini-grid">
                      {yakin.map(({ x, km }) => (
                        <li className={catClass(x)} key={x.slug}>
                          <a href={kayitHref(x)}><b>{x.ad}</b><span>{tipOf(x).ad}</span><em>{String(km < 10 ? km.toFixed(1) : Math.round(km)).replace(".", ",")} km</em></a>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {ayniTur.length ? (
                  <section className="detail-section" aria-labelledby="same-h">
                    <h2 id="same-h">{k.il} ilindeki diğer {t.kucuk} kayıtları</h2>
                    <ul className="mini-grid">
                      {ayniTur.map((x) => (
                        <li className={catClass(x)} key={x.slug}><a href={kayitHref(x)}><b>{x.ad}</b><span>{yerText(x)}</span>{x.puan != null ? <em>★ {String(x.puan).replace(".", ",")}</em> : null}</a></li>
                      ))}
                    </ul>
                    <p className="d-tumu"><a href={tipIlHref(t, k.ilSlug)}>{k.il}: tüm {t.kucuk} kayıtları →</a></p>
                  </section>
                ) : null}

                <section className="detail-section" aria-labelledby="area-h">
                  <h2 id="area-h">{de(k.il)} başka ne var?</h2>
                  <LinkGrid cat items={[
                    ...(k.ilce && ayniYer.length ? [{ href: ilceHref(k.ilSlug, k.ilceSlug), ad: `${k.ilce}: tüm kayıtlar`, n: ayniYer.length + 1 }] : []),
                    { href: ilHref(k.ilSlug), ad: `${k.il}: tüm kayıtlar`, n: ilList.length },
                    ...(ilList.some(kursVerir) ? [{ href: kursHref(k.ilSlug), ad: `${k.il}: kurs ve özel ders`, n: ilList.filter(kursVerir).length }] : []),
                    ...tipSayim(ilList).filter((x) => x.tip.key !== k.tip).map((x) => ({ href: tipIlHref(x.tip, k.ilSlug), ad: x.tip.ad, n: x.n, c: tipIndex(x.tip.key) })),
                  ]} />
                </section>
              </div>

              <aside className="detail-side" aria-label="İletişim ve konum">
                <section className="side-box">
                  <h2>İletişim ve konum</h2>
                  <dl className="side-facts">
                    {/* Adres, ilk telefon ve kısa saat üstteki kısa bilgilerde; burada yalnızca fazlası */}
                    {telefonlar.length > 1 ? <div><dt>Telefon</dt><dd>{telefonlar.map((x) => { const h = telHref(x); return <span className="side-line" key={x}>{h ? <a href={h}>{x}</a> : x}</span>; })}</dd></div> : null}
                    {k.saatler && k.saatler.length > 90 ? <div><dt>Çalışma saatleri</dt><dd>{k.saatler}</dd></div> : null}
                    {k.web ? <div><dt>Web</dt><dd><a href={webHref} target="_blank" rel={k.sponsor ? "noopener sponsored" : "noopener nofollow"}>{hostOf(k.web)}</a></dd></div> : null}
                    {email ? <div><dt>E-posta</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div> : null}
                    {k.instagram ? <div><dt>Instagram</dt><dd><a href={k.instagram} target="_blank" rel="noopener nofollow">@{k.instagram.replace(/\/$/, "").split("/").pop()}</a></dd></div> : null}
                    {kanallar.map((x) => <div key={x.slug}><dt>{PLATFORM_BY_KEY.get(x.platform)?.ad ?? x.platform}</dt><dd><a href={x.url} target="_blank" rel="noopener nofollow">{x.kullaniciAdi || hostOf(x.url) || x.ad}</a></dd></div>)}
                    {diger.filter(([, v]) => v).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
                  </dl>
                  {hasPin ? (
                    <>
                      <div id="detail-map" role="region" aria-label="Konum haritası" data-lat={k.lat!} data-lng={k.lng!} data-hassasiyet={k.hassasiyet ?? "il"} data-cat={catClass(k).slice(4)} data-title={k.ad} {...(k.sp && k.sp.paket !== "temel" ? { "data-sp": "1" } : {})} />
                      <p className="detail-note">{kesin ? "Konum adres düzeyinde." : HASSASIYET[k.hassasiyet ?? "il"]}</p>
                    </>
                  ) : <p className="detail-note">Bu kaydın konumu bilinmiyor.</p>}
                </section>
                {oneCikan.length ? (
                  <section className="side-box side-sp" aria-label="Bölgede öne çıkan">
                    <p className="side-sp-h">{k.il} bölgesinde öne çıkan</p>
                    {oneCikan.map((x) => <SponsorKart key={x.slug} k={x} yer="rakip-detay" kompakt />)}
                  </section>
                ) : null}
                {sahiplenilebilir(k.tip) ? (
                  <section className="side-box side-sahip" aria-labelledby="sahip-h">
                    {k.sahipDogrulandi ? (
                      <>
                        <p className="side-sahip-h" id="sahip-h">Sahibi tarafından yönetiliyor</p>
                        <p className="detail-note">Bu kaydın bilgilerini işletmenin doğrulanmış sahibi güncelliyor. Sahibiyseniz <a href="/hesabim">hesabınızdan</a> düzenleyebilirsiniz.</p>
                      </>
                    ) : (
                      <>
                        <p className="side-sahip-h" id="sahip-h">Bu kayıt sizin mi?</p>
                        <p className="detail-note">Sahiplenin; adres, saat, ücret ve hizmet bilgilerini kendiniz güncel tutun. Ücretsiz.</p>
                        <a className="btn" href={sahiplenYolu(k.slug)} rel="nofollow">Kaydı sahiplen</a>
                      </>
                    )}
                  </section>
                ) : null}
                {k.kaynakUrl || k.updated ? (
                  <section className="side-box side-source">
                    {k.kaynakUrl ? (
                      <p>Kaynak: <a href={k.kaynakUrl} target="_blank" rel="noopener nofollow">{hostOf(k.kaynakUrl)}</a></p>
                    ) : null}
                    {k.updated ? <p>Son güncelleme: {tarih(k.updated)}</p> : null}
                    <p className="detail-note">Gitmeden ya da kayıt olmadan önce bilgileri yerin kendisinden doğrulayın.</p>
                  </section>
                ) : null}
              </aside>
            </div>
            {/* Telefonda altta sabit: en sık kullanılan üç eylem */}
            <div className="sticky-actions" aria-label="Hızlı eylemler">
              {tel ? <a className="btn primary" href={tel}><PhoneIcon /><span>Ara</span></a> : null}
              <a className={`btn${tel ? "" : " primary"}`} href={mapsLink(k)} target="_blank" rel="noopener nofollow"><PinIcon /><span>{kesin || k.mapsUrl ? "Yol tarifi" : "Haritada ara"}</span></a>
              <button type="button" className="btn" data-share="1"><ShareIcon /><span>Paylaş</span></button>
            </div>
          </article>
        </div>
      </main>

      <SiteFooter />
      {/* Harita kodu detay.js içinde, harita ekrana yaklaşınca yüklenir. */}
      <LegacyScripts src={["/js/common.js", "/js/detay.js"]} />
    </>
  );
}
