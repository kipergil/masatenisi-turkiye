import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignOutButton } from "@clerk/nextjs";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";
import { duzenlemeGeriCek, talepBirak } from "@/lib/uyelik/eylemler";
import { aktifUye, yoneticiMi } from "@/lib/uyelik/oturum";
import { DUZENLEME_DURUM_ETIKET, TALEP_DURUM_ETIKET, girisYolu } from "@/lib/uyelik/sabitler";
import { uyeninDuzenlemeleri, uyeninTalepleri, type Duzenleme } from "@/lib/uyelik/veri";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false, follow: false } };

const MESAJ: Record<string, string> = {
  talep: "Sahiplik talebiniz alındı. İnceleyip e-postayla haber vereceğiz.",
  birakildi: "Kaydın sahipliğini bıraktınız.",
  geri_cekildi: "Talebinizi geri çektiniz.",
};
const tarih = (s: string | null) => (s ? new Date(s).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "");

export default async function Hesabim({ searchParams }: { searchParams: Promise<{ gonderildi?: string }> }) {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu("/hesabim"));
  const [{ gonderildi }, talepler, duzenlemeler, yonetici] = await Promise.all([searchParams, uyeninTalepleri(uye.id), uyeninDuzenlemeleri(uye.id), yoneticiMi()]);
  const sonDuzenleme = (talep: number): Duzenleme | undefined => duzenlemeler.find((x) => x.talep === talep);
  const gecmis = talepler.filter((t) => t.durum !== "onaylandi" && t.durum !== "bekliyor");
  const etkin = talepler.filter((t) => t.durum === "onaylandi" || t.durum === "bekliyor");

  return (
    <UyelikSayfasi baslik="Hesabım" yol={[{ name: "Hesabım" }]}>
      <p className="uyelik-lede">{uye.email} ile giriş yaptınız.</p>
      {gonderildi && MESAJ[gonderildi] ? <p className="uf-tamam" role="status">{MESAJ[gonderildi]}</p> : null}
      {yonetici ? <p className="uyelik-yonetici"><a className="btn" href="/yonetim">Yönetim: talepler ve değişiklikler</a></p> : null}

      <h2>Kayıtlarım</h2>
      {etkin.length === 0 ? (
        <div className="uyelik-bos">
          <p>Henüz sahiplendiğiniz bir kayıt yok.</p>
          <p>Kulübünüzü, salonunuzu ya da antrenör kaydınızı bulun; sayfasındaki <strong>&quot;Bu kayıt sizin mi?&quot;</strong> kutusundan sahiplenin. Onaylanınca bilgileri buradan güncellersiniz.</p>
          <p><a className="btn primary" href="/">Kaydımı bul</a></p>
        </div>
      ) : (
        <ul className="uyelik-liste">
          {etkin.map((t) => {
            const d = sonDuzenleme(t.id);
            return (
              <li key={t.id} className="uyelik-kart">
                <div className="uyelik-kart-bas">
                  <a href={t.kayit_url}><strong>{t.kayit_ad}</strong></a>
                  <span className={`durum durum--${t.durum}`}>{TALEP_DURUM_ETIKET[t.durum]}</span>
                </div>
                <p className="detail-note">{t.kayit_tip} · {t.kayit_il} · başvuru {tarih(t.date_created)}</p>
                {t.durum === "onaylandi" ? (
                  <>
                    {d ? <p className="detail-note">Son değişiklik: <span className={`durum durum--${d.durum}`}>{DUZENLEME_DURUM_ETIKET[d.durum]}</span> {tarih(d.date_updated ?? d.date_created)}{d.durum === "reddedildi" && d.yonetici_notu ? ` · Not: ${d.yonetici_notu}` : ""}</p> : null}
                    <div className="uf-dugmeler">
                      <a className="btn primary" href={`/hesabim/duzenle/${t.id}`}>Bilgileri düzenle</a>
                      {d?.durum === "bekliyor" ? (
                        <form action={duzenlemeGeriCek}><input type="hidden" name="duzenleme" value={d.id} /><button className="btn" type="submit">Bekleyen değişikliği geri çek</button></form>
                      ) : null}
                      <form action={talepBirak}><input type="hidden" name="talep" value={t.id} /><button className="btn linkish-btn" type="submit">Sahipliği bırak</button></form>
                    </div>
                  </>
                ) : (
                  <div className="uf-dugmeler">
                    <span className="detail-note">İnceliyoruz; sonuçlanınca e-postayla haber vereceğiz.</span>
                    <form action={talepBirak}><input type="hidden" name="talep" value={t.id} /><button className="btn" type="submit">Talebi geri çek</button></form>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {gecmis.length ? (
        <>
          <h2>Geçmiş talepler</h2>
          <ul className="uyelik-liste">
            {gecmis.map((t) => (
              <li key={t.id} className="uyelik-kart uyelik-kart--soluk">
                <div className="uyelik-kart-bas"><a href={t.kayit_url}>{t.kayit_ad}</a><span className={`durum durum--${t.durum}`}>{TALEP_DURUM_ETIKET[t.durum]}</span></div>
                {t.yonetici_notu && (t.durum === "reddedildi" || t.durum === "kaldirildi") ? <p className="detail-note">Not: {t.yonetici_notu}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <p className="uyelik-cikis"><SignOutButton redirectUrl="/"><button className="btn" type="button">Çıkış yap</button></SignOutButton></p>
    </UyelikSayfasi>
  );
}
