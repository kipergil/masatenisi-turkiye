import type { Metadata } from "next";
import { Crumbs, SiteFooter, SiteNav } from "@/components/chrome";
import { GITHUB_ISSUES, ILETISIM_EPOSTA, REKLAM_ACIK } from "@/lib/reklam";
import { seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: seoTitle("Gizlilik politikası ve çerezler"),
  description: `${SITE_NAME} hangi verileri işler, hangi çerezleri kullanır ve reklamlar nasıl çalışır; KVKK kapsamındaki haklarınız.`,
  alternates: { canonical: "/gizlilik" },
  openGraph: { ...OG, url: "/gizlilik", title: "Gizlilik politikası ve çerezler", images: [OG_IMAGE] },
};

const GUNCELLEME = "29 Aralık 2026";

export default function Gizlilik() {
  return (
    <>
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose">
          <Crumbs items={[{ name: "Keşfet", path: "/" }, { name: "Gizlilik ve çerezler" }]} />
          <h1>Gizlilik politikası ve çerezler</h1>
          <p className="detail-note">Son güncelleme: {GUNCELLEME}</p>

          <h2>Kısaca</h2>
          <ul>
            <li>Sitede üyelik, giriş ya da form yok; adınızı, e-postanızı ya da telefonunuzu istemiyoruz.</li>
            <li>Ziyaret istatistikleri çerezsiz ve kişiyi tanımlamadan tutulur.</li>
            <li>Sitede Google reklamları gösterilebilir. Reklam çerezleri yalnızca izin verirseniz kullanılır.</li>
          </ul>

          <h2>Hangi veriler işlenir?</h2>
          <p><strong>Ziyaret istatistikleri.</strong> Hangi sayfaların ne kadar ziyaret edildiğini görmek için kendi sunucumuzda çalışan Umami kullanılır. Bu araç çerez kullanmaz, IP adresinizi saklamaz ve sizi siteler arasında izlemez.</p>
          <p><strong>Sunucu kayıtları.</strong> Site Vercel üzerinde barındırılır. Her web sunucusu gibi Vercel de güvenlik ve hata ayıklama için istek kayıtlarını (IP adresi, tarayıcı, istenen sayfa) kısa süre tutar.</p>
          <p><strong>Konumunuz.</strong> &quot;Bana en yakın&quot; sıralamasını seçerseniz tarayıcınız konum izni ister. Konum yalnızca tarayıcınızda mesafe hesaplamak için kullanılır; sunucuya gönderilmez ve saklanmaz.</p>
          <p><strong>Üyelik ve kayıt sahiplenme.</strong> Kaydını sahiplenmek isteyen işletme sahipleri ve antrenörler e-posta adresiyle üye olur. Giriş ve hesap yönetimini Clerk (clerk.com) sağlar; şifre tutulmaz, girişte e-postanıza tek kullanımlık bir kod gelir ve oturumunuz için gerekli bir çerez kullanılır. Hesabınızın e-posta adresini, adınızı ve sahiplik başvurunuzda yazdıklarınızı (iletişim bilgileriniz, kaydın size ait olduğunu gösteren açıklamanız) başvurunuzu incelemek ve sonucunu size bildirmek için saklarız. Bu bilgiler yayımlanmaz; yalnızca site yönetimi görür. Onaylanan sahiplerin önerdiği değişiklikler incelendikten sonra kaydın sayfasında yayımlanır. Hesabınızın silinmesini istediğinizde aşağıdaki iletişim yolundan yazmanız yeterli.</p>
          <p><strong>Tarayıcıda saklananlar.</strong> Çerez tercihiniz, bir sonraki ziyarette yeniden sorulmaması için tarayıcınızın yerel deposunda tutulur.</p>

          <h2>Reklamlar ve çerezler</h2>
          <p>
            Sitenin barındırma ve veri derleme masrafları reklamla karşılanabilir. Reklamları Google AdSense sunar.
            {REKLAM_ACIK ? " Sayfanın altındaki bantta seçiminizi yaparsınız:" : " Reklamlar açıldığında sayfanın altında bir bant çıkar ve seçiminizi sorar:"}
          </p>
          <ul>
            <li><strong>Kabul ederseniz</strong> Google ve iş ortakları, ilgi alanlarınıza uygun reklam göstermek ve reklamları ölçmek için çerez ve benzeri teknolojiler kullanabilir.</li>
            <li><strong>Reddederseniz</strong> reklam çerezi kullanılmaz; Google yalnızca sayfanın içeriğine göre, çerezsiz ve kişiselleştirilmemiş reklam gösterir.</li>
          </ul>
          <p>
            Seçiminizi istediğiniz zaman {REKLAM_ACIK ? <>sayfanın altındaki <button type="button" className="linkish" data-cerez-ac="1">Çerez tercihleri</button> bağlantısından</> : "sayfanın altındaki “Çerez tercihleri” bağlantısından"} değiştirebilirsiniz.
            Google&apos;ın verileri nasıl kullandığını <a href="https://policies.google.com/technologies/partner-sites?hl=tr" target="_blank" rel="noopener">Google&apos;ın iş ortağı siteleri sayfasında</a> okuyabilir,
            kişiselleştirilmiş reklamları <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google Reklam Ayarları</a>&apos;ndan kapatabilirsiniz.
            Avrupa Ekonomik Alanı, Birleşik Krallık ya da İsviçre&apos;den bağlanan ziyaretçilere Google&apos;ın kendi izin ekranı da gösterilebilir.
          </p>
          <p>Kayıtların yanında &quot;Sponsorlu&quot; yazanlar, işletmenin ücret karşılığı öne çıkardığı kayıtlardır. Sponsorlu kayıtlar listelerde üstte gösterilir; içerikleri yine işletmenin kendi beyanına dayanır.</p>

          <h2>Kayıtlardaki işletme ve kişi bilgileri</h2>
          <p>Sitedeki kulüp, salon, tesis ve koç bilgileri federasyon ve belediye sayfaları, harita kayıtları ve herkese açık ilanlar gibi açık kaynaklardan derlenir. Her kaydın kaynağı detay sayfasında belirtilir. Bilgilerinizin düzeltilmesini ya da kaldırılmasını istiyorsanız aşağıdaki yoldan bize ulaşın; talebi en kısa sürede yerine getiririz.</p>

          <h2>Haklarınız (KVKK)</h2>
          <p>6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun 11. maddesi uyarınca, hakkınızda veri işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme, düzeltilmesini ya da silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz.</p>

          <h2>İletişim</h2>
          <p>
            {ILETISIM_EPOSTA ? <>Gizlilikle ilgili talepleriniz için <a href={`mailto:${ILETISIM_EPOSTA}`}>{ILETISIM_EPOSTA}</a> adresine yazabilir ya da </> : "Gizlilikle ilgili talepleriniz için "}
            <a href={GITHUB_ISSUES} target="_blank" rel="noopener">GitHub üzerinden bir kayıt açabilirsiniz</a>.
          </p>
          <p><a href="/">← Tüm kayıtlara dön</a></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
