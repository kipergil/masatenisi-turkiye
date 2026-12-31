import { UyeMenusu } from "@/components/uyelik/uye-menusu";
import { ILETISIM_EPOSTA, REKLAM_ACIK } from "@/lib/reklam";
import { safeJson, SITE_NAME, SITE_SLOGAN } from "@/lib/site";
import { TIPLER } from "@/lib/tipler";
import { TUM_ARACLAR_URL } from "@/lib/araclar";

const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const OutIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
);
export const PinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
);
export const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
);
export const ShareIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>
);
export const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.2" {...stroke} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ClockIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const TagIcon = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke} aria-hidden="true"><path d="M20 12.6 12.6 20a2 2 0 0 1-2.8 0L3 13.2V4h9.2l7.8 7.8a2 2 0 0 1 0 2.8z" /><circle cx="8" cy="8.5" r="1.5" /></svg>
);
export const StarIcon = () => (
  <svg className="star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
);

export type NavKey = "liste" | "harita" | "iller" | "kanallar" | "rehber" | "hakkinda" | null;

type Baglanti = { href: string; ad: string; not?: string };

/** Üst ve alt menünün ortak bağlantıları. */
const KURS_LINKLERI: Baglanti[] = [
  { href: "/masa-tenisi-kursu", ad: "Kurslar ve özel ders", not: "İl il kurs veren salon, kulüp ve koçlar" },
  { href: "/masa-tenisi-ucretleri", ad: "Masa tenisi ücretleri", not: "Ders, üyelik ve masa saati fiyatları" },
  { href: "/ucretsiz-masa-tenisi", ad: "Ücretsiz masa tenisi", not: "Belediye ve kamu tesisleri" },
  { href: "/cocuklar-icin-masa-tenisi", ad: "Çocuklar için", not: "Altyapı ve çocuk grupları" },
  { href: "/veteran-masa-tenisi", ad: "Veteran ve yetişkinler", not: "Yetişkin grupları ve veteran kulüpleri" },
];
const ILLER_LINKLERI: [string, string][] = [
  ["istanbul", "İstanbul"], ["ankara", "Ankara"], ["izmir", "İzmir"], ["bursa", "Bursa"],
  ["antalya", "Antalya"], ["eskisehir", "Eskişehir"], ["kocaeli", "Kocaeli"], ["konya", "Konya"],
];
const REHBER_LINKLERI: Baglanti[] = [
  { href: "/rehber/masa-tenisi-kurallari", ad: "Masa tenisi kuralları" },
  { href: "/rehber/masa-tenisi-lisansi-nasil-alinir", ad: "Lisans nasıl alınır" },
  { href: "/rehber/masa-tenisi-ligleri-ve-turnuvalar", ad: "Ligler ve turnuvalar" },
  { href: "/rehber/masa-tenisi-kulubu-nasil-kurulur", ad: "Kulüp nasıl kurulur" },
];
/** Kısa tür adları (menülerde). */
const KISA_TUR: Record<string, string> = {
  ozel_salon: "Salonlar ve akademiler", kulup: "Kulüpler", koc: "Koçlar ve özel ders", kamu_tesisi: "Belediye ve kamu tesisleri",
  federasyon: "İl temsilcilikleri", kafe_mekan: "Kafeler ve mekanlar", universite_okul: "Üniversite ve okullar", magaza: "Mağazalar",
};

const Ok = () => <svg className="sub-ok" viewBox="0 0 24 24" strokeWidth="2.4" {...stroke} aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

function AltMenu({ id, ad, aktif, genis, children }: { id: string; ad: string; aktif?: boolean; genis?: boolean; children: React.ReactNode }) {
  return (
    <li className={"has-sub" + (aktif ? " aktif" : "")}>
      <button type="button" className="sub-ac" aria-expanded="false" aria-controls={id}>{ad}<Ok /></button>
      <div className={"sub" + (genis ? " sub--genis" : "")} id={id}>{children}</div>
    </li>
  );
}

// Açılır menüler: dokunmatik ve klavye için tıklama, dışarı tıklama ve Esc ile kapanma; telefonda menü düğmesi.
const MENU_JS = `(function(){var t=document.currentScript.closest('.topbar');if(!t)return;
function kapat(x){t.querySelectorAll('.has-sub.acik').forEach(function(l){if(l!==x){l.classList.remove('acik');l.querySelector('.sub-ac').setAttribute('aria-expanded','false');}});}
t.addEventListener('click',function(e){var b=e.target.closest('.sub-ac');if(b){var l=b.parentNode,a=!l.classList.contains('acik');kapat(l);l.classList.toggle('acik',a);b.setAttribute('aria-expanded',String(a));return;}
var m=e.target.closest('.nav-ac');if(m){var o=!t.classList.contains('menu-acik');t.classList.toggle('menu-acik',o);m.setAttribute('aria-expanded',String(o));if(!o)kapat();}});
document.addEventListener('click',function(e){if(!t.contains(e.target))kapat();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var l=t.querySelector('.has-sub.acik');kapat();if(l)l.querySelector('.sub-ac').focus();}});})();`;

/** Üst çubuk: marka ve açılır ana menü. `interactive` yalnızca liste sayfalarında: Tüm kayıtlar/Harita yerinde görünüm değiştirir. */
export function SiteNav({ active, interactive }: { active: NavKey; interactive?: boolean }) {
  const nav = (k: Exclude<NavKey, null>) => ({ "data-nav": interactive ? k : undefined, "aria-current": active === k ? ("page" as const) : undefined });
  return (
    <nav className="topbar" aria-label="Ana menü">
      <div className="wrap topbar-inner">
        <a className="brand" href="/"><span className="brand-ball" aria-hidden="true" /><span className="brand-txt"><span className="brand-name">{SITE_NAME}</span><span className="brand-slogan">{SITE_SLOGAN}</span></span></a>
        <button type="button" className="nav-ac" aria-expanded="false" aria-controls="ana-menu" aria-label="Menü">
          <svg viewBox="0 0 24 24" strokeWidth="2.2" {...stroke} aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          <span>Menü</span>
        </button>
        <ul className="menu" id="ana-menu">
          <AltMenu id="m-kesfet" ad="Keşfet" aktif={active === "liste"} genis>
            <ul className="sub-turler">
              {TIPLER.map((t, i) => <li key={t.key}><a href={`/${t.slug}`}><span className={`sub-nokta cat-${i}`} aria-hidden="true" />{KISA_TUR[t.key] ?? t.cogul}</a></li>)}
            </ul>
            <div className="sub-alt"><a href="/" {...nav("liste")}>Tüm kayıtlar</a><a href="/harita">Haritada gör →</a></div>
          </AltMenu>
          <AltMenu id="m-kurs" ad="Kurslar">
            <ul>{KURS_LINKLERI.map((l) => <li key={l.href}><a href={l.href}><b>{l.ad}</b>{l.not ? <small>{l.not}</small> : null}</a></li>)}</ul>
          </AltMenu>
          <AltMenu id="m-iller" ad="İller" aktif={active === "iller"}>
            <ul className="sub-iller">{ILLER_LINKLERI.map(([slug, ad]) => <li key={slug}><a href={`/il/${slug}`}>{ad}</a></li>)}</ul>
            <div className="sub-alt"><a href="/iller" aria-current={active === "iller" ? "page" : undefined}>81 ilin tamamı →</a></div>
          </AltMenu>
          <AltMenu id="m-rehber" ad="Rehber" aktif={active === "rehber" || active === "kanallar" || active === "hakkinda"}>
            <ul>
              {REHBER_LINKLERI.map((l) => <li key={l.href}><a href={l.href}>{l.ad}</a></li>)}
              <li><a href="/kanallar" aria-current={active === "kanallar" ? "page" : undefined}>YouTube, Instagram ve siteler</a></li>
              <li><a href="/hakkinda" aria-current={active === "hakkinda" ? "page" : undefined}>Hakkında ve veri kaynakları</a></li>
            </ul>
            <div className="sub-alt"><a href="/rehber" aria-current={active === "rehber" ? "page" : undefined}>Tüm rehber yazıları →</a></div>
          </AltMenu>
          <li><a className="menu-link" href="/harita" {...nav("harita")}>Harita</a></li>
        </ul>
        <UyeMenusu />
      </div>
      <script dangerouslySetInnerHTML={{ __html: MENU_JS }} />
    </nav>
  );
}

export function Crumbs({ items }: { items: { name: string; path?: string }[] }) {
  return (
    <ol className="crumbs" aria-label="Sayfa yolu">
      {items.map((it, i) => <li key={i}>{it.path ? <a href={it.path}>{it.name}</a> : <span aria-current="page">{it.name}</span>}</li>)}
    </ol>
  );
}

function FootCol({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <nav className="foot-col" aria-label={baslik}>
      <h2 className="foot-h">{baslik}</h2>
      <ul>{children}</ul>
    </nav>
  );
}

export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <a className="brand" href="/"><span className="brand-ball" aria-hidden="true" /><span className="brand-txt"><span className="brand-name">{SITE_NAME}</span><span className="brand-slogan">{SITE_SLOGAN}</span></span></a>
            <p>Kulüpler, salonlar, kamu tesisleri, kafeler ve özel ders veren koçlar; 81 il, ilçe ilçe.</p>
            <a className="foot-cta" href="/harita">Haritada keşfet →</a>
          </div>
          <div className="foot-cols">
            <FootCol baslik="Keşfet">
              {TIPLER.map((t) => <li key={t.key}><a href={`/${t.slug}`}>{KISA_TUR[t.key] ?? t.cogul}</a></li>)}
            </FootCol>
            <FootCol baslik="Kurs ve ücretler">
              {KURS_LINKLERI.map((l) => <li key={l.href}><a href={l.href}>{l.ad}</a></li>)}
            </FootCol>
            <FootCol baslik="Popüler iller">
              {ILLER_LINKLERI.map(([slug, ad]) => <li key={slug}><a href={`/il/${slug}`}>{ad}</a></li>)}
              <li><a href="/iller" className="foot-all">Tüm iller →</a></li>
            </FootCol>
            <FootCol baslik="Rehber">
              <li><a href="/rehber">Tüm rehber yazıları</a></li>
              {REHBER_LINKLERI.map((l) => <li key={l.href}><a href={l.href}>{l.ad}</a></li>)}
              <li><a href="/kanallar">YouTube, Instagram ve siteler</a></li>
            </FootCol>
          </div>
        </div>
        <div className="foot-bottom">
          <p className="foot-note">
            {children ??
              "Kayıtlar herkese açık kaynaklardan (federasyon ve belediye sayfaları, harita kayıtları, ilanlar) derlenir. Adres, telefon, saat ve ücretler değişmiş ya da hatalı olabilir; gitmeden önce kaynağından ya da arayarak doğrulayın."}
          </p>
          <ul className="foot-legal">
            <li><a href="/hakkinda">Hakkında ve veri kaynakları</a></li>
            <li><a href="/gizlilik">Gizlilik ve çerezler</a></li>
            {ILETISIM_EPOSTA ? <li><a href="/reklam">Reklam ve sponsorluk</a></li> : null}
            <li><a href="/araclar">Diğer masa tenisi araçları</a></li>
            <li><a href={TUM_ARACLAR_URL} target="_blank" rel="noopener">Tüm araçlarım</a></li>
            {REKLAM_ACIK ? <li><button type="button" className="linkish" data-cerez-ac="1" hidden>Çerez tercihleri</button></li> : null}
          </ul>
          <p className="foot-copy">© {new Date().getFullYear()} {SITE_NAME}</p>
        </div>
      </div>
    </footer>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(data) }} />;
}

export const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
export const LEAFLET_CLUSTER = "https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.min.js";
