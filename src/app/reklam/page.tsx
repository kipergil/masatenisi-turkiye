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

          <h2>Paketler</h2>
          <div className="paket-tablo">
            <table>
              <thead><tr><th>Ne kazanırsınız?</th><th>Temel</th><th>Plus</th><th>Premium</th></tr></thead>
              <tbody>
                <tr><td>İlinizin, ilçenizin ve türünüzün listelerinde en üstte</td><td>✓</td><td>✓</td><td>✓</td></tr>
                <tr><td>&quot;Sponsorlu&quot; etiketi ve vurgulu kart</td><td>✓</td><td>✓</td><td>✓</td></tr>
                <tr><td>Detay sayfasında tek satırlık tanıtım, web sitenize bağlantı</td><td>✓</td><td>✓</td><td>✓</td></tr>
                <tr><td>Zengin liste kartı: fotoğraf, kampanya şeridi (&quot;İlk ders ücretsiz&quot;) ve kendi düğmeniz (WhatsApp, rezervasyon, arama)</td><td></td><td>✓</td><td>✓</td></tr>
                <tr><td>Haritada büyük, altın çerçeveli pin; bulunduğunuz küme de altınla işaretlenir</td><td></td><td>✓</td><td>✓</td></tr>
                <tr><td>Genişletilmiş profil: fotoğraf galerisi, kendi tanıtım metniniz, YouTube videonuz</td><td></td><td>✓</td><td>✓</td></tr>
                <tr><td>Ana sayfa, il ve ilçe sayfalarının başındaki &quot;Öne çıkanlar&quot; vitrini</td><td></td><td></td><td>✓</td></tr>
                <tr><td>İlinizdeki diğer kulüp, salon ve koçların sayfalarında &quot;Bölgede öne çıkan&quot; kutusu</td><td></td><td></td><td>✓</td></tr>
                <tr><td>Rehber yazılarının sonunda &quot;Bu konuda öne çıkanlar&quot;</td><td></td><td></td><td>✓</td></tr>
              </tbody>
            </table>
          </div>
          <p>Bir yerleşimde birden çok sponsor varsa sıra her gün değişir; herkes eşit süre önde görünür. Web sitenize giden bağlantılar <code>utm_source=masatenisirehberi</code> ile işaretlenir, böylece kendi analitiğinizde buradan gelen ziyaretçileri görürsünüz. Adres, telefon, saat ve ücret bilgileriniz sizin verdiğiniz güncel bilgilerle tamamlanır.</p>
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
