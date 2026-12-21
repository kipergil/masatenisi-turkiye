import { Crumbs, JsonLd, type NavKey, SiteFooter, SiteNav } from "@/components/chrome";
import { KayitList } from "@/components/kayit-list";
import { LegacyScripts } from "@/components/legacy-scripts";
import type { Kayit } from "@/lib/data";
import { kursHref } from "@/lib/kurs";
import { TIPLER, tipIndex } from "@/lib/tipler";

export type View = "liste" | "harita";

export interface FeedProps {
  view: View;
  /** Sayfanın sabit kapsamı; tarayıcıdaki filtreler buradan başlar. */
  scope?: { tip?: string; il?: string; ilce?: string; kapsam?: "kurs" };
  nav: NavKey;
  h1: React.ReactNode;
  lead: string;
  crumbs?: { name: string; path?: string }[];
  /** Büyük kahraman alanındaki sayılar (yalnızca ana sayfa) */
  kpis?: { num: number; label: string; href?: string }[];
  /** Kapsamdaki kayıtlar, önerilen sırada */
  list: Kayit[];
  /** Sunucuda en fazla kaç kayıt çizilsin (gerisi için app.js ya da tür sayfaları) */
  ssrLimit?: number;
  heading: string;
  subheading: string;
  jsonLd: unknown[];
  /** Listenin üstündeki giriş metni (il sayfaları) */
  intro?: React.ReactNode;
  /** Listenin altındaki kalıcı içerik: tanıtım, bağlantılar, SSS */
  children?: React.ReactNode;
  /** Uzun listelerin sunucudaki sayfaları: tarayıcıda app.js bunun yerine "daha fazla göster" koyar. */
  pager?: { current: number; total: number; href: (n: number) => string };
  /** Arama, süzgeç ve betik olmadan düz liste (2. ve sonraki sayfalar) */
  duz?: boolean;
}

function Pager({ current, total, href }: NonNullable<FeedProps["pager"]>) {
  if (total <= 1) return null;
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <nav className="pager" aria-label="Sayfalar">
      {current > 1 ? <a href={href(current - 1)} rel="prev">← Önceki</a> : null}
      {pages.map((n) => (n === current
        ? <span key={n} aria-current="page">{n}</span>
        : <a key={n} href={href(n)}>{n}</a>))}
      {current < total ? <a href={href(current + 1)} rel="next">Sonraki →</a> : null}
    </nav>
  );
}

// Harita kütüphanesi burada yüklenmez: app.js, harita görünümü açılınca common.js üzerinden yükler.
const SCRIPTS = ["/js/common.js", "/js/app.js"];

/** Liste ve harita tek sayfayı paylaşır; ana sayfa, tür, il ve ilçe sayfalarının hepsi bunu kullanır. */
export function Feed(p: FeedProps) {
  const scope = p.scope ?? {};
  const shown = p.ssrLimit ? p.list.slice(0, p.ssrLimit) : p.list;
  return (
    <>
      <JsonLd data={p.jsonLd} />
      <a className="skip-link" href="#results">Sonuçlara geç</a>
      <header className="site-header">
        <SiteNav active={p.nav} interactive />
        <div className={`hero${p.kpis ? "" : " hero--compact"}`}>
          <div className="wrap hero-inner">
            {p.crumbs ? <Crumbs items={p.crumbs} /> : null}
            <h1 className="hero-title">{p.h1}</h1>
            <p className="tagline">{p.lead}</p>
            {p.kpis ? (
              <ul className="kpis" aria-label="Bir bakışta">
                {p.kpis.map((k) => (
                  <li key={k.label}>
                    {k.href
                      ? <a className="kpi" href={k.href}><span className="kpi-num">{k.num}</span><span className="kpi-label">{k.label}</span></a>
                      : <span className="kpi"><span className="kpi-num">{k.num}</span><span className="kpi-label">{k.label}</span></span>}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <span className="hero-ball" aria-hidden="true" />
        </div>
      </header>

      {p.duz ? null : <div className="controls" id="controls">
        <div className="wrap">
          <div className="controls-row">
            <div className="search" role="search">
              <label htmlFor="q" className="visually-hidden">Kayıtlarda ara</label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input id="q" type="search" placeholder="Kulüp, salon, koç, ilçe ya da hizmet ara" autoComplete="off" enterKeyHint="search" />
              <button type="button" className="icon-btn" id="q-clear" aria-label="Aramayı temizle" hidden>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div className="seg" role="group" aria-label="Görünüm">
              <button type="button" data-view="liste" aria-pressed={p.view === "liste"}>Liste</button>
              <button type="button" data-view="harita" aria-pressed={p.view === "harita"}>Harita</button>
            </div>
            {/* Dar ekranda süzgeçler bu düğmenin arkasında katlanır; app.js açar ve seçili süzgeç sayısını yazar. */}
            <button type="button" className="filters-toggle" id="filters-toggle" aria-expanded="false" aria-controls="filters" hidden>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
              <span id="filters-toggle-label">Süzgeçler</span>
            </button>
          </div>
          <div className="filters" id="filters">
            {/* app.js bunu sayılı filtrelerle değiştirir; o zamana kadar tür sayfalarına düz bağlantılar */}
            <div className="chips" role="group" aria-label="Tür">
              {TIPLER.map((t) => (
                <a className={`chip cat cat-${tipIndex(t.key)}`} href={scope.kapsam ? `${kursHref(scope.il)}?tur=${t.key}` : scope.il ? `/${t.slug}/${scope.il}` : `/${t.slug}`} aria-current={scope.tip === t.key ? "page" : undefined} key={t.key}>
                  <span className="dot" aria-hidden="true" /><span>{t.ad}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      }
      <main id="results" tabIndex={-1} data-view={p.view} data-tip={scope.tip ?? ""} data-il={scope.il ?? ""} data-ilce={scope.ilce ?? ""} data-kapsam={scope.kapsam ?? ""}>
        <div className="wrap">
          {p.intro ? <div className="intro" id="scope-intro">{p.intro}</div> : null}
          <div className="results-head">
            <h2 id="heading" aria-live="polite">{p.heading}</h2>
            <p className="results-sub" id="subheading">{p.subheading}</p>
          </div>
          <section id="view-list" hidden={p.view !== "liste"}>
            <KayitList
              list={shown}
              more={!p.pager && shown.length < p.list.length ? { href: "/iller", label: `Tüm ${p.list.length} kaydı il il görün` } : undefined}
            />
            {p.pager ? <Pager {...p.pager} /> : null}
          </section>
          <section id="view-map" hidden={p.view !== "harita"}>
            <div id="map" role="region" aria-label="Kayıtların haritası" />
            <p className="map-note" id="map-note" />
          </section>
          {p.children ? <div className="info" id="scope-info">{p.children}</div> : null}
        </div>
      </main>

      <SiteFooter />
      {p.duz ? null : <LegacyScripts src={SCRIPTS} />}
    </>
  );
}
