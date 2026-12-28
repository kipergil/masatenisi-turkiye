import { ADSENSE_CLIENT, ADSENSE_SLOT, GTM_ID, IZIN_GEREKLI, REKLAM_ACIK, type ReklamYeri } from "@/lib/reklam";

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

/** Consent Mode v2: izin verilene kadar reklam ve analiz çerezi yok; Google etiketleri bu durumda çerezsiz çalışır. */
const CONSENT_DEFAULT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
(function(){var c=null;try{c=localStorage.getItem("ttt-cerez")}catch(e){}var g=c==="evet"?"granted":"denied";
gtag("consent","default",{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,wait_for_update:500});gtag("js",new Date());})();`;

/** Google'ın standart GTM yükleyicisi: etiket, izin varsayılanından sonra aynı betikten eklenir, sıra hiç değişmez. */
const gtmYukle = (gtmId: string) => `dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});
(function(){var j=document.createElement("script");j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id=${gtmId}";document.head.appendChild(j);})();`;

export function ReklamBasi() {
  if (!IZIN_GEREKLI) return null;
  return (
    <>
      {/* Önce izin varsayılanı, sonra Google etiketi: GTM izin durumunu ilk yüklemede bilir. */}
      <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT + (GTM_ID ? gtmYukle(GTM_ID) : "") }} />
      {REKLAM_ACIK ? <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" /> : null}
    </>
  );
}

/** GTM'nin JavaScript kapalıyken kullandığı yedek; body'nin hemen başında olmalı. */
export function GtmNoscript() {
  if (!GTM_ID) return null;
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
    </noscript>
  );
}

export function CerezBandi() {
  if (!IZIN_GEREKLI) return null;
  return (
    <>
      <div className="cerez" id="cerez" role="dialog" aria-labelledby="cerez-h" aria-describedby="cerez-p" hidden>
        <p className="cerez-h" id="cerez-h">Çerez tercihi</p>
        <p id="cerez-p">
          {REKLAM_ACIK
            ? "Sitenin masrafları reklamla karşılanır. İzin verirseniz Google, ziyaret istatistikleri ve size daha uygun reklamlar için çerez kullanır; izin vermezseniz çerezsiz, genel reklamlar görürsünüz."
            : "Siteyi geliştirmek için Google'ın ziyaret istatistiklerini kullanıyoruz. İzin verirseniz bunun için çerez kullanılır; izin vermezseniz çerez kullanılmaz."}{" "}
          Ayrıntılar <a href="/gizlilik">gizlilik politikasında</a>.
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
