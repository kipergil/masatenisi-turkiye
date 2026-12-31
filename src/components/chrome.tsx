import { UyeMenusu } from "@/components/uyelik/uye-menusu";
import { ILETISIM_EPOSTA, REKLAM_ACIK } from "@/lib/reklam";
import { safeJson, SITE_NAME, SITE_SLOGAN } from "@/lib/site";
import { TIPLER } from "@/lib/tipler";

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
export const StarIcon = () => (
  <svg className="star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
);

export type NavKey = "liste" | "harita" | "iller" | "kanallar" | "rehber" | "hakkinda" | null;
const NAV: { key: Exclude<NavKey, null>; href: string; label: string }[] = [
  { key: "liste", href: "/", label: "Keşfet" },
  { key: "harita", href: "/harita", label: "Harita" },
  { key: "iller", href: "/iller", label: "İller" },
  { key: "kanallar", href: "/kanallar", label: "Kanallar" },
  { key: "rehber", href: "/rehber", label: "Rehber" },
  { key: "hakkinda", href: "/hakkinda", label: "Hakkında" },
];

/** Üst çubuk: marka ve ana menü. `interactive` yalnızca liste sayfalarında: Keşfet/Harita yerinde görünüm değiştirir. */
export function SiteNav({ active, interactive }: { active: NavKey; interactive?: boolean }) {
  return (
    <nav className="topbar" aria-label="Ana menü">
      <div className="wrap topbar-inner">
        <a className="brand" href="/"><span className="brand-ball" aria-hidden="true" /><span className="brand-txt"><span className="brand-name">{SITE_NAME}</span><span className="brand-slogan">{SITE_SLOGAN}</span></span></a>
        <ul className="menu">
          {NAV.map((n) => (
            <li key={n.key}>
              <a href={n.href} data-nav={interactive ? n.key : undefined} aria-current={active === n.key ? "page" : undefined}>{n.label}</a>
            </li>
          ))}
        </ul>
        <UyeMenusu />
      </div>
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

/** Alt menüde kısa tür adları. */
const FOOT_TUR: Record<string, string> = {
  ozel_salon: "Salonlar ve akademiler", kulup: "Kulüpler", koc: "Koçlar ve özel ders", kamu_tesisi: "Belediye ve kamu tesisleri",
  federasyon: "İl temsilcilikleri", kafe_mekan: "Kafeler ve mekanlar", universite_okul: "Üniversite ve okullar", magaza: "Mağazalar",
};

const FOOT_ILLER: [string, string][] = [
  ["istanbul", "İstanbul"], ["ankara", "Ankara"], ["izmir", "İzmir"], ["bursa", "Bursa"],
  ["antalya", "Antalya"], ["eskisehir", "Eskişehir"], ["kocaeli", "Kocaeli"], ["konya", "Konya"],
];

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
              {TIPLER.map((t) => <li key={t.key}><a href={`/${t.slug}`}>{FOOT_TUR[t.key] ?? t.cogul}</a></li>)}
            </FootCol>
            <FootCol baslik="Kurs ve ücretler">
              <li><a href="/masa-tenisi-kursu">Kurslar ve özel ders</a></li>
              <li><a href="/masa-tenisi-ucretleri">Masa tenisi ücretleri</a></li>
              <li><a href="/ucretsiz-masa-tenisi">Ücretsiz masa tenisi</a></li>
              <li><a href="/cocuklar-icin-masa-tenisi">Çocuklar için</a></li>
              <li><a href="/veteran-masa-tenisi">Veteran ve yetişkinler</a></li>
            </FootCol>
            <FootCol baslik="Popüler iller">
              {FOOT_ILLER.map(([slug, ad]) => <li key={slug}><a href={`/il/${slug}`}>{ad}</a></li>)}
              <li><a href="/iller" className="foot-all">Tüm iller →</a></li>
            </FootCol>
            <FootCol baslik="Rehber">
              <li><a href="/rehber">Tüm rehber yazıları</a></li>
              <li><a href="/rehber/masa-tenisi-kurallari">Masa tenisi kuralları</a></li>
              <li><a href="/rehber/masa-tenisi-lisansi-nasil-alinir">Lisans nasıl alınır</a></li>
              <li><a href="/rehber/masa-tenisi-ligleri-ve-turnuvalar">Ligler ve turnuvalar</a></li>
              <li><a href="/rehber/masa-tenisi-kulubu-nasil-kurulur">Kulüp nasıl kurulur</a></li>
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
            <li><a href="https://kipergil.github.io/tools/" target="_blank" rel="noopener">Tüm araçlarım</a></li>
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
