import type { Metadata } from "next";
import { SiteFooter, SiteNav } from "@/components/chrome";

export const metadata: Metadata = { title: "Sayfa bulunamadı", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap">
          <div className="empty notfound">
            <p className="notfound-code" aria-hidden="true">404</p>
            <h1>Bu sayfayı bulamadık</h1>
            <p>Bağlantı eski ya da yanlış yazılmış olabilir. Tüm kayıtlara ya da il listesine göz atın.</p>
            <p><a className="btn primary" href="/">Tüm kayıtlar</a> <a className="btn" href="/iller">İller</a></p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
