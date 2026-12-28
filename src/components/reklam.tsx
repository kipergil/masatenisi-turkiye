import { ADSENSE_CLIENT, ADSENSE_SLOT, REKLAM_ACIK, type ReklamYeri } from "@/lib/reklam";

/** Yer ayrılmış reklam alanı: reklam gelene kadar sayfa kaymaz, dolmazsa alan kapanır. */
export function ReklamAlani({ yer }: { yer: ReklamYeri }) {
  const slot = ADSENSE_SLOT[yer];
  if (!REKLAM_ACIK || !slot) return null;
  return (
    <aside className={`ad ad--${yer}`} aria-label="Reklam">
      <span className="ad-l">Reklam</span>
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}

/** Consent Mode v2: izin verilene kadar reklam çerezi yok; AdSense bu durumda sınırlı (çerezsiz) reklam gösterir. */
const CONSENT_DEFAULT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
(function(){var c=null;try{c=localStorage.getItem("ttt-cerez")}catch(e){}var g=c==="evet"?"granted":"denied";
gtag("consent","default",{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:"denied",wait_for_update:500});})();`;

export function ReklamBasi() {
  if (!REKLAM_ACIK) return null;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT }} />
      <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" />
    </>
  );
}

export function CerezBandi() {
  if (!REKLAM_ACIK) return null;
  return (
    <>
      <div className="cerez" id="cerez" role="dialog" aria-labelledby="cerez-h" aria-describedby="cerez-p" hidden>
        <p className="cerez-h" id="cerez-h">Çerez tercihi</p>
        <p id="cerez-p">
          Sitenin masrafları reklamla karşılanır. İzin verirseniz Google, size daha uygun reklamlar göstermek için çerez kullanır;
          izin vermezseniz çerezsiz, genel reklamlar görürsünüz. Ayrıntılar <a href="/gizlilik">gizlilik politikasında</a>.
        </p>
        <div className="cerez-btns">
          <button type="button" className="btn" data-cerez-sec="hayir">Reddet</button>
          <button type="button" className="btn primary" data-cerez-sec="evet">Kabul et</button>
        </div>
      </div>
      <script src="/js/reklam.js" defer />
    </>
  );
}
