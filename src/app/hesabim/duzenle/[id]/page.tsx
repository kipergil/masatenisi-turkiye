import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DuzenlemeFormu } from "@/components/uyelik/duzenleme-formu";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";
import { aktifUye } from "@/lib/uyelik/oturum";
import { alanlarFor, girisYolu } from "@/lib/uyelik/sabitler";
import { kayitHam, talebinDuzenlemeleri, talepGetir } from "@/lib/uyelik/veri";

export const metadata: Metadata = { title: "Kaydı düzenle", robots: { index: false, follow: false } };

export default async function Duzenle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu(`/hesabim/duzenle/${id}`));
  const t = await talepGetir(Number(id));
  if (!t || t.uye !== uye.id) notFound();
  if (t.durum !== "onaylandi") redirect("/hesabim");
  const [ham, duzenlemeler] = await Promise.all([kayitHam(t.kayit_slug), talebinDuzenlemeleri(t.id)]);
  if (!ham) notFound();
  const alanlar = alanlarFor(String(ham.tip ?? ""));
  const bekleyen = duzenlemeler.find((x) => x.durum === "bekliyor");
  // Bekleyen değişiklik varsa form onun değerleriyle açılır; gönderilince onun yerine geçer.
  const degerler = Object.fromEntries(alanlar.map((a) => [a.alan, bekleyen?.degisiklikler?.[a.alan]?.yeni ?? (ham[a.alan] == null ? "" : String(ham[a.alan]))]));

  return (
    <UyelikSayfasi baslik={`${t.kayit_ad}: bilgileri düzenle`} yol={[{ name: "Hesabım", path: "/hesabim" }, { name: "Düzenle" }]}>
      <p className="uyelik-lede">
        Değişiklikleriniz kısa bir kontrolden sonra yayına alınır; onaylanınca e-postayla haber veririz. Tür, il ve ilçe, harita konumu
        ve Google puanı bu formdan değişmez; bunlar için bize yazın.
      </p>
      {bekleyen ? <p className="uf-bilgi" role="status">Onay bekleyen değişiklikleriniz var; form onlarla açıldı. Yeniden gönderirseniz bekleyen değişikliğin yerine geçer.</p> : null}
      <p><a href={t.kayit_url}>Sayfayı görüntüle ↗</a></p>
      <DuzenlemeFormu talepId={t.id} alanlar={alanlar} degerler={degerler} bekleyen={bekleyen ? Object.keys(bekleyen.degisiklikler ?? {}) : []} />
    </UyelikSayfasi>
  );
}
