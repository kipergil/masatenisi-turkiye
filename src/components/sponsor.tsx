import { ArrowIcon, OutIcon, PinIcon } from "@/components/chrome";
import type { Kayit } from "@/lib/data";
import { kayitHref, tipOf, yerText } from "@/lib/seo";
import { sponsorUrl } from "@/lib/sponsor";
import { tipIndex } from "@/lib/tipler";

/** Görseli olmayan sponsor için türe göre renkli, raketli yer tutucu. */
function Kapak({ k, demo }: { k: Kayit; demo?: boolean }) {
  const src = k.sp?.gorsel;
  return (
    <div className={`spk-kapak cat-${tipIndex(k.tip)}`} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : <span className="spk-yer">{k.ad.slice(0, 1)}</span>}
      {k.sp?.kampanya ? <span className="spk-kampanya">{k.sp.kampanya}</span> : null}
      {demo ? <span className="spk-ornek">Örnek</span> : null}
    </div>
  );
}

/**
 * Vitrin kartı: il, tür ve ana sayfa vitrinlerinde, rakip sayfalarındaki "Bölgede öne çıkan" kutusunda ve
 * rehber yazılarında kullanılır. `yer`, sponsorun kendi analitiğinde görünen UTM kampanya adıdır.
 */
export function SponsorKart({ k, yer, kompakt, demo }: { k: Kayit; yer: string; kompakt?: boolean; demo?: boolean }) {
  const href = demo ? "#" : kayitHref(k);
  const cta = k.sp?.cta;
  return (
    <article className={`spk${kompakt ? " spk--kompakt" : ""} cat-${tipIndex(k.tip)}`}>
      <a className="spk-link" href={href} tabIndex={-1} aria-hidden="true"><Kapak k={k} demo={demo} /></a>
      <div className="spk-govde">
        <p className="spk-ust"><span className="sp-badge">Sponsorlu</span><span className="spk-tur">{tipOf(k).ad}</span></p>
        <h3 className="spk-ad"><a href={href}>{k.ad}</a></h3>
        <p className="spk-yerad"><PinIcon className="org-ico" />{yerText(k)}</p>
        {k.sp?.metin ? <p className="spk-metin">{k.sp.metin}</p> : null}
        <div className="spk-btns">
          {cta ? (cta.url.startsWith("tel:")
            ? <a className="btn primary" href={cta.url}>{cta.metin}</a>
            : <a className="btn primary" href={demo ? "#" : sponsorUrl(cta.url, yer)} target="_blank" rel="noopener sponsored">{cta.metin}<OutIcon /></a>) : null}
          <a className={`btn${cta ? "" : " primary"}`} href={href}>Detay<ArrowIcon /></a>
        </div>
      </div>
    </article>
  );
}

/** Sayfa başındaki vitrin: en çok 3 premium sponsor, her gün sırası değişir. */
export function Vitrin({ list, baslik, yer, id = "scope-vitrin" }: { list: Kayit[]; baslik: string; yer: string; id?: string }) {
  if (!list.length) return null;
  return (
    <section className="vitrin" id={id} aria-label={baslik}>
      <p className="vitrin-h"><span>{baslik}</span><a href="/reklam" className="vitrin-ne">Sponsorlu · Bu nedir?</a></p>
      <div className={`vitrin-grid n${Math.min(list.length, 3)}`}>{list.slice(0, 3).map((k) => <SponsorKart key={k.slug} k={k} yer={yer} />)}</div>
    </section>
  );
}

/** YouTube videosu tıklanana kadar yüklenmez (çerez ve hız için); sonra youtube-nocookie ile oynar. */
export function VideoKutusu({ id, baslik }: { id: string; baslik: string }) {
  return (
    <div className="video" data-yt={id}>
      <button type="button" className="video-btn" aria-label={`Videoyu oynat: ${baslik}`}>
        <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
        <span className="video-play" aria-hidden="true" />
      </button>
      <p className="detail-note">Video YouTube&apos;dan oynatılır; oynatana kadar YouTube&apos;a bağlantı kurulmaz.</p>
    </div>
  );
}

/** Plus ve Premium: detay sayfasında galeri, işletmenin kendi tanıtımı ve video. */
export function SponsorProfil({ k }: { k: Kayit }) {
  const sp = k.sp;
  if (!sp || sp.paket === "temel") return null;
  const galeri = [sp.gorsel, ...sp.galeri].filter((x, i, a) => x && a.indexOf(x) === i);
  const paragraflar = sp.aciklama.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (!galeri.length && !paragraflar.length && !sp.video) return null;
  return (
    <section className="detail-section sp-profil" aria-labelledby="isletme-h">
      <h2 id="isletme-h">İşletmeden <span className="sp-badge">Sponsorlu</span></h2>
      {galeri.length ? (
        <div className="galeri" role="list">
          {galeri.map((g, i) => (
            <a role="listitem" key={g} href={g} target="_blank" rel="noopener" className="galeri-oge">
              <img src={g} alt={`${k.ad}: fotoğraf ${i + 1}`} loading={i ? "lazy" : "eager"} decoding="async" referrerPolicy="no-referrer" />
            </a>
          ))}
        </div>
      ) : null}
      {paragraflar.map((p, i) => <p key={i}>{p}</p>)}
      {sp.video ? <VideoKutusu id={sp.video} baslik={k.ad} /> : null}
      <p className="detail-note">Bu bölüm işletmenin kendi tanıtımıdır.</p>
    </section>
  );
}
