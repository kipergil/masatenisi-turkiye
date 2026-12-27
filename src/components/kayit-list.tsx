import { ArrowIcon, PhoneIcon, PinIcon, StarIcon } from "@/components/chrome";
import type { Kayit } from "@/lib/data";
import { clip, ilHref, ilceHref, kayitHref, telHref, tipOf, yerText } from "@/lib/seo";
import { tipIndex } from "@/lib/tipler";
import { sponsorUrl } from "@/lib/sponsor";

export const catClass = (k: Pick<Kayit, "tip">) => `cat-${tipIndex(k.tip)}`;
const tr = (n: number) => String(n).replace(".", ",");

/** Bir kayıt kartı. public/js/app.js içindeki rowHTML ile aynı işaretleme. */
export function Row({ k }: { k: Kayit }) {
  const t = tipOf(k);
  const tel = telHref(k.telefon);
  const hizmet = k.hizmetler.split(";").map((x) => x.trim()).filter(Boolean).join(" · ");
  const facts: [string, string][] = [
    [k.tip === "federasyon" ? "Yetkili" : "Antrenör", clip(k.kocAdlari, 90)],
    ["Saatler", clip(k.saatler, 70)],
    ["Ücret", clip(k.ucret, 90)],
    ["Yaş / seviye", clip(k.yasSeviye, 60)],
  ];
  const plus = k.sp && k.sp.paket !== "temel" ? k.sp : null;
  return (
    <article className={`row ${catClass(k)}${k.sponsor ? " row--sp" : ""}${plus ? " row--plus" : ""}`}>
      <p className="row-org">
        <a className="org-btn" href={k.ilce ? ilceHref(k.ilSlug, k.ilceSlug) : ilHref(k.ilSlug)} title={`${yerText(k)} kayıtlarını göster`}>
          <PinIcon className="org-ico" /><span className="visually-hidden">Konum: </span><span>{yerText(k)}</span>
        </a>
      </p>
      <div className="row-when">
        <span className="tag">{t.ad}</span>
        {k.sponsor ? <span className="sp-badge" title="Ücretli öne çıkarma">Sponsorlu</span> : null}
        {k.puan != null ? (
          <span className="row-rate" title="Google puanı"><StarIcon />{tr(k.puan)}{k.yorum != null ? <> <small>({k.yorum})</small></> : null}</span>
        ) : null}
      </div>
      <div className="row-body">
        {plus && (plus.gorsel || plus.kampanya) ? (
          <a className="row-thumb" href={kayitHref(k)} tabIndex={-1} aria-hidden="true">
            {plus.gorsel ? <img src={plus.gorsel} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : null}
            {plus.kampanya ? <span className="spk-kampanya">{plus.kampanya}</span> : null}
          </a>
        ) : null}
        <h3 className="row-title"><a href={kayitHref(k)}>{k.ad}</a></h3>
        {plus?.metin ? <p className="row-sp-metin">{plus.metin}</p> : null}
        {k.adres ? <p className="row-venue"><span>{k.adres}</span></p> : null}
        {hizmet ? <p className="row-span">{clip(hizmet, 140)}</p> : null}
        {facts.some(([, v]) => v) ? (
          <ul className="facts">{facts.filter(([, v]) => v).map(([l, v]) => <li key={l}><b>{l}</b> {v}</li>)}</ul>
        ) : null}
        <div className="actions">
          {plus?.cta ? <a className="btn sp-cta" href={sponsorUrl(plus.cta.url, "liste-kart")} {...(plus.cta.url.startsWith("tel:") ? {} : { target: "_blank", rel: "noopener sponsored" })}>{plus.cta.metin}</a> : null}
          {tel ? <a className="btn" href={tel}><PhoneIcon /><span className="long">{k.telefon.split(/[;,]/)[0]!.trim()}</span><span className="short">Ara</span></a> : null}
          <a className="btn primary" href={kayitHref(k)} aria-label={`Detay: ${k.ad}`}>Detay<ArrowIcon /></a>
        </div>
      </div>
    </article>
  );
}

/**
 * Kayıtlar düz HTML olarak, etkileşimli listenin çizildiği yerde. Arama motorları ve JavaScript'siz
 * ziyaretçiler her kaydı ve sayfasının bağlantısını görür; app.js yüklenince yerine süzülebilir liste gelir.
 */
export function KayitList({ list, more }: { list: Kayit[]; more?: { href: string; label: string } }) {
  if (!list.length) return <div className="empty"><p>Bu sayfada henüz kayıt yok.</p></div>;
  return (
    <>
      <div className="feed">{list.map((k) => <Row k={k} key={k.slug} />)}</div>
      {more ? <p className="more"><a className="btn primary" href={more.href}>{more.label}</a></p> : null}
    </>
  );
}
