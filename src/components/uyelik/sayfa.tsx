import { Crumbs, SiteFooter, SiteNav } from "@/components/chrome";

/** Üyelik sayfalarının ortak iskeleti. */
export function UyelikSayfasi({ baslik, yol, children, genis }: { baslik: string; yol: { name: string; path?: string }[]; children: React.ReactNode; genis?: boolean }) {
  return (
    <>
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className={`wrap uyelik${genis ? " uyelik--genis" : ""}`}>
          <Crumbs items={[{ name: "Keşfet", path: "/" }, ...yol]} />
          <h1>{baslik}</h1>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
