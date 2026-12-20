import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd, LEAFLET, OutIcon, PhoneIcon, PinIcon, ShareIcon, SiteFooter, SiteNav, StarIcon } from "@/components/chrome";
import { catClass } from "@/components/kayit-list";
import { LegacyScripts } from "@/components/legacy-scripts";
import { type Kayit, getKayit, getKayitlar } from "@/lib/data";
import {
  breadcrumbJsonLd, clip, de, hizmetListesi, hostOf, ilHref, ilceHref, kayitDescription, kayitHref, kayitJsonLd, mapsLink, mesafe,
  telHref, tipHref, tipIlHref, tipOf, yerText,
} from "@/lib/seo";
import { OG, OG_IMAGE, abs } from "@/lib/site";
import { ETIKET_AD, TIP_BY_SLUG } from "@/lib/tipler";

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
  const title = clip(`${k.ad} · ${yerText(k)}`, 70);
  const description = kayitDescription(k);
  return {
    title,
    description,
    alternates: { canonical: kayitHref(k) },
    openGraph: { ...OG, type: "website", url: kayitHref(k), title: k.ad, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: k.ad, description },
  };
}

const HASSASIYET: Record<string, string> = {
  mahalle: "Tam adres haritada bulunamadı; daire mahalle merkezini gösterir.",
  ilce: "Bu kaydın tam adresi bilinmiyor; daire ilçe merkezini gösterir.",
  il: "Bu kaydın adresi ve ilçesi bilinmiyor; daire il merkezini gösterir.",
};

export default async function KayitPage({ params }: Props) {
  const k = await load(params);
  if (!k) notFound();
  const t = tipOf(k);
  const url = abs(kayitHref(k));
  const all = await getKayitlar();
  const hasPin = k.lat != null && k.lng != null;
  const kesin = k.hassasiyet === "adres";
  const tel = telHref(k.telefon);
  const hizmetler = hizmetListesi(k);
  const ayniYer = all.filter((x) => x.slug !== k.slug && x.ilSlug === k.ilSlug && (!k.ilceSlug || x.ilceSlug === k.ilceSlug));
  const yakin = kesin
    ? all
        .filter((x) => x.slug !== k.slug && x.hassasiyet === "adres" && x.lat != null && x.lng != null)
        .map((x) => ({ x, km: mesafe({ lat: k.lat!, lng: k.lng! }, { lat: x.lat!, lng: x.lng! }) }))
        .filter((y) => y.km <= 25)
        .sort((a, b) => a.km - b.km)
        .slice(0, 6)
    : [];
  const ayniTur = all.filter((x) => x.slug !== k.slug && x.tip === k.tip && x.ilSlug === k.ilSlug).slice(0, 6);
  const facts: [string, React.ReactNode][] = [
    ["Tür", <a href={tipHref(t)} key="t">{t.ad}</a>],
    ["İl / ilçe", <><a href={ilHref(k.ilSlug)}>{k.il}</a>{k.ilce ? <> / <a href={ilceHref(k.ilSlug, k.ilceSlug)}>{k.ilce}</a></> : " (ilçe bilinmiyor)"}</>],
    ["Adres", k.adres],
    ["Telefon", tel ? <a href={tel}>{k.telefon}</a> : k.telefon],
    ["E-posta", k.email && /^[^\s;,]+@[^\s;,]+$/.test(k.email) ? <a href={`mailto:${k.email}`}>{k.email}</a> : k.email],
    ["Web", k.web ? <a href={k.web} target="_blank" rel="noopener nofollow">{hostOf(k.web)}</a> : ""],
    ["Instagram", k.instagram ? <a href={k.instagram} target="_blank" rel="noopener nofollow">@{k.instagram.replace(/\/$/, "").split("/").pop()}</a> : ""],
    ["Çalışma saatleri", k.saatler],
    [k.tip === "federasyon" ? "Yetkili" : "Antrenörler", k.kocAdlari],
    ["Ücret", k.ucret],
    ["Yaş / seviye", k.yasSeviye],
    ["Google puanı", k.puan != null ? <><StarIcon /> {String(k.puan).replace(".", ",")}{k.yorum != null ? ` (${k.yorum} yorum)` : ""}</> : ""],
    ["Bölge", k.bolge],
  ];
  const crumbs = [
    { name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }, { name: k.il, path: tipIlHref(t, k.ilSlug) }, { name: k.ad, path: kayitHref(k) },
  ];

  return (
    <>
      <JsonLd data={[kayitJsonLd(k, url), breadcrumbJsonLd(crumbs)]} />
      <a className="skip-link" href="#content">Kayda geç</a>
      <header className="site-header"><SiteNav active={null} /></header>

      <main id="content" tabIndex={-1}>
        <div className="wrap">
          <Crumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))} />
          <article className={`detail ${catClass(k)}`}>
            <header className="detail-head">
              <div className="detail-badges">
                <a className="org-btn" href={k.ilce ? ilceHref(k.ilSlug, k.ilceSlug) : ilHref(k.ilSlug)} title={`${yerText(k)} kayıtlarını göster`}>
                  <PinIcon className="org-ico" /><span className="visually-hidden">Konum: </span><span>{yerText(k)}</span>
                </a>
                <span className="tag">{t.ad}</span>
              </div>
              <h1 className="detail-title">{k.ad}</h1>
              {k.adres ? <p className="detail-place"><span>{k.adres}</span></p> : null}
              {k.saatler ? <p className="detail-when">{k.saatler}</p> : null}
            </header>

            <div className="detail-actions">
              {tel ? <a className="btn primary" style={{ marginLeft: 0 }} href={tel}><PhoneIcon /><span>{k.telefon.split(/[;,]/)[0]!.trim()}</span></a> : null}
              <a className="btn" href={mapsLink(k)} target="_blank" rel="noopener nofollow"><PinIcon /><span>{kesin || k.mapsUrl ? "Yol tarifi" : "Google Haritalar'da ara"}</span></a>
              <button type="button" className="btn" id="share"><ShareIcon /><span>Paylaş</span></button>
              <span className="share-status" id="share-status" role="status" />
            </div>

            <div className="detail-grid">
              <section className="detail-section" aria-labelledby="about-h">
                <h2 id="about-h">Hakkında</h2>
                <p className="detail-summary">
                  {k.ad}, {de(yerText(k))} {k.tip === "koc" ? "masa tenisi dersi veren bir koç" : `bulunan bir ${t.ad.toLocaleLowerCase("tr")}`} olarak kayıtlı.
                  {hizmetler.length ? ` Öne çıkan hizmetler: ${hizmetler.slice(0, 6).join(", ")}.` : ""}
                </p>
                {k.etiketler.length ? (
                  <ul className="tag-list" style={{ marginTop: 12 }} aria-label="Hizmet etiketleri">
                    {k.etiketler.map((e) => <li key={e}><a href={`${tipIlHref(t, k.ilSlug)}?etiket=${e}`}>{ETIKET_AD.get(e) ?? e}</a></li>)}
                  </ul>
                ) : null}
                {k.notlar ? (
                  <>
                    <h2 style={{ marginTop: 22 }}>Notlar</h2>
                    <p className="detail-summary">{k.notlar}</p>
                  </>
                ) : null}
              </section>
              <section className="detail-section" aria-labelledby="facts-h">
                <h2 id="facts-h">Bilgiler</h2>
                <dl className="detail-facts">
                  {facts.filter(([, v]) => v).map(([l, v]) => (
                    <div className="fact" key={l}><dt>{l}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
              </section>
            </div>

            {k.kaynakUrl ? (
              <div className="detail-cta">
                <a className="cta-original" href={k.kaynakUrl} target="_blank" rel="noopener nofollow">
                  <span className="cta-main">Kaynağı aç<OutIcon /></span>
                  <span className="cta-host">{hostOf(k.kaynakUrl)}</span>
                </a>
                <p className="cta-note">Bu kayıttaki bilgiler bu sayfadan derlendi. Gitmeden ya da kayıt olmadan önce güncel halini oradan doğrulayın.</p>
              </div>
            ) : null}

            <section className="detail-section" aria-labelledby="where-h">
              <h2 id="where-h">Konum</h2>
              {hasPin ? (
                <>
                  <div id="detail-map" role="region" aria-label="Konum haritası" data-lat={k.lat!} data-lng={k.lng!} data-hassasiyet={k.hassasiyet ?? "il"} data-cat={catClass(k).slice(4)} data-title={k.ad} />
                  {!kesin ? <p className="detail-note">{HASSASIYET[k.hassasiyet ?? "il"]}</p> : null}
                </>
              ) : <p className="muted">Bu kaydın konumu bilinmiyor.</p>}
            </section>

            {yakin.length ? (
              <section className="detail-section" aria-labelledby="near-h">
                <h2 id="near-h">Yakınındaki kayıtlar</h2>
                <ul className="more-list">
                  {yakin.map(({ x, km }) => (
                    <li className={catClass(x)} key={x.slug}>
                      <a href={kayitHref(x)}>{x.ad}</a>
                      <span>{tipOf(x).ad} · {String(km < 10 ? km.toFixed(1) : Math.round(km)).replace(".", ",")} km</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {ayniTur.length ? (
              <section className="detail-section" aria-labelledby="same-h">
                <h2 id="same-h">{k.il} ilindeki diğer {t.kucuk} kayıtları</h2>
                <ul className="more-list">
                  {ayniTur.map((x) => (
                    <li className={catClass(x)} key={x.slug}><a href={kayitHref(x)}>{x.ad}</a><span>{yerText(x)}</span></li>
                  ))}
                  <li className="more-all"><a href={tipIlHref(t, k.ilSlug)}>{k.il}: tüm {t.kucuk} kayıtları</a></li>
                </ul>
              </section>
            ) : null}

            {ayniYer.length ? (
              <section className="detail-section" aria-labelledby="area-h">
                <h2 id="area-h">{de(yerText(k))} masa tenisi</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {yerText(k)} için {ayniYer.length + 1} kayıt var.{" "}
                  <a href={k.ilce ? ilceHref(k.ilSlug, k.ilceSlug) : ilHref(k.ilSlug)}>Hepsini listede ve haritada görün</a>.
                </p>
              </section>
            ) : null}
          </article>
        </div>
      </main>

      <SiteFooter />
      <LegacyScripts src={hasPin ? [LEAFLET, "/js/common.js", "/js/detay.js"] : ["/js/common.js", "/js/detay.js"]} />
    </>
  );
}
