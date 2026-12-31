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

export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <p>
          {children ??
            "Kayıtlar herkese açık kaynaklardan (federasyon ve belediye sayfaları, harita kayıtları, ilanlar) derlenir. Adres, telefon, saat ve ücretler değişmiş ya da hatalı olabilir; gitmeden önce kaynağından ya da arayarak doğrulayın."}
        </p>
        <p>
          {TIPLER.map((t, i) => <span key={t.key}>{i ? " · " : ""}<a href={`/${t.slug}`}>{t.cogul}</a></span>)}
        </p>
        <p><a href="/masa-tenisi-kursu">Masa tenisi kursları ve özel ders</a> · <a href="/masa-tenisi-ucretleri">Masa tenisi ücretleri</a> · <a href="/ucretsiz-masa-tenisi">Ücretsiz masa tenisi</a> · <a href="/cocuklar-icin-masa-tenisi">Çocuklar için masa tenisi</a> · <a href="/veteran-masa-tenisi">Veteran ve yetişkin masa tenisi</a> · <a href="/iller">İl il masa tenisi</a> · <a href="/kanallar">YouTube, Instagram ve siteler</a> · <a href="/rehber">Masa tenisi rehberi</a> · <a href="/rehber/masa-tenisi-kurallari">Masa tenisi kuralları</a> · <a href="/rehber/masa-tenisi-lisansi-nasil-alinir">Lisans nasıl alınır</a> · <a href="/araclar">Diğer masa tenisi araçları</a> · <a href="https://kipergil.github.io/tools/" target="_blank" rel="noopener">Tüm araçlarım</a> · <a href="/hakkinda">Hakkında ve veri kaynakları</a> · <a href="/gizlilik">Gizlilik ve çerezler</a>{ILETISIM_EPOSTA ? <> · <a href="/reklam">Reklam ve sponsorluk</a></> : null}{REKLAM_ACIK ? <> · <button type="button" className="linkish" data-cerez-ac="1" hidden>Çerez tercihleri</button></> : null}</p>
      </div>
    </footer>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(data) }} />;
}

export const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
export const LEAFLET_CLUSTER = "https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.min.js";
