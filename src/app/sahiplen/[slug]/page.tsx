import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TalepFormu } from "@/components/uyelik/talep-formu";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";
import { getKayit } from "@/lib/data";
import { kayitHref } from "@/lib/seo";
import { aktifUye } from "@/lib/uyelik/oturum";
import { girisYolu, iliskiSecenekleri, sahiplenilebilir, sahiplenYolu } from "@/lib/uyelik/sabitler";
import { kaydinSahipleri, uyeninTalepleri } from "@/lib/uyelik/veri";

export const metadata: Metadata = { title: "Kaydı sahiplenin", robots: { index: false, follow: false } };

export default async function Sahiplen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = await getKayit(decodeURIComponent(slug));
  if (!k || !sahiplenilebilir(k.tip)) notFound();
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu(sahiplenYolu(k.slug)));
  const talepler = await uyeninTalepleri(uye.id);
  if (talepler.some((t) => t.kayit_slug === k.slug && (t.durum === "bekliyor" || t.durum === "onaylandi"))) redirect("/hesabim");
  const sahipli = (await kaydinSahipleri(k.slug)).length > 0;
  const yol = [{ name: k.ad, path: kayitHref(k) }, { name: "Sahiplen" }];

  return (
    <UyelikSayfasi baslik={`${k.ad}: bu kayıt sizin mi?`} yol={yol}>
      {sahipli ? (
        <>
          <p className="uyelik-lede">Bu kaydın onaylı bir sahibi var ve bilgileri onun tarafından güncelleniyor.</p>
          <p>Kaydı sizin yönetmeniz gerektiğini düşünüyorsanız sayfanın altındaki iletişim yolundan bize yazın.</p>
          <p><a href={kayitHref(k)}>← Kayda dön</a></p>
        </>
      ) : (
        <>
          <p className="uyelik-lede">
            Kaydın size ait olduğunu doğruladıktan sonra adres, telefon, çalışma saatleri, ücretler, hizmetler ve tanıtım yazısını
            kendiniz güncelleyebilirsiniz. Her başvuruyu elle inceliyoruz; genellikle birkaç gün sürer. Burada yazdıklarınızı yalnızca biz görürüz.
          </p>
          <div className="uyelik-kayit">
            <strong>{k.ad}</strong>
            <span>{[k.ilce, k.il].filter(Boolean).join(", ")}{k.telefon ? ` · ${k.telefon}` : ""}{k.email ? ` · ${k.email}` : ""}</span>
          </div>
          <TalepFormu slug={k.slug} iliskiler={iliskiSecenekleri(k.tip)} eposta={uye.email} ad={uye.ad} />
          <p className="detail-note">Sizin değil mi? <a href={kayitHref(k)}>Kayda dönün</a>. Bilgilerde bir hata gördüyseniz sahiplenmeden de bize bildirebilirsiniz.</p>
        </>
      )}
    </UyelikSayfasi>
  );
}
