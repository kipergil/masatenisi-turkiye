import type { Metadata } from "next";
import { Crumbs, SiteFooter, SiteNav } from "@/components/chrome";
import { getKayitlar } from "@/lib/data";
import { ILETISIM_EPOSTA } from "@/lib/reklam";
import { seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE, SITE_NAME } from "@/lib/site";

export const revalidate = 900;

export const metadata: Metadata = {
  title: seoTitle("Reklam ve sponsorlu kayıt"),
  description: `Kulübünüzü, salonunuzu, mağazanızı ya da özel derslerinizi ${SITE_NAME}'de öne çıkarın: sponsorlu kayıt ve reklam seçenekleri.`,
  alternates: { canonical: "/reklam" },
  openGraph: { ...OG, url: "/reklam", title: "Reklam ve sponsorlu kayıt", images: [OG_IMAGE] },
  // İletişim adresi tanımlanana kadar sayfa arama motorlarına kapalıdır.
  ...(ILETISIM_EPOSTA ? {} : { robots: { index: false, follow: true } }),
};

export default async function Reklam() {
  const n = (await getKayitlar()).length;
  const konu = encodeURIComponent(`${SITE_NAME}: sponsorlu kayıt`);
  return (
    <>
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose">
          <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Reklam ve sponsorluk" }]} />
          <h1>Kulübünüzü, salonunuzu ya da derslerinizi öne çıkarın</h1>
          <p>{SITE_NAME}, Türkiye&apos;de masa tenisi oynayacak yer, kurs ve koç arayanların rehberi: 81 ilde {n.toLocaleString("tr")} kayıt, il il ve ilçe ilçe.
            Ziyaretçiler doğrudan &quot;nerede oynarım, kimden ders alırım&quot; sorusuyla geliyor.</p>

          <h2>Sponsorlu kayıt</h2>
          <ul>
            <li>Kaydınız ilinizin, ilçenizin ve türünüzün listelerinde <strong>en üstte</strong> gösterilir.</li>
            <li>Kartta ve detay sayfasında <strong>&quot;Sponsorlu&quot;</strong> etiketi ve öne çıkan bir çerçeve bulunur.</li>
            <li>Detay sayfanızda kısa bir tanıtım metni (ör. &quot;İlk ders ücretsiz&quot;) ve web sitenize doğrudan bağlantı yer alır.</li>
            <li>Adres, telefon, saat ve ücret bilgileriniz sizin verdiğiniz güncel bilgilerle tamamlanır.</li>
          </ul>
          <p>Sponsorluk aylık ya da yıllık olabilir; süre bitince kayıt kendiliğinden normal sırasına döner. Sponsorlu olmayan kayıtlar da sitede ücretsiz kalmaya devam eder.</p>

          <h2>Kimler için?</h2>
          <p>Özel masa tenisi salonları ve akademiler, kulüpler, özel ders veren antrenörler, masa tenisi malzemesi satan mağazalar ve masa tenisi masası olan kafeler.</p>

          <h2>İletişim</h2>
          {ILETISIM_EPOSTA ? (
            <p>Fiyat ve uygunluk için <a href={`mailto:${ILETISIM_EPOSTA}?subject=${konu}`}>{ILETISIM_EPOSTA}</a> adresine işletmenizin adını ve ilini yazın.</p>
          ) : (
            <p>İletişim adresi yakında eklenecek.</p>
          )}
          <p className="detail-note">Sponsorlu kayıtlar sitede ve <a href="/gizlilik">gizlilik politikasında</a> açıkça belirtilir; arama motorlarına giden bağlantıları reklam olarak işaretlenir.</p>
          <p><a href="/">← Tüm kayıtlara dön</a></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
